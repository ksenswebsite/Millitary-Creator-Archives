import React from 'react';
import { motion } from 'motion/react';

interface LoadingScreenProps {
  label: string;
}

const BOOK_OUTLINE_PATH =
  'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z';
const BOOK_SPINE_PATH = 'M12 7v14';

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ label }) => {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={label}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F2F3EF] dark:bg-[#0B0D0F] px-6 select-none"
    >
      <div className="flex flex-col items-center gap-5">
        {/* Lucide BookOpen Icon: dimulai tidak utuh lalu digambar hingga utuh */}
        <div className="relative flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-14 w-14 text-[#111418]/12 dark:text-white/10"
          >
            <path d={BOOK_OUTLINE_PATH} />
            <path d={BOOK_SPINE_PATH} />
          </svg>

          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="absolute inset-0 h-14 w-14 text-[#334728] dark:text-[#D4B46A]"
          >
            <motion.path
              d={BOOK_OUTLINE_PATH}
              initial={{ pathLength: 0.18, opacity: 0.85 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: 2.1, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.4 },
              }}
            />
            <motion.path
              d={BOOK_SPINE_PATH}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { delay: 1.65, duration: 0.65, ease: 'easeOut' },
                opacity: { delay: 1.65, duration: 0.2 },
              }}
            />
          </svg>
        </div>

        {/* Status label & subtle hairline progress */}
        <div className="flex flex-col items-center gap-2.5">
          <p className="text-xs sm:text-sm font-medium tracking-[0.06em] text-[#474E57] dark:text-[#9CA3AF]">
            {label}
          </p>
          <div className="h-[2px] w-28 overflow-hidden rounded-full bg-[#D4D7D0] dark:bg-[#23282E]">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 2.85, ease: 'linear' }}
              style={{ transformOrigin: 'left' }}
              className="h-full w-full bg-[#334728] dark:bg-[#D4B46A]"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
