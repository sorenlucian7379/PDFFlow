import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface StaticPageLayoutProps {
  title: string;
  subtitle: string;
  lastUpdated?: string;
  onBackToTool: () => void;
  children: ReactNode;
}

export function StaticPageLayout({
  title,
  subtitle,
  lastUpdated,
  onBackToTool,
  children,
}: StaticPageLayoutProps) {
  return (
    <article className="max-w-3xl mx-auto py-8 sm:py-12">
      <div className="mb-6">
        <button
          type="button"
          onClick={onBackToTool}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tool</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-8">
        <header className="space-y-2.5 pb-6 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            {subtitle}
          </p>
          {lastUpdated && (
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              Last updated: {lastUpdated}
            </p>
          )}
        </header>

        <div className="space-y-7 text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
          {children}
        </div>

        <footer className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToTool}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-xs font-semibold text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Tool</span>
          </button>
        </footer>
      </div>
    </article>
  );
}
