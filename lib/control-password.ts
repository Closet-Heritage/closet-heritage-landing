/**
 * Password hashing for control-panel logins (control_users table).
 *
 * PBKDF2-SHA256 over Web Crypto, so the same code runs in Vercel's Edge and
 * Node runtimes and in the seed script. 120 000 iterations, 16-byte random
 * salt, 32-byte key; everything base64url. Verification is constant-time.
 *
 * Why not Argon2: it needs a native module the Edge runtime cannot load; for
 * a two-person console behind lockout + a signed cookie, PBKDF2 at this cost
 * is adequate (OWASP's 2023 minimum for PBKDF2-HMAC-SHA256 is 600 000 for
 * general use; we trade some of that for Edge latency and compensate with the
 * 8-attempt lockout).
 */

export const PASSWORD_ITERATIONS = 120_000;
const KEY_BYTES = 32;
const SALT_BYTES = 16;

export const MIN_PASSWORD_LENGTH = 8;

function b64url(bytes: Uint8Array): string {
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(s: string): Uint8Array {
    const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
        key,
        KEY_BYTES * 8,
    );
    return new Uint8Array(bits);
}

export interface PasswordRecord {
    hash: string;
    salt: string;
    iterations: number;
}

export async function hashPassword(password: string): Promise<PasswordRecord> {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const derived = await derive(password, salt, PASSWORD_ITERATIONS);
    return { hash: b64url(derived), salt: b64url(salt), iterations: PASSWORD_ITERATIONS };
}

export async function verifyPasswordRecord(password: string, record: PasswordRecord): Promise<boolean> {
    const expected = fromB64url(record.hash);
    const derived = await derive(password, fromB64url(record.salt), record.iterations);
    if (derived.length !== expected.length) return false;
    let mismatch = 0;
    for (let i = 0; i < derived.length; i++) mismatch |= derived[i]! ^ expected[i]!;
    return mismatch === 0;
}

/** The login key: lower-cased first token, so "Patience Sombang" → "patience". */
export function normalizeLoginName(raw: string): string {
    return raw.trim().toLowerCase().split(/\s+/)[0] ?? '';
}
