import React from 'react';
import { navigateTo } from '../lib/routing';
import { BrandLogo } from './MotionAndBrand';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="w-6 h-6 shrink-0" />
          <div className="text-xs text-[#5A6068] dark:text-[#9CA3AF]">
            <span className="font-semibold text-[#121417] dark:text-[#E2E6EC]">
              MC – Military Creator
            </span>{' '}
            · Pusat Arsip &amp; Publikasi Komunitas · {currentYear}
          </div>
        </div>

        <nav className="flex items-center gap-5 text-xs font-medium text-[#5A6068] dark:text-[#9CA3AF]">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="hover:text-[#121417] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            Publikasi
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/link-hub')}
            className="hover:text-[#121417] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            Link Hub
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/admin')}
            className="hover:text-[#121417] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
          >
            Admin
          </button>
        </nav>
      </div>
    </footer>
  );
};
