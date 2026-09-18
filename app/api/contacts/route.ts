import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { errorResponse } from '@/lib/http';

export async function GET() {
  try {
    const contacts = await db.getContacts();
    return NextResponse.json({ success: true, contacts });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, phone, address, note, initialBalance } = await request.json();
    if (!name || !phone) {
      return NextResponse.json({ success: false, error: 'Name and phone are required.' }, { status: 400 });
    }
    const newContact = await db.createContact({ name, phone, address, note, initialBalance });
    return NextResponse.json({ success: true, contact: newContact });
  } catch (err) {
    return errorResponse(err);
  }
}
