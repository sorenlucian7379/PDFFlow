import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FilePlus2,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { PageCard } from './components/PageCard';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { ExportSidebar } from './components/ExportSidebar';
import { PagePreviewModal } from './components/PagePreviewModal';
import { InfoSections } from './components/InfoSections';
import { Footer } from './components/Footer';
import { AboutPage } from './components/pages/AboutPage';
import { ContactPage } from './components/pages/ContactPage';
import {
  DisclaimerPage,
  PrivacyPolicyPage,
  TermsPage,
} from './components/pages/LegalPages';
import type { AppPage } from './types/navigation';
import type {
  ExportMode,
  LoadErrorItem,
  PageItem,
  SourcePdf,
  StampSettings,
  ZoomLevel,
} from './types/pdf';
import {
  buildSinglePdf,
  buildSplitEachZip,
  buildSplitRangesZip,
  createId,
  estimateOutputSizeBytes,
  loadPdfFile,
  parsePageRanges,
  triggerBlobDownload,
} from './utils/pdfEngine';

const MAX_UNDO = 30;

function parseHashRoute(): { page: AppPage; sectionId?: string } {
  if (typeof window === 'undefined') return { page: 'home' };
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (raw === 'about') return { page: 'about' };
  if (raw === 'contact') return { page: 'contact' };
  if (raw === 'privacy') return { page: 'privacy' };
  if (raw === 'terms') return { page: 'terms' };
  if (raw === 'disclaimer') return { page: 'disclaimer' };
  if (raw === 'how-it-works' || raw === 'faq') {
    return { page: 'home', sectionId: raw };
  }
  return { page: 'home' };
}

export default function App() {
  // Theme state synced to <html class="dark">
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = localStorage.getItem('foliopdf-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('foliopdf-theme', theme);
  }, [theme]);

  // Hash-based SPA navigation (GitHub Pages compatible)
  const [currentPage, setCurrentPage] = useState<AppPage>(
    () => parseHashRoute().page
  );

  const navigate = useCallback((page: AppPage, sectionId?: string) => {
    setCurrentPage(page);
    const targetHash = sectionId ? `#${sectionId}` : `#${page}`;
    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }

    if (sectionId) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const initial = parseHashRoute();
    if (initial.sectionId) {
      setTimeout(() => {
        document
          .getElementById(initial.sectionId!)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }

    const handleHashChange = () => {
      const { page, sectionId } = parseHashRoute();
      setCurrentPage(page);
      if (sectionId) {
        setTimeout(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Core workspace state
  const [sources, setSources] = useState<Map<string, SourcePdf>>(() => new Map());
  const [pages, setPages] = useState<PageItem[]>([]);
  const [history, setHistory] = useState<PageItem[][]>([]);
  const [zoom, setZoom] = useState<ZoomLevel>('medium');
  const [rangeInput, setRangeInput] = useState('');
  const [exportMode, setExportMode] = useState<ExportMode>('merge');
  const [filename, setFilename] = useState('merged-document');
  const filenameEditedRef = useRef(false);

  const [stamp, setStamp] = useState<StampSettings>({
    enabled: false,
    format: 'page-x-of-y',
    position: 'bottom-center',
    fontSize: 10,
    startNumber: 1,
  });

  // Loading, exporting & feedback states
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState<{
    fileName: string;
    rendered: number;
    total: number;
  } | null>(null);
  const [errors, setErrors] = useState<LoadErrorItem[]>([]);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<{
    percent: number;
    label: string;
  } | null>(null);

  // Drag-and-drop & preview states
  const [draggedPageId, setDraggedPageId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    id: string;
    side: 'before' | 'after';
  } | null>(null);
  const [isExternalFileDrag, setIsExternalFileDrag] = useState(false);
  const [previewPageId, setPreviewPageId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastClickedIdRef = useRef<string | null>(null);
  const colorCounterRef = useRef(0);
  const externalDragCounterRef = useRef(0);

  // Derived data
  const selectedPages = useMemo(
    () => pages.filter((p) => p.selected),
    [pages]
  );
  const selectedCount = selectedPages.length;

  const rangeResult = useMemo(
    () => parsePageRanges(rangeInput, pages.length),
    [rangeInput, pages.length]
  );

  const estimatedBytes = useMemo(() => {
    if (exportMode === 'extract-selected') {
      return estimateOutputSizeBytes(selectedPages, sources);
    }
    if (exportMode === 'split-ranges') {
      const targetItems = rangeResult.indices
        .map((idx) => pages[idx])
        .filter((item): item is PageItem => Boolean(item));
      return estimateOutputSizeBytes(targetItems, sources);
    }
    return estimateOutputSizeBytes(pages, sources);
  }, [exportMode, pages, selectedPages, rangeResult.indices, sources]);

  const pushHistory = useCallback((snapshot: PageItem[]) => {
    setHistory((prev) => [...prev.slice(-(MAX_UNDO - 1)), snapshot]);
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setPages(previous);
      return prev.slice(0, -1);
    });
  }, []);

  // File ingestion
  const processIncomingFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const incoming = Array.from(fileList);
      if (incoming.length === 0) return;

      setIsLoadingFiles(true);
      setSuccessNotice(null);
      const newErrors: LoadErrorItem[] = [];
      const addedSources = new Map<string, SourcePdf>();
      const addedPages: PageItem[] = [];

      for (const file of incoming) {
        setLoadingProgress({ fileName: file.name, rendered: 0, total: 0 });
        const result = await loadPdfFile(
          file,
          colorCounterRef.current,
          (rendered, total) => {
            setLoadingProgress({ fileName: file.name, rendered, total });
          }
        );

        if ('error' in result) {
          newErrors.push(result.error);
        } else {
          colorCounterRef.current += 1;
          addedSources.set(result.source.id, result.source);
          addedPages.push(...result.pages);
        }
      }

      if (addedSources.size > 0) {
        setSources((prev) => {
          const next = new Map(prev);
          addedSources.forEach((src, id) => next.set(id, src));
          return next;
        });

        setPages((prev) => {
          if (prev.length > 0) {
            pushHistory(prev);
          }
          return [...prev, ...addedPages];
        });

        if (!filenameEditedRef.current) {
          const firstAdded = Array.from(addedSources.values())[0];
          if (firstAdded && sources.size === 0) {
            const base = firstAdded.name.replace(/\.pdf$/i, '');
            setFilename(
              addedSources.size > 1 ? `${base}-merged` : `${base}-edited`
            );
          } else if (sources.size > 0) {
            setFilename('merged-document');
          }
        }
      }

      if (newErrors.length > 0) {
        setErrors((prev) => [...prev, ...newErrors]);
      }

      setIsLoadingFiles(false);
      setLoadingProgress(null);
    },
    [pushHistory, sources.size]
  );

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void processIncomingFiles(e.target.files);
      e.target.value = '';
    }
  };

  // Global drag-and-drop for adding more PDFs anywhere in the workspace
  useEffect(() => {
    const hasFilePayload = (e: globalThis.DragEvent) =>
      Boolean(e.dataTransfer?.types?.includes('Files'));

    const onWindowDragEnter = (e: globalThis.DragEvent) => {
      if (draggedPageId || !hasFilePayload(e)) return;
      e.preventDefault();
      externalDragCounterRef.current += 1;
      if (pages.length > 0) {
        setIsExternalFileDrag(true);
      }
    };

    const onWindowDragOver = (e: globalThis.DragEvent) => {
      if (draggedPageId || !hasFilePayload(e)) return;
      e.preventDefault();
    };

    const onWindowDragLeave = (e: globalThis.DragEvent) => {
      if (draggedPageId || !hasFilePayload(e)) return;
      externalDragCounterRef.current = Math.max(
        0,
        externalDragCounterRef.current - 1
      );
      if (externalDragCounterRef.current === 0) {
        setIsExternalFileDrag(false);
      }
    };

    const onWindowDrop = (e: globalThis.DragEvent) => {
      if (draggedPageId || !hasFilePayload(e)) return;
      e.preventDefault();
      externalDragCounterRef.current = 0;
      setIsExternalFileDrag(false);
      if (pages.length > 0 && e.dataTransfer?.files?.length) {
        void processIncomingFiles(e.dataTransfer.files);
      }
    };

    window.addEventListener('dragenter', onWindowDragEnter);
    window.addEventListener('dragover', onWindowDragOver);
    window.addEventListener('dragleave', onWindowDragLeave);
    window.addEventListener('drop', onWindowDrop);
    return () => {
      window.removeEventListener('dragenter', onWindowDragEnter);
      window.removeEventListener('dragover', onWindowDragOver);
      window.removeEventListener('dragleave', onWindowDragLeave);
      window.removeEventListener('drop', onWindowDrop);
    };
  }, [draggedPageId, pages.length, processIncomingFiles]);

  // Page manipulations
  const handleToggleSelect = useCallback((id: string, shiftKey: boolean) => {
    setPages((prev) => {
      const clickedIndex = prev.findIndex((p) => p.id === id);
      if (clickedIndex === -1) return prev;

      if (shiftKey && lastClickedIdRef.current) {
        const anchorIndex = prev.findIndex(
          (p) => p.id === lastClickedIdRef.current
        );
        if (anchorIndex !== -1) {
          const start = Math.min(anchorIndex, clickedIndex);
          const end = Math.max(anchorIndex, clickedIndex);
          const targetState = !prev[clickedIndex].selected;
          return prev.map((p, idx) =>
            idx >= start && idx <= end ? { ...p, selected: targetState } : p
          );
        }
      }

      lastClickedIdRef.current = id;
      return prev.map((p) =>
        p.id === id ? { ...p, selected: !p.selected } : p
      );
    });
  }, []);

  const handleRotatePage = useCallback(
    (id: string, delta: number) => {
      setPages((prev) => {
        pushHistory(prev);
        return prev.map((p) =>
          p.id === id
            ? { ...p, rotation: (((p.rotation + delta) % 360) + 360) % 360 }
            : p
        );
      });
    },
    [pushHistory]
  );

  const handleDuplicatePage = useCallback(
    (id: string) => {
      setPages((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx === -1) return prev;
        pushHistory(prev);
        const orig = prev[idx];
        const copy: PageItem = {
          ...orig,
          id: createId('pg'),
          selected: false,
        };
        const next = [...prev];
        next.splice(idx + 1, 0, copy);
        return next;
      });
    },
    [pushHistory]
  );

  const handleDeletePage = useCallback(
    (id: string) => {
      setPages((prev) => {
        pushHistory(prev);
        return prev.filter((p) => p.id !== id);
      });
    },
    [pushHistory]
  );

  const handleDeleteSelected = useCallback(() => {
    setPages((prev) => {
      if (!prev.some((p) => p.selected)) return prev;
      pushHistory(prev);
      return prev.filter((p) => !p.selected);
    });
  }, [pushHistory]);

  const handleBulkRotate = useCallback(
    (delta: number) => {
      setPages((prev) => {
        if (prev.length === 0) return prev;
        const anySelected = prev.some((p) => p.selected);
        pushHistory(prev);
        return prev.map((p) => {
          if (anySelected && !p.selected) return p;
          return {
            ...p,
            rotation: (((p.rotation + delta) % 360) + 360) % 360,
          };
        });
      });
    },
    [pushHistory]
  );

  // Selection shortcuts
  const handleSelectAll = () =>
    setPages((prev) => prev.map((p) => ({ ...p, selected: true })));
  const handleDeselectAll = () =>
    setPages((prev) => prev.map((p) => ({ ...p, selected: false })));
  const handleSelectOdd = () =>
    setPages((prev) =>
      prev.map((p, idx) => ({ ...p, selected: (idx + 1) % 2 === 1 }))
    );
  const handleSelectEven = () =>
    setPages((prev) =>
      prev.map((p, idx) => ({ ...p, selected: (idx + 1) % 2 === 0 }))
    );
  const handleInvertSelection = () =>
    setPages((prev) => prev.map((p) => ({ ...p, selected: !p.selected })));

  const handleSelectBySource = (sourceId: string) => {
    setPages((prev) =>
      prev.map((p) => ({ ...p, selected: p.sourceId === sourceId }))
    );
  };

  const handleApplyRangeSelect = () => {
    if (rangeResult.error || rangeResult.indices.length === 0) return;
    const indexSet = new Set(rangeResult.indices);
    setPages((prev) =>
      prev.map((p, idx) => ({ ...p, selected: indexSet.has(idx) }))
    );
  };

  const handleKeepOnlyRange = () => {
    if (rangeResult.error || rangeResult.indices.length === 0) return;
    setPages((prev) => {
      pushHistory(prev);
      return rangeResult.indices
        .map((idx) => prev[idx])
        .filter((item): item is PageItem => Boolean(item))
        .map((item) => ({ ...item, selected: false }));
    });
  };

  // Keyboard shortcuts (Ctrl/Cmd+Z for Undo, Delete/Backspace for deleting selected)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isFormField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isFormField) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedCount > 0 && !previewPageId) {
          e.preventDefault();
          handleDeleteSelected();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [history.length, selectedCount, previewPageId, handleUndo, handleDeleteSelected]);

  // Card drag-and-drop reordering
  const handleCardDragStart = useCallback(
    (e: DragEvent<HTMLDivElement>, id: string) => {
      setDraggedPageId(id);
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', id);
    },
    []
  );

  const handleCardDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>, targetId: string) => {
      if (!draggedPageId || draggedPageId === targetId) {
        if (draggedPageId === targetId) setDropTarget(null);
        return;
      }
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const rect = e.currentTarget.getBoundingClientRect();
      const side = e.clientX < rect.left + rect.width / 2 ? 'before' : 'after';
      setDropTarget((prev) =>
        prev?.id === targetId && prev?.side === side
          ? prev
          : { id: targetId, side }
      );
    },
    [draggedPageId]
  );

  const handleCardDrop = useCallback(
    (e: DragEvent<HTMLDivElement>, targetId: string) => {
      e.preventDefault();
      e.stopPropagation();
      if (!draggedPageId || draggedPageId === targetId) {
        setDraggedPageId(null);
        setDropTarget(null);
        return;
      }

      const rect = e.currentTarget.getBoundingClientRect();
      const side = e.clientX < rect.left + rect.width / 2 ? 'before' : 'after';

      setPages((prev) => {
        const fromIdx = prev.findIndex((p) => p.id === draggedPageId);
        const toIdx = prev.findIndex((p) => p.id === targetId);
        if (fromIdx === -1 || toIdx === -1) return prev;

        pushHistory(prev);
        const next = [...prev];
        const [moved] = next.splice(fromIdx, 1);

        let insertIdx = next.findIndex((p) => p.id === targetId);
        if (side === 'after') insertIdx += 1;
        next.splice(insertIdx, 0, moved);
        return next;
      });

      setDraggedPageId(null);
      setDropTarget(null);
    },
    [draggedPageId, pushHistory]
  );

  const handleCardDragEnd = useCallback(() => {
    setDraggedPageId(null);
    setDropTarget(null);
  }, []);

  // Reset workspace
  const handleResetWorkspace = () => {
    setSources(new Map());
    setPages([]);
    setHistory([]);
    setRangeInput('');
    setErrors([]);
    setSuccessNotice(null);
    setFilename('merged-document');
    filenameEditedRef.current = false;
    colorCounterRef.current = 0;
    lastClickedIdRef.current = null;
  };

  // Export & download
  const handleExport = async () => {
    if (pages.length === 0 || isExporting) return;

    setIsExporting(true);
    setExportProgress({ percent: 0, label: 'Starting...' });
    setSuccessNotice(null);

    const cleanName = filename.trim().replace(/\.(pdf|zip)$/i, '') || 'document';

    try {
      if (exportMode === 'merge') {
        const bytes = await buildSinglePdf(
          pages,
          sources,
          stamp,
          (percent, label) => setExportProgress({ percent, label })
        );
        const outName = `${cleanName}.pdf`;
        triggerBlobDownload(bytes, outName, 'application/pdf');
        setSuccessNotice(`Exported ${outName} (${pages.length} pages).`);
      } else if (exportMode === 'extract-selected') {
        const bytes = await buildSinglePdf(
          selectedPages,
          sources,
          stamp,
          (percent, label) => setExportProgress({ percent, label })
        );
        const outName = `${cleanName}-selected.pdf`;
        triggerBlobDownload(bytes, outName, 'application/pdf');
        setSuccessNotice(
          `Extracted ${selectedPages.length} pages to ${outName}.`
        );
      } else if (exportMode === 'split-each') {
        const zipBytes = await buildSplitEachZip(
          pages,
          sources,
          stamp,
          cleanName,
          (percent, label) => setExportProgress({ percent, label })
        );
        const outName = `${cleanName}-pages.zip`;
        triggerBlobDownload(zipBytes, outName, 'application/zip');
        setSuccessNotice(`Bundled ${pages.length} PDFs into ${outName}.`);
      } else if (exportMode === 'split-ranges') {
        const zipBytes = await buildSplitRangesZip(
          pages,
          rangeResult.groups,
          sources,
          stamp,
          cleanName,
          (percent, label) => setExportProgress({ percent, label })
        );
        const outName = `${cleanName}-ranges.zip`;
        triggerBlobDownload(zipBytes, outName, 'application/zip');
        setSuccessNotice(
          `Split ${rangeResult.groups.length} ranges into ${outName}.`
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to generate output file.';
      setErrors((prev) => [
        ...prev,
        {
          id: createId('err'),
          fileName: cleanName,
          reason: 'unknown',
          message: msg,
        },
      ]);
    } finally {
      setIsExporting(false);
      setExportProgress(null);
    }
  };

  const gridClass =
    zoom === 'small'
      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3'
      : zoom === 'medium'
      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-3 xl:grid-cols-4 gap-4'
      : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-5';

  const previewIndex = previewPageId
    ? pages.findIndex((p) => p.id === previewPageId)
    : -1;
  const previewPage = previewIndex >= 0 ? pages[previewIndex] : null;

  const sourceList = useMemo(() => Array.from(sources.values()), [sources]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
      />

      <Header
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        currentPage={currentPage}
        onNavigate={navigate}
        pageCount={pages.length}
        onAddFilesClick={() => fileInputRef.current?.click()}
      />

      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-5">
        {/* Error Alerts */}
        {errors.length > 0 && (
          <div className="mb-4 space-y-2">
            {errors.map((err) => (
              <div
                key={err.id}
                role="alert"
                className="flex items-start justify-between gap-3 rounded-lg border border-rose-200 dark:border-rose-900/80 bg-rose-50 dark:bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">{err.fileName}: </span>
                    <span>{err.message}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setErrors((prev) => prev.filter((item) => item.id !== err.id))
                  }
                  aria-label="Dismiss error"
                  className="text-rose-500 hover:text-rose-800 dark:hover:text-rose-100 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Export Success Notice */}
        {successNotice && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{successNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessNotice(null)}
              aria-label="Dismiss notification"
              className="text-emerald-600 hover:text-emerald-900 dark:hover:text-emerald-100 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {currentPage === 'about' ? (
          <AboutPage
            onBackToTool={() => navigate('home')}
            onNavigate={(page) => navigate(page)}
          />
        ) : currentPage === 'contact' ? (
          <ContactPage onBackToTool={() => navigate('home')} />
        ) : currentPage === 'privacy' ? (
          <PrivacyPolicyPage onBackToTool={() => navigate('home')} />
        ) : currentPage === 'terms' ? (
          <TermsPage onBackToTool={() => navigate('home')} />
        ) : currentPage === 'disclaimer' ? (
          <DisclaimerPage onBackToTool={() => navigate('home')} />
        ) : (
          <>
            {pages.length === 0 ? (
              <DropZone
                onFilesDropped={(files) => void processIncomingFiles(files)}
                onSelectClick={() => fileInputRef.current?.click()}
                isLoading={isLoadingFiles}
                loadingProgress={loadingProgress}
              />
            ) : (
              <div className="flex flex-col lg:flex-row gap-6 items-start">
                {/* Left Main Workspace */}
                <div className="flex-1 min-w-0 w-full space-y-4">
                  <WorkspaceToolbar
                    totalPages={pages.length}
                    selectedCount={selectedCount}
                    canUndo={history.length > 0}
                    zoom={zoom}
                    rangeInput={rangeInput}
                    rangeResult={rangeResult}
                    onUndo={handleUndo}
                    onSelectAll={handleSelectAll}
                    onDeselectAll={handleDeselectAll}
                    onSelectOdd={handleSelectOdd}
                    onSelectEven={handleSelectEven}
                    onInvertSelection={handleInvertSelection}
                    onBulkRotate={handleBulkRotate}
                    onDeleteSelected={handleDeleteSelected}
                    onZoomChange={setZoom}
                    onRangeInputChange={setRangeInput}
                    onApplyRangeSelect={handleApplyRangeSelect}
                    onKeepOnlyRange={handleKeepOnlyRange}
                    onResetWorkspace={handleResetWorkspace}
                  />

              {/* Inline File Loading Indicator when appending PDFs */}
              {isLoadingFiles && loadingProgress && (
                <div className="rounded-lg border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/70 dark:bg-indigo-950/30 px-4 py-2.5 flex items-center gap-3">
                  <Loader2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin shrink-0" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-indigo-950 dark:text-indigo-100 truncate">
                        Rendering {loadingProgress.fileName}...
                      </span>
                      <span className="font-mono tabular-nums text-indigo-700 dark:text-indigo-300 shrink-0 ml-2">
                        {loadingProgress.rendered} / {loadingProgress.total || '?'}
                      </span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-indigo-200/70 dark:bg-indigo-900 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-150"
                        style={{
                          width:
                            loadingProgress.total > 0
                              ? `${Math.round((loadingProgress.rendered / loadingProgress.total) * 100)}%`
                              : '20%',
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Source Documents Legend (click a file name to select its pages) */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Source files:
                  </span>
                  {sourceList.map((src) => {
                    const activeCount = pages.filter(
                      (p) => p.sourceId === src.id
                    ).length;
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => handleSelectBySource(src.id)}
                        title={`Select all remaining pages from ${src.name}`}
                        className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                          style={{ backgroundColor: src.color }}
                        />
                        <span className="max-w-[180px] truncate font-medium">
                          {src.name}
                        </span>
                        <span className="text-slate-400 dark:text-slate-500 tabular-nums">
                          ({activeCount})
                        </span>
                      </button>
                    );
                  })}
                </div>

                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  100% Private — Files stay in your browser
                </span>
              </div>

              {/* Thumbnail Grid */}
              <div className={`grid ${gridClass}`}>
                {pages.map((page, index) => (
                  <PageCard
                    key={page.id}
                    page={page}
                    index={index}
                    totalPages={pages.length}
                    source={sources.get(page.sourceId)}
                    zoom={zoom}
                    stamp={stamp}
                    isDragging={draggedPageId === page.id}
                    dropSide={
                      dropTarget?.id === page.id ? dropTarget.side : null
                    }
                    onToggleSelect={handleToggleSelect}
                    onRotate={handleRotatePage}
                    onDuplicate={handleDuplicatePage}
                    onDelete={handleDeletePage}
                    onPreview={setPreviewPageId}
                    onDragStart={handleCardDragStart}
                    onDragOver={handleCardDragOver}
                    onDrop={handleCardDrop}
                    onDragEnd={handleCardDragEnd}
                  />
                ))}
              </div>
            </div>

            {/* Right Export & Stamping Inspector */}
            <ExportSidebar
              exportMode={exportMode}
              onExportModeChange={setExportMode}
              stamp={stamp}
              onStampChange={setStamp}
              filename={filename}
              onFilenameChange={(val) => {
                filenameEditedRef.current = true;
                setFilename(val);
              }}
              totalPages={pages.length}
              selectedCount={selectedCount}
              rangeResult={rangeResult}
              estimatedBytes={estimatedBytes}
              isExporting={isExporting}
              exportProgress={exportProgress}
                  onExport={() => void handleExport()}
                />
              </div>
            )}

            <InfoSections />
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />

      {/* Global File Drop Overlay when Workspace is Populated */}
      {isExternalFileDrag && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-6 pointer-events-none">
          <div className="max-w-md w-full rounded-xl border-2 border-dashed border-indigo-400 bg-white dark:bg-slate-900 p-10 text-center shadow-2xl space-y-3">
            <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <FilePlus2 className="w-6 h-6" />
            </div>
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Drop PDF files to add them
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              New pages will be appended to your current workspace.
            </p>
          </div>
        </div>
      )}

      {/* Single Page Inspection Modal */}
      <PagePreviewModal
        page={previewPage}
        pageIndex={previewIndex}
        totalPages={pages.length}
        source={previewPage ? sources.get(previewPage.sourceId) : undefined}
        stamp={stamp}
        onClose={() => setPreviewPageId(null)}
        onNavigate={(dir) => {
          const nextIdx = previewIndex + dir;
          if (nextIdx >= 0 && nextIdx < pages.length) {
            setPreviewPageId(pages[nextIdx].id);
          }
        }}
        onRotate={handleRotatePage}
      />
    </div>
  );
}
