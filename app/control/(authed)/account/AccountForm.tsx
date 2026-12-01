'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Check } from 'lucide-react';
import { changePasswordAction } from '../../actions/account';

export function AccountForm({ minLength }: { minLength: number }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState(false);
    const [pending, startTransition] = useTransition();

    return (
        <form
            action={(fd) => {
                setError(null);
                setDone(false);
                startTransition(async () => {
                    const res = await changePasswordAction(fd);
                    if (!res.ok) { setError(res.error); return; }
                    setDone(true);
                    (document.getElementById('account-form') as HTMLFormElement | null)?.reset();
                    router.refresh();
                });
            }}
            id="account-form"
            className="space-y-4 rounded-2xl p-6 max-w-md"
            style={{ background: '#FFFFFF', border: '1px solid var(--ch-border)' }}
        >
            <div>
                <label className="ch-label">Current password</label>
                <input name="current" type="password" required autoComplete="current-password" className="ch-input" />
            </div>
            <div>
                <label className="ch-label">New password</label>
                <input name="next" type="password" required minLength={minLength} autoComplete="new-password" className="ch-input" />
                <p className="text-xs text-black/45 mt-1">At least {minLength} characters. A short sentence you will remember works well.</p>
            </div>
            <div>
                <label className="ch-label">New password, again</label>
                <input name="confirm" type="password" required minLength={minLength} autoComplete="new-password" className="ch-input" />
            </div>

            {error ? <p className="text-sm text-[#CE1126]">{error}</p> : null}
            {done ? (
                <p className="text-sm text-[#1A1A1A] flex items-center gap-1.5"><Check className="w-4 h-4" /> Password changed.</p>
            ) : null}

            <button
                type="submit"
                disabled={pending}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                style={{ background: '#1A1A1A' }}
            >
                <KeyRound className="w-4 h-4" />
                {pending ? 'Saving…' : 'Change password'}
            </button>
        </form>
    );
}
