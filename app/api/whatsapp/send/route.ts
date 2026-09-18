import { NextRequest, NextResponse } from 'next/server';
import { sendWhatsAppNotification } from '@/lib/whatsapp';
import { errorResponse } from '@/lib/http';

// Calls out to the Twilio API — give it more room than Vercel's short
// default so a slow upstream response doesn't get cut off mid-request.
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const { toPhone, message } = await request.json();
    if (!toPhone || !message) {
      return NextResponse.json({ success: false, error: 'toPhone and message are required.' }, { status: 400 });
    }
    const result = await sendWhatsAppNotification(toPhone, message);
    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
