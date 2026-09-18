/** Thrown by lib/db.ts when an operation targets a record that doesn't
 * exist, so route handlers can map it to a 404 instead of falling through
 * to the generic 500 branch (which would otherwise leak a raw internal
 * message for an entirely foreseeable, routine client error). */
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}
