import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// A cheap connectivity check — without this, /api/health can report "ok"
// while every real data endpoint is failing during a DB outage, masking
// the outage from uptime/monitoring checks that only hit here.
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: 'ok', time: new Date().toISOString() });
  } catch (err: any) {
    console.error('Health check DB ping failed:', err.message);
    return NextResponse.json(
      { status: 'degraded', time: new Date().toISOString(), error: 'database unreachable' },
      { status: 503 }
    );
  }
}
