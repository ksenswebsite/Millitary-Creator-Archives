import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  FileText,
  Heart,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { formatCount, formatDateIndonesian } from '../lib/format';
import { buildPublicationPath, navigateTo } from '../lib/routing';
import {
  PUBLICATION_CATEGORIES,
  type FilterCategory,
  type Publication,
} from '../types/database';
import { ScrollReveal } from './MotionAndBrand';

interface PublicationFeedProps {
  publications: Publication[];
  loading: boolean;
  errorMsg: string | null;
  selectedCategory: FilterCategory;
  onSelectCategory: (cat: FilterCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onRetry: () => void;
}

const ALL_FILTERS: FilterCategory[] = ['Semua', ...PUBLICATION_CATEGORIES];

const ThumbnailImage: React.FC<{
  src: string | null;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#E7E9E5] dark:bg-[#161B20] text-[#5A6068] dark:text-[#6B7280] ${className}`}
        aria-hidden="true"
      >
        <FileText className="w-6 h-6 opacity-60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover w-full h-full ${className}`}
    />
  );
};

export const PublicationFeed: React.FC<PublicationFeedProps> = ({
  publications,
  loading,
  errorMsg,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onRetry,
}) => {
  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      Semua: publications.length,
      Artikel: 0,
      Materi: 0,
      Berita: 0,
      Arsip: 0,
      'Berita Komunitas': 0,
      Opini: 0,
    };

    for (const pub of publications) {
      if (pub.category in counts) {
        counts[pub.category]++;
      }
    }
    return counts;
  }, [publications]);

  const filteredPublications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return publications.filter((pub) => {
      const matchesCat =
        selectedCategory === 'Semua' || pub.category === selectedCategory;
      if (!matchesCat) return false;
      if (!query) return true;

      return (
        pub.title.toLowerCase().includes(query) ||
        pub.summary.toLowerCase().includes(query) ||
        pub.content.toLowerCase().includes(query) ||
        pub.author.toLowerCase().includes(query)
      );
    });
  }, [publications, selectedCategory, searchQuery]);

  const showLeadStory =
    selectedCategory === 'Semua' &&
    searchQuery.trim() === '' &&
    filteredPublications.length > 0;
  const leadPublication = showLeadStory ? filteredPublications[0] : null;
  const listPublications = showLeadStory
    ? filteredPublications.slice(1)
    : filteredPublications;

  const openPublication = (slug: string) => {
    navigateTo(buildPublicationPath(slug));
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Editorial Intro & Search */}
      <section className="border-b border-[#E2E4E0] dark:border-[#23282E] pb-6 sm:pb-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#121417] dark:text-[#F8FAFC] text-balance">
              Pusat Arsip &amp; Publikasi
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#5A6068] dark:text-[#9CA3AF] leading-relaxed">
              Dokumentasi edukatif, kajian sejarah militer, analisis peralatan, taktik,
              dan informasi resmi komunitas Military Creator.
            </p>
          </div>

          <div className="w-full lg:w-80 shrink-0">
            <label htmlFor="archive-search" className="sr-only">
              Cari publikasi berdasarkan judul atau isi dokumen
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A6068] dark:text-[#9CA3AF]" />
              <input
                id="archive-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari judul atau isi dokumen..."
                className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] pl-10 pr-9 text-sm text-[#121417] dark:text-[#F1F3F5] placeholder:text-[#5A6068]/70 dark:placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5A6068] hover:text-[#121417] dark:text-[#9CA3AF] dark:hover:text-[#F1F3F5] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          className="mt-6 flex items-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Filter kategori publikasi"
        >
          {ALL_FILTERS.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(category)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#3F5234] text-white border-[#3F5234] dark:bg-[#D4B46A] dark:text-[#0B0D0F] dark:border-[#D4B46A]'
                    : 'bg-white dark:bg-[#13171A] text-[#4B5563] dark:text-[#9CA3AF] border-[#E2E4E0] dark:border-[#23282E] hover:text-[#121417] dark:hover:text-[#F1F3F5] hover:border-[#C8CCC5] dark:hover:border-[#343B44]'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`tabular-nums text-xs ${
                    active
                      ? 'text-white/85 dark:text-[#0B0D0F]/80'
                      : 'text-[#6B7280] dark:text-[#6B7280]'
                  }`}
                >
                  ({formatCount(categoryCounts[category])})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Error State */}
      {errorMsg && (
        <section
          role="alert"
          className="mt-8 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-900 dark:text-red-200">
                {errorMsg}
              </p>
              <p className="mt-1 text-xs text-red-700 dark:text-red-300/80">
                Periksa koneksi jaringan Anda lalu coba muat ulang halaman.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-medium bg-red-700 text-white hover:bg-red-800 transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Coba Lagi</span>
          </button>
        </section>
      )}

      {/* Loading Skeleton */}
      {loading && !errorMsg && (
        <section className="mt-8 space-y-6" aria-label="Memuat publikasi">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="flex items-start justify-between gap-6 border-b border-[#E2E4E0] dark:border-[#23282E] pb-6 animate-pulse"
            >
              <div className="flex-1 space-y-3">
                <div className="h-3 w-20 rounded bg-[#E2E4E0] dark:bg-[#1C2127]" />
                <div className="h-6 w-3/4 rounded bg-[#E2E4E0] dark:bg-[#1C2127]" />
                <div className="h-4 w-full max-w-xl rounded bg-[#E2E4E0] dark:bg-[#1C2127]" />
                <div className="h-3 w-48 rounded bg-[#E2E4E0] dark:bg-[#1C2127]" />
              </div>
              <div className="w-28 h-20 sm:w-40 sm:h-28 rounded-md bg-[#E2E4E0] dark:bg-[#1C2127] shrink-0" />
            </div>
          ))}
        </section>
      )}

      {/* Empty State */}
      {!loading && !errorMsg && filteredPublications.length === 0 && (
        <section className="mt-12 rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] px-6 py-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-[#5A6068] dark:text-[#6B7280]" />
          <h2 className="mt-3 text-base font-semibold text-[#121417] dark:text-[#F8FAFC]">
            Belum ada publikasi yang ditemukan
          </h2>
          <p className="mt-1 text-sm text-[#5A6068] dark:text-[#9CA3AF]">
            {searchQuery
              ? 'Tidak ada dokumen yang cocok dengan kata kunci pencarian Anda.'
              : 'Belum ada konten yang diterbitkan pada kategori ini.'}
          </p>
          {(searchQuery || selectedCategory !== 'Semua') && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('Semua');
              }}
              className="mt-4 inline-flex items-center px-4 py-2 rounded-md text-xs font-medium border border-[#E2E4E0] dark:border-[#23282E] text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer"
            >
              Tampilkan Semua Publikasi
            </button>
          )}
        </section>
      )}

      {/* Lead Featured Story (above the fold, immediate render) */}
      {!loading && !errorMsg && leadPublication && (
        <section className="mt-8 border-b border-[#E2E4E0] dark:border-[#23282E] pb-8">
          <article
            onClick={() => openPublication(leadPublication.slug)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openPublication(leadPublication.slug);
              }
            }}
            tabIndex={0}
            role="button"
            className="group grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F5234] dark:focus-visible:ring-[#D4B46A] rounded-lg"
          >
            <div className="lg:col-span-7 overflow-hidden rounded-lg border border-[#E2E4E0] dark:border-[#23282E] aspect-[16/10] lg:aspect-auto lg:min-h-[300px]">
              <ThumbnailImage
                src={leadPublication.image_url}
                alt={leadPublication.title}
                className="transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#3F5234] dark:text-[#D4B46A]">
                  {leadPublication.category}
                </p>
                <h2 className="mt-2 font-serif-editorial text-2xl sm:text-3xl font-bold leading-snug text-[#121417] dark:text-[#F8FAFC] group-hover:text-[#3F5234] dark:group-hover:text-[#D4B46A] transition-colors text-balance">
                  {leadPublication.title}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#5A6068] dark:text-[#9CA3AF] leading-relaxed line-clamp-4">
                  {leadPublication.summary}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E2E4E0] dark:border-[#23282E] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A6068] dark:text-[#9CA3AF] tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[#121417] dark:text-[#E2E6EC]">
                    {leadPublication.author}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateIndonesian(leadPublication.created_at)}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    <span>{formatCount(leadPublication.views)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5" />
                    <span>{formatCount(leadPublication.likes)}</span>
                  </span>
                </div>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* Publication Archive List (ScrollReveal animated on scroll) */}
      {!loading && !errorMsg && listPublications.length > 0 && (
        <section className="mt-4" aria-label="Daftar publikasi">
          {showLeadStory && (
            <h2 className="pt-4 pb-2 font-serif-editorial text-xl sm:text-2xl font-bold text-[#121417] dark:text-[#F8FAFC]">
              Publikasi Lainnya
            </h2>
          )}
          <div className="divide-y divide-[#E2E4E0] dark:divide-[#23282E]">
            {listPublications.map((pub, idx) => (
              <ScrollReveal key={pub.id} delay={Math.min(idx * 0.03, 0.15)}>
                <article
                  onClick={() => openPublication(pub.slug)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openPublication(pub.slug);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  className="group flex items-start justify-between gap-4 sm:gap-6 py-5 sm:py-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3F5234] dark:focus-visible:ring-[#D4B46A] rounded"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#3F5234] dark:text-[#D4B46A]">
                      {pub.category}
                    </p>
                    <h3 className="mt-1.5 font-serif-editorial text-lg sm:text-xl font-bold leading-snug text-[#121417] dark:text-[#F8FAFC] group-hover:text-[#3F5234] dark:group-hover:text-[#D4B46A] transition-colors">
                      {pub.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5A6068] dark:text-[#9CA3AF] leading-relaxed line-clamp-2">
                      {pub.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5A6068] dark:text-[#9CA3AF] tabular-nums">
                      <span className="font-medium text-[#272B30] dark:text-[#D5DBE3]">
                        {pub.author}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateIndonesian(pub.created_at)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        <span>{formatCount(pub.views)}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5" />
                        <span>{formatCount(pub.likes)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="w-28 h-20 sm:w-40 sm:h-28 shrink-0 overflow-hidden rounded-md border border-[#E2E4E0] dark:border-[#23282E]">
                    <ThumbnailImage
                      src={pub.image_url}
                      alt={pub.title}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
