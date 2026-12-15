import React from 'react';
import { navigateTo } from '../lib/routing';

interface FooterProps {
  onResetHome?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onResetHome,
}) => {
  const currentYear = new Date().getFullYear();

  const handleGoHome = () => {
    onResetHome?.();
    navigateTo('/');
  };

  const handleGoPublications = () => {
    onResetHome?.();
    navigateTo('/publikasi');
  };

  return (
    <footer className="mt-14 border-t border-[#1E242B] bg-[#0E1319] text-[#F1F3F5]">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 pt-10 pb-7">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          {/* Brand & Deskripsi Komunitas */}
          <div className="md:col-span-7 max-w-md">
            <h2 className="text-xl font-extrabold tracking-tight text-white leading-none">
              MC
            </h2>
            <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#D4B46A]">
              MILITARY CREATOR
            </p>
            <p className="mt-3.5 text-[13px] sm:text-sm leading-relaxed text-[#A3ACB9]">
              Pusat arsip, edukasi, dan informasi komunitas Military Creator.
              Mendokumentasikan sejarah militer, alutsista, taktik, serta
              kabar terbaru komunitas.
            </p>
          </div>

          {/* Menu Navigasi */}
          <div className="md:col-span-5 md:justify-self-start">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-white">
              MENU
            </h3>
            <nav
              aria-label="Navigasi footer"
              className="mt-3.5 flex flex-col items-start gap-3 text-[13px] sm:text-sm font-medium text-[#B4BDC9]"
            >
              <button
                type="button"
                onClick={handleGoHome}
                className="text-left hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] rounded"
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={handleGoPublications}
                className="text-left hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] rounded"
              >
                Publikasi
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/tentang')}
                className="text-left hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] rounded"
              >
                Tentang Komunitas
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/link-hub')}
                className="text-left hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] rounded"
              >
                Link Hub
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/admin')}
                className="text-left hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] rounded"
              >
                Panel Admin
              </button>
            </nav>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-9 pt-5 border-t border-[#1E242B] text-center">
          <p className="text-xs text-[#8E98A4]">
            &copy; {currentYear} MC &ndash; Military Creator. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
