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
      items: { type: 'string' },
      description:
        'Distinct product names or brief line-item descriptions detected across all provided images, in the order they appear (from packaging text, brand names, or handwritten/printed receipt lines). Empty array if nothing legible was found.',
    },
    amount: {
      anyOf: [{ type: 'number' }, { type: 'null' }],
      description:
        'The single clear total price or item price shown, as a plain number with no currency symbol and no thousands separators. Return null — never guess — if the price is unclear, missing, or there are multiple ambiguous totals with no single clear answer.',
    },
    detected: {
      type: 'boolean',
      description: 'True if any legible product name, memo text, or price was found in the images at all.',
    },
  },
  required: ['items', 'amount', 'detected'],
};

interface Extraction {
  items: string[];
  amount: number | null;
  detected: boolean;
}

function parseDataUrl(dataUrl: string): { mediaType: string; base64: string } | null {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  const [, mediaType, base64] = match;
  if (!SUPPORTED_MEDIA_TYPES.has(mediaType)) return null;
  return { mediaType, base64 };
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
      'These are photos of product packaging and/or a handwritten or printed shop receipt/memo from a ' +
        'small Bangladeshi grocery shop. Identify every distinct product name visible (from packaging text, ' +
        'brand names, or receipt line items) and the clearest total or single item price shown. Prices may be ' +
        'written with a ৳ or "Tk" symbol, in Bengali or Latin numerals, or as a bare number. If several ' +
        'different totals appear with no clear single answer, or no price is legible at all, return null for ' +
        'amount rather than guessing.'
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
      return NextResponse.json({ success: true, detected: false, description: '', amount: null });
    }

    let parsed: Extraction;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      console.error('AI extraction returned non-JSON output:', text);
      return NextResponse.json({ success: true, detected: false, description: '', amount: null });
    }

    if (!parsed.detected || !Array.isArray(parsed.items) || parsed.items.length === 0) {
      return NextResponse.json({ success: true, detected: false, description: '', amount: null });
    }

    return NextResponse.json({
      success: true,
      detected: true,
      description: parsed.items.join(', '),
      amount: typeof parsed.amount === 'number' ? parsed.amount : null,
    });
  } catch (err: any) {
    console.error('AI transaction extraction failed:', err);
    return NextResponse.json({ success: false, error: 'ছবি বিশ্লেষণ করা যায়নি।' }, { status: 500 });
  }
}
