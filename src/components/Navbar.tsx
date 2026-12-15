import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { BrandLogo } from './MotionAndBrand';
import { PWAInstallButton } from './PWAInstallButton';
import { navigateTo } from '../lib/routing';
import type { ThemeMode } from '../lib/storage';

interface NavbarProps {
  currentView: 'home' | 'publications' | 'about' | 'detail' | 'link-hub' | 'admin';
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
        ? 'border-[#275D38] text-[#111418] dark:border-[#D4B46A] dark:text-[#F8FAFC]'
        : 'border-transparent text-[#475569] hover:text-[#111418] dark:text-[#9CA3AF] dark:hover:text-[#F1F3F5]'
    }`;

  return (
    <>
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-14 z-30 bg-black/35 dark:bg-black/60 backdrop-blur-[1px] md:hidden"
          />
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] dark:border-[#23282E] bg-white/95 dark:bg-[#0B0D0F]/95 backdrop-blur-sm shadow-2xs dark:shadow-none transition-colors duration-200">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand */}
          <button
            type="button"
            onClick={() => handleNav('/', true)}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A] rounded"
          >
            <BrandLogo className="w-7 h-7 shrink-0" />
            <span className="text-base sm:text-[17px] font-bold tracking-tight text-[#111418] dark:text-[#F8FAFC]">
              MC – Military Creator
            </span>
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6"
          >
            <button
              type="button"
              onClick={() => handleNav('/', true)}
              className={`${navLinkClass(currentView === 'home')} cursor-pointer`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => handleNav('/publikasi', true)}
              className={`${navLinkClass(currentView === 'publications' || currentView === 'detail')} cursor-pointer`}
            >
              Publikasi
            </button>
            <button
              type="button"
              onClick={() => handleNav('/tentang')}
              className={`${navLinkClass(currentView === 'about')} cursor-pointer`}
            >
              Tentang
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

          {/* Zone 3: Theme Toggle + Optional Install Button + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="header" />
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.04 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-md border border-[#E2E8F0] dark:border-[#23282E] bg-[#F1F5F9] dark:bg-[#13171A] text-[#111418] dark:text-[#F1F3F5] hover:bg-[#E2E8F0] dark:hover:bg-[#1C2127] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun-icon"
                    initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center justify-center text-[#D4B46A]"
                  >
                    <Sun className="h-4 w-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon-icon"
                    initial={{ opacity: 0, rotate: 90, scale: 0.6 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -90, scale: 0.6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center justify-center text-[#275D38]"
                  >
                    <Moon className="h-4 w-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.04 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              className="relative inline-flex md:hidden h-10 w-10 items-center justify-center overflow-hidden rounded-md border border-[#E2E8F0] dark:border-[#23282E] bg-[#F1F5F9] dark:bg-[#13171A] text-[#111418] dark:text-[#F1F3F5] hover:bg-[#E2E8F0] dark:hover:bg-[#1C2127] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileMenuOpen ? (
                  <motion.span
                    key="close-icon"
                    initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center justify-center"
                  >
                    <X className="h-4 w-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu-icon"
                    initial={{ opacity: 0, rotate: 90, scale: 0.7 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -90, scale: 0.7 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center justify-center"
                  >
                    <Menu className="h-4 w-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* Mobile Navigation Overlay Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              key="mobile-drawer"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden absolute top-full left-0 right-0 z-50 border-t border-b border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#0B0D0F] shadow-xl px-4 py-3"
            >
              <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
                <button
                  type="button"
                  onClick={() => handleNav('/', true)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    currentView === 'home'
                      ? 'bg-[#F1F5F9] text-[#275D38] dark:bg-[#13171A] dark:text-[#D4B46A]'
                      : 'text-[#475569] hover:bg-[#F8FAFC] dark:text-[#9CA3AF] dark:hover:bg-[#13171A]/60'
                  }`}
                >
                  Beranda
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/publikasi', true)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    currentView === 'publications' || currentView === 'detail'
                      ? 'bg-[#F1F5F9] text-[#275D38] dark:bg-[#13171A] dark:text-[#D4B46A]'
                      : 'text-[#475569] hover:bg-[#F8FAFC] dark:text-[#9CA3AF] dark:hover:bg-[#13171A]/60'
                  }`}
                >
                  Publikasi
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/tentang')}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    currentView === 'about'
                      ? 'bg-[#F1F5F9] text-[#275D38] dark:bg-[#13171A] dark:text-[#D4B46A]'
                      : 'text-[#475569] hover:bg-[#F8FAFC] dark:text-[#9CA3AF] dark:hover:bg-[#13171A]/60'
                  }`}
                >
                  Tentang
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/link-hub')}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    currentView === 'link-hub'
                      ? 'bg-[#F1F5F9] text-[#275D38] dark:bg-[#13171A] dark:text-[#D4B46A]'
                      : 'text-[#475569] hover:bg-[#F8FAFC] dark:text-[#9CA3AF] dark:hover:bg-[#13171A]/60'
                  }`}
                >
                  Link Hub
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    currentView === 'admin'
                      ? 'bg-[#F1F5F9] text-[#275D38] dark:bg-[#13171A] dark:text-[#D4B46A]'
                      : 'text-[#475569] hover:bg-[#F8FAFC] dark:text-[#9CA3AF] dark:hover:bg-[#13171A]/60'
                  }`}
                >
                  Panel Admin
                </button>
                <PWAInstallButton
                  variant="drawer"
                  onActionDone={() => setMobileMenuOpen(false)}
                />
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};
