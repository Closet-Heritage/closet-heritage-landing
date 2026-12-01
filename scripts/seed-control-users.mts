/**
 * Seed / reset control-panel logins (control_users, migration 009).
 *
 *   CONTROL_SEED_PASSWORDS="patience:<pw>,ryan:<pw>" npx tsx scripts/seed-control-users.mts   # upsert both founders
 *   npx tsx scripts/seed-control-users.mts ryan <password>                                      # reset one person
 *
 * Passwords are never written in this file. Whatever is set here is flagged
 * must_change_password, so the console nags until the person picks their own.
 * Reads NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY from .env.local.
 */
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { hashPassword } from '../lib/control-password';

function loadEnvLocal(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
        const m = line.match(/^([A-Z_]+)=(.*)$/);
        if (m) out[m[1]!] = m[2]!.replace(/^"(.*)"$/, '$1');
    }
    return out;
}

const seeded = Object.fromEntries(
    (process.env.CONTROL_SEED_PASSWORDS ?? '').split(',').map((pair) => pair.split(':') as [string, string]).filter(([n, p]) => n && p),
);
const FOUNDERS = [
    { name: 'patience', display_name: 'Patience', role: 'owner' as const, password: seeded.patience ?? '' },
    { name: 'ryan', display_name: 'Ryan', role: 'engineer' as const, password: seeded.ryan ?? '' },
];

async function main() {
    const env = loadEnvLocal();
    const url = env.NEXT_PUBLIC_SUPABASE_URL;
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing in .env.local');
    const sb = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

    const [who, pw] = process.argv.slice(2);
    const targets = who
        ? [{ ...(FOUNDERS.find((f) => f.name === who.toLowerCase()) ?? { name: who.toLowerCase(), display_name: who, role: 'engineer' as const }), password: pw ?? '' }]
        : FOUNDERS;

    for (const t of targets) {
        if (!t.password) throw new Error(`No password given for ${t.name}`);
        const record = await hashPassword(t.password);
        const { error } = await sb.from('control_users').upsert({
            name: t.name,
            display_name: t.display_name,
            role: t.role,
            password_hash: record.hash,
            password_salt: record.salt,
            password_iterations: record.iterations,
            must_change_password: true,
            failed_attempts: 0,
            locked_until: null,
            updated_at: new Date().toISOString(),
        }, { onConflict: 'name' });
        if (error) throw error;
        console.log(`✓ ${t.display_name} (${t.role}) — password set, must change on first use`);
    }
    process.exit(0);
}

main().catch((err) => { console.error(err); process.exit(1); });
