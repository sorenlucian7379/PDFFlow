import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { StaticPageLayout } from './StaticPageLayout';

interface ContactPageProps {
  onBackToTool: () => void;
}

interface FormFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage({ onBackToTool }: ContactPageProps) {
  const [fields, setFields] = useState<FormFields>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedData, setSubmittedData] = useState<FormFields | null>(null);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!fields.name.trim()) {
      next.name = 'Please enter your name.';
    }
    if (!fields.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(fields.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!fields.subject.trim()) {
      next.subject = 'Please enter a subject.';
    }
    if (!fields.message.trim()) {
      next.message = 'Please enter your message.';
    } else if (fields.message.trim().length < 10) {
      next.message = 'Please include at least 10 characters so we can help effectively.';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmittedData({
      name: fields.name.trim(),
      email: fields.email.trim(),
      subject: fields.subject.trim(),
      message: fields.message.trim(),
    });
    setFields({ name: '', email: '', subject: '', message: '' });
  };

  const handleChange = (key: keyof FormFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  return (
    <StaticPageLayout
      title="Contact Us"
      subtitle="Have a question, bug report, or feature suggestion? Send us a note or email our support team directly."
      onBackToTool={onBackToTool}
    >
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Direct Support Email
            </p>
            <a
              href="mailto:support@yourdomain.com"
              className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              support@yourdomain.com
            </a>
          </div>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Typical response within 1–2 business days
        </span>
      </div>

      {submittedData ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 dark:border-emerald-900/80 bg-emerald-50/80 dark:bg-emerald-950/40 p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-emerald-950 dark:text-emerald-100">
                Message received — thank you, {submittedData.name}!
              </h2>
              <p className="text-sm text-emerald-900/80 dark:text-emerald-200/90 leading-relaxed">
                Your inquiry regarding <span className="font-medium">&ldquo;{submittedData.subject}&rdquo;</span> has been recorded locally for confirmation. If you need immediate follow-up, you can also email{' '}
                <a
                  href={`mailto:support@yourdomain.com?subject=${encodeURIComponent(submittedData.subject)}`}
                  className="underline font-medium"
                >
                  support@yourdomain.com
                </a>{' '}
                from <span className="font-mono text-xs">{submittedData.email}</span>.
              </p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setSubmittedData(null)}
              className="px-3.5 py-2 rounded-md border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
            >
              Send Another Message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={fields.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Jane Doe"
                aria-invalid={Boolean(errors.name)}
                className={`w-full h-10 px-3 text-sm rounded-md border bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none ${
                  errors.name
                    ? 'border-rose-500 dark:border-rose-500'
                    : 'border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-400'
                }`}
              />
              {errors.name && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={fields.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={`w-full h-10 px-3 text-sm rounded-md border bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none ${
                  errors.email
                    ? 'border-rose-500 dark:border-rose-500'
                    : 'border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-400'
                }`}
              />
              {errors.email && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-subject"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              value={fields.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              placeholder="Feature request, compatibility question, or feedback"
              aria-invalid={Boolean(errors.subject)}
              className={`w-full h-10 px-3 text-sm rounded-md border bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none ${
                errors.subject
                  ? 'border-rose-500 dark:border-rose-500'
                  : 'border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-400'
              }`}
            />
            {errors.subject && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                {errors.subject}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-message"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={fields.message}
              onChange={(e) => handleChange('message', e.target.value)}
              placeholder="Describe how we can help..."
              aria-invalid={Boolean(errors.message)}
              className={`w-full p-3 text-sm rounded-md border bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-y ${
                errors.message
                  ? 'border-rose-500 dark:border-rose-500'
                  : 'border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-400'
              }`}
            />
            {errors.message && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                {errors.message}
              </p>
            )}
          </div>

          <div className="pt-1">
            <button
              type="submit"
              className="h-10 px-5 inline-flex items-center gap-2 rounded-md bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-xs font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Message</span>
            </button>
          </div>
        </form>
      )}
    </StaticPageLayout>
  );
}
