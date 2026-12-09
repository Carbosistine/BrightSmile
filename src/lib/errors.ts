/** Thrown when someone else booked the chosen time first. */
export class SlotTakenError extends Error {
  constructor() {
    super('That time slot was just taken by someone else. Please choose another time.');
    this.name = 'SlotTakenError';
  }
}

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/email-already-in-use': 'An account with this email already exists. Try logging in instead.',
  'auth/weak-password': 'Password is too weak. Use at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network problem. Check your connection and try again.',
  'auth/operation-not-allowed': 'Email/password sign-in is not enabled in the Firebase console yet.',
  'auth/invalid-api-key': 'Firebase is not configured. Check your environment variables.',
  'permission-denied': 'You do not have permission to do that.',
  unavailable: 'The service is temporarily unavailable. Please try again.',
  'failed-precondition': 'The database is not ready for this request. Please try again.',
  'not-found': 'That record no longer exists.',
};

/** Converts any thrown value into a message that is safe to show to a user. */
export function friendlyError(err: unknown): string {
  if (err instanceof SlotTakenError) return err.message;
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = String((err as { code: unknown }).code);
    const key = code.replace(/^firestore\//, '');
    return MESSAGES[code] ?? MESSAGES[key] ?? 'Something went wrong. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}
