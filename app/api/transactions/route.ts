import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { errorResponse } from '@/lib/http';

// POST here can call out to the Twilio API (see lib/whatsapp.ts) for credit
// transactions — give it more room than Vercel's short default so a slow
// upstream response doesn't cut off an otherwise-successful DB write.
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const transactions = await db.getTransactions({
      contactId: searchParams.get('contactId') || undefined,
      type: searchParams.get('type') || undefined,
      flow: searchParams.get('flow') || undefined,
      search: searchParams.get('search') || undefined,
    });
    return NextResponse.json({ success: true, transactions });
  } catch (err) {
    return errorResponse(err);
  }
}

// 4. Core Implementation Logic from prompt PDF
export async function POST(request: NextRequest) {
  try {
    const { contactId, type, flow, amount, description, imageUrl, date } = await request.json();

    if (!contactId) {
      return NextResponse.json({ success: false, error: 'contactId is required' }, { status: 400 });
    }
    if (!type || !['cash', 'credit'].includes(type)) {
      return NextResponse.json({ success: false, error: "type must be 'cash' or 'credit'" }, { status: 400 });
    }
    if (!flow || !['in', 'out'].includes(flow)) {
      return NextResponse.json({ success: false, error: "flow must be 'in' or 'out'" }, { status: 400 });
    }
    if (amount === undefined || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json({ success: false, error: 'Valid positive amount is required' }, { status: 400 });
    }

    const result = await db.createTransaction({
      contactId,
      type,
      flow,
      amount: Number(amount),
      description,
      imageUrl,
      date,
    });
    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
