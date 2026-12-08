/**
 * Secure Client-Side Hashing with Web Crypto API
 * 
 * NOTE: For demonstration in this prototype, client-side SHA-256 + salt is used.
 * In a real-world production deployment, authentication and password hashing (e.g. Argon2 / bcrypt)
 * MUST be executed on a secure backend server or handled by a managed provider (Firebase Auth / Supabase Auth).
 */

const STATIC_SALT = 'EFW_PROTOTYPE_SALT_2026';

/**
 * Hash a password using Web Crypto SHA-256
 */
export async function hashPassword(plainPassword) {
  if (!plainPassword) return '';
  const encoder = new TextEncoder();
  const data = encoder.encode(plainPassword + STATIC_SALT);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Verify a password against a stored hash
 */
export async function verifyPassword(plainPassword, storedHash) {
  const computed = await hashPassword(plainPassword);
  return computed === storedHash;
}
