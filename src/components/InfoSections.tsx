import { useState } from 'react';
import {
  ChevronDown,
  FileArchive,
  Infinity as InfinityIcon,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'security',
    question: 'Are my PDF files ever uploaded to a server?',
    answer:
      'No. FolioPDF runs 100% inside your web browser using JavaScript and Web Workers. Your files stay in your device memory, are never transmitted over the network, and are cleared automatically as soon as you reset the workspace or close the tab.',
  },
  {
    id: 'formats',
    question: 'Which PDF files and sizes are supported?',
    answer:
      'Standard unencrypted PDF documents of any page count are supported. Password-protected or encrypted PDFs are detected immediately with a clear notice so you can unlock them locally before importing. Processing capacity depends only on your device memory.',
  },
  {
    id: 'browsers',
    question: 'Which browsers and devices work best?',
    answer:
      'FolioPDF works on all modern desktop and tablet browsers including Google Chrome, Mozilla Firefox, Apple Safari, and Microsoft Edge. Because everything runs locally on the client, it also works smoothly on static hosts and low-bandwidth connections once loaded.',
  },
  {
    id: 'stamping',
    question: 'How does the page number stamping work on rotated pages?',
    answer:
      'Before exporting, you can toggle Page Numbers on and choose the format (such as "Page 1 of 10"), placement (6 top/bottom alignment positions), font size, and starting number. FolioPDF automatically accounts for both original PDF page rotation and any 90°/180°/270° rotations you apply so stamps always appear upright.',
  },
  {
    id: 'splitting',
    question: 'Can I split one PDF into multiple files at once?',
    answer:
      'Yes. In the Export panel you can choose "Split Every Page" to export every sheet as its own PDF inside a single ZIP archive, or choose "Split by Ranges" with an input like 1-3, 4-8, 9-12 to bundle each range into its own PDF inside a ZIP.',
  },
  {
    id: 'undo',
    question: 'Does editing modify my original PDF file on disk?',
    answer:
      'Never. Your original files remain untouched on your computer or tablet. All reordering, rotations, duplications, and deletions happen in a temporary workspace with multi-step Undo (Ctrl/Cmd + Z), and your output is saved only when you download a new file.',
  },
];

export function InfoSections() {
  const [openFaqId, setOpenFaqId] = useState<string | null>('security');

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-16 pt-12 pb-12">
      {/* Section 1: Step-by-step How to Use */}
      <section
        id="how-it-works"
        className="scroll-mt-20 space-y-6 pt-8 border-t border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            How to merge, organize, and split PDFs
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Three straightforward steps from raw documents to a clean, ready-to-share PDF or ZIP archive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 transition-colors hover:border-slate-300 dark:hover:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                Step 01
              </span>
              <Layers className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Drop or select your PDFs
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Add one or multiple PDF files at once. Each page renders locally as a sharp visual thumbnail color-coded to its source document.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 transition-colors hover:border-slate-300 dark:hover:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                Step 02
              </span>
              <SlidersHorizontal className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Reorder, rotate &amp; select
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Drag cards to rearrange pages across files, rotate sideways scans, duplicate sheets, or select odd, even, or custom ranges like{' '}
              <span className="font-mono">1-3, 5</span>.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 transition-colors hover:border-slate-300 dark:hover:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                Step 03
              </span>
              <FileArchive className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Stamp &amp; download locally
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Optionally add custom page numbers, pick single-PDF merge or multi-file ZIP split, set your filename, and download immediately.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Why Use This Tool? Asymmetric Bento Grid */}
      <section className="space-y-6 pt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            Why use FolioPDF?
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Built as a dependable, privacy-respecting workspace for contracts, lecture notes, invoices, and scanned archives.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Marquee Card: 100% Client-Side Privacy (2 columns) */}
          <div className="md:col-span-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="w-9 h-9 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                100% Client-Side Privacy (No File Uploads)
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Traditional PDF tools upload your sensitive tax forms, IDs, and legal contracts to remote servers. FolioPDF performs rendering via PDF.js and document assembly via pdf-lib entirely inside your browser memory—zero bytes ever leave your computer.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>Zero server storage</span>
              <span aria-hidden="true">·</span>
              <span>No account tracking</span>
              <span aria-hidden="true">·</span>
              <span>Works offline once loaded</span>
            </div>
          </div>

          {/* Fast Processing (1 column) */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2.5">
            <div className="w-9 h-9 rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Fast Local Processing
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              No upload queues or waiting on remote worker servers. Pages render smoothly in a dedicated Web Worker and export in seconds.
            </p>
          </div>

          {/* Free & Unlimited Use (1 column) */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2.5">
            <div className="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center">
              <InfinityIcon className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Free &amp; Unlimited Use
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              No daily task caps, no watermarks, and no paywalled page limits. Merge or split as many documents as you need without signing up.
            </p>
          </div>

          {/* Precision Stamping & ZIP Splits (2 columns) */}
          <div className="md:col-span-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Built for Real Document Workflows
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Switch between merging entire packets, extracting checked pages, splitting every sheet into a ZIP archive, or dividing chapters by custom page ranges—complete with live page-number stamp previews and Shift+Click range selection.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>Ctrl/Cmd+Z Undo</span>
              <span aria-hidden="true">·</span>
              <span>Shift+Click Span Select</span>
              <span aria-hidden="true">·</span>
              <span>6-Point Stamp Alignment</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Interactive FAQ Accordion */}
      <section
        id="faq"
        className="scroll-mt-20 space-y-6 pt-8 border-t border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            Frequently asked questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Details on local browser security, supported PDF files, and export behavior.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openFaqId === item.id;
            const panelId = `faq-panel-${item.id}`;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleFaq(item.id)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="px-5 pb-4 pt-0.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
