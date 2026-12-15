import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Radio, Users, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface ServiceItem {
  id: 'komunitas' | 'informasi' | 'materi';
  title: string;
  summary: string;
  paragraphs: string[];
  Icon: React.ComponentType<{ className?: string }>;
}

const SERVICE_ITEMS: ServiceItem[] = [
  {
    id: 'komunitas',
    title: 'Komunitas',
    summary:
      'Wadah komunikasi dan berbagi ilmu di WhatsApp serta media informasi di TikTok.',
    paragraphs: [
      'Kami memiliki komunitas WhatsApp yang menjadi tempat berkumpulnya para anggota untuk berkomunikasi secara langsung, berdiskusi, dan saling berbagi ilmu seputar sejarah serta dunia militer. Melalui grup ini, setiap anggota dapat bertukar pandangan, bertanya mengenai topik tertentu, dan membangun lingkungan belajar yang aktif serta saling menghargai.',
      'Selain di WhatsApp, kami juga mengandalkan platform TikTok sebagai media utama untuk menyampaikan informasi, ringkasan materi, dan edukasi sejarah militer kepada audiens yang lebih luas. Kehadiran di dua platform ini memudahkan siapa saja untuk mengenal Military Creator, mengikuti pembaruan rutin, maupun ikut bergabung ke dalam ruang diskusi komunitas.',
      'Bagi kami, komunitas bukan sekadar tempat membaca konten, melainkan ruang kolaborasi antar sesama pecinta sejarah dan wawasan pertahanan agar terus terhubung dan berkembang bersama.',
    ],
    Icon: Users,
  },
  {
    id: 'informasi',
    title: 'Informasi',
    summary:
      'Berita perkembangan teknologi militer dan kabar peristiwa di komunitas edukasi.',
    paragraphs: [
      'Kami menyediakan berita terbaru mengenai perkembangan teknologi militer, pembaruan alutsista, dinamika pertahanan global, dan berbagai informasi relevan lainnya yang dirangkum agar mudah diikuti oleh pembaca. Setiap informasi yang dibagikan disusun secara ringkas dan jelas sehingga anggota maupun pengunjung arsip dapat memperoleh gambaran yang utuh.',
      'Di samping kabar teknologi dan dunia militer, kami juga secara khusus menghadirkan informasi mengenai hal-hal yang terjadi di komunitas-komunitas edukasi di WhatsApp maupun TikTok. Baik itu kabar perkembangan komunitas, kerja sama antarkomunitas, maupun tragedi dan peristiwa penting yang sedang berlangsung, informasi tersebut kami bagikan agar komunitas lain turut mengetahui dan dapat saling menjaga solidaritas.',
      'Pendekatan informasi dari komunitas untuk komunitas ini membantu mempererat hubungan antarpenggiat edukasi sekaligus menjaga keterbukaan kabar di lingkungan kreator edukasi.',
    ],
    Icon: Radio,
  },
  {
    id: 'materi',
    title: 'Materi',
    summary:
      'Materi edukasi menarik di bidang sejarah dan militer, dari Perang Dunia I hingga kendaraan perang.',
    paragraphs: [
      'Kami menyediakan beragam materi edukasi yang menarik dan terstruktur, terutama di bidang sejarah dan militer. Pembahasan sejarah mencakup peristiwa besar seperti Perang Dunia I, Perang Dunia II, sejarah Islam, serta berbagai catatan sejarah penting lainnya yang disusun agar tetap enak dibaca oleh berbagai kalangan.',
      'Untuk topik kemiliteran, kami mengulas berbagai kendaraan perang dan perlengkapan tempur secara mendalam, mulai dari tank, kendaraan lapis baja, senjata api, hingga sistem pertahanan modern maupun klasik. Penjelasan difokuskan pada latar belakang sejarah, peran di medan tempur, serta karakteristik teknisnya tanpa istilah yang terlalu rumit.',
      'Selain materi pembelajaran utama, kami juga menyajikan artikel menarik lainnya dan tulisan opini sebagai bahan bacaan tambahan untuk memperluas sudut pandang serta memicu diskusi sehat di dalam komunitas.',
    ],
    Icon: BookOpen,
  },
];

interface ServiceInfoSectionProps {
  headingId: string;
  headingClassName?: string;
  className?: string;
}

export const ServiceInfoSection: React.FC<ServiceInfoSectionProps> = ({
  headingId,
  headingClassName = 'font-serif-editorial text-2xl sm:text-[26px] font-bold tracking-tight text-[#111418] dark:text-[#F8FAFC]',
  className = '',
}) => {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null
  );

  useEffect(() => {
    if (!selectedService) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedService(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedService]);

  return (
    <section aria-labelledby={headingId} className={className}>
      <h2 id={headingId} className={headingClassName}>
        Informasi Layanan
      </h2>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {SERVICE_ITEMS.map((item) => {
          const IconComponent = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedService(item)}
              className="group text-left flex flex-col justify-between rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-5 hover:border-[#275D38] dark:hover:border-[#D4B46A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A]"
            >
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F5F9] dark:bg-[#0B0D0F] text-[#275D38] dark:text-[#D4B46A]">
                  <IconComponent className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#111418] dark:text-[#F8FAFC] group-hover:text-[#275D38] dark:group-hover:text-[#D4B46A] transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#9CA3AF]">
                  {item.summary}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#275D38] dark:text-[#D4B46A]">
                <span>Lihat detail</span>
                <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Modal Detail Layanan */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedService(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`service-modal-title-${selectedService.id}`}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-6 sm:p-7 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] dark:bg-[#0B0D0F] text-[#275D38] dark:text-[#D4B46A]">
                    <selectedService.Icon className="h-5 w-5" />
                  </div>
                  <h3
                    id={`service-modal-title-${selectedService.id}`}
                    className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#111418] dark:text-[#F8FAFC]"
                  >
                    {selectedService.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  aria-label="Tutup informasi layanan"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:text-[#111418] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:text-white dark:hover:bg-[#1C2127] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#275D38] dark:focus-visible:ring-[#D4B46A]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-3.5 text-[15px] leading-relaxed text-[#334155] dark:text-[#B0B7C0]">
                {selectedService.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
