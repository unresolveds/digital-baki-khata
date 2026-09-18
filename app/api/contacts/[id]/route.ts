import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { errorResponse } from '@/lib/http';

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const contact = await db.getContactById(id);
    if (!contact) {
      return NextResponse.json({ success: false, error: 'Contact not found' }, { status: 404 });
    }
    const transactions = await db.getTransactions({ contactId: id });
    return NextResponse.json({ success: true, contact, transactions });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await db.updateContact(id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Contact not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, contact: updated });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ok = await db.deleteContact(id);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Contact not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err);
  }
}
