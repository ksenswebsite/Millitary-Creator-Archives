import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer';
  transparentHeader?: boolean;
  onActionDone?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  transparentHeader = false,
  onActionDone,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onActionDone?.();
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'drawer' ? (
        <button
          type="button"
          onClick={handleClick}
          className="sm:hidden w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-md text-xs sm:text-sm font-medium text-[#1B60AD] dark:text-[#D4B46A] hover:bg-[#F8FAFC] dark:hover:bg-[#13171A]/60 transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Pasang Aplikasi</span>
        </button>
      ) : (
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          whileHover={{ scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 450, damping: 28 }}
          onClick={handleClick}
          aria-label="Pasang aplikasi MC – Military Creator"
          title="Pasang Aplikasi"
          className={`hidden sm:inline-flex h-10 items-center gap-1.5 px-2 rounded-md bg-transparent text-xs font-semibold transition-opacity hover:opacity-75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 whitespace-nowrap ${
            transparentHeader
              ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] focus-visible:ring-[#D4B46A]'
              : 'text-[#111418] dark:text-[#F1F3F5] focus-visible:ring-[#1B60AD] dark:focus-visible:ring-[#D4B46A]'
          }`}
        >
          <Download
            className={`h-4 w-4 ${
              transparentHeader
                ? 'text-white'
                : 'text-[#1B60AD] dark:text-[#D4B46A]'
            }`}
          />
          <span>Pasang</span>
        </motion.button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-5 sm:p-6 shadow-xl text-[#111418] dark:text-[#F1F3F5]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="ios-install-title"
                className="text-sm sm:text-base font-bold text-[#111418] dark:text-white"
              >
                Pasang di iPhone / iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Tutup panduan"
                className="p-1 rounded-md text-[#475569] hover:text-[#111418] dark:text-[#9CA3AF] dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-xs sm:text-sm text-[#334155] dark:text-[#B0B7C0]">
              <li className="flex items-start gap-2.5">
                <Share className="h-4 w-4 mt-0.5 shrink-0 text-[#1B60AD] dark:text-[#D4B46A]" />
                <span>
                  Ketuk tombol <strong>Bagikan (Share)</strong> pada bilah navigasi Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <PlusSquare className="h-4 w-4 mt-0.5 shrink-0 text-[#1B60AD] dark:text-[#D4B46A]" />
                <span>
                  Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => {
                setShowIOSGuide(false);
                onActionDone?.();
              }}
              className="mt-5 w-full rounded-lg bg-[#1B60AD] hover:bg-[#144B8A] dark:bg-[#D4B46A] py-2.5 text-xs sm:text-sm font-semibold text-white dark:text-[#0B0D0F] transition-colors cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};
