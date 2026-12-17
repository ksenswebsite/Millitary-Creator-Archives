import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Radio,
  RefreshCw,
  Shield,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { buildPublicationPath, navigateTo } from '../lib/routing';
import type { Publication } from '../types/database';
import { ScrollReveal } from './MotionAndBrand';
import { ServiceInfoSection } from './ServiceInfoSection';

interface HomeViewProps {
  publications: Publication[];
  loading: boolean;
  errorMsg: string | null;
  onRetry: () => void;
  onResetFilters: () => void;
}

interface HeroSlide {
  src: string;
  alt: string;
  objectPosition: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    src: '/assets/aistudio/bde625cf-af71-418f-b925-d0eac7c60981_713b5cbe.jpeg',
    alt: 'Siluet prajurit taktis dengan perangkat penglihatan malam saat senja',
    objectPosition: 'center 35%',
  },
  {
    src: '/assets/aistudio/87ea290f-e805-46c9-8760-9578acd06f13_5235d7fa.jpeg',
    alt: 'Tiga personel pasukan taktis Indonesia dalam formasi siaga',
    objectPosition: 'center 30%',
  },
  {
    src: '/assets/aistudio/f775332f-8eb2-44ca-9e7f-a0a275215435_1366cbdb.jpeg',
    alt: 'Prajurit di depan kendaraan tempur lapis baja',
    objectPosition: 'center 25%',
  },
  {
    src: '/assets/aistudio/1e74854c-c00d-40c2-9426-0090d9fd2c1f_cd1bc9cc.jpeg',
    alt: 'Pasukan infanteri bersama kendaraan taktis di lapangan',
    objectPosition: 'center 30%',
  },
];

const LatestCoverImage: React.FC<{ src: string | null; alt: string }> = ({
  src,
  alt,
}) => {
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

const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
  }),
  center: {
    x: '0%',
  },
  exit: (direction: number) => ({
    x: direction > 0 ? '-100%' : '100%',
  }),
};

export const HomeView: React.FC<HomeViewProps> = ({
  publications,
  loading,
  errorMsg,
  onRetry,
  onResetFilters,
}) => {
  const [[activeSlide, slideDirection], setSlideState] = useState<[number, number]>([0, 1]);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const latestPublications = useMemo(
    () => publications.slice(0, 4),
    [publications]
  );

  // Preload all carousel images so sliding never flashes or blinks
  useEffect(() => {
    HERO_SLIDES.forEach((slide) => {
      const img = new Image();
      img.src = slide.src;
    });
  }, []);

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setSlideState(([prev]) => [(prev + 1) % HERO_SLIDES.length, 1]);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handlePrevSlide = () => {
    setSlideState(([prev]) => [
      (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
      -1,
    ]);
  };

  const handleNextSlide = () => {
    setSlideState(([prev]) => [(prev + 1) % HERO_SLIDES.length, 1]);
  };

  const handleSelectSlide = (targetIndex: number) => {
    setSlideState(([prev]) => {
      if (prev === targetIndex) return [prev, 1];
      return [targetIndex, targetIndex > prev ? 1 : -1];
    });
  };

  const handleOpenAllContent = () => {
    onResetFilters();
    navigateTo('/publikasi');
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <main className="pb-6">
      {/* 1. Full-Bleed 4:3 Hero Carousel */}
      <section
        aria-label="Galeri utama"
        className="w-full"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
      >
        <div
          className="relative w-full aspect-[4/3] min-h-[330px] max-h-[580px] overflow-hidden bg-[#0B0D0F]"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX;
            const delta = endX - touchStartX;
            if (Math.abs(delta) > 40) {
              if (delta < 0) handleNextSlide();
              else handlePrevSlide();
            }
            setTouchStartX(null);
          }}
        >
          <AnimatePresence initial={false} custom={slideDirection}>
            <motion.div
              key={currentSlide.src}
              custom={slideDirection}
              variants={SLIDE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              }}
              className="absolute inset-0 will-change-transform"
            >
              {failedSlides[activeSlide] ? (
                <div className="flex h-full w-full items-center justify-center bg-[#13171A] text-[#9CA3AF]">
                  <Shield className="h-10 w-10 text-[#D4B46A]" />
                </div>
              ) : (
                <img
                  src={currentSlide.src}
                  alt={currentSlide.alt}
                  loading="eager"
                  decoding="sync"
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: currentSlide.objectPosition }}
                  onError={() =>
                    setFailedSlides((prev) => ({
                      ...prev,
                      [activeSlide]: true,
                    }))
                  }
                  className="h-full w-full object-cover"
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Contrast Scrim (top scrim ensures transparent header stays crisp over bright skies) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0B0D0F]/90 via-[#0B0D0F]/45 to-[#0B0D0F]/65"
          />

          {/* Welcome Headline, Subtitle, and CTA */}
          <div className="absolute inset-0 z-20 flex items-end sm:items-center">
            <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 pb-14 sm:pb-0 pr-28 sm:pr-8">
              <h1
                id="hero-welcome-heading"
                className="font-serif-editorial text-[26px] sm:text-4xl lg:text-[42px] font-bold leading-[1.15] tracking-tight text-white text-balance max-w-xl"
              >
                Welcome to Military Creator
              </h1>
              <p className="mt-2 sm:mt-3 text-sm sm:text-base text-white/90 max-w-lg leading-relaxed">
                Sebuah komunitas edukasi sejarah berbasis militer
              </p>
              <div className="mt-4 sm:mt-6">
                <button
                  type="button"
                  onClick={handleOpenAllContent}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#F5A623] text-[#061B30] hover:bg-[#E09112] dark:bg-[#D4B46A] dark:text-[#0B0D0F] dark:hover:opacity-90 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>Masuk Arsip</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Slide Dots */}
          <div
            className="absolute left-4 bottom-4 sm:left-1/2 sm:-translate-x-1/2 sm:bottom-5 z-20 flex items-center gap-2"
            role="tablist"
            aria-label="Pilih gambar"
          >
            {HERO_SLIDES.map((slide, index) => {
              const active = index === activeSlide;
              return (
                <button
                  key={slide.src}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Gambar ${index + 1}`}
                  onClick={() => handleSelectSlide(index)}
                  className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                    active
                      ? 'w-6 bg-[#F5A623] dark:bg-[#D4B46A]'
                      : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>

          {/* Prev / Next Controls */}
          <div className="absolute right-4 bottom-3.5 sm:right-6 sm:bottom-4 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label="Gambar sebelumnya"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white border border-white/20 backdrop-blur-xs hover:bg-black/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNextSlide}
              aria-label="Gambar berikutnya"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white border border-white/20 backdrop-blur-xs hover:bg-black/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Running Text Ticker */}
      <div
        aria-label="Informasi komunitas"
        className="w-full overflow-hidden border-b border-[#041222] dark:border-[#23282E] bg-[#061B30] dark:bg-[#13171A] text-white dark:text-[#E2E8F0] py-2.5 select-none"
      >
        <div className="animate-mc-ticker">
          {[0, 1].map((trackIdx) => (
            <div
              key={trackIdx}
              aria-hidden={trackIdx === 1}
              className="flex shrink-0 items-center gap-10 pr-10"
            >
              {[0, 1, 2].map((repeatIdx) => (
                <div
                  key={repeatIdx}
                  aria-hidden={trackIdx === 0 && repeatIdx > 0}
                  className="flex items-center gap-2.5 text-xs sm:text-[13px] font-medium tracking-wide whitespace-nowrap"
                >
                  <Radio className="h-3.5 w-3.5 text-[#F5A623] dark:text-[#D4B46A] shrink-0" />
                  <span>Portal Informasi Sejarah Militer di Indonesia</span>
                  <span
                    aria-hidden="true"
                    className="text-[#F5A623]/80 dark:text-[#D4B46A]/65 mx-0.5"
                  >
                    |
                  </span>
                  <Users className="h-3.5 w-3.5 text-[#F5A623] dark:text-[#D4B46A] shrink-0" />
                  <span>Bergabunglah dengan Komunitas MC</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 space-y-12">
        {/* 2. 4 Konten Terbaru + "Lihat semua konten" */}
        <section aria-labelledby="latest-content-heading">
          <h2
            id="latest-content-heading"
            className="font-serif-editorial text-2xl sm:text-[26px] font-bold tracking-tight text-[#111418] dark:text-[#F8FAFC]"
          >
            Konten Terbaru
          </h2>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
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
          )}

          {loading && !errorMsg && (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/10] w-full bg-[#F1F5F9] dark:bg-[#1C2127]" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-20 rounded bg-[#F1F5F9] dark:bg-[#1C2127]" />
                    <div className="h-5 w-4/5 rounded bg-[#F1F5F9] dark:bg-[#1C2127]" />
                    <div className="h-4 w-full rounded bg-[#F1F5F9] dark:bg-[#1C2127]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !errorMsg && latestPublications.length === 0 && (
            <div className="mt-5 rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] px-6 py-10 text-center">
              <FileText className="mx-auto h-7 w-7 text-[#64748B] dark:text-[#6B7280]" />
              <p className="mt-3 text-sm font-medium text-[#475569] dark:text-[#9CA3AF]">
                Belum ada konten yang diterbitkan.
              </p>
            </div>
          )}

          {!loading && !errorMsg && latestPublications.length > 0 && (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              {latestPublications.map((pub, idx) => (
                <ScrollReveal key={pub.id} delay={Math.min(idx * 0.04, 0.12)}>
                  <article
                    onClick={() => navigateTo(buildPublicationPath(pub.slug))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigateTo(buildPublicationPath(pub.slug));
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className="group h-full flex flex-col rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] overflow-hidden hover:border-[#1B60AD] dark:hover:border-[#D4B46A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B60AD] dark:focus-visible:ring-[#D4B46A]"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9] dark:bg-[#0B0D0F] border-b border-[#E2E8F0] dark:border-[#23282E]">
                      <LatestCoverImage src={pub.image_url} alt={pub.title} />
                    </div>

                    <div className="flex-1 flex flex-col justify-between p-5">
                      <div>
                        <span className="inline-block rounded-full bg-[#E8F0FB] dark:bg-[#1C2127] px-2.5 py-0.5 text-xs font-semibold text-[#1B60AD] dark:text-[#D4B46A]">
                          {pub.category}
                        </span>

                        <h3 className="mt-2 font-serif-editorial text-lg font-bold leading-snug text-[#061B30] dark:text-[#F8FAFC] group-hover:text-[#1B60AD] dark:group-hover:text-[#D4B46A] transition-colors line-clamp-2 text-balance">
                          {pub.title}
                        </h3>

                        <p className="mt-2 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed line-clamp-2">
                          {pub.summary}
                        </p>
                      </div>

                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B60AD] dark:text-[#D4B46A]">
                        <span>Baca selengkapnya</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          )}

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={handleOpenAllContent}
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-[#1B60AD] dark:text-[#D4B46A] hover:bg-[#E8F0FB] dark:hover:bg-[#13171A] transition-colors cursor-pointer"
            >
              <span>Lihat semua konten</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </section>

        {/* 3. Tentang Komunitas + Visi dan Misi */}
        <section
          aria-labelledby="about-community-heading"
          className="pt-10 border-t border-[#E2E8F0] dark:border-[#23282E] space-y-8"
        >
          <div>
            <h2
              id="about-community-heading"
              className="font-serif-editorial text-2xl sm:text-[26px] font-bold tracking-tight text-[#111418] dark:text-[#F8FAFC]"
            >
              Tentang Komunitas
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#334155] dark:text-[#B0B7C0]">
              <strong>Military Creator</strong> merupakan komunitas edukasi
              sejarah berbasis militer yang aktif di platform WhatsApp dan
              TikTok. Komunitas ini menyajikan beragam informasi serta materi
              edukasi sejarah, mulai dari Perang Dunia I, Perang Dunia II,
              sejarah Islam, hingga topik sejarah lainnya, serta pembahasan
              mengenai berbagai alat militer seperti tank, senjata, dan sistem
              pertahanan. Selain itu, Military Creator juga menghadirkan berita
              terbaru, kabar perkembangan maupun peristiwa di lingkungan
              komunitas edukasi (dari komunitas untuk komunitas), serta beragam
              artikel menarik dan opini.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-5 sm:p-6">
              <h3 className="text-base font-bold text-[#111418] dark:text-[#F8FAFC]">
                Visi
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-[#9CA3AF]">
                Menjadi komunitas edukasi sejarah dan wawasan militer yang
                informatif, terpercaya, dan bermanfaat bagi masyarakat maupun
                sesama komunitas edukasi di WhatsApp dan TikTok.
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-5 sm:p-6">
              <h3 className="text-base font-bold text-[#111418] dark:text-[#F8FAFC]">
                Misi
              </h3>
              <ol className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#475569] dark:text-[#9CA3AF]">
                <li className="flex items-start gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#1B60AD] dark:text-[#D4B46A] mt-0.5 shrink-0">
                    01.
                  </span>
                  <span>
                    Menyampaikan materi edukasi sejarah seperti Perang Dunia I,
                    Perang Dunia II, sejarah Islam, dan topik sejarah lainnya.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#1B60AD] dark:text-[#D4B46A] mt-0.5 shrink-0">
                    02.
                  </span>
                  <span>
                    Mengulas alat-alat militer seperti tank, senjata, dan sistem
                    pertahanan secara jelas dan mudah dipahami.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#1B60AD] dark:text-[#D4B46A] mt-0.5 shrink-0">
                    03.
                  </span>
                  <span>
                    Menghadirkan berita terbaru, kabar komunitas edukasi, artikel
                    menarik, dan opini untuk saling berbagi informasi.
                  </span>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* 4. Informasi Layanan */}
        <ServiceInfoSection
          headingId="services-heading"
          className="pt-10 border-t border-[#E2E8F0] dark:border-[#23282E]"
        />
      </div>
    </main>
  );
};
