import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, createUserContent, createPartFromBase64 } from '@google/genai';

// Vision calls can run long enough on multiple images to need more than
// Vercel's short default function timeout.
export const maxDuration = 60;

// Compressed images from compressImageFile() typically land well under
// this, but caps the request size and the number of images sent to
// Gemini in one call.
const MAX_IMAGES = 5;

const SUPPORTED_MEDIA_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

// One entry per product/line-item, each with its OWN price — asking the
// model to read "this item's price, right next to it" is a far more
// reliable OCR task than asking it to find "the one true total" across a
// whole receipt, which is exactly what the previous single-amount design
// did and why it so often came back empty. This also matches what the
// user's transaction form actually needs: a per-item, per-price list.
//
// GenerateContentConfig.responseJsonSchema accepts a restricted JSON
// Schema subset (per @google/genai's own type doc): $id, $defs, $ref,
// $anchor, type, format, title, description, enum, items, prefixItems,
// minItems, maxItems, minimum, maximum, anyOf, oneOf, properties,
// additionalProperties, required, propertyOrdering. Notably no documented
// support for a `type` array (union), so "number or null" is expressed
// via `anyOf` instead of `type: ["number", "null"]`.
const EXTRACTION_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description:
              'The product name or receipt line-item text, as shown on the packaging or receipt line (keep visible sizes/weights like "25kg" or "5 litre" and brand names).',
          },
          price: {
            anyOf: [{ type: 'number' }, { type: 'null' }],
            description:
              "This specific item's own price (or its line total on a receipt), as a plain number with no currency symbol or thousands separators. Return null for THIS item only if just its price is illegible — never omit the item itself just because its price is unclear.",
          },
        },
        required: ['name', 'price'],
      },
      description:
        'One entry per DISTINCT product or receipt line visible across ALL provided images. List every one you can identify — do not summarize, merge, or skip items. Empty array only if the images contain no legible product or receipt text at all.',
    },
  },
  required: ['items'],
};

interface ExtractedItem {
  name: string;
  price: number | null;
}

function parseDataUrl(dataUrl: string): { mediaType: string; base64: string } | null {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  const [, mediaType, base64] = match;
  if (!SUPPORTED_MEDIA_TYPES.has(mediaType)) return null;
  return { mediaType, base64 };
}

// Models sometimes wrap JSON in a markdown code fence even when
// responseMimeType is set to application/json — strip it defensively
// rather than let a cosmetic wrapper turn into a false "nothing found".
function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenced ? fenced[1] : trimmed;
}

export async function POST(request: NextRequest) {
  try {
    const { images } = await request.json();

    if (!Array.isArray(images) || images.length === 0) {
      return NextResponse.json({ success: false, error: 'অন্তত একটি ছবি প্রয়োজন।' }, { status: 400 });
    }
    if (images.length > MAX_IMAGES) {
      return NextResponse.json(
        { success: false, error: `একবারে সর্বোচ্চ ${MAX_IMAGES}টি ছবি বিশ্লেষণ করা যাবে।` },
        { status: 400 }
      );
    }
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'AI ছবি বিশ্লেষণ ফিচারটি এই দোকানের জন্য কনফিগার করা নেই।' },
        { status: 503 }
      );
    }

    const parts = [];
    for (const dataUrl of images) {
      const parsed = typeof dataUrl === 'string' ? parseDataUrl(dataUrl) : null;
      if (!parsed) continue;
      parts.push(createPartFromBase64(parsed.base64, parsed.mediaType));
    }
    if (parts.length === 0) {
      return NextResponse.json({ success: false, error: 'বৈধ কোনো ছবি পাওয়া যায়নি।' }, { status: 400 });
    }

    parts.push(
      'These are photos of product packaging and/or a handwritten or printed shop receipt/memo from a small ' +
        'Bangladeshi grocery shop. Handwritten Bengali memos are often messy shorthand or a running tally, not ' +
        'clean itemized lines — do your best to separate it into distinct entries anyway. List EVERY distinct ' +
        'product or receipt line you can identify across all the images — read product names from packaging ' +
        'text, brand labels, or receipt lines. For each one, also read its own price if it is legible next to ' +
        'that item (written with a ৳ or "Tk" symbol, Bengali or Latin numerals, or a bare number). It is fine ' +
        'and expected to leave an individual item\'s price as null if only that one price is unclear — still ' +
        'include the item itself; a missing price must never cause you to drop the whole item. If the specific ' +
        'product NAME for a line is illegible or you are not reasonably confident in it, do not invent a ' +
        'specific-sounding name — use a generic label instead (e.g. "অস্পষ্ট পণ্য ১") rather than a confident ' +
        'guess that could be completely wrong; a vague-but-honest name is far better than a fluent-sounding ' +
        'invented one. Only return an empty list if the images are too blurry, dark, or unrelated to contain ' +
        'any legible product or receipt text at all.'
    );

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: createUserContent(parts),
      config: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseJsonSchema: EXTRACTION_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) {
      console.error('AI extraction: empty response text', JSON.stringify(response).slice(0, 500));
      return NextResponse.json({ success: true, items: [] });
    }

    let parsed: { items?: unknown };
    try {
      parsed = JSON.parse(extractJsonText(text));
    } catch (err) {
      console.error('AI extraction returned non-JSON output:', text);
      return NextResponse.json({ success: true, items: [] });
    }

    const items: ExtractedItem[] = Array.isArray(parsed.items)
      ? parsed.items
          .filter((it: any): it is { name: string; price: unknown } => it && typeof it.name === 'string' && it.name.trim() !== '')
          .map((it: any) => ({
            name: it.name.trim(),
            price: typeof it.price === 'number' && isFinite(it.price) && it.price > 0 ? it.price : null,
          }))
      : [];

    return NextResponse.json({ success: true, items });
  } catch (err: any) {
    console.error('AI transaction extraction failed:', err);
    return NextResponse.json({ success: false, error: 'ছবি বিশ্লেষণ করা যায়নি।' }, { status: 500 });
  }
}
