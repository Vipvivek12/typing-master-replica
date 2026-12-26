import { useState } from 'react';
import { ArrowLeft, Award, FileText, Layers, Printer } from 'lucide-react';
import type { TestReportData } from '../types/typing';
import { formatDuration } from '../utils/metrics';
import { CertificateDocument } from './PrintableCertificate';

interface PrintableResultsReportProps {
  report: TestReportData;
  onClose: () => void;
}

type ReportPreviewTab = 'both' | 'report' | 'certificate';

function formatShortDate(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const datePart = formatShortDate(ts);
  const timePart = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} ${timePart}`;
}

export function PrintableResultsReport({ report, onClose }: PrintableResultsReportProps) {
  const [previewTab, setPreviewTab] = useState<ReportPreviewTab>('both');

  const errorHits = report.wordErrorCount * 5;
  const netStrokes = report.grossStrokes - errorHits;
  const totalMinutes = Math.max(1, Math.round(report.totalDurationSec / 60));
  const usedTimeStr = formatDuration(report.timeUsedSec);
  const totalTimeStr = `${totalMinutes}:00`;
  const candidateName = report.userName.trim() || 'Guest';

  return (
    <div className="min-h-screen bg-slate-200/80 px-4 py-6 print:min-h-0 print:bg-white print:p-0">
      {/* Top Action Bar (hidden during print) */}
      <div className="mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 shadow-xs print:hidden">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back / Close
        </button>

        {/* On-Screen Page Preview Toggle */}
        <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setPreviewTab('both')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition ${
              previewTab === 'both'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Both (2 Pages)
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('report')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition ${
              previewTab === 'report'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Page 1: Report
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('certificate')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition ${
              previewTab === 'certificate'
                ? 'bg-white text-[#1e3a8a] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Page 2: Certificate
          </button>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F62C5] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#0B52A8]"
        >
          <Printer className="h-4 w-4" />
          Print Full Report + Certificate (2 Pages)
        </button>
      </div>

      {/* PAGE 1: Exact Existing Typing Test Performance Report (unchanged) */}
      <article
        className={`mx-auto min-h-[1020px] max-w-[820px] bg-white px-10 py-9 text-black shadow-lg print:min-h-0 print:max-w-none print:p-0 print:shadow-none ${
          previewTab === 'certificate' ? 'hidden print:block' : 'block'
        }`}
      >
        {/* Top Header Bar */}
        <header className="flex items-center justify-between border-b border-black pb-1.5 text-[11px] text-neutral-800">
          <span>
            Typing Test completed | {formatShortDate(report.timestamp)} | TypeSprint
          </span>
          <span>Page 1</span>
        </header>

        {/* Status & Metadata Block */}
        <section className="mt-7">
          <h1 className="text-xl font-extrabold tracking-tight text-black uppercase">
            {report.passed ? 'TYPING TEST - PASSED' : 'TYPING TEST - NOT PASSED'}
          </h1>

          <div className="mt-4 grid max-w-xl grid-cols-[115px_1fr] gap-y-1 text-[13px] leading-snug">
            <span className="font-semibold text-neutral-700">User:</span>
            <span className="font-bold text-black">{candidateName}</span>

            <span className="font-semibold text-neutral-700">Test name:</span>
            <span className="text-black">{report.testTitle}</span>

            <span className="font-semibold text-neutral-700">Date:</span>
            <span className="text-black">{formatDateTime(report.timestamp)}</span>
          </div>
        </section>

        {/* TEST RESULTS 2-Column Table */}
        <section className="mt-7">
          <h2 className="border-b border-neutral-400 pb-1 text-xs font-extrabold tracking-wider text-black uppercase">
            TEST RESULTS
          </h2>

          <div className="mt-3 grid grid-cols-1 gap-x-10 gap-y-2 text-[13px] sm:grid-cols-2">
            {/* Left Column */}
            <div className="grid grid-cols-[115px_1fr] gap-y-1.5">
              <span className="text-neutral-700">Duration:</span>
              <span className="font-medium text-black">
                {usedTimeStr} min. of total {totalTimeStr} min.
              </span>

              <span className="text-neutral-700">Gross speed:</span>
              <span className="font-medium text-black">{report.grossWpm} wpm</span>

              <span className="text-neutral-700">Accuracy:</span>
              <span className="font-medium text-black">{report.accuracy}%</span>

              <span className="text-neutral-700">Net speed:</span>
              <span className="font-bold text-black">{report.netWpm} wpm</span>
            </div>

            {/* Right Column */}
            <div className="grid grid-cols-[115px_1fr] content-start gap-y-1.5">
              <span className="text-neutral-700">Gross strokes:</span>
              <span className="font-medium text-black">{report.grossStrokes}</span>

              <span className="text-neutral-700">Error hits:</span>
              <span className="font-medium text-black">
                {errorHits} ({report.wordErrorCount} errors * 5)
              </span>

              <span className="text-neutral-700">Net strokes:</span>
              <span className="font-medium text-black">{netStrokes}</span>
            </div>
          </div>
        </section>

        {/* TEST TEXT Word-by-word error breakdown */}
        <section className="mt-8">
          <h2 className="border-b border-neutral-400 pb-1 text-xs font-extrabold tracking-wider text-black uppercase">
            TEST TEXT
          </h2>

          <div
            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            className="mt-3 text-[13.5px] leading-[1.8] text-black whitespace-pre-wrap"
          >
            <span className="font-mono font-bold text-black">
              {report.wordErrorCount}&gt;{'  '}
            </span>
            {report.wordBreakdown.length === 0 ? (
              <span className="italic text-neutral-500">No text was typed during this test.</span>
            ) : (
              report.wordBreakdown.map((entry, idx) => (
                <span key={idx}>
                  {entry.isCorrect ? (
                    <span>{entry.typed}</span>
                  ) : (
                    <span className="font-bold underline decoration-1 underline-offset-2">
                      {entry.typed} [{entry.expected}]
                    </span>
                  )}
                  {idx < report.wordBreakdown.length - 1 ? ' ' : ''}
                </span>
              ))
            )}
          </div>
        </section>
      </article>

      {/* PAGE 2: Official Certificate of Achievement / Participation (forced on Page 2 when printing) */}
      <section
        className={`print-page-break mt-8 print:mt-0 ${
          previewTab === 'report' ? 'hidden print:block' : 'block'
        }`}
      >
        <div className="mx-auto mb-2 flex max-w-[820px] items-center justify-between text-xs font-semibold text-slate-500 print:hidden">
          <span>Page 2 Preview — Official Certificate</span>
          <span>Included automatically when printing</span>
        </div>
        <CertificateDocument report={report} />
      </section>
    </div>
  );
}
