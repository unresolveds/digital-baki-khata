import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';

// Vision calls can run long enough on multiple images to need more than
// Vercel's short default function timeout.
export const maxDuration = 60;

// Compressed images from compressImageFile() typically land well under
// this, but caps the request size and the number of images sent to Claude
// in one call.
const MAX_IMAGES = 5;

const SUPPORTED_MEDIA_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const ExtractionSchema = z.object({
  items: z
    .array(z.string())
    .describe(
      'Distinct product names or brief line-item descriptions detected across all provided images, in the order they appear (from packaging text, brand names, handwritten or printed receipt/memo lines). Empty array if nothing legible was found.'
    ),
  amount: z
    .number()
    .nullable()
    .describe(
      'The single clear total price or item price shown, as a plain number with no currency symbol and no thousands separators. Return null — never guess — if the price is unclear, missing, or there are multiple ambiguous totals across the images with no single clear answer.'
    ),
  detected: z
    .boolean()
    .describe('True if any legible product name, memo text, or price was found in the images at all.'),
});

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
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'AI ছবি বিশ্লেষণ ফিচারটি এই দোকানের জন্য কনফিগার করা নেই।' },
        { status: 503 }
      );
    }

    const content: Anthropic.MessageParam['content'] = [];
    for (const dataUrl of images) {
      const parsed = typeof dataUrl === 'string' ? parseDataUrl(dataUrl) : null;
      if (!parsed) continue;
      content.push({
        type: 'image',
        source: { type: 'base64', media_type: parsed.mediaType as 'image/jpeg', data: parsed.base64 },
      });
    }
    if (content.length === 0) {
      return NextResponse.json({ success: false, error: 'বৈধ কোনো ছবি পাওয়া যায়নি।' }, { status: 400 });
    }

    content.push({
      type: 'text',
      text:
        'These are photos of product packaging and/or a handwritten or printed shop receipt/memo from a ' +
        'small Bangladeshi grocery shop. Identify every distinct product name visible (from packaging text, ' +
        'brand names, or receipt line items) and the clearest total or single item price shown. Prices may be ' +
        'written with a ৳ or "Tk" symbol, in Bengali or Latin numerals, or as a bare number. If several ' +
        'different totals appear with no clear single answer, or no price is legible at all, return null for ' +
        'amount rather than guessing.',
    });

    const client = new Anthropic();
    const response = await client.messages.parse({
      model: 'claude-opus-5',
      max_tokens: 4096,
      output_config: {
        format: zodOutputFormat(ExtractionSchema),
        effort: 'medium',
      },
      messages: [{ role: 'user', content }],
    });

    const parsed = response.parsed_output;
    if (!parsed || !parsed.detected || parsed.items.length === 0) {
      return NextResponse.json({ success: true, detected: false, description: '', amount: null });
    }

    return NextResponse.json({
      success: true,
      detected: true,
      description: parsed.items.join(', '),
      amount: parsed.amount,
    });
  } catch (err: any) {
    console.error('AI transaction extraction failed:', err);
    return NextResponse.json({ success: false, error: 'ছবি বিশ্লেষণ করা যায়নি।' }, { status: 500 });
  }
}
