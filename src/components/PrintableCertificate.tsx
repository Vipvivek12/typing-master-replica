import { useMemo } from 'react';
import { ArrowLeft, Award, CheckCircle2, ExternalLink, Printer, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { TestReportData } from '../types/typing';
import { buildCertificateVerifyUrl, generateCertificateId } from '../utils/certificate';
import { formatDuration } from '../utils/metrics';

interface PrintableCertificateProps {
  report: TestReportData;
  onClose: () => void;
}

interface CertificateDocumentProps {
  report: TestReportData;
  className?: string;
}

function CertificateEmblem() {
  return (
    <svg width="62" height="62" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="28"
        stroke="#1e3a8a"
        strokeWidth="2.5"
        strokeDasharray="4 3"
        fill="#eff6ff"
      />
      <circle cx="32" cy="32" r="22" stroke="#d4af37" strokeWidth="2" fill="#ffffff" />
      <path
        d="M21 23H43M32 23V43"
        stroke="#1e3a8a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="21" cy="23" r="1.9" fill="#d4af37" />
      <circle cx="43" cy="23" r="1.9" fill="#d4af37" />
      <circle cx="32" cy="43" r="1.9" fill="#d4af37" />
    </svg>
  );
}

export function CertificateDocument({ report, className = '' }: CertificateDocumentProps) {
  const candidateName = report.userName.trim() || 'Guest';
  const formattedDate = new Date(report.timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const certificateId = useMemo(() => generateCertificateId(report), [report]);
  const verifyUrl = useMemo(() => buildCertificateVerifyUrl(report), [report]);
  const certificateHeading = report.passed
    ? 'Certificate of Achievement'
    : 'Certificate of Participation';

  return (
    <div
      className={`print-avoid-break mx-auto max-w-[820px] bg-white p-4 shadow-xl print:max-w-none print:p-0 print:shadow-none ${className}`}
    >
      {/* Outer Royal Navy Blue Frame (#1e3a8a) */}
      <div className="border-[6px] border-[#1e3a8a] p-2">
        {/* Inner Gold Accent Frame (#d4af37) */}
        <div className="relative overflow-hidden border-[3px] border-[#d4af37] bg-gradient-to-br from-[#f8faff] via-white to-[#fffdf5] px-7 py-8 sm:px-11 sm:py-9 print:px-8 print:py-7">
          {/* Subtle Diagonal TypeSprint Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
          >
            <span className="-rotate-24 text-6xl font-black tracking-[0.22em] text-[#1e3a8a]/[0.045] uppercase sm:text-7xl">
              TypeSprint
            </span>
          </div>

          {/* Ornamental Corner Flourishes */}
          <div className="pointer-events-none absolute top-3 left-3 h-7 w-7 border-t-[3px] border-l-[3px] border-[#1e3a8a]" />
          <div className="pointer-events-none absolute top-3 right-3 h-7 w-7 border-t-[3px] border-r-[3px] border-[#1e3a8a]" />
          <div className="pointer-events-none absolute bottom-3 left-3 h-7 w-7 border-b-[3px] border-l-[3px] border-[#1e3a8a]" />
          <div className="pointer-events-none absolute bottom-3 right-3 h-7 w-7 border-b-[3px] border-r-[3px] border-[#1e3a8a]" />

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Circular Emblem & Brand */}
            <CertificateEmblem />
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[0.26em] text-[#1e3a8a] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#d4af37]" />
              <span>TypeSprint Official Credential</span>
            </div>

            {/* Certificate Title */}
            <h1
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="mt-3 text-3xl font-bold tracking-tight text-[#1e3a8a] sm:text-4xl"
            >
              {certificateHeading}
            </h1>

            <div className="mt-2.5 h-0.5 w-52 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />

            {/* Formal Wording */}
            <p
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-700 sm:text-base"
            >
              This is to certify that{' '}
              <strong className="border-b-2 border-[#d4af37] px-2 pb-0.5 text-xl font-bold text-[#1e3a8a]">
                {candidateName}
              </strong>{' '}
              has successfully completed the{' '}
              <strong className="text-slate-900">{report.testTitle}</strong> on{' '}
              <strong className="text-slate-900">{formattedDate}</strong>.
            </p>

            {/* Verified Metrics Grid */}
            <div className="mt-6 grid w-full max-w-3xl grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div className="rounded-lg border border-[#1e3a8a]/25 bg-white/95 px-3 py-2.5 shadow-2xs">
                <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Net WPM
                </div>
                <div className="mt-1 text-xl font-extrabold text-[#1e3a8a]">
                  {report.netWpm} <span className="text-[11px] font-semibold">WPM</span>
                </div>
              </div>

              <div className="rounded-lg border border-[#1e3a8a]/25 bg-white/95 px-3 py-2.5 shadow-2xs">
                <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Gross WPM
                </div>
                <div className="mt-1 text-xl font-extrabold text-slate-800">
                  {report.grossWpm} <span className="text-[11px] font-semibold">WPM</span>
                </div>
              </div>

              <div className="rounded-lg border border-[#1e3a8a]/25 bg-white/95 px-3 py-2.5 shadow-2xs">
                <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Accuracy
                </div>
                <div className="mt-1 text-xl font-extrabold text-emerald-700">
                  {report.accuracy}%
                </div>
              </div>

              <div className="rounded-lg border border-[#1e3a8a]/25 bg-white/95 px-3 py-2.5 shadow-2xs">
                <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Duration
                </div>
                <div className="mt-1 text-xl font-extrabold text-slate-800">
                  {formatDuration(report.timeUsedSec)}
                </div>
              </div>

              <div className="col-span-2 rounded-lg border border-[#1e3a8a]/25 bg-white/95 px-3 py-2.5 shadow-2xs sm:col-span-1">
                <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Status
                </div>
                <div
                  className={`mt-1 flex items-center justify-center gap-1 text-base font-extrabold ${
                    report.passed ? 'text-emerald-700' : 'text-[#1e3a8a]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{report.passed ? 'Passed' : 'Completed'}</span>
                </div>
              </div>
            </div>

            {/* Seal, Authorized Signature & Scannable QR Code Footer */}
            <div className="mt-7 flex w-full max-w-3xl flex-wrap items-end justify-between gap-5 border-t border-[#d4af37]/40 pt-5">
              {/* Official Gold Seal + Certificate ID */}
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-[#d4af37] bg-[#fffbeb] text-[#9a7418] shadow-inner">
                  <Award className="h-6 w-6 text-[#1e3a8a]" />
                  <span className="text-[8px] font-extrabold tracking-widest uppercase">
                    VERIFIED
                  </span>
                </div>
                <div className="text-left text-xs text-slate-600">
                  <div className="font-bold text-[#1e3a8a]">Official Assessment Seal</div>
                  <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-800">
                    ID: {certificateId}
                  </div>
                  <div className="text-[10px] text-slate-500">Issued {formattedDate}</div>
                </div>
              </div>

              {/* Authorized Signature Line */}
              <div className="text-center">
                <div
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="px-5 text-lg font-bold italic text-[#1e3a8a]"
                >
                  TypeSprint Assessment Board
                </div>
                <div className="mt-1 border-t border-slate-400 px-5 pt-1 text-[10px] font-bold tracking-wider text-slate-600 uppercase">
                  Authorized Signature
                </div>
              </div>

              {/* Scannable Verification QR Code */}
              <div className="flex flex-col items-center rounded-lg border border-[#1e3a8a]/25 bg-white p-2 shadow-2xs">
                <QRCodeSVG
                  value={verifyUrl}
                  size={78}
                  level="M"
                  fgColor="#1e3a8a"
                  bgColor="#ffffff"
                />
                <span className="mt-1 text-[9px] font-bold tracking-wide text-[#1e3a8a] uppercase">
                  Scan to Verify
                </span>
                <a
                  href={verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-0.5 text-[9px] font-semibold text-sky-700 hover:underline print:hidden"
                >
                  <span>Verify Link</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrintableCertificate({ report, onClose }: PrintableCertificateProps) {
  return (
    <div className="min-h-screen bg-slate-200/80 px-4 py-6 print:min-h-0 print:bg-white print:p-0">
      {/* Top Action Bar (hidden during print) */}
      <div className="mx-auto mb-5 flex max-w-[820px] items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 shadow-xs print:hidden">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="text-xs font-semibold text-slate-500">
          Printable Certificate of Achievement / Participation
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#172e6e]"
        >
          <Printer className="h-4 w-4" />
          Print / Save as PDF
        </button>
      </div>

      <CertificateDocument report={report} />
    </div>
  );
}
