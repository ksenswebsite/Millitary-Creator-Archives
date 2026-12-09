import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Eye,
  Heart,
  Home,
  Link2,
  Maximize2,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  incrementPublicationView,
  togglePublicationLike,
} from '../lib/dataService';
import {
  estimateReadMinutes,
  formatCount,
  formatDateIndonesian,
  formatDateTimeIndonesian,
} from '../lib/format';
import {
  buildPublicationPath,
  buildPublicationShareUrl,
  navigateTo,
} from '../lib/routing';
import {
  getLikedPostIds,
  hasViewedPostInSession,
  markPostViewedInSession,
  setPostLikedState,
} from '../lib/storage';
import { formatSupabaseError } from '../lib/supabase';
import { applyPublicationSeo } from '../lib/seoClient';
import type { Publication } from '../types/database';
import { ScrollReveal } from './MotionAndBrand';
import { WhatsAppMarkdown } from './WhatsAppMarkdown';

interface PublicationDetailProps {
  slug: string;
  publications: Publication[];
  loading: boolean;
  errorMsg: string | null;
  onRetry: () => void;
  onUpdateLocalCounts: (id: string, fields: Partial<Pick<Publication, 'views' | 'likes'>>) => void;
}

export const PublicationDetail: React.FC<PublicationDetailProps> = ({
  slug,
  publications,
  loading,
  errorMsg,
  onRetry,
  onUpdateLocalCounts,
}) => {
  const [copied, setCopied] = useState(false);
  const [likePending, setLikePending] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const publication = useMemo(() => {
    const normalized = slug.toLowerCase();
    return (
      publications.find((p) => p.slug.toLowerCase() === normalized) ||
      publications.find(
        (p) => p.title.toLowerCase().replace(/\s+/g, '-') === normalized
      ) ||
      null
    );
  }, [publications, slug]);

  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (!publication) return;
    setImageError(false);
    setLightboxOpen(false);
    setLiked(getLikedPostIds().has(publication.id));

    if (!hasViewedPostInSession(publication.id)) {
      markPostViewedInSession(publication.id);
      incrementPublicationView(publication.id).then((newViews) => {
        if (typeof newViews === 'number') {
          onUpdateLocalCounts(publication.id, { views: newViews });
        }
      });
    }
  }, [publication?.id]);

  // Update SEO & social share meta tags when reading an article
  useEffect(() => {
    if (publication) {
      applyPublicationSeo(publication);
    }
  }, [publication]);

  const relatedPublications = useMemo(() => {
    if (!publication) return [];
    const sameCategory = publications.filter(
      (p) => p.id !== publication.id && p.category === publication.category
    );
    const others = publications.filter(
      (p) => p.id !== publication.id && p.category !== publication.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [publications, publication]);

  const handleToggleLike = async () => {
    if (!publication || likePending) return;
    setLikePending(true);
    const nextLiked = !liked;
    const delta: 1 | -1 = nextLiked ? 1 : -1;

    // Optimistic update
    setLiked(nextLiked);
    setPostLikedState(publication.id, nextLiked);
    const optimisticLikes = Math.max(0, publication.likes + delta);
    onUpdateLocalCounts(publication.id, { likes: optimisticLikes });

    try {
      const updatedLikes = await togglePublicationLike(publication.id, delta);
      onUpdateLocalCounts(publication.id, { likes: updatedLikes });
    } catch (err) {
      // Revert on failure
      setLiked(!nextLiked);
      setPostLikedState(publication.id, !nextLiked);
      onUpdateLocalCounts(publication.id, { likes: publication.likes });
      console.error(formatSupabaseError(err));
    } finally {
      setLikePending(false);
    }
  };

  const shareUrl = publication ? buildPublicationShareUrl(publication.slug) : '';

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappShareUrl = publication
    ? `https://wa.me/?text=${encodeURIComponent(`${publication.title}\n\n${shareUrl}`)}`
    : '#';

  const facebookShareUrl = publication
    ? `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
    : '#';

  const xShareUrl = publication
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        publication.title
      )}&url=${encodeURIComponent(shareUrl)}`
    : '#';

  if (errorMsg) {
    return (
      <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
        <div
          role="alert"
          className="rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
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
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 animate-pulse space-y-5">
        <div className="h-4 w-48 rounded bg-[#E2E4DD] dark:bg-[#1C2127]" />
        <div className="h-10 w-5/6 rounded bg-[#E2E4DD] dark:bg-[#1C2127]" />
        <div className="h-20 w-full rounded bg-[#E2E4DD] dark:bg-[#1C2127]" />
        <div className="h-72 w-full rounded-lg bg-[#E2E4DD] dark:bg-[#1C2127]" />
      </main>
    );
  }

  if (!publication) {
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#111418] dark:text-[#F8FAFC]">
          Publikasi tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-[#4E555E] dark:text-[#9CA3AF]">
          Dokumen yang Anda cari mungkin telah dipindahkan atau dihapus oleh administrator.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium bg-[#334728] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F] hover:opacity-90 transition-opacity cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Publikasi</span>
        </button>
      </main>
    );
  }

  const readMinutes = estimateReadMinutes(publication.content);

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Breadcrumb (DGI style) */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#4E555E] dark:text-[#9CA3AF]"
      >
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="inline-flex items-center gap-1 hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Beranda</span>
        </button>
        <ChevronRight className="h-3.5 w-3.5 opacity-60" />
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="hover:text-[#111418] dark:hover:text-[#F1F3F5] transition-colors cursor-pointer"
        >
          {publication.category}
        </button>
        <ChevronRight className="h-3.5 w-3.5 opacity-60" />
        <span className="truncate max-w-[200px] sm:max-w-xs text-[#111418] dark:text-[#E2E6EC] font-medium">
          {publication.title}
        </span>
      </nav>

      {/* Article Header */}
      <article className="mt-6">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#334728] dark:text-[#D4B46A]">
            {publication.category}
          </p>

          <h1 className="mt-2.5 font-serif-editorial text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.18] tracking-tight text-[#111418] dark:text-[#F8FAFC] text-balance">
            {publication.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#3B424A] dark:text-[#B0B7C0] leading-relaxed">
            {publication.summary}
          </p>

          {/* Clean Author, Date, Metrics & DGI-style Share Strip */}
          <div className="mt-6 border-t border-b border-[#D4D7D0] dark:border-[#23282E] py-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#334728] dark:text-[#D4B46A]">
                  {publication.author}
                </p>
                <p className="mt-0.5 text-xs text-[#4E555E] dark:text-[#9CA3AF] tabular-nums">
                  {formatDateTimeIndonesian(publication.created_at)}
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs text-[#4E555E] dark:text-[#9CA3AF] tabular-nums">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{readMinutes} menit baca</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Eye className="h-3.5 w-3.5" />
                  <span>{formatCount(publication.views)} dilihat</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Bagikan (DGI Circular Official Brand Icons) */}
              <div className="flex items-center gap-2.5">
                <span className="text-xs sm:text-sm font-medium text-[#4E555E] dark:text-[#9CA3AF] mr-0.5">
                  Bagikan:
                </span>

                {/* WhatsApp */}
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Bagikan ke WhatsApp"
                  title="Bagikan ke WhatsApp"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white hover:opacity-90 transition-opacity"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4.5 w-4.5"
                    aria-hidden="true"
                  >
                    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.344-1.766-.656-3.094-1.328-5.109-4.453-5.266-4.656-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.625-.391.828-.391.203 0 .422 0 .609.016.188.016.453-.078.703.531.266.641.891 2.188.969 2.344.078.156.125.344.031.547-.109.203-.156.344-.313.516-.156.172-.328.391-.469.531-.156.156-.313.328-.141.641.172.313.781 1.297 1.688 2.109 1.156 1.031 2.141 1.344 2.453 1.5.313.156.5.125.688-.078.188-.203.797-.922 1-1.25.203-.313.422-.266.703-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.719-.172 1.422z" />
                  </svg>
                </a>

                {/* Facebook */}
                <a
                  href={facebookShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Bagikan ke Facebook"
                  title="Bagikan ke Facebook"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1877F2] text-white hover:opacity-90 transition-opacity"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4.5 w-4.5"
                    aria-hidden="true"
                  >
                    <path d="M13.5 22v-8.25h2.77l.415-3.22H13.5V8.475c0-.932.259-1.568 1.595-1.568h1.705V4.027A22.7 22.7 0 0 0 14.316 3.9c-2.458 0-4.14 1.5-4.14 4.254v2.376H7.4v3.22h2.776V22h3.324z" />
                  </svg>
                </a>

                {/* X (Twitter) */}
                <a
                  href={xShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Bagikan ke X"
                  title="Bagikan ke X"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black text-white border border-black/10 dark:border-white/20 hover:opacity-85 transition-opacity"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>

                {/* Copy Link */}
                <button
                  type="button"
                  onClick={handleCopyLink}
                  aria-label="Salin tautan publikasi"
                  title="Salin tautan publikasi"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 bg-white border border-[#D4D7D0] text-[#111418] hover:bg-[#EAECE7] dark:bg-[#23282E] dark:border-transparent dark:text-[#F1F3F5] dark:hover:opacity-85 transition-colors cursor-pointer text-xs font-medium shadow-[0_1px_2px_rgba(17,20,24,0.03)] dark:shadow-none"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#334728] dark:text-[#D4B46A]" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <Link2 className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Like Toggle Button */}
              <button
                type="button"
                onClick={handleToggleLike}
                disabled={likePending}
                aria-pressed={liked}
                className={`inline-flex items-center gap-2 h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer tabular-nums shrink-0 ${
                  liked
                    ? 'bg-[#334728] text-white border-[#334728] dark:bg-[#D4B46A] dark:text-[#0B0D0F] dark:border-[#D4B46A]'
                    : 'bg-white dark:bg-[#13171A] text-[#111418] dark:text-[#F1F3F5] border-[#D4D7D0] dark:border-[#23282E] hover:bg-[#EAECE7] dark:hover:bg-[#1C2127] shadow-[0_1px_2px_rgba(17,20,24,0.03)] dark:shadow-none'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
                <span>{liked ? 'Disukai' : 'Suka'}</span>
                <span>({formatCount(publication.likes)})</span>
              </button>
            </div>
          </div>
        </header>

        {/* Supporting Image (Uncropped clean framing) */}
        {publication.image_url && !imageError && (
          <figure className="mt-7 max-w-3xl">
            <div className="relative group overflow-hidden rounded-lg border border-[#D4D7D0] dark:border-[#23282E] bg-[#E8EAE4] dark:bg-[#0B0D0F] shadow-[0_1px_3px_rgba(17,20,24,0.05)] dark:shadow-none">
              <img
                src={publication.image_url}
                alt={publication.image_caption || publication.title}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full max-h-[560px] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Perbesar gambar"
                className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-black/65 text-white hover:bg-black/85 transition-colors cursor-pointer"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
            {publication.image_caption && (
              <figcaption className="mt-2 font-serif-editorial text-xs sm:text-sm italic text-[#4E555E] dark:text-[#9CA3AF]">
                {publication.image_caption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Full Content (WhatsApp Markdown) */}
        <div className="mt-7 max-w-3xl">
          <WhatsAppMarkdown content={publication.content} />
        </div>
      </article>

      {/* Lightbox Modal */}
      {lightboxOpen && publication.image_url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau gambar penuh"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Tutup pratinjau gambar"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={publication.image_url}
            alt={publication.image_caption || publication.title}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-md object-contain"
          />
        </div>
      )}

      {/* Related Publications ("Baca juga" - Screenshot 1 layout) */}
      {relatedPublications.length > 0 && (
        <section className="mt-14 border-t border-[#D4D7D0] dark:border-[#23282E] pt-8 max-w-3xl">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#111418] dark:text-[#F8FAFC]">
            Baca juga
          </h2>
          <div className="mt-4 divide-y divide-[#D4D7D0] dark:divide-[#23282E]">
            {relatedPublications.map((rel) => (
              <ScrollReveal key={rel.id}>
                <article
                  onClick={() => navigateTo(buildPublicationPath(rel.slug))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigateTo(buildPublicationPath(rel.slug));
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  className="group flex items-start justify-between gap-4 sm:gap-6 py-5 cursor-pointer"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#334728] dark:text-[#D4B46A]">
                      {rel.category}
                    </p>
                    <h3 className="mt-1.5 font-serif-editorial text-base sm:text-lg font-bold leading-snug text-[#111418] dark:text-[#F8FAFC] group-hover:text-[#334728] dark:group-hover:text-[#D4B46A] transition-colors">
                      {rel.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#4E555E] dark:text-[#9CA3AF] tabular-nums">
                      {formatDateIndonesian(rel.created_at)} · {formatCount(rel.views)} dilihat
                    </p>
                  </div>

                  {rel.image_url && (
                    <div className="w-24 h-18 sm:w-32 sm:h-22 shrink-0 overflow-hidden rounded-md border border-[#D4D7D0] dark:border-[#23282E] bg-[#E8EAE4] dark:bg-[#161B20]">
                      <img
                        src={rel.image_url}
                        alt={rel.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                </article>
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
