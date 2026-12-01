'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
    CONTROL_COOKIE_NAME,
    issueToken,
    verifyPassword,
    verifyToken,
    roleForName,
    type ControlRole,
    type ControlSession,
} from '@/lib/control-auth';
import { normalizeLoginName, verifyPasswordRecord } from '@/lib/control-password';
import { supabaseAdmin } from '@/lib/supabase-admin';

const MAX_AGE_S = 7 * 24 * 60 * 60; // 7 days
const LOCK_AFTER_FAILURES = 8;
const LOCK_MINUTES = 15;

interface ControlUserRow {
    name: string;
    display_name: string;
    role: ControlRole;
    password_hash: string;
    password_salt: string;
    password_iterations: number;
    must_change_password: boolean;
    failed_attempts: number;
    locked_until: string | null;
}

/**
 * Login.
 *
 * Per-person accounts live in `control_users` (migration 009): the typed name
 * (lower-cased first token) selects the row, the password is checked against
 * its PBKDF2 hash, and the role comes from the row. Eight wrong attempts lock
 * the account for 15 minutes. If there is no row for that name, the shared
 * CONTROL_PASSWORD still works with the name→role map (compatibility; remove
 * once both founders have logged in with their own passwords).
 */
export async function loginAction(formData: FormData) {
    const password = String(formData.get('password') ?? '');
    const rawName = String(formData.get('name') ?? '').trim() || 'Admin';
    const key = normalizeLoginName(rawName);

    if (!password) {
        return { ok: false as const, error: 'Enter your password' };
    }

    const sb = supabaseAdmin();
    const { data: user } = await sb
        .from('control_users')
        .select('name, display_name, role, password_hash, password_salt, password_iterations, must_change_password, failed_attempts, locked_until')
        .eq('name', key)
        .maybeSingle<ControlUserRow>();

    let role: ControlRole;
    let displayName = rawName;
    let mustChange = false;

    if (user) {
        if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
            const minutes = Math.max(1, Math.ceil((new Date(user.locked_until).getTime() - Date.now()) / 60_000));
            return { ok: false as const, error: `Too many attempts. Try again in ${minutes} min.` };
        }
        const valid = await verifyPasswordRecord(password, {
            hash: user.password_hash,
            salt: user.password_salt,
            iterations: user.password_iterations,
        });
        if (!valid) {
            const failures = user.failed_attempts + 1;
            await sb.from('control_users').update({
                failed_attempts: failures,
                locked_until: failures >= LOCK_AFTER_FAILURES ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null,
                updated_at: new Date().toISOString(),
            }).eq('name', key);
            return { ok: false as const, error: 'Wrong password' };
        }
        await sb.from('control_users').update({
            failed_attempts: 0,
            locked_until: null,
            last_login_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        }).eq('name', key);
        role = user.role;
        displayName = user.display_name;
        mustChange = user.must_change_password;
    } else {
        // No personal account: the shared password (legacy) with the server-side role map.
        const valid = await verifyPassword(password);
        if (!valid) {
            return { ok: false as const, error: 'Wrong password' };
        }
        role = roleForName(rawName);
    }

    const token = await issueToken({ role, name: displayName, mustChange });
    const jar = await cookies();
    jar.set(CONTROL_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: MAX_AGE_S,
    });
    return { ok: true as const };
}

export async function logoutAction() {
    const jar = await cookies();
    jar.delete(CONTROL_COOKIE_NAME);
    redirect('/control/login');
}

/** Read + verify the current session. Returns null when not logged in. */
export async function getSession(): Promise<ControlSession | null> {
    const jar = await cookies();
    const token = jar.get(CONTROL_COOKIE_NAME)?.value;
    return verifyToken(token);
}
