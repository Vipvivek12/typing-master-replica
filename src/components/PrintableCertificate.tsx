import { ArrowLeft, Award, CheckCircle2, Printer } from 'lucide-react';
import type { TestReportData } from '../types/typing';
import { formatDuration } from '../utils/metrics';

interface PrintableCertificateProps {
  report: TestReportData;
  onClose: () => void;
}

function CertificateEmblem() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="28"
        stroke="#0F62C5"
        strokeWidth="2.5"
        strokeDasharray="4 3"
        fill="#F0F7FF"
      />
      <circle cx="32" cy="32" r="22" stroke="#D4AF37" strokeWidth="1.8" fill="#FFFFFF" />
      <path
        d="M21 23H43M32 23V43"
        stroke="#0F62C5"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="21" cy="23" r="1.8" fill="#D4AF37" />
      <circle cx="43" cy="23" r="1.8" fill="#D4AF37" />
      <circle cx="32" cy="43" r="1.8" fill="#D4AF37" />
    </svg>
  );
}

export function PrintableCertificate({ report, onClose }: PrintableCertificateProps) {
  const candidateName = report.userName.trim() || 'Guest';
  const formattedDate = new Date(report.timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-200/80 px-4 py-6 print:min-h-0 print:bg-white print:p-0">
      {/* Top Action Bar (hidden during print) */}
      <div className="mx-auto mb-5 flex max-w-[960px] items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 shadow-xs print:hidden">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="text-xs font-semibold text-slate-500">
          Printable Certificate of Proficiency
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F62C5] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#0B52A8]"
        >
          <Printer className="h-4 w-4" />
          Print / Save as PDF
        </button>
      </div>

      {/* Landscape-Proportioned Framed Certificate */}
      <div className="mx-auto max-w-[960px] bg-white p-5 shadow-xl print:max-w-none print:p-2 print:shadow-none">
        {/* Outer Royal Blue Frame */}
        <div className="border-[6px] border-[#0F62C5] p-2">
          {/* Inner Gold Accent Frame */}
          <div className="relative border-2 border-[#C9A23F] bg-gradient-to-br from-[#FBFDFF] via-white to-[#FFFDF7] px-8 py-9 sm:px-14 sm:py-11">
            {/* Corner Ornaments */}
            <div className="pointer-events-none absolute top-3 left-3 h-6 w-6 border-t-2 border-l-2 border-[#0F62C5]" />
            <div className="pointer-events-none absolute top-3 right-3 h-6 w-6 border-t-2 border-r-2 border-[#0F62C5]" />
            <div className="pointer-events-none absolute bottom-3 left-3 h-6 w-6 border-b-2 border-l-2 border-[#0F62C5]" />
            <div className="pointer-events-none absolute bottom-3 right-3 h-6 w-6 border-b-2 border-r-2 border-[#0F62C5]" />

            <div className="flex flex-col items-center text-center">
              {/* Circular Emblem & Brand */}
              <CertificateEmblem />
              <div className="mt-2 text-xs font-extrabold tracking-[0.25em] text-[#0F62C5] uppercase">
                Typing Master Replica
              </div>

              {/* Certificate Title */}
              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="mt-4 text-3xl font-bold tracking-tight text-[#0F294A] sm:text-4xl"
              >
                Certificate of Typing Proficiency
              </h1>

              <div className="mt-3 h-0.5 w-44 bg-gradient-to-r from-transparent via-[#C9A23F] to-transparent" />

              {/* Formal Wording */}
              <p
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="mt-6 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg"
              >
                This is to certify that{' '}
                <strong className="border-b border-slate-400 px-1.5 pb-0.5 text-xl font-bold text-[#0F294A]">
                  {candidateName}
                </strong>{' '}
                has completed the{' '}
                <strong className="text-slate-900">{report.testTitle}</strong> on{' '}
                <strong className="text-slate-900">{formattedDate}</strong>.
              </p>

              {/* Verified Metrics Boxes */}
              <div className="mt-8 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-lg border border-[#BDD3EB] bg-white px-3 py-3 shadow-2xs">
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Net Speed
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-[#0F62C5]">
                    {report.netWpm} <span className="text-xs font-semibold">WPM</span>
                  </div>
                </div>

                <div className="rounded-lg border border-[#BDD3EB] bg-white px-3 py-3 shadow-2xs">
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Gross Speed
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-slate-800">
                    {report.grossWpm} <span className="text-xs font-semibold">WPM</span>
                  </div>
                </div>

                <div className="rounded-lg border border-[#BDD3EB] bg-white px-3 py-3 shadow-2xs">
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Accuracy
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-emerald-700">
                    {report.accuracy}%
                  </div>
                </div>

                <div className="rounded-lg border border-[#BDD3EB] bg-white px-3 py-3 shadow-2xs">
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Duration
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-slate-800">
                    {formatDuration(report.timeUsedSec)}
                  </div>
                </div>

                <div className="col-span-2 rounded-lg border border-[#BDD3EB] bg-white px-3 py-3 shadow-2xs sm:col-span-1">
                  <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    Result Status
                  </div>
                  <div
                    className={`mt-1 flex items-center justify-center gap-1 text-base font-extrabold ${
                      report.passed ? 'text-emerald-700' : 'text-[#0F62C5]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{report.passed ? 'Passed' : 'Completed'}</span>
                  </div>
                </div>
              </div>

              {/* Seal & Signature Footer */}
              <div className="mt-10 flex w-full max-w-2xl flex-wrap items-end justify-between gap-6 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#C9A23F] bg-[#FFFBEB] text-[#9A7418] shadow-inner">
                    <Award className="h-7 w-7" />
                    <span className="text-[8px] font-extrabold tracking-widest uppercase">
                      VERIFIED
                    </span>
                  </div>
                  <div className="text-left text-xs text-slate-500">
                    <div className="font-bold text-slate-700">Official Assessment Seal</div>
                    <div>Record ID: {report.id.slice(0, 10)}</div>
                  </div>
                </div>

                <div className="text-center">
                  <div
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                    className="px-6 text-base font-bold italic text-[#0F294A]"
                  >
                    Typing Master Replica
                  </div>
                  <div className="mt-1 border-t border-slate-400 px-6 pt-1 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                    Typing Master Replica Assessment
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
