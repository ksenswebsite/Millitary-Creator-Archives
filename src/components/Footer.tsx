import React from 'react';
import { navigateTo } from '../lib/routing';
import type { FilterCategory } from '../types/database';

interface FooterProps {
  onResetHome?: () => void;
  onSelectCategory?: (category: FilterCategory) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onResetHome,
  onSelectCategory,
}) => {
  const currentYear = new Date().getFullYear();

  const handleGoHome = () => {
    onResetHome?.();
    navigateTo('/');
  };

  const handleGoCategory = (category: FilterCategory) => {
    onResetHome?.();
    onSelectCategory?.(category);
    navigateTo('/');
  };

  return (
    <footer className="mt-14 border-t border-[#E2E8F0] dark:border-[#1E242B] bg-[#F1F5F9] dark:bg-[#0E1319] text-[#111418] dark:text-[#F1F3F5]">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 pt-10 pb-7">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          {/* Brand & Deskripsi Komunitas */}
          <div className="md:col-span-7 max-w-md">
            <h2 className="text-lg font-extrabold tracking-tight text-[#111418] dark:text-white leading-none">
              MC
            </h2>
            <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#275D38] dark:text-[#D4B46A]">
              MILITARY CREATOR
            </p>
            <p className="mt-3.5 text-xs sm:text-[13px] leading-relaxed text-[#475569] dark:text-[#A3ACB9]">
              Pusat arsip, edukasi, dan informasi komunitas Military Creator.
              Mendokumentasikan sejarah militer, alutsista, taktik, serta
              kabar terbaru komunitas.
            </p>
          </div>

          {/* Menu Navigasi */}
          <div className="md:col-span-5 md:justify-self-start">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#111418] dark:text-white">
              MENU
            </h3>
            <nav
              aria-label="Navigasi footer"
              className="mt-3.5 flex flex-col items-start gap-3 text-xs sm:text-[13px] font-medium text-[#475569] dark:text-[#B4BDC9]"
            >
              <button
                type="button"
                onClick={handleGoHome}
                className="text-left hover:text-[#111418] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A] rounded"
              >
                Publikasi
              </button>
              <button
                type="button"
                onClick={() => handleGoCategory('Arsip')}
                className="text-left hover:text-[#111418] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A] rounded"
              >
                Arsip
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/link-hub')}
                className="text-left hover:text-[#111418] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A] rounded"
              >
                Link Hub
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/admin')}
                className="text-left hover:text-[#111418] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A] rounded"
              >
                Panel Admin
              </button>
            </nav>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-9 pt-5 border-t border-[#E2E8F0] dark:border-[#1E242B] text-center">
          <p className="text-[11px] sm:text-xs text-[#64748B] dark:text-[#8E98A4]">
            &copy; {currentYear} MC &ndash; Military Creator. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
