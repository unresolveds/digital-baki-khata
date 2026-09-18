import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { errorResponse } from '@/lib/http';

export async function GET() {
  try {
    const stats = await db.getStats();
    return NextResponse.json({ success: true, stats });
  } catch (err) {
    return errorResponse(err);
  }
}
