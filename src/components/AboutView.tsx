import React from 'react';
import { ServiceInfoSection } from './ServiceInfoSection';

export const AboutView: React.FC = () => {

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-7 sm:py-10 space-y-10">
      {/* Tentang Komunitas */}
      <section className="border-b border-[#E2E8F0] dark:border-[#23282E] pb-8">
        <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#111418] dark:text-[#F8FAFC]">
          Tentang Komunitas
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#334155] dark:text-[#B0B7C0]">
          <strong>Military Creator</strong> merupakan komunitas edukasi sejarah
          berbasis militer yang aktif di platform WhatsApp dan TikTok. Komunitas
          ini menyajikan beragam informasi serta materi edukasi sejarah, mulai
          dari Perang Dunia I, Perang Dunia II, sejarah Islam, hingga topik
          sejarah lainnya, serta pembahasan mengenai berbagai alat militer
          seperti tank, senjata, dan sistem pertahanan. Selain itu, Military
          Creator juga menghadirkan berita terbaru, kabar perkembangan maupun
          peristiwa di lingkungan komunitas edukasi (dari komunitas untuk
          komunitas), serta beragam artikel menarik dan opini.
        </p>
      </section>

      {/* Visi & Misi */}
      <section aria-labelledby="about-visi-misi">
        <h2
          id="about-visi-misi"
          className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#111418] dark:text-[#F8FAFC]"
        >
          Visi &amp; Misi
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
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
                <span className="font-mono-tabular text-xs font-semibold text-[#275D38] dark:text-[#D4B46A] mt-0.5 shrink-0">
                  01.
                </span>
                <span>
                  Menyampaikan materi edukasi sejarah seperti Perang Dunia I,
                  Perang Dunia II, sejarah Islam, dan topik sejarah lainnya.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-[#275D38] dark:text-[#D4B46A] mt-0.5 shrink-0">
                  02.
                </span>
                <span>
                  Mengulas alat-alat militer seperti tank, senjata, dan sistem
                  pertahanan secara jelas dan mudah dipahami.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-[#275D38] dark:text-[#D4B46A] mt-0.5 shrink-0">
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

      {/* Informasi Layanan */}
      <ServiceInfoSection
        headingId="about-services"
        headingClassName="font-serif-editorial text-xl sm:text-2xl font-bold text-[#111418] dark:text-[#F8FAFC]"
      />
    </main>
  );
};
