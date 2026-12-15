import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  BookOpen,
  Calendar,
  Eye,
  FileText,
  GraduationCap,
  Heart,
  Layers,
  MessageSquare,
  Newspaper,
  RefreshCw,
  Search,
  Users,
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

function renderCategoryIcon(category: FilterCategory, className = 'h-3.5 w-3.5') {
  switch (category) {
    case 'Semua':
      return <Layers className={className} />;
    case 'Artikel':
      return <FileText className={className} />;
    case 'Materi':
      return <GraduationCap className={className} />;
    case 'Berita':
      return <Newspaper className={className} />;
    case 'Arsip':
      return <Archive className={className} />;
    case 'Berita Komunitas':
      return <Users className={className} />;
    case 'Opini':
      return <MessageSquare className={className} />;
    default:
      return <FileText className={className} />;
  }
}

const CardCoverImage: React.FC<{
  src: string | null;
  alt: string;
}> = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="flex h-full w-full items-center justify-center bg-[#F1F5F9] dark:bg-[#161B20] text-[#64748B] dark:text-[#6B7280]"
        aria-hidden="true"
      >
        <FileText className="h-8 w-8 opacity-50" />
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
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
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

  const openPublication = (slug: string) => {
    navigateTo(buildPublicationPath(slug));
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Intro Box */}
      <section className="rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-5 sm:p-6 shadow-2xs dark:shadow-none">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#475569] dark:text-[#9CA3AF]">
          MC Center
        </p>
        <div className="mt-2 flex items-center gap-2.5">
          <BookOpen className="h-4.5 w-4.5 text-[#275D38] dark:text-[#D4B46A] shrink-0" />
          <h1 className="text-[15px] sm:text-base font-bold uppercase tracking-wide text-[#111418] dark:text-[#F8FAFC]">
            Pusat Arsip Military Creator
          </h1>
        </div>
        <p className="mt-2 text-[13px] sm:text-sm text-[#475569] dark:text-[#B0B7C0] leading-relaxed max-w-3xl">
          Pusat arsip, materi, artikel, berita, dan opini resmi komunitas Military
          Creator. Gunakan panel pencarian atau filter kategori di bawah ini untuk
          menemukan dokumen dengan cepat.
        </p>
      </section>

      {/* Search Panel */}
      <section aria-label="Pencarian dokumen">
        <label
          htmlFor="archive-search"
          className="block text-[11px] font-semibold uppercase tracking-widest text-[#475569] dark:text-[#9CA3AF] mb-2"
        >
          Pencarian Dokumen
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] dark:text-[#9CA3AF]" />
          <input
            id="archive-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari judul atau isi dokumen..."
            className="w-full h-10 rounded-lg border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] pl-10 pr-10 text-xs sm:text-sm text-[#111418] dark:text-[#F1F3F5] placeholder:text-[#64748B] dark:placeholder:text-[#6B7280] shadow-2xs dark:shadow-none focus:outline-none focus:ring-2 focus:ring-[#275D38] dark:focus:ring-[#D4B46A]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#475569] hover:text-[#111418] dark:text-[#9CA3AF] dark:hover:text-[#F1F3F5] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Category Filter Bar */}
      <section aria-label="Saring kategori">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#475569] dark:text-[#9CA3AF] mb-2">
          Saring Kategori
        </p>
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1.5"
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
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold uppercase tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#275D38] text-white border-[#275D38] shadow-xs dark:shadow-none dark:bg-[#1C2127] dark:text-[#F8FAFC] dark:border-[#D4B46A]'
                    : 'bg-white dark:bg-[#13171A] text-[#334155] dark:text-[#9CA3AF] border-[#E2E8F0] dark:border-[#23282E] hover:text-[#111418] dark:hover:text-[#F1F3F5] hover:border-[#94A3B8] hover:bg-[#F8FAFC] dark:hover:bg-[#13171A] dark:hover:border-[#343B44]'
                }`}
              >
                <span
                  className={
                    active
                      ? 'text-white dark:text-[#D4B46A]'
                      : 'text-[#64748B] dark:text-[#6B7280]'
                  }
                >
                  {renderCategoryIcon(category, 'h-3.5 w-3.5')}
                </span>
                <span>{category}</span>
                <span
                  className={`tabular-nums rounded px-1.5 py-0.5 text-[10px] sm:text-[11px] ${
                    active
                      ? 'bg-white/20 text-white dark:bg-[#0B0D0F] dark:text-[#D4B46A]'
                      : 'bg-[#F1F5F9] text-[#475569] dark:bg-[#0B0D0F] dark:text-[#9CA3AF]'
                  }`}
                >
                  {formatCount(categoryCounts[category])}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Header */}
      <div className="flex items-center justify-between gap-4 border-t border-[#E2E8F0] dark:border-[#23282E] pt-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#475569] dark:text-[#9CA3AF]">
          {searchQuery.trim() || selectedCategory !== 'Semua'
            ? 'Hasil Pencarian'
            : 'Daftar Publikasi'}
        </p>
        {!loading && !errorMsg && (
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#475569] dark:text-[#9CA3AF] tabular-nums">
            {formatCount(filteredPublications.length)} Publikasi Ditemukan
          </p>
        )}
      </div>

      {/* Error State */}
      {errorMsg && (
        <section
          role="alert"
          className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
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

      {/* Loading Skeleton Cards */}
      {loading && !errorMsg && (
        <section
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          aria-label="Memuat publikasi"
        >
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/10] w-full bg-[#F1F5F9] dark:bg-[#1C2127]" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-28 rounded bg-[#F1F5F9] dark:bg-[#1C2127]" />
                <div className="h-5 w-3/4 rounded bg-[#F1F5F9] dark:bg-[#1C2127]" />
                <div className="h-4 w-full rounded bg-[#F1F5F9] dark:bg-[#1C2127]" />
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Empty State */}
      {!loading && !errorMsg && filteredPublications.length === 0 && (
        <section className="rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] px-6 py-12 text-center shadow-2xs dark:shadow-none">
          <FileText className="mx-auto h-8 w-8 text-[#64748B] dark:text-[#6B7280]" />
          <h2 className="mt-3 text-sm sm:text-base font-semibold text-[#111418] dark:text-[#F8FAFC]">
            Belum ada publikasi yang ditemukan
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-[#9CA3AF]">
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
              className="mt-4 inline-flex items-center px-4 py-2 rounded-md text-xs font-medium border border-[#E2E8F0] dark:border-[#23282E] text-[#111418] dark:text-[#F1F3F5] hover:bg-[#F1F5F9] dark:hover:bg-[#1C2127] transition-colors cursor-pointer"
            >
              Tampilkan Semua Publikasi
            </button>
          )}
        </section>
      )}

      {/* Cards Grid */}
      {!loading && !errorMsg && filteredPublications.length > 0 && (
        <section
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          aria-label="Daftar publikasi"
        >
          {filteredPublications.map((pub, idx) => (
            <ScrollReveal key={pub.id} delay={Math.min(idx * 0.04, 0.16)}>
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
                className="group h-full flex flex-col rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] overflow-hidden shadow-2xs hover:shadow-md dark:shadow-none dark:hover:shadow-none hover:border-[#275D38] dark:hover:border-[#D4B46A] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A]"
              >
                {/* Cover Image with Category Overlay */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9] dark:bg-[#0B0D0F] border-b border-[#E2E8F0] dark:border-[#23282E]">
                  <CardCoverImage src={pub.image_url} alt={pub.title} />
                  <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-black/75 backdrop-blur-sm px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-white border border-white/10">
                    {renderCategoryIcon(pub.category, 'h-3 w-3 text-[#D4B46A]')}
                    <span>{pub.category}</span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex-1 flex flex-col justify-between p-4 sm:p-5">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#64748B] dark:text-[#9CA3AF]">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      <span>{formatDateIndonesian(pub.created_at)}</span>
                    </div>

                    <h2 className="mt-2 font-serif-editorial text-base sm:text-[17px] font-bold leading-snug text-[#111418] dark:text-[#F8FAFC] group-hover:text-[#275D38] dark:group-hover:text-[#D4B46A] transition-colors line-clamp-2">
                      {pub.title}
                    </h2>

                    <p className="mt-2 text-xs sm:text-[13px] text-[#475569] dark:text-[#9CA3AF] leading-relaxed line-clamp-2">
                      <span className="font-semibold text-[#1E293B] dark:text-[#D5DBE3]">
                        — {pub.author}
                      </span>{' '}
                      · {pub.summary}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-4 pt-3 border-t border-[#F1F5F9] dark:border-[#23282E] flex items-center justify-between text-[11px] sm:text-xs text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      <span>{formatCount(pub.views)} dilihat</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Heart className="h-3.5 w-3.5" />
                      <span>{formatCount(pub.likes)} suka</span>
                    </span>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </section>
      )}
    </main>
  );
};
