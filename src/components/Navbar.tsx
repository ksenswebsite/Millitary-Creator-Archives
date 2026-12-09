import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { BrandLogo } from './MotionAndBrand';
import { navigateTo } from '../lib/routing';
import type { ThemeMode } from '../lib/storage';

interface NavbarProps {
  currentView: 'home' | 'detail' | 'link-hub' | 'admin';
  theme: ThemeMode;
  onToggleTheme: () => void;
  onResetHome?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  theme,
  onToggleTheme,
  onResetHome,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNav = (path: string, resetHome = false) => {
    setMobileMenuOpen(false);
    if (resetHome && onResetHome) {
      onResetHome();
    }
    navigateTo(path);
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
      active
        ? 'border-[#3F5234] text-[#121417] dark:border-[#D4B46A] dark:text-[#F8FAFC]'
        : 'border-transparent text-[#5A6068] hover:text-[#121417] dark:text-[#9CA3AF] dark:hover:text-[#F1F3F5]'
    }`;

  return (
    <>
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 top-14 z-30 bg-black/35 dark:bg-black/60 backdrop-blur-[1px] md:hidden"
        />
      )}

      <header className="sticky top-0 z-40 border-b border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5]/95 dark:bg-[#0B0D0F]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand */}
          <button
            type="button"
            onClick={() => handleNav('/', true)}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F5234] dark:focus-visible:ring-[#D4B46A] rounded"
          >
            <BrandLogo className="w-7 h-7 shrink-0" />
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#121417] dark:text-[#F8FAFC]">
              MC – Military Creator
            </span>
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7"
          >
            <button
              type="button"
              onClick={() => handleNav('/', true)}
              className={`${navLinkClass(currentView === 'home' || currentView === 'detail')} cursor-pointer`}
            >
              Publikasi
            </button>
            <button
              type="button"
              onClick={() => handleNav('/link-hub')}
              className={`${navLinkClass(currentView === 'link-hub')} cursor-pointer`}
            >
              Link Hub
            </button>
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className={`${navLinkClass(currentView === 'admin')} cursor-pointer`}
            >
              Panel Admin
            </button>
          </nav>

          {/* Zone 3: Theme Toggle + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F5234] dark:focus-visible:ring-[#D4B46A]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Overlay Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 z-50 border-t border-b border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] shadow-xl px-4 py-3">
            <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
              <button
                type="button"
                onClick={() => handleNav('/', true)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  currentView === 'home' || currentView === 'detail'
                    ? 'bg-[#E7E9E5] text-[#121417] dark:bg-[#13171A] dark:text-[#D4B46A]'
                    : 'text-[#5A6068] dark:text-[#9CA3AF]'
                }`}
              >
                Publikasi
              </button>
              <button
                type="button"
                onClick={() => handleNav('/link-hub')}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  currentView === 'link-hub'
                    ? 'bg-[#E7E9E5] text-[#121417] dark:bg-[#13171A] dark:text-[#D4B46A]'
                    : 'text-[#5A6068] dark:text-[#9CA3AF]'
                }`}
              >
                Link Hub
              </button>
              <button
                type="button"
                onClick={() => handleNav('/admin')}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  currentView === 'admin'
                    ? 'bg-[#E7E9E5] text-[#121417] dark:bg-[#13171A] dark:text-[#D4B46A]'
                    : 'text-[#5A6068] dark:text-[#9CA3AF]'
                }`}
              >
                Panel Admin
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
