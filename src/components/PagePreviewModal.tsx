import { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import type { PageItem, SourcePdf, StampSettings } from '../types/pdf';
import { formatDimensions, formatStampLabel } from '../utils/pdfEngine';

interface PagePreviewModalProps {
  page: PageItem | null;
  pageIndex: number;
  totalPages: number;
  source?: SourcePdf;
  stamp: StampSettings;
  onClose: () => void;
  onNavigate: (direction: -1 | 1) => void;
  onRotate: (id: string, delta: number) => void;
}

export function PagePreviewModal({
  page,
  pageIndex,
  totalPages,
  source,
  stamp,
  onClose,
  onNavigate,
  onRotate,
}: PagePreviewModalProps) {
  useEffect(() => {
    if (!page) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onNavigate(-1);
      else if (e.key === 'ArrowRight') onNavigate(1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [page, onClose, onNavigate]);

  if (!page) return null;

  const stampPreview = stamp.enabled
    ? formatStampLabel(stamp.format, pageIndex, totalPages, stamp.startNumber)
    : null;

  const stampPositionClass = (() => {
    switch (stamp.position) {
      case 'bottom-left':
        return 'bottom-3 left-3 text-left';
      case 'bottom-right':
        return 'bottom-3 right-3 text-right';
      case 'top-center':
        return 'top-3 left-1/2 -translate-x-1/2 text-center';
      case 'top-left':
        return 'top-3 left-3 text-left';
      case 'top-right':
        return 'top-3 right-3 text-right';
      case 'bottom-center':
      default:
        return 'bottom-3 left-1/2 -translate-x-1/2 text-center';
    }
  })();

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="min-w-0 flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              Page {pageIndex + 1} of {totalPages}
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-600 dark:text-slate-300 truncate">
              {source?.name} (orig. p.{page.originalPageNumber})
            </span>
            <span aria-hidden="true" className="text-slate-400 hidden sm:inline">
              ·
            </span>
            <span className="font-mono text-slate-500 dark:text-slate-400 hidden sm:inline tabular-nums">
              {formatDimensions(page.widthPt, page.heightPt, page.rotation)}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onRotate(page.id, -90)}
              title="Rotate left"
              className="h-8 w-8 rounded inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onRotate(page.id, 90)}
              title="Rotate right"
              className="h-8 w-8 rounded inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="h-8 w-8 rounded inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canvas Stage */}
        <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-6 flex items-center justify-center overflow-auto min-h-[360px]">
          <div className="relative aspect-square w-full max-w-[480px] flex items-center justify-center">
            <img
              src={page.thumbnailUrl}
              alt={`Page ${pageIndex + 1} preview`}
              className="max-w-full max-h-full object-contain shadow-md bg-white transition-transform duration-150"
              style={{ transform: `rotate(${page.rotation}deg)` }}
            />
            {stampPreview && (
              <div
                className={`absolute px-2 py-0.5 rounded bg-white/95 dark:bg-slate-900/95 border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 tabular-nums shadow-xs ${stampPositionClass}`}
              >
                {stampPreview}
              </div>
            )}
          </div>
        </div>

        {/* Footer Nav */}
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            disabled={pageIndex <= 0}
            className="h-8 px-3 inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Use arrow keys to step · Esc to close
          </span>
          <button
            type="button"
            onClick={() => onNavigate(1)}
            disabled={pageIndex >= totalPages - 1}
            className="h-8 px-3 inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
