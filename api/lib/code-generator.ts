import crypto from 'crypto';

// Exclude ambiguous characters (0, O, 1, I, L) for clean mobile typing
const CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export function generateShortCode(length: number = 6): string {
  let result = '';
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    result += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return result;
}
