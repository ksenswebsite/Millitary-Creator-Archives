import React from 'react';
import { navigateTo } from '../lib/routing';
import { BrandLogo } from './MotionAndBrand';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#121417] dark:text-[#F8FAFC] leading-tight">
              MC – Military Creator
            </p>
            <p className="mt-0.5 text-xs text-[#5A6068] dark:text-[#9CA3AF]">
              Pusat Arsip &amp; Publikasi Komunitas · {currentYear}
            </p>
          </div>
        </div>

        <nav
          aria-label="Navigasi footer"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#5A6068] dark:text-[#9CA3AF]"
        >
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="hover:text-[#121417] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            Publikasi
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/link-hub')}
            className="hover:text-[#121417] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            Link Hub
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/admin')}
            className="hover:text-[#121417] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer whitespace-nowrap"
          >
            Panel Admin
          </button>
        </nav>
      </div>
    </footer>
  );
};
