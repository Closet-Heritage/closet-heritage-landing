export const dynamic = 'force-dynamic';

import { CircleUser as UserCircle2, ShieldAlert } from 'lucide-react';
import { getSession } from '../../auth';
import { MIN_PASSWORD_LENGTH } from '@/lib/control-password';
import { AccountForm } from './AccountForm';

export default async function AccountPage() {
    const session = await getSession();
    const name = session?.name ?? '';
    const role = session?.role ?? 'engineer';
    const mustChange = !!session?.mustChange;

    return (
        <div className="max-w-[1200px] space-y-5">
            <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#1A1A1A]/[0.06] flex items-center justify-center">
                    <UserCircle2 className="w-4 h-4 text-[#1A1A1A]" />
                </span>
                <div>
                    <h1 className="text-xl font-bold text-[#1A1A1A] tracking-tight">Your account</h1>
                    <p className="text-sm text-black/50 mt-0.5">
                        Signed in as <span className="font-medium text-[#1A1A1A]">{name}</span> · {role === 'owner' ? 'Owner (CEO)' : 'Engineer (CTO)'}
                    </p>
                </div>
            </div>

            {mustChange ? (
                <div className="rounded-2xl border p-4 flex items-start gap-3 bg-[#B8860B]/[0.06] border-[#B8860B]/30 max-w-md">
                    <ShieldAlert className="w-5 h-5 text-[#8A6508] mt-0.5" />
                    <div>
                        <p className="text-sm font-semibold text-[#1A1A1A]">Your password was set up for you</p>
                        <p className="text-sm text-black/60 mt-0.5">It is simple on purpose so you could get in. Change it now to something only you know; this console can grant coins and delete accounts.</p>
                    </div>
                </div>
            ) : null}

            <AccountForm minLength={MIN_PASSWORD_LENGTH} />

            <p className="text-xs text-black/45 max-w-md">
                Sign-in is your first name plus your password at <span className="font-mono">closetheritage.com/control</span>. Eight wrong attempts lock the account for 15 minutes.
            </p>
        </div>
    );
}
