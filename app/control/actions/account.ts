'use server';

import { cookies } from 'next/headers';
import { CONTROL_COOKIE_NAME, issueToken } from '@/lib/control-auth';
import { MIN_PASSWORD_LENGTH, hashPassword, normalizeLoginName, verifyPasswordRecord } from '@/lib/control-password';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getSession } from '../auth';

const MAX_AGE_S = 7 * 24 * 60 * 60;

type Result = { ok: true } | { ok: false; error: string };

/**
 * Change the signed-in person's own password (control_users row keyed by the
 * session's first name). Re-issues the session cookie without the
 * must-change flag so the notice disappears at once.
 */
export async function changePasswordAction(formData: FormData): Promise<Result> {
    const session = await getSession();
    if (!session) return { ok: false, error: 'Please sign in again.' };

    const current = String(formData.get('current') ?? '');
    const next = String(formData.get('next') ?? '');
    const confirm = String(formData.get('confirm') ?? '');

    if (next.length < MIN_PASSWORD_LENGTH) return { ok: false, error: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
    if (next !== confirm) return { ok: false, error: 'The two new passwords do not match.' };
    if (next === current) return { ok: false, error: 'Choose a password you have not used here.' };

    const key = normalizeLoginName(session.name);
    const sb = supabaseAdmin();
    const { data: user } = await sb
        .from('control_users')
        .select('name, role, display_name, password_hash, password_salt, password_iterations')
        .eq('name', key)
        .maybeSingle<{ name: string; role: 'owner' | 'engineer'; display_name: string; password_hash: string; password_salt: string; password_iterations: number }>();

    if (!user) {
        return { ok: false, error: 'This login still uses the shared password. Ask Ryan to create your personal account.' };
    }

    const valid = await verifyPasswordRecord(current, { hash: user.password_hash, salt: user.password_salt, iterations: user.password_iterations });
    if (!valid) return { ok: false, error: 'Your current password is not right.' };

    const record = await hashPassword(next);
    const { error } = await sb.from('control_users').update({
        password_hash: record.hash,
        password_salt: record.salt,
        password_iterations: record.iterations,
        must_change_password: false,
        failed_attempts: 0,
        locked_until: null,
        password_changed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    }).eq('name', key);
    if (error) return { ok: false, error: 'Could not save the new password. Try again.' };

    const token = await issueToken({ role: user.role, name: user.display_name, mustChange: false });
    const jar = await cookies();
    jar.set(CONTROL_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: MAX_AGE_S,
    });
    return { ok: true };
}
