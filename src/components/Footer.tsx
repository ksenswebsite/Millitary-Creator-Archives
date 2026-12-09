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
    <footer className="mt-16 border-t border-[#CFD4CB] dark:border-[#1E242B] bg-[#E6E9E2] dark:bg-[#0E1319] text-[#111418] dark:text-[#F1F3F5]">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12">
          {/* Brand & Deskripsi Komunitas */}
          <div className="md:col-span-7 max-w-md">
            <h2 className="text-xl font-extrabold tracking-tight text-[#111418] dark:text-white leading-none">
              MC
            </h2>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#7A5B18] dark:text-[#D4B46A]">
              MILITARY CREATOR
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#3B424A] dark:text-[#A3ACB9]">
              Pusat arsip, edukasi, dan informasi komunitas Military Creator.
              Mendokumentasikan sejarah militer, alutsista, taktik, serta
              kabar terbaru komunitas.
            </p>
          </div>

          {/* Menu Navigasi */}
          <div className="md:col-span-5 md:justify-self-start">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#111418] dark:text-white">
              MENU
            </h3>
            <nav
              aria-label="Navigasi footer"
              className="mt-4 flex flex-col items-start gap-3.5 text-sm font-medium text-[#3B424A] dark:text-[#B4BDC9]"
            >
              <button
                type="button"
                onClick={handleGoHome}
                className="text-left hover:text-[#111418] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#334728] dark:focus-visible:ring-[#D4B46A] rounded"
              >
                Publikasi
              </button>
              <button
                type="button"
                onClick={() => handleGoCategory('Arsip')}
                className="text-left hover:text-[#111418] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#334728] dark:focus-visible:ring-[#D4B46A] rounded"
              >
                Arsip
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/link-hub')}
                className="text-left hover:text-[#111418] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#334728] dark:focus-visible:ring-[#D4B46A] rounded"
              >
                Link Hub
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/admin')}
                className="text-left hover:text-[#111418] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#334728] dark:focus-visible:ring-[#D4B46A] rounded"
              >
                Panel Admin
              </button>
            </nav>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-10 pt-6 border-t border-[#CFD4CB] dark:border-[#1E242B] text-center">
          <p className="text-xs sm:text-sm text-[#4E555E] dark:text-[#8E98A4]">
            &copy; {currentYear} MC &ndash; Military Creator. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
