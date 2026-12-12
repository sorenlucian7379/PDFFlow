import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import type {
  LoadErrorItem,
  PageItem,
  RangeParseResult,
  SourcePdf,
  StampFormat,
  StampSettings,
} from '../types/pdf';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function stripLeadingBytesBeforePdfHeader(bytes: Uint8Array): Uint8Array {
  const limit = Math.min(bytes.byteLength, 1024);
  // Look for "%PDF-" (0x25, 0x50, 0x44, 0x46, 0x2D)
  for (let i = 0; i <= limit - 5; i++) {
    if (
      bytes[i] === 0x25 &&
      bytes[i + 1] === 0x50 &&
      bytes[i + 2] === 0x44 &&
      bytes[i + 3] === 0x46 &&
      bytes[i + 4] === 0x2d
    ) {
      return i === 0 ? bytes : bytes.slice(i);
    }
  }
  return bytes;
}

async function openPdfJsWithFallback(bytes: Uint8Array): Promise<{
  loadingTask: pdfjsLib.PDFDocumentLoadingTask;
  pdfDoc: pdfjsLib.PDFDocumentProxy;
}> {
  const createTask = (disableWorkerRendering = false) =>
    pdfjsLib.getDocument({
      data: bytes.slice(), // Pass a copy so worker transfer never detaches our master Uint8Array
      verbosity: 0,
      disableWorkerRendering,
    });

  let loadingTask = createTask(false);
  try {
    const pdfDoc = await loadingTask.promise;
    return { loadingTask, pdfDoc };
  } catch (err) {
    const errName =
      err && typeof err === 'object' && 'name' in err ? String(err.name) : '';
    const errMsg = err instanceof Error ? err.message : String(err);

    // Never swallow real password or invalid PDF errors as worker issues
    if (
      errName === 'PasswordException' ||
      errName === 'InvalidPDFException' ||
      errMsg.toLowerCase().includes('password') ||
      errMsg.toLowerCase().includes('invalid pdf')
    ) {
      throw err;
    }

    // Fallback: register legacy worker directly on globalThis for environments that block module workers
    try {
      await loadingTask.destroy();
    } catch {
      // Ignore cleanup error
    }

    const globalScope = globalThis as Record<string, unknown>;
    if (!globalScope.pdfjsWorker) {
      const workerMod = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs');
      globalScope.pdfjsWorker = workerMod;
      if (workerMod?.WorkerMessageHandler) {
        Object.defineProperty(pdfjsLib.PDFWorker, '_setupFakeWorkerGlobal', {
          value: Promise.resolve(workerMod.WorkerMessageHandler),
          configurable: true,
        });
      }
    }

    loadingTask = createTask(true);
    const pdfDoc = await loadingTask.promise;
    return { loadingTask, pdfDoc };
  }
}

export const SOURCE_COLORS = [
  '#4F46E5', // Indigo
  '#059669', // Emerald
  '#D97706', // Amber
  '#E11D48', // Rose
  '#0284C7', // Sky
  '#7C3AED', // Violet
  '#0D9488', // Teal
  '#EA580C', // Orange
];

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, exp);
  return `${val < 10 && exp > 0 ? val.toFixed(1) : Math.round(val)} ${units[exp]}`;
}

export function formatDimensions(
  widthPt: number,
  heightPt: number,
  addedRotation: number
): string {
  const swap = ((addedRotation % 180) + 180) % 180 !== 0;
  const wPt = swap ? heightPt : widthPt;
  const hPt = swap ? widthPt : heightPt;

  const wMm = Math.round((wPt * 25.4) / 72);
  const hMm = Math.round((hPt * 25.4) / 72);

  // Identify common paper sizes (within 3mm tolerance)
  const isClose = (a: number, b: number, c: number, d: number) =>
    (Math.abs(a - c) <= 3 && Math.abs(b - d) <= 3) ||
    (Math.abs(a - d) <= 3 && Math.abs(b - c) <= 3);

  let paperLabel = '';
  if (isClose(wMm, hMm, 210, 297)) paperLabel = 'A4';
  else if (isClose(wMm, hMm, 216, 279)) paperLabel = 'Letter';
  else if (isClose(wMm, hMm, 216, 356)) paperLabel = 'Legal';
  else if (isClose(wMm, hMm, 297, 420)) paperLabel = 'A3';
  else if (isClose(wMm, hMm, 148, 210)) paperLabel = 'A5';

  return paperLabel ? `${wMm} × ${hMm} mm (${paperLabel})` : `${wMm} × ${hMm} mm`;
}

export function formatStampLabel(
  format: StampFormat,
  indexInOutput: number,
  totalOutputCount: number,
  startNumber: number
): string {
  const safeStart = Number.isFinite(startNumber) && startNumber >= 1 ? Math.floor(startNumber) : 1;
  const n = safeStart + indexInOutput;
  const total = safeStart + totalOutputCount - 1;

  switch (format) {
    case 'page-x-of-y':
      return `Page ${n} of ${total}`;
    case 'x-slash-y':
      return `${n} / ${total}`;
    case 'x-only':
      return `${n}`;
    case 'page-x':
      return `Page ${n}`;
    default:
      return `Page ${n} of ${total}`;
  }
}

export async function loadPdfFile(
  file: File,
  colorIndex: number,
  onProgress?: (rendered: number, total: number) => void
): Promise<{ source: SourcePdf; pages: PageItem[] } | { error: LoadErrorItem }> {
  const isPdfMime = file.type === 'application/pdf';
  const isPdfExt = file.name.toLowerCase().endsWith('.pdf');
  if (!isPdfMime && !isPdfExt) {
    return {
      error: {
        id: createId('err'),
        fileName: file.name,
        reason: 'invalid-type',
        message: 'Only .pdf files are supported.',
      },
    };
  }

  let rawBytes: Uint8Array;
  try {
    const buffer = await file.arrayBuffer();
    rawBytes = new Uint8Array(buffer);
    if (rawBytes.byteLength < 5) {
      throw new Error('Empty or truncated PDF file.');
    }
  } catch {
    return {
      error: {
        id: createId('err'),
        fileName: file.name,
        reason: 'corrupted',
        message: 'Could not read file bytes. The file may be corrupted.',
      },
    };
  }

  const bytes = stripLeadingBytesBeforePdfHeader(rawBytes);

  let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
  let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null;
  try {
    const opened = await openPdfJsWithFallback(bytes);
    loadingTask = opened.loadingTask;
    pdfDoc = opened.pdfDoc;

    const totalPages = pdfDoc.numPages;
    if (totalPages === 0) {
      return {
        error: {
          id: createId('err'),
          fileName: file.name,
          reason: 'corrupted',
          message: 'This PDF contains zero pages.',
        },
      };
    }

    // Verify pdf-lib compatibility (catches owner-encrypted PDFs that disallow editing)
    try {
      await PDFDocument.load(bytes, {
        ignoreEncryption: false,
        updateMetadata: false,
      });
    } catch (libErr) {
      const libMsg = libErr instanceof Error ? libErr.message : String(libErr);
      const lower = libMsg.toLowerCase();
      if (lower.includes('encrypt') || lower.includes('password')) {
        return {
          error: {
            id: createId('err'),
            fileName: file.name,
            reason: 'password',
            message:
              'This PDF is password-protected or has encryption restrictions enabled. Please unlock it before importing.',
          },
        };
      }
      console.error('[FolioPDF] pdf-lib load error:', libErr);
      return {
        error: {
          id: createId('err'),
          fileName: file.name,
          reason: 'corrupted',
          message: `Could not load PDF structure (${libMsg}).`,
        },
      };
    }

    const sourceId = createId('src');
    const color = SOURCE_COLORS[colorIndex % SOURCE_COLORS.length];
    const pages: PageItem[] = [];

    const offscreenCanvas = document.createElement('canvas');

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });

      // Render crisp thumbnail with longest side ~440px
      const maxDim = Math.max(baseViewport.width, baseViewport.height) || 600;
      const targetScale = Math.min(2.0, Math.max(0.45, 440 / maxDim));
      const viewport = page.getViewport({ scale: targetScale });

      offscreenCanvas.width = Math.max(1, Math.floor(viewport.width));
      offscreenCanvas.height = Math.max(1, Math.floor(viewport.height));

      const ctx = offscreenCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
      }

      const renderTask = page.render({
        canvas: offscreenCanvas,
        canvasContext: ctx ?? undefined,
        viewport,
      });
      await renderTask.promise;

      const thumbnailUrl = offscreenCanvas.toDataURL('image/jpeg', 0.88);
      page.cleanup();

      pages.push({
        id: createId('pg'),
        sourceId,
        sourcePageIndex: pageNum - 1,
        originalPageNumber: pageNum,
        rotation: 0,
        nativeRotation: page.rotate || 0,
        widthPt: baseViewport.width,
        heightPt: baseViewport.height,
        thumbnailUrl,
        selected: false,
      });

      onProgress?.(pageNum, totalPages);
    }

    const source: SourcePdf = {
      id: sourceId,
      name: file.name,
      byteLength: bytes.byteLength,
      bytes,
      pageCount: totalPages,
      color,
    };

    return { source, pages };
  } catch (err) {
    const errName =
      err && typeof err === 'object' && 'name' in err ? String(err.name) : '';
    const errMsg = err instanceof Error ? err.message : String(err);
    if (
      errName === 'PasswordException' ||
      errMsg.toLowerCase().includes('password')
    ) {
      return {
        error: {
          id: createId('err'),
          fileName: file.name,
          reason: 'password',
          message:
            'This PDF is password-protected. Please unlock it first and re-upload.',
        },
      };
    }

    console.error('[FolioPDF] PDF parse error:', err);
    return {
      error: {
        id: createId('err'),
        fileName: file.name,
        reason: 'corrupted',
        message:
          errMsg && errMsg.length < 140
            ? `Unable to parse this PDF: ${errMsg}`
            : 'Unable to parse this PDF. The file may be damaged or unsupported.',
      },
    };
  } finally {
    if (pdfDoc) {
      try {
        await pdfDoc.cleanup();
      } catch {
        // Ignore cleanup errors
      }
    }
    if (loadingTask) {
      try {
        await loadingTask.destroy();
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

export function parsePageRanges(input: string, totalPages: number): RangeParseResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { indices: [], groups: [], error: null };
  }
  if (totalPages <= 0) {
    return { indices: [], groups: [], error: 'No pages loaded.' };
  }

  const tokens = trimmed
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return { indices: [], groups: [], error: null };
  }

  const seen = new Set<number>();
  const indices: number[] = [];
  const groups: number[][] = [];

  for (const token of tokens) {
    const singleMatch = /^(\d+)$/.exec(token);
    if (singleMatch) {
      const num = parseInt(singleMatch[1], 10);
      if (num < 1 || num > totalPages) {
        return {
          indices: [],
          groups: [],
          error: `Page ${num} is out of bounds (1–${totalPages}).`,
        };
      }
      const idx = num - 1;
      groups.push([idx]);
      if (!seen.has(idx)) {
        seen.add(idx);
        indices.push(idx);
      }
      continue;
    }

    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          indices: [],
          groups: [],
          error: `Range ${start}-${end} is out of bounds (1–${totalPages}).`,
        };
      }
      const group: number[] = [];
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        const idx = p - 1;
        group.push(idx);
        if (!seen.has(idx)) {
          seen.add(idx);
          indices.push(idx);
        }
      }
      groups.push(group);
      continue;
    }

    return {
      indices: [],
      groups: [],
      error: `Invalid syntax "${token}". Use formats like 1-3, 5, 8-12.`,
    };
  }

  return { indices, groups, error: null };
}

export function estimateOutputSizeBytes(
  pages: PageItem[],
  sources: Map<string, SourcePdf>
): number {
  if (pages.length === 0) return 0;

  // Count how many times each source PDF contributes pages, capped proportionally
  const sourceUsage = new Map<string, number>();
  for (const p of pages) {
    sourceUsage.set(p.sourceId, (sourceUsage.get(p.sourceId) ?? 0) + 1);
  }

  let total = 4096; // Base PDF header/xref overhead
  for (const [sourceId, usedCount] of sourceUsage.entries()) {
    const src = sources.get(sourceId);
    if (!src || src.pageCount <= 0) continue;
    const avgPageBytes = src.byteLength / src.pageCount;
    total += avgPageBytes * usedCount;
  }

  return Math.round(total);
}

function applyPageStamp(
  pdfPage: ReturnType<PDFDocument['getPages']>[number],
  font: Awaited<ReturnType<PDFDocument['embedFont']>>,
  label: string,
  stamp: StampSettings
) {
  const fontSize = Math.max(6, Math.min(36, stamp.fontSize));
  const box = pdfPage.getCropBox() || pdfPage.getMediaBox();
  const bx = box.x;
  const by = box.y;
  const bw = box.width;
  const bh = box.height;

  const angle = ((pdfPage.getRotation().angle % 360) + 360) % 360;
  const isQuarterTurn = angle === 90 || angle === 270;
  const visualWidth = isQuarterTurn ? bh : bw;
  const visualHeight = isQuarterTurn ? bw : bh;

  const textWidth = font.widthOfTextAtSize(label, fontSize);
  const marginX = Math.min(28, visualWidth * 0.06);
  const marginY = Math.min(22, visualHeight * 0.045);

  let vx = (visualWidth - textWidth) / 2;
  let vy = marginY;

  if (stamp.position.startsWith('top-')) {
    vy = visualHeight - marginY - fontSize * 0.78;
  }
  if (stamp.position.endsWith('-left')) {
    vx = marginX;
  } else if (stamp.position.endsWith('-right')) {
    vx = Math.max(marginX, visualWidth - marginX - textWidth);
  }

  let rawX = bx + vx;
  let rawY = by + vy;
  let textRotate = 0;

  if (angle === 90) {
    rawX = bx + bw - vy;
    rawY = by + vx;
    textRotate = 90;
  } else if (angle === 180) {
    rawX = bx + bw - vx;
    rawY = by + bh - vy;
    textRotate = 180;
  } else if (angle === 270) {
    rawX = bx + vy;
    rawY = by + bh - vx;
    textRotate = 270;
  }

  pdfPage.drawText(label, {
    x: rawX,
    y: rawY,
    size: fontSize,
    font,
    color: rgb(0.22, 0.26, 0.34),
    rotate: degrees(textRotate),
  });
}

async function createPdfFromItems(
  items: PageItem[],
  sources: Map<string, SourcePdf>,
  loadedCache: Map<string, PDFDocument>,
  stamp: StampSettings,
  onStep?: (done: number, total: number) => void
): Promise<Uint8Array> {
  const outDoc = await PDFDocument.create();
  const helvetica = stamp.enabled
    ? await outDoc.embedFont(StandardFonts.Helvetica)
    : null;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    let srcDoc = loadedCache.get(item.sourceId);
    if (!srcDoc) {
      const src = sources.get(item.sourceId);
      if (!src) throw new Error('Missing source PDF data.');
      srcDoc = await PDFDocument.load(src.bytes);
      loadedCache.set(item.sourceId, srcDoc);
    }

    const [copiedPage] = await outDoc.copyPages(srcDoc, [item.sourcePageIndex]);
    const existingAngle = copiedPage.getRotation().angle;
    if (item.rotation !== 0) {
      copiedPage.setRotation(degrees((existingAngle + item.rotation) % 360));
    }

    const addedPage = outDoc.addPage(copiedPage);

    if (stamp.enabled && helvetica) {
      const label = formatStampLabel(
        stamp.format,
        i,
        items.length,
        stamp.startNumber
      );
      applyPageStamp(addedPage, helvetica, label, stamp);
    }

    onStep?.(i + 1, items.length);
  }

  return outDoc.save();
}

export async function buildSinglePdf(
  items: PageItem[],
  sources: Map<string, SourcePdf>,
  stamp: StampSettings,
  onProgress?: (percent: number, label: string) => void
): Promise<Uint8Array> {
  if (items.length === 0) {
    throw new Error('No pages available to export.');
  }

  const cache = new Map<string, PDFDocument>();
  onProgress?.(5, 'Preparing document...');

  const bytes = await createPdfFromItems(items, sources, cache, stamp, (done, total) => {
    const pct = 10 + Math.round((done / total) * 80);
    onProgress?.(pct, `Processing page ${done} of ${total}...`);
  });

  onProgress?.(98, 'Finalizing PDF...');
  return bytes;
}

export async function buildSplitEachZip(
  items: PageItem[],
  sources: Map<string, SourcePdf>,
  stamp: StampSettings,
  baseFilename: string,
  onProgress?: (percent: number, label: string) => void
): Promise<Uint8Array> {
  if (items.length === 0) {
    throw new Error('No pages available to split.');
  }

  const zip = new JSZip();
  const cache = new Map<string, PDFDocument>();
  const cleanBase = baseFilename.replace(/\.(pdf|zip)$/i, '') || 'document';
  const padLen = Math.max(2, String(items.length).length);

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const outDoc = await PDFDocument.create();
    let srcDoc = cache.get(item.sourceId);
    if (!srcDoc) {
      const src = sources.get(item.sourceId);
      if (!src) throw new Error('Missing source PDF data.');
      srcDoc = await PDFDocument.load(src.bytes);
      cache.set(item.sourceId, srcDoc);
    }

    const [copiedPage] = await outDoc.copyPages(srcDoc, [item.sourcePageIndex]);
    const existingAngle = copiedPage.getRotation().angle;
    if (item.rotation !== 0) {
      copiedPage.setRotation(degrees((existingAngle + item.rotation) % 360));
    }
    const addedPage = outDoc.addPage(copiedPage);

    if (stamp.enabled) {
      const helvetica = await outDoc.embedFont(StandardFonts.Helvetica);
      const label = formatStampLabel(
        stamp.format,
        i,
        items.length,
        stamp.startNumber
      );
      applyPageStamp(addedPage, helvetica, label, stamp);
    }

    const pdfBytes = await outDoc.save();
    const numStr = String(i + 1).padStart(padLen, '0');
    zip.file(`${cleanBase}_page-${numStr}.pdf`, pdfBytes);

    const pct = Math.round(((i + 1) / items.length) * 85);
    onProgress?.(pct, `Splitting page ${i + 1} of ${items.length}...`);
  }

  onProgress?.(92, 'Compressing ZIP archive...');
  return zip.generateAsync({ type: 'uint8array' });
}

export async function buildSplitRangesZip(
  allItems: PageItem[],
  rangeGroups: number[][],
  sources: Map<string, SourcePdf>,
  stamp: StampSettings,
  baseFilename: string,
  onProgress?: (percent: number, label: string) => void
): Promise<Uint8Array> {
  if (rangeGroups.length === 0) {
    throw new Error('Enter at least one valid page range (e.g., 1-3, 4-6).');
  }

  const zip = new JSZip();
  const cache = new Map<string, PDFDocument>();
  const cleanBase = baseFilename.replace(/\.(pdf|zip)$/i, '') || 'document';

  for (let g = 0; g < rangeGroups.length; g++) {
    const indices = rangeGroups[g];
    const groupItems = indices
      .map((idx) => allItems[idx])
      .filter((item): item is PageItem => Boolean(item));

    if (groupItems.length === 0) continue;

    const firstP = indices[0] + 1;
    const lastP = indices[indices.length - 1] + 1;
    const rangeTag = indices.length === 1 ? `p${firstP}` : `p${firstP}-${lastP}`;

    const pdfBytes = await createPdfFromItems(groupItems, sources, cache, stamp);
    zip.file(`${cleanBase}_${String(g + 1).padStart(2, '0')}_${rangeTag}.pdf`, pdfBytes);

    const pct = Math.round(((g + 1) / rangeGroups.length) * 85);
    onProgress?.(pct, `Building range ${g + 1} of ${rangeGroups.length}...`);
  }

  onProgress?.(92, 'Compressing ZIP archive...');
  return zip.generateAsync({ type: 'uint8array' });
}

export function triggerBlobDownload(bytes: Uint8Array, filename: string, mimeType: string) {
  const safeBytes = new Uint8Array(bytes.byteLength);
  safeBytes.set(bytes);
  const blob = new Blob([safeBytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
