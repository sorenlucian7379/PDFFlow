import type { DragEvent, MouseEvent } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  Eye,
  GripVertical,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import type { PageItem, SourcePdf, StampSettings, ZoomLevel } from '../types/pdf';
import { formatDimensions, formatStampLabel } from '../utils/pdfEngine';

interface PageCardProps {
  page: PageItem;
  index: number;
  totalPages: number;
  source?: SourcePdf;
  zoom: ZoomLevel;
  stamp: StampSettings;
  isDragging: boolean;
  dropSide: 'before' | 'after' | null;
  onToggleSelect: (id: string, shiftKey: boolean) => void;
  onRotate: (id: string, delta: number) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onPreview: (id: string) => void;
  onDragStart: (e: DragEvent<HTMLDivElement>, id: string) => void;
  onDragOver: (e: DragEvent<HTMLDivElement>, id: string) => void;
  onDrop: (e: DragEvent<HTMLDivElement>, id: string) => void;
  onDragEnd: () => void;
}

export function PageCard({
  page,
  index,
  totalPages,
  source,
  zoom,
  stamp,
  isDragging,
  dropSide,
  onToggleSelect,
  onRotate,
  onDuplicate,
  onDelete,
  onPreview,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: PageCardProps) {
  const stagePadding = zoom === 'small' ? 'p-2.5' : zoom === 'medium' ? 'p-3.5' : 'p-4';
  const dimText = formatDimensions(page.widthPt, page.heightPt, page.rotation);

  const stampPreview = stamp.enabled
    ? formatStampLabel(stamp.format, index, totalPages, stamp.startNumber)
    : null;

  const stampPositionClass = (() => {
    switch (stamp.position) {
      case 'bottom-left':
        return 'bottom-1.5 left-2 text-left';
      case 'bottom-right':
        return 'bottom-1.5 right-2 text-right';
      case 'top-center':
        return 'top-1.5 left-1/2 -translate-x-1/2 text-center';
      case 'top-left':
        return 'top-1.5 left-2 text-left';
      case 'top-right':
        return 'top-1.5 right-2 text-right';
      case 'bottom-center':
      default:
        return 'bottom-1.5 left-1/2 -translate-x-1/2 text-center';
    }
  })();

  const handleCheckboxClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onToggleSelect(page.id, e.shiftKey);
  };

  return (
    <motion.div
      layout="position"
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      draggable
      onDragStart={(e) => onDragStart(e as unknown as DragEvent<HTMLDivElement>, page.id)}
      onDragOver={(e) => onDragOver(e as unknown as DragEvent<HTMLDivElement>, page.id)}
      onDrop={(e) => onDrop(e as unknown as DragEvent<HTMLDivElement>, page.id)}
      onDragEnd={onDragEnd}
      className={`group relative flex flex-col rounded-lg border transition-colors select-none ${
        isDragging ? 'opacity-40 scale-[0.98]' : 'opacity-100'
      } ${
        page.selected
          ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/25 ring-1 ring-indigo-600/30 dark:ring-indigo-400/30'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      {/* Insertion Drop Indicators */}
      {dropSide === 'before' && (
        <div
          aria-hidden="true"
          className="absolute -left-2 top-2 bottom-2 w-1 rounded-full bg-indigo-600 dark:bg-indigo-400 z-20 pointer-events-none"
        />
      )}
      {dropSide === 'after' && (
        <div
          aria-hidden="true"
          className="absolute -right-2 top-2 bottom-2 w-1 rounded-full bg-indigo-600 dark:bg-indigo-400 z-20 pointer-events-none"
        />
      )}

      {/* Top Overlay Controls Bar */}
      <div className="flex items-center justify-between px-2.5 pt-2.5 pb-1">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCheckboxClick}
            aria-pressed={page.selected}
            aria-label={`Select page ${index + 1}`}
            className={`w-5 h-5 rounded border flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              page.selected
                ? 'bg-indigo-600 border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500 text-white'
                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-indigo-500 dark:hover:border-indigo-400 text-transparent'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>

          <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
            #{index + 1}
          </span>
        </div>

        <div className="flex items-center gap-0.5 text-slate-400 dark:text-slate-500">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(page.id);
            }}
            title="Inspect page"
            aria-label={`Inspect page ${index + 1}`}
            className="w-6 h-6 rounded inline-flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <span
            title="Drag to reorder"
            className="w-6 h-6 inline-flex items-center justify-center cursor-grab active:cursor-grabbing text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* Square Stage ensures 0/90/180/270 rotations never clip */}
      <div
        onClick={(e) => onToggleSelect(page.id, e.shiftKey)}
        className={`relative cursor-pointer ${stagePadding}`}
      >
        <div className="relative aspect-square w-full rounded bg-slate-100/80 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800/80 flex items-center justify-center overflow-hidden p-2">
          <img
            src={page.thumbnailUrl}
            alt={`Page ${index + 1} from ${source?.name ?? 'PDF'}`}
            draggable={false}
            className="max-w-full max-h-full object-contain shadow-sm bg-white transition-transform duration-150 ease-out"
            style={{
              transform: `rotate(${page.rotation}deg)`,
            }}
          />

          {/* Live Page Number Stamp Preview */}
          {stampPreview && (
            <div
              className={`absolute pointer-events-none px-1.5 py-0.5 rounded bg-white/90 dark:bg-slate-900/90 border border-slate-300/70 dark:border-slate-700/70 text-[10px] font-medium text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap shadow-xs ${stampPositionClass}`}
            >
              {stampPreview}
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Row */}
      <div className="px-2.5 pb-1.5 flex items-center justify-between gap-1">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRotate(page.id, -90);
            }}
            title="Rotate 90° left"
            aria-label={`Rotate page ${index + 1} left`}
            className="h-7 w-7 rounded inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRotate(page.id, 90);
            }}
            title="Rotate 90° right"
            aria-label={`Rotate page ${index + 1} right`}
            className="h-7 w-7 rounded inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate(page.id);
            }}
            title="Duplicate page"
            aria-label={`Duplicate page ${index + 1}`}
            className="h-7 w-7 rounded inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(page.id);
          }}
          title="Remove page"
          aria-label={`Remove page ${index + 1}`}
          className="h-7 w-7 rounded inline-flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors focus-visible:outline-2 focus-visible:outline-rose-600"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Footer Metadata (Zero-Pill, Unboxed) */}
      <div className="px-2.5 pb-2.5 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 space-y-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-[2px] shrink-0"
            style={{ backgroundColor: source?.color ?? '#4F46E5' }}
          />
          <span
            title={source?.name}
            className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate"
          >
            {source?.name ?? 'PDF'}
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0 tabular-nums">
            · p.{page.originalPageNumber}
          </span>
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          <span className="truncate">{dimText}</span>
          {page.rotation !== 0 && (
            <span className="text-indigo-600 dark:text-indigo-400 font-semibold shrink-0 ml-1">
              {page.rotation}°
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
