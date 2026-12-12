import {
  CheckSquare,
  RotateCcw,
  RotateCw,
  Scissors,
  Square,
  Trash2,
  Undo2,
  XCircle,
} from 'lucide-react';
import type { RangeParseResult, ZoomLevel } from '../types/pdf';

interface WorkspaceToolbarProps {
  totalPages: number;
  selectedCount: number;
  canUndo: boolean;
  zoom: ZoomLevel;
  rangeInput: string;
  rangeResult: RangeParseResult;
  onUndo: () => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onSelectOdd: () => void;
  onSelectEven: () => void;
  onInvertSelection: () => void;
  onBulkRotate: (delta: number) => void;
  onDeleteSelected: () => void;
  onZoomChange: (zoom: ZoomLevel) => void;
  onRangeInputChange: (value: string) => void;
  onApplyRangeSelect: () => void;
  onKeepOnlyRange: () => void;
  onResetWorkspace: () => void;
}

export function WorkspaceToolbar({
  totalPages,
  selectedCount,
  canUndo,
  zoom,
  rangeInput,
  rangeResult,
  onUndo,
  onSelectAll,
  onDeselectAll,
  onSelectOdd,
  onSelectEven,
  onInvertSelection,
  onBulkRotate,
  onDeleteSelected,
  onZoomChange,
  onRangeInputChange,
  onApplyRangeSelect,
  onKeepOnlyRange,
  onResetWorkspace,
}: WorkspaceToolbarProps) {
  const hasSelection = selectedCount > 0;
  const hasValidRange = !rangeResult.error && rangeResult.indices.length > 0;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
      {/* Row 1: Selection Tools, Bulk Actions, Undo & Zoom */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Selection Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-0.5">
            <button
              type="button"
              onClick={onSelectAll}
              className="px-2.5 py-1 text-xs font-medium rounded text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={onDeselectAll}
              disabled={!hasSelection}
              className="px-2.5 py-1 text-xs font-medium rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              Deselect
            </button>
            <button
              type="button"
              onClick={onSelectOdd}
              className="px-2.5 py-1 text-xs font-medium rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Odd
            </button>
            <button
              type="button"
              onClick={onSelectEven}
              className="px-2.5 py-1 text-xs font-medium rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Even
            </button>
            <button
              type="button"
              onClick={onInvertSelection}
              className="px-2.5 py-1 text-xs font-medium rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Invert
            </button>
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums px-1.5 inline-flex items-center gap-1.5 whitespace-nowrap">
            {hasSelection ? (
              <CheckSquare className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <Square className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>
              {selectedCount} of {totalPages} selected
            </span>
          </span>
        </div>

        {/* Bulk Rotate, Delete, Undo & Zoom */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => onBulkRotate(-90)}
              title={hasSelection ? 'Rotate selected pages left' : 'Rotate all pages left'}
              className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {hasSelection ? 'Rotate Left' : 'Rotate All Left'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onBulkRotate(90)}
              title={hasSelection ? 'Rotate selected pages right' : 'Rotate all pages right'}
              className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {hasSelection ? 'Rotate Right' : 'Rotate All Right'}
              </span>
            </button>
          </div>

          {hasSelection && (
            <button
              type="button"
              onClick={onDeleteSelected}
              title="Delete selected pages (Delete key)"
              className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/50 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="tabular-nums">Delete ({selectedCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo last change (Ctrl/Cmd + Z)"
            className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={onResetWorkspace}
            title="Clear all PDFs and start over"
            className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 dark:hover:border-rose-900/70 transition-colors whitespace-nowrap"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          {/* Zoom Segmented Control */}
          <div
            role="group"
            aria-label="Thumbnail size"
            className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-0.5"
          >
            {(['small', 'medium', 'large'] as ZoomLevel[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => onZoomChange(level)}
                className={`px-2.5 py-1 text-xs font-medium rounded capitalize transition-colors whitespace-nowrap ${
                  zoom === level
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Range Input Extractor */}
      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
        <label
          htmlFor="range-extractor-input"
          className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap"
        >
          Page Range:
        </label>
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <input
            id="range-extractor-input"
            type="text"
            value={rangeInput}
            onChange={(e) => onRangeInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && hasValidRange) {
                e.preventDefault();
                onApplyRangeSelect();
              }
            }}
            placeholder="e.g. 1-3, 5, 8-12"
            className="w-full h-8 px-2.5 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
          />
        </div>

        <button
          type="button"
          onClick={onApplyRangeSelect}
          disabled={!hasValidRange}
          className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
        >
          Select Range
        </button>

        <button
          type="button"
          onClick={onKeepOnlyRange}
          disabled={!hasValidRange}
          title="Remove all pages outside this range (undoable)"
          className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
        >
          <Scissors className="w-3.5 h-3.5" />
          <span>Keep Only Range</span>
        </button>

        {rangeResult.error ? (
          <span className="text-xs text-rose-600 dark:text-rose-400">
            {rangeResult.error}
          </span>
        ) : hasValidRange ? (
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Matches {rangeResult.indices.length}{' '}
            {rangeResult.indices.length === 1 ? 'page' : 'pages'} ({rangeResult.groups.length}{' '}
            {rangeResult.groups.length === 1 ? 'group' : 'groups'})
          </span>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:inline">
            Tip: Shift+Click cards for range selection, or drag cards to reorder
          </span>
        )}
      </div>
    </div>
  );
}
