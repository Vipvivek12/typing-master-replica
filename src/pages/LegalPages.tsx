import { useState } from 'react';
import { ArrowLeft, CheckCircle2, FileText, Mail, Send, ShieldCheck } from 'lucide-react';
import { PRIVACY_SECTIONS, SITE_BRAND, TERMS_SECTIONS } from '../data/legalContent';
import type { AppRoute, LegalRoute } from '../types/typing';

interface LegalPagesProps {
  route: LegalRoute;
  onNavigateRoute: (route: AppRoute) => void;
}

export function LegalPages({ route, onNavigateRoute }: LegalPagesProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Top Breadcrumb / Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-xs">
        <button
          type="button"
          onClick={() => onNavigateRoute('studying')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to TypeSprint
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'privacy-policy', label: 'Privacy Policy' },
              { id: 'terms-of-use', label: 'Terms of Use' },
              { id: 'contact', label: 'Contact Us' },
            ] as const
          ).map((tab) => {
            const active = route === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigateRoute(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {route === 'privacy-policy' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Privacy Policy</h2>
              <p className="text-xs text-slate-500">
                {SITE_BRAND.name} • Effective {SITE_BRAND.effectiveDate}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            At <strong>{SITE_BRAND.name}</strong>, your privacy is respected by design. This
            Privacy Policy explains what information is stored locally on your device, how
            advertising cookies work, and how you can manage your preferences.
          </p>

          <div className="mt-6 space-y-5">
            {PRIVACY_SECTIONS.map((sec) => (
              <section key={sec.heading}>
                <h3 className="text-sm font-extrabold text-slate-900">{sec.heading}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{sec.body}</p>
              </section>
            ))}
          </div>
        </article>
      )}

      {route === 'terms-of-use' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Terms of Use</h2>
              <p className="text-xs text-slate-500">
                {SITE_BRAND.name} • Last updated {SITE_BRAND.effectiveDate}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {TERMS_SECTIONS.map((sec) => (
              <section key={sec.heading}>
                <h3 className="text-sm font-extrabold text-slate-900">{sec.heading}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{sec.body}</p>
              </section>
            ))}
          </div>
        </article>
      )}

      {route === 'contact' && (
        <div className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Contact Us</h2>
                <p className="text-xs text-slate-500">{SITE_BRAND.name} Support</p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Have a suggestion for a new exam passage, spotted a display bug, or need help with
              your typing practice setup? Reach out to our team anytime.
            </p>

            <div className="mt-5 space-y-3 text-sm">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                  Support Email
                </div>
                <a
                  href={`mailto:${SITE_BRAND.supportEmail}`}
                  className="mt-1 inline-block font-bold text-sky-700 hover:underline"
                >
                  {SITE_BRAND.supportEmail}
                </a>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                  Typical Response
                </div>
                <div className="mt-1 text-xs font-medium text-slate-700">
                  Within 1–2 business days for feedback, passage requests, and privacy inquiries.
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-extrabold text-slate-900">Send a Message</h3>
            <p className="mt-1 text-xs text-slate-500">
              Fill out the form below or email {SITE_BRAND.supportEmail} directly.
            </p>

            {submitted ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  Thank you, {name}! Your message has been prepared.
                </div>
                <p className="mt-2 text-xs leading-relaxed text-emerald-800">
                  You can also send it directly via your email client if needed, or return to
                  practicing on TypeSprint.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`mailto:${SITE_BRAND.supportEmail}?subject=${encodeURIComponent(
                      `[TypeSprint] ${topic}`
                    )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Open in Email Client
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold text-slate-600 uppercase"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Johnson"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold text-slate-600 uppercase"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-bold text-slate-600 uppercase"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
                  >
                    <option value="General Feedback">General Feedback</option>
                    <option value="Exam Passage Request">Exam Passage Request (SSC / 10-Min)</option>
                    <option value="Bug Report">Bug Report</option>
                    <option value="Privacy or Advertising">Privacy or Advertising Inquiry</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold text-slate-600 uppercase"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your feedback or question..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sky-500"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
