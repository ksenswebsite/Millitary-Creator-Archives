import React, { useMemo } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  MessageSquare,
  Radio,
  RefreshCw,
  Send,
  Shield,
  Users,
  Video,
} from 'lucide-react';
import { isValidSafeUrl } from '../lib/validation';
import { LINK_HUB_CATEGORIES, type LinkHubItem } from '../types/database';
import { ScrollReveal } from './MotionAndBrand';

interface LinkHubViewProps {
  links: LinkHubItem[];
  loading: boolean;
  errorMsg: string | null;
  onRetry: () => void;
}

export function renderLinkIcon(iconName: string, className = 'h-5 w-5') {
  switch (iconName) {
    case 'MessageSquare':
      return <MessageSquare className={className} />;
    case 'Send':
      return <Send className={className} />;
    case 'Video':
      return <Video className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Radio':
      return <Radio className={className} />;
    case 'FileText':
      return <FileText className={className} />;
    case 'Shield':
      return <Shield className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    default:
      return <Link2 className={className} />;
  }
}

export const LinkHubView: React.FC<LinkHubViewProps> = ({
  links,
  loading,
  errorMsg,
  onRetry,
}) => {
  const groupedLinks = useMemo(() => {
    const safeLinks = links.filter((item) => isValidSafeUrl(item.url));
    return LINK_HUB_CATEGORIES.map((category) => ({
      category,
      items: safeLinks.filter((item) => item.category === category),
    })).filter((group) => group.items.length > 0);
  }, [links]);

  const extractHostname = (url: string): string => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
      <section className="border-b border-[#E2E8F0] dark:border-[#23282E] pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#275D38] dark:text-[#D4B46A]">
          Direktori Resmi Komunitas
        </p>
        <h1 className="mt-2 font-serif-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#111418] dark:text-[#F8FAFC]">
          Link Hub Military Creator
        </h1>
        <p className="mt-2 text-[13px] sm:text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed max-w-2xl">
          Kumpulan tautan resmi grup diskusi, saluran informasi, media sosial, serta
          sumber daya komunitas Military Creator.
        </p>
      </section>

      {errorMsg && (
        <section
          role="alert"
          className="mt-8 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-red-900 dark:text-red-200">
              {errorMsg}
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium bg-red-700 text-white hover:bg-red-800 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Coba Lagi</span>
          </button>
        </section>
      )}

      {loading && !errorMsg && (
        <section className="mt-8 space-y-4 animate-pulse">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-20 rounded-lg border border-[#E2E8F0] dark:border-[#23282E] bg-[#F1F5F9] dark:bg-[#13171A]"
            />
          ))}
        </section>
      )}

      {!loading && !errorMsg && groupedLinks.length === 0 && (
        <section className="mt-10 rounded-lg border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] px-6 py-12 text-center shadow-2xs dark:shadow-none">
          <Link2 className="mx-auto h-8 w-8 text-[#64748B] dark:text-[#6B7280]" />
          <h2 className="mt-3 text-sm sm:text-base font-semibold text-[#111418] dark:text-[#F8FAFC]">
            Belum ada tautan terdaftar
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-[#9CA3AF]">
            Tautan resmi komunitas akan tampil di halaman ini setelah ditambahkan oleh admin.
          </p>
        </section>
      )}

      {!loading && !errorMsg && groupedLinks.length > 0 && (
        <div className="mt-7 space-y-9">
          {groupedLinks.map((group) => (
            <section key={group.category}>
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CA3AF] mb-3.5">
                {group.category}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {group.items.map((item, idx) => (
                  <ScrollReveal key={item.id} delay={Math.min(idx * 0.04, 0.16)}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-4 rounded-lg border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-4 shadow-2xs hover:shadow-sm dark:shadow-none dark:hover:shadow-none hover:border-[#275D38] dark:hover:border-[#D4B46A] transition-all h-full"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] dark:border-[#23282E] bg-[#F1F5F9] dark:bg-[#0B0D0F] text-[#275D38] dark:text-[#D4B46A]">
                          {renderLinkIcon(item.icon, 'h-4 w-4')}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#111418] dark:text-[#F8FAFC] group-hover:text-[#275D38] dark:group-hover:text-[#D4B46A] transition-colors truncate">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="mt-1 text-xs sm:text-[13px] text-[#475569] dark:text-[#9CA3AF] line-clamp-2 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                          <p className="mt-1.5 text-[11px] text-[#64748B] dark:text-[#6B7280] truncate">
                            {extractHostname(item.url)}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#275D38] dark:group-hover:text-[#D4B46A] transition-colors mt-0.5" />
                    </a>
                  </ScrollReveal>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
};
