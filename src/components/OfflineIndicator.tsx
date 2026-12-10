import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../lib/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-[#D4D7D0] dark:border-[#23282E] bg-white/95 dark:bg-[#13171A]/95 px-3 py-2 text-xs font-medium text-[#111418] dark:text-[#F1F3F5] shadow-lg backdrop-blur-sm"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#7A5B18] dark:text-[#D4B46A] shrink-0" />
      <span>Mode Offline – Menggunakan data tersimpan</span>
    </div>
  );
};
