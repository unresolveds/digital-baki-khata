import { NextResponse } from 'next/server';
import { NotFoundError } from './errors';

/** Shared error responder for API routes: a NotFoundError (thrown by
 * lib/db.ts for an entirely foreseeable "no such record" case) becomes a
 * clean 404; anything else is logged in full server-side and answered
 * with a generic message — the datastore is Postgres, so err.message can
 * be a raw driver/constraint error otherwise, which shouldn't reach API
 * consumers. */
export function errorResponse(err: any) {
  if (err instanceof NotFoundError) {
    return NextResponse.json({ success: false, error: err.message }, { status: 404 });
  }
  if (err instanceof SyntaxError) {
    // Thrown by request.json() on a malformed body — a routine bad-client-
    // input case, not a server fault. Answering it as a 500 would
    // misclassify it in logs/monitoring and could mask a real outage.
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }
  console.error(err);
  return NextResponse.json(
    { success: false, error: 'একটি সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' },
    { status: 500 }
  );
}
