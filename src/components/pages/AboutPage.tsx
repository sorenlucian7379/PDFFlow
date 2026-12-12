import { Cpu, Globe, ShieldCheck } from 'lucide-react';
import { StaticPageLayout } from './StaticPageLayout';
import type { AppPage } from '../../types/navigation';

interface AboutPageProps {
  onBackToTool: () => void;
  onNavigate: (page: AppPage) => void;
}

export function AboutPage({ onBackToTool, onNavigate }: AboutPageProps) {
  return (
    <StaticPageLayout
      title="About FolioPDF"
      subtitle="Our mission is to build fast, dependable, privacy-first document utilities that run entirely in your browser."
      onBackToTool={onBackToTool}
    >
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Why we built a browser-only PDF toolkit
        </h2>
        <p>
          Most online PDF utilities ask you to upload personal tax returns, signed contracts, academic records, or confidential business packets to third-party servers just to merge two files or delete an unwanted page. Even when providers promise automatic deletion, sending private files over the internet introduces unnecessary risk and upload delays.
        </p>
        <p>
          FolioPDF was created with a simpler premise: modern web browsers are powerful enough to handle document manipulation directly on your own hardware. Every thumbnail render, page rotation, range split, and page-number stamp happens locally in your device&apos;s memory with zero server uploads and zero account sign-ups.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Zero Data Collection
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Your documents are never transmitted to or stored on any backend database or cloud bucket.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2">
          <Cpu className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Open Web Standards
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Powered locally by PDF.js Web Workers for crisp thumbnails, pdf-lib for structural edits, and JSZip for archive exports.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2">
          <Globe className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Accessible Everywhere
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Free to use on desktop and tablet browsers with full light and dark theme support and no usage caps.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Questions or feedback
        </h2>
        <p>
          If you encounter a compatibility issue with a specific PDF or want to suggest a workflow improvement, please reach out through our{' '}
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="text-indigo-600 dark:text-indigo-400 font-medium underline underline-offset-2 hover:text-indigo-700 dark:hover:text-indigo-300"
          >
            Contact Us
          </button>{' '}
          page.
        </p>
      </section>
    </StaticPageLayout>
  );
}
