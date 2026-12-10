import {
  Download,
  FileArchive,
  FileCheck2,
  Files,
  Layers,
  Loader2,
  Stamp,
} from 'lucide-react';
import type {
  ExportMode,
  RangeParseResult,
  StampFormat,
  StampPosition,
  StampSettings,
} from '../types/pdf';
import { formatBytes, formatStampLabel } from '../utils/pdfEngine';

interface ExportSidebarProps {
  exportMode: ExportMode;
  onExportModeChange: (mode: ExportMode) => void;
  stamp: StampSettings;
  onStampChange: (next: StampSettings) => void;
  filename: string;
  onFilenameChange: (name: string) => void;
  totalPages: number;
  selectedCount: number;
  rangeResult: RangeParseResult;
  estimatedBytes: number;
  isExporting: boolean;
  exportProgress: { percent: number; label: string } | null;
  onExport: () => void;
}

const STAMP_POSITIONS: { value: StampPosition; label: string }[] = [
  { value: 'top-left', label: 'TL' },
  { value: 'top-center', label: 'TC' },
  { value: 'top-right', label: 'TR' },
  { value: 'bottom-left', label: 'BL' },
  { value: 'bottom-center', label: 'BC' },
  { value: 'bottom-right', label: 'BR' },
];

export function ExportSidebar({
  exportMode,
  onExportModeChange,
  stamp,
  onStampChange,
  filename,
  onFilenameChange,
  totalPages,
  selectedCount,
  rangeResult,
  estimatedBytes,
  isExporting,
  exportProgress,
  onExport,
}: ExportSidebarProps) {
  const isZip = exportMode === 'split-each' || exportMode === 'split-ranges';
  const ext = isZip ? '.zip' : '.pdf';

  const outputPageCount = (() => {
    if (exportMode === 'merge' || exportMode === 'split-each') return totalPages;
    if (exportMode === 'extract-selected') return selectedCount;
    if (exportMode === 'split-ranges') return rangeResult.indices.length;
    return totalPages;
  })();

  const canExport = (() => {
    if (isExporting || totalPages === 0) return false;
    if (exportMode === 'extract-selected' && selectedCount === 0) return false;
    if (
      exportMode === 'split-ranges' &&
      (Boolean(rangeResult.error) || rangeResult.groups.length === 0)
    ) {
      return false;
    }
    return true;
  })();

  const previewText = formatStampLabel(
    stamp.format,
    0,
    Math.max(1, outputPageCount || totalPages),
    stamp.startNumber
  );

  const modes: {
    id: ExportMode;
    title: string;
    desc: string;
    icon: typeof Layers;
  }[] = [
    {
      id: 'merge',
      title: 'Merge All Pages',
      desc: `Combine all ${totalPages} pages into one PDF`,
      icon: Layers,
    },
    {
      id: 'extract-selected',
      title: 'Extract Selected',
      desc:
        selectedCount > 0
          ? `Export ${selectedCount} checked ${selectedCount === 1 ? 'page' : 'pages'} as PDF`
          : 'Select at least 1 page to extract',
      icon: FileCheck2,
    },
    {
      id: 'split-each',
      title: 'Split Every Page',
      desc: `${totalPages} separate PDFs inside a ZIP`,
      icon: Files,
    },
    {
      id: 'split-ranges',
      title: 'Split by Ranges',
      desc:
        rangeResult.groups.length > 0 && !rangeResult.error
          ? `${rangeResult.groups.length} range PDFs inside a ZIP`
          : 'Uses Page Range input (e.g. 1-3, 4-6)',
      icon: FileArchive,
    },
  ];

  return (
    <aside className="w-full lg:w-[340px] xl:w-[360px] shrink-0">
      <div className="lg:sticky lg:top-20 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-5">
        {/* Section 1: Export Mode */}
        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Export Mode
          </h2>
          <div className="space-y-1.5">
            {modes.map((m) => {
              const Icon = m.icon;
              const active = exportMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onExportModeChange(m.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-md border transition-colors flex items-start gap-2.5 ${
                    active
                      ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/35'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      active
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-semibold ${
                        active
                          ? 'text-indigo-950 dark:text-indigo-100'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {m.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {m.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Page Number Stamps */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Stamp className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Page Numbers
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={stamp.enabled}
              aria-label="Stamp page numbers"
              onClick={() =>
                onStampChange({ ...stamp, enabled: !stamp.enabled })
              }
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                stamp.enabled
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                  stamp.enabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {stamp.enabled && (
            <div className="space-y-3 pt-1">
              {/* Format */}
              <div className="space-y-1">
                <label
                  htmlFor="stamp-format"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Label Format
                </label>
                <select
                  id="stamp-format"
                  value={stamp.format}
                  onChange={(e) =>
                    onStampChange({
                      ...stamp,
                      format: e.target.value as StampFormat,
                    })
                  }
                  className="w-full h-8 px-2.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                >
                  <option value="page-x-of-y">Page 1 of 10</option>
                  <option value="x-slash-y">1 / 10</option>
                  <option value="page-x">Page 1</option>
                  <option value="x-only">1</option>
                </select>
              </div>

              {/* Position 3x2 Alignment Grid */}
              <div className="space-y-1">
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Position
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {STAMP_POSITIONS.map((pos) => {
                    const active = stamp.position === pos.value;
                    return (
                      <button
                        key={pos.value}
                        type="button"
                        onClick={() =>
                          onStampChange({ ...stamp, position: pos.value })
                        }
                        className={`h-7 text-[11px] font-medium rounded border transition-colors ${
                          active
                            ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {pos.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Size & Starting Number */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label
                    htmlFor="stamp-font-size"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Font Size (pt)
                  </label>
                  <input
                    id="stamp-font-size"
                    type="number"
                    min={6}
                    max={28}
                    value={stamp.fontSize}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      onStampChange({
                        ...stamp,
                        fontSize: Number.isFinite(val) ? val : 10,
                      });
                    }}
                    className="w-full h-8 px-2.5 text-xs font-mono tabular-nums rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="stamp-start-num"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Start Page #
                  </label>
                  <input
                    id="stamp-start-num"
                    type="number"
                    min={1}
                    max={9999}
                    value={stamp.startNumber}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      onStampChange({
                        ...stamp,
                        startNumber: Number.isFinite(val) && val >= 1 ? val : 1,
                      });
                    }}
                    className="w-full h-8 px-2.5 text-xs font-mono tabular-nums rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between pt-0.5">
                <span>First page stamp:</span>
                <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                  {previewText}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Filename & Summary */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="space-y-1">
            <label
              htmlFor="output-filename"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Output Filename
            </label>
            <div className="flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 overflow-hidden focus-within:border-indigo-600 dark:focus-within:border-indigo-400">
              <input
                id="output-filename"
                type="text"
                value={filename}
                onChange={(e) => onFilenameChange(e.target.value)}
                placeholder="merged-document"
                className="flex-1 min-w-0 h-8 px-2.5 text-xs bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
              />
              <span className="px-2.5 h-8 inline-flex items-center text-[11px] font-mono text-slate-500 dark:text-slate-400 border-l border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 shrink-0">
                {ext}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span>Pages in output</span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {outputPageCount}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span>Estimated size</span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                ~{formatBytes(estimatedBytes)}
              </span>
            </div>
          </div>

          {/* Progress Bar while exporting */}
          {isExporting && exportProgress && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                <span className="truncate">{exportProgress.label}</span>
                <span className="font-mono tabular-nums shrink-0 ml-2">
                  {exportProgress.percent}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-150"
                  style={{ width: `${exportProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onExport}
            disabled={!canExport}
            className="w-full h-10 px-4 inline-flex items-center justify-center gap-2 rounded-md bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 disabled:opacity-45 disabled:pointer-events-none text-xs font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating {isZip ? 'ZIP' : 'PDF'}...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>
                  {isZip ? 'Download ZIP Archive' : 'Download PDF'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
