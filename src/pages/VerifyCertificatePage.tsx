import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { AppRoute } from '../types/typing';
import { verifyCertificateToken } from '../utils/certificate';
import { formatDuration } from '../utils/metrics';

interface VerifyCertificatePageProps {
  onNavigateRoute: (route: AppRoute) => void;
}

export function VerifyCertificatePage({ onNavigateRoute }: VerifyCertificatePageProps) {
  const [search, setSearch] = useState(() =>
    typeof window !== 'undefined' ? window.location.search : ''
  );

  useEffect(() => {
    const handlePopState = () => {
      setSearch(window.location.search);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const certToken = useMemo(() => {
    const params = new URLSearchParams(search);
    return params.get('cert');
  }, [search]);

  const verification = useMemo(
    () => verifyCertificateToken(certToken),
    [certToken]
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1e3a8a]/10 text-[#1e3a8a]">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              TypeSprint Certificate Verification
            </h2>
            <p className="text-xs text-slate-500">
              Tamper-proof cryptographic checksum validation for official TypeSprint credentials
            </p>
          </div>
        </div>

        {verification.valid ? (
          <div className="mt-6 space-y-6">
            {/* Green Verified Genuine Certificate Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Verified Genuine Certificate</span>
                  </div>
                  <p className="text-xs text-emerald-700">
                    Checksum validated. This certificate matches its original signed record.
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-600 px-3 py-1 font-mono text-xs font-bold text-white">
                {verification.payload.id}
              </span>
            </div>

            {/* Verified Details Grid */}
            <div className="grid gap-3 rounded-xl border border-[#1e3a8a]/20 bg-slate-50/70 p-5 sm:grid-cols-2">
              <div>
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Certificate ID
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-[#1e3a8a]">
                  {verification.payload.id}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Candidate Name
                </div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">
                  {verification.payload.name}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Test Name
                </div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900">
                  {verification.payload.test}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Date Issued
                </div>
                <div className="mt-0.5 text-sm font-medium text-slate-800">
                  {new Date(verification.payload.date).toLocaleString()}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Net Speed / Gross Speed
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#1e3a8a]">
                  {verification.payload.netWpm} WPM{' '}
                  <span className="font-medium text-slate-500">
                    ({verification.payload.grossWpm} WPM Gross)
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Accuracy &amp; Duration
                </div>
                <div className="mt-0.5 text-sm font-bold text-emerald-700">
                  {verification.payload.accuracy}%{' '}
                  <span className="font-medium text-slate-500">
                    • {formatDuration(verification.payload.durationSec)}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Result Status
                </div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">
                  {verification.payload.status}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Checksum Signature
                </div>
                <div className="mt-0.5 truncate font-mono text-xs text-slate-600">
                  {verification.payload.sig}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {/* Red Invalid / Tampered Certificate Warning */}
            <div className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-rose-900">
                  Invalid / Tampered Certificate
                </div>
                <p className="mt-1 text-xs leading-relaxed text-rose-700">
                  {verification.reason}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              Please scan the original QR code printed on a TypeSprint certificate or open its
              unmodified verification link (<code className="font-mono">/verify?cert=...</code>).
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => onNavigateRoute('typing-test')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1e3a8a] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#172e6e]"
          >
            <span>Take a Typing Speed Test</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
