import { useState } from 'react';
import { Menu, Moon, Plus, Sun, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { AppPage } from '../types/navigation';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  currentPage: AppPage;
  onNavigate: (page: AppPage, sectionId?: string) => void;
  pageCount: number;
  onAddFilesClick: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  currentPage,
  onNavigate,
  pageCount,
  onAddFilesClick,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const hasFiles = pageCount > 0;

  const handleLinkClick = (page: AppPage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(page, sectionId);
  };

  const navItems: {
    label: string;
    page: AppPage;
    sectionId?: string;
    isActive: boolean;
  }[] = [
    {
      label: 'Home',
      page: 'home',
      isActive: currentPage === 'home',
    },
    {
      label: 'How It Works',
      page: 'home',
      sectionId: 'how-it-works',
      isActive: false,
    },
    {
      label: 'FAQ',
      page: 'home',
      sectionId: 'faq',
      isActive: false,
    },
    {
      label: 'About',
      page: 'about',
      isActive: currentPage === 'about',
    },
    {
      label: 'Contact',
      page: 'contact',
      isActive: currentPage === 'contact',
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Custom SVG Brand Mark + Single-Line Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 rounded"
        >
          <BrandMark className="w-7 h-7 shrink-0" />
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            FolioPDF
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.sectionId ? `#${item.sectionId}` : `#${item.page}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.page, item.sectionId);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4 ${
                item.isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme Toggle + Primary Tool Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (currentPage !== 'home') {
                onNavigate('home');
                setTimeout(() => onAddFilesClick(), 50);
              } else {
                onAddFilesClick();
              }
            }}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{hasFiles ? 'Add More PDFs' : 'Select PDFs'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.sectionId ? `#${item.sectionId}` : `#${item.page}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.page, item.sectionId);
                }}
                className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  item.isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
