import { useState, type DragEvent } from 'react';
import { FileUp, Layers, Scissors, ShieldCheck, Stamp } from 'lucide-react';

interface DropZoneProps {
  onFilesDropped: (files: FileList | File[]) => void;
  onSelectClick: () => void;
  isLoading: boolean;
  loadingProgress: { fileName: string; rendered: number; total: number } | null;
}

export function DropZone({
  onFilesDropped,
  onSelectClick,
  isLoading,
  loadingProgress,
}: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      onFilesDropped(e.dataTransfer.files);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 rounded-md px-3 py-1.5 mb-5">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>100% Private — Your files never leave your browser.</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance] mb-3">
          Merge, reorder, and split PDF pages with zero uploads
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Drop one or multiple PDFs to inspect crisp page thumbnails, rotate or duplicate sheets, extract custom ranges, and stamp page numbers entirely inside your browser.
        </p>
      </div>

      {/* Main Drag & Drop Surface */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => {
          if (!isLoading) onSelectClick();
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isLoading) {
            e.preventDefault();
            onSelectClick();
          }
        }}
        className={`relative rounded-xl border-2 border-dashed transition-all duration-150 cursor-pointer px-6 py-14 sm:py-20 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
          isDragOver
            ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/30'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50/60 dark:hover:bg-slate-900/80'
        }`}
      >
        {isLoading && loadingProgress ? (
          <div className="max-w-sm mx-auto space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="w-11 h-11 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <FileUp className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                Rendering {loadingProgress.fileName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-1">
                Page {loadingProgress.rendered} of {loadingProgress.total || '?'}
              </p>
            </div>
            <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-150"
                style={{
                  width:
                    loadingProgress.total > 0
                      ? `${Math.round((loadingProgress.rendered / loadingProgress.total) * 100)}%`
                      : '25%',
                }}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <FileUp className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {isDragOver ? 'Release to load PDF files' : 'Drag and drop PDF files here'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Or click anywhere in this box to choose one or multiple <span className="font-mono">.pdf</span> files
              </p>
            </div>
            <div className="pt-1">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-xs font-semibold text-white transition-colors">
                Choose PDF Files
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Clean 3-column Workflow Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>01. Visual Reordering</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Drag pages across multiple merged documents, rotate 90° left or right, duplicate sheets, or undo accidental deletes.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Scissors className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>02. Smart Range Splitting</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Select odd, even, or custom ranges like <span className="font-mono">1-3, 5, 8-12</span> and export as one PDF or a bundled ZIP.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Stamp className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>03. Custom Page Stamps</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Stamp clean page numbers like &ldquo;Page 1 of 10&rdquo; with customizable position, font size, and starting index.
          </p>
        </div>
      </div>
    </div>
  );
}
