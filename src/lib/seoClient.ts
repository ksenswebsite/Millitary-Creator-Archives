import { buildPublicationShareUrl } from './routing';
import type { Publication } from '../types/database';

const DEFAULT_TITLE = 'MC – Military Creator | Pusat Arsip & Konten Komunitas';
const DEFAULT_DESCRIPTION =
  'Pusat arsip dan konten resmi komunitas Military Creator seputar dunia militer, sejarah militer, peralatan, dan taktik.';
const DEFAULT_IMAGE_PATH = '/assets/aistudio/IMG-20261129-WA0194_e5223e19.jpg';

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(data: unknown) {
  let script = document.getElementById('mc-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'mc-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function applyDefaultSeo(
  view: 'home' | 'publications' | 'about' | 'link-hub' | 'admin'
) {
  if (typeof window === 'undefined') return;
  const origin = window.location.origin;
  const defaultImage = `${origin}${DEFAULT_IMAGE_PATH}`;

  const title =
    view === 'link-hub'
      ? 'Link Hub Resmi | MC – Military Creator'
      : view === 'publications'
        ? 'Daftar Publikasi & Arsip | MC – Military Creator'
        : view === 'about'
          ? 'Tentang Komunitas | MC – Military Creator'
          : view === 'admin'
            ? 'Panel Admin | MC – Military Creator'
            : DEFAULT_TITLE;

  const description =
    view === 'link-hub'
      ? 'Kumpulan tautan resmi grup diskusi, saluran informasi, media sosial, dan sumber daya komunitas Military Creator.'
      : view === 'about'
        ? 'Mengenal lebih dekat komunitas MC – Military Creator, visi, misi, serta fokus arsip, edukasi, dan informasi militer.'
        : DEFAULT_DESCRIPTION;

  const canonical = `${origin}${window.location.pathname}`;

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonical);
  upsertMeta('property', 'og:image', defaultImage);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', defaultImage);
  upsertCanonical(canonical);

  upsertJsonLd({
    '@context': 'https://schema.org',
    '@type': view === 'link-hub' ? 'CollectionPage' : 'WebSite',
    name: 'MC – Military Creator',
    description,
    url: canonical,
  });
}

export function applyPublicationSeo(publication: Publication) {
  if (typeof window === 'undefined') return;
  const origin = window.location.origin;
  const defaultImage = `${origin}${DEFAULT_IMAGE_PATH}`;
  const shareUrl = buildPublicationShareUrl(publication.slug);
  const imageUrl = publication.image_url || defaultImage;

  document.title = `${publication.title} | MC – Military Creator`;
  upsertMeta('name', 'description', publication.summary);
  upsertMeta('property', 'og:type', 'article');
  upsertMeta('property', 'og:title', publication.title);
  upsertMeta('property', 'og:description', publication.summary);
  upsertMeta('property', 'og:url', shareUrl);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('property', 'og:image:alt', publication.title);
  upsertMeta('property', 'article:published_time', publication.created_at);
  upsertMeta('property', 'article:author', publication.author);
  upsertMeta('property', 'article:section', publication.category);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', publication.title);
  upsertMeta('name', 'twitter:description', publication.summary);
  upsertMeta('name', 'twitter:image', imageUrl);
  upsertCanonical(shareUrl);

  upsertJsonLd({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: publication.title,
    description: publication.summary,
    image: [imageUrl],
    datePublished: publication.created_at,
    dateModified: publication.updated_at || publication.created_at,
    articleSection: publication.category,
    author: {
      '@type': 'Person',
      name: publication.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'MC – Military Creator',
      logo: {
        '@type': 'ImageObject',
        url: defaultImage,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': shareUrl,
    },
  });
}
