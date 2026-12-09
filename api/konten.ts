import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface SeoPublication {
  slug: string;
  title: string;
  summary: string;
  image_url: string | null;
  image_caption: string | null;
  author: string;
  category: string;
  created_at: string;
  updated_at: string;
}

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL || 'https://ekmbieodvvavyqirmzyn.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_jj7BZhuZGiFZDYMBJlm2qQ_bbP3piEr';

const DEFAULT_TITLE = 'MC – Military Creator | Pusat Arsip & Konten Komunitas';
const DEFAULT_DESCRIPTION =
  'Pusat arsip dan konten resmi komunitas Military Creator seputar dunia militer, sejarah militer, peralatan, dan taktik.';
const DEFAULT_IMAGE_PATH = '/assets/aistudio/IMG-20261129-WA0194_e5223e19.jpg';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 160);
}

function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parseSafeRelativeUrl(rawUrl: string): URL {
  const normalized = rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
    ? rawUrl
    : `/${rawUrl.replace(/^\/+/, '')}`;
  try {
    return new URL(normalized, 'http://localhost');
  } catch {
    return new URL('/konten', 'http://localhost');
  }
}

function extractSlugFromRequestUrl(rawUrl: string): string | null {
  try {
    const parsed = parseSafeRelativeUrl(rawUrl);
    const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
    const search = parsed.search;
    const params = parsed.searchParams;

    if (
      pathname === '/konten' ||
      pathname.startsWith('/konten/') ||
      pathname === '/api/konten' ||
      (pathname === '/' && search.startsWith('?='))
    ) {
      const emptyKeyVal = params.get('');
      const namedVal = params.get('slug') || params.get('id') || params.get('q');
      const pathSlug = pathname.startsWith('/konten/')
        ? pathname.slice('/konten/'.length)
        : '';

      let raw = emptyKeyVal || namedVal || pathSlug || '';
      if (!raw && search.startsWith('?=')) {
        raw = decodeURIComponent(search.slice(2).replace(/\+/g, ' '));
      }

      const cleaned = normalizeSlug(raw.replace(/\/+$/, ''));
      if (cleaned && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleaned)) {
        return cleaned;
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 4000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchPublishedPublicationForSeo(
  slug: string
): Promise<SeoPublication | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return null;
  }

  const endpoint = `${SUPABASE_URL}/rest/v1/publications?slug=eq.${encodeURIComponent(
    slug
  )}&is_published=eq.true&select=slug,title,summary,image_url,image_caption,author,category,created_at,updated_at&limit=1`;

  try {
    const response = await fetchWithTimeout(
      endpoint,
      {
        method: 'GET',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          Accept: 'application/json',
        },
      },
      4000
    );

    if (!response.ok) return null;
    const rows = (await response.json()) as SeoPublication[];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows[0];
  } catch {
    return null;
  }
}

function injectSeoMetaIntoHtml(
  templateHtml: string,
  origin: string,
  rawUrl: string,
  publication: SeoPublication | null
): string {
  const safeOrigin = isSafeHttpUrl(origin) ? origin.replace(/\/+$/, '') : '';
  const defaultImageUrl = safeOrigin
    ? `${safeOrigin}${DEFAULT_IMAGE_PATH}`
    : DEFAULT_IMAGE_PATH;

  const pathname = parseSafeRelativeUrl(rawUrl).pathname.replace(/\/+$/, '') || '/';
  const isLinkHub = pathname === '/link-hub';

  const pageTitle = publication
    ? `${publication.title} | MC – Military Creator`
    : isLinkHub
      ? 'Link Hub Resmi | MC – Military Creator'
      : DEFAULT_TITLE;

  const ogTitle = publication
    ? publication.title
    : isLinkHub
      ? 'Link Hub Resmi – MC Military Creator'
      : DEFAULT_TITLE;

  const description = publication
    ? publication.summary
    : isLinkHub
      ? 'Kumpulan tautan resmi grup diskusi, saluran informasi, media sosial, dan sumber daya komunitas Military Creator.'
      : DEFAULT_DESCRIPTION;

  const imageUrl =
    publication && isSafeHttpUrl(publication.image_url)
      ? publication.image_url
      : defaultImageUrl;

  const canonicalUrl = publication
    ? `${safeOrigin}/konten/${publication.slug}`
    : safeOrigin
      ? `${safeOrigin}${pathname === '/' ? '/' : pathname}`
      : '/';

  const ogType = publication ? 'article' : 'website';

  const jsonLd = publication
    ? {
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
            url: defaultImageUrl,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'MC – Military Creator',
        description,
        url: canonicalUrl,
      };

  const extraMetaLines: string[] = [
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(ogTitle)}" />`,
  ];

  if (imageUrl.startsWith('https://')) {
    extraMetaLines.push(
      `<meta property="og:image:secure_url" content="${escapeHtmlAttr(imageUrl)}" />`
    );
  }

  if (publication) {
    extraMetaLines.push(
      `<meta property="article:published_time" content="${escapeHtmlAttr(
        publication.created_at
      )}" />`,
      `<meta property="article:modified_time" content="${escapeHtmlAttr(
        publication.updated_at || publication.created_at
      )}" />`,
      `<meta property="article:author" content="${escapeHtmlAttr(publication.author)}" />`,
      `<meta property="article:section" content="${escapeHtmlAttr(publication.category)}" />`
    );
  }

  extraMetaLines.push(
    `<script type="application/ld+json" id="mc-jsonld">${escapeJsonLd(jsonLd)}</script>`
  );

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(pageTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtmlAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/>/i,
    `<meta property="og:type" content="${ogType}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/i,
    `<meta property="og:image" content="${escapeHtmlAttr(imageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(ogTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
    `<meta name="twitter:image" content="${escapeHtmlAttr(imageUrl)}" />`
  );

  html = html.replace(
    /<!-- MC_DYNAMIC_SEO_START -->[\s\S]*?<!-- MC_DYNAMIC_SEO_END -->/g,
    ''
  );
  html = html.replace(
    '</head>',
    `    <!-- MC_DYNAMIC_SEO_START -->\n    ${extraMetaLines.join(
      '\n    '
    )}\n    <!-- MC_DYNAMIC_SEO_END -->\n  </head>`
  );

  return html;
}

function getRequestOrigin(req: IncomingMessage): string {
  const protoHeader = req.headers['x-forwarded-proto'];
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;

  const proto = Array.isArray(protoHeader)
    ? protoHeader[0]
    : (protoHeader || 'https').split(',')[0].trim();
  const host = Array.isArray(hostHeader)
    ? hostHeader[0]
    : (hostHeader || 'localhost').split(',')[0].trim();

  return `${proto}://${host}`;
}

async function loadIndexTemplate(origin: string): Promise<string> {
  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), '.vercel', 'output', 'static', 'index.html'),
  ];

  if (!process.env.VERCEL) {
    candidates.push(path.join(process.cwd(), 'index.html'));
  }

  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        if (content.includes('<div id="root">')) {
          return content;
        }
      }
    } catch {
      // Try next candidate
    }
  }

  try {
    const res = await fetchWithTimeout(`${origin}/index.html`, {}, 4000);
    if (res.ok) {
      return await res.text();
    }
  } catch {
    // Fallback below
  }

  // Last-resort HTML fallback so serverless function never throws 500
  return `<!doctype html>
<html lang="id" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${DEFAULT_TITLE}</title>
    <meta name="description" content="${DEFAULT_DESCRIPTION}" />
    <meta property="og:title" content="${DEFAULT_TITLE}" />
    <meta property="og:description" content="${DEFAULT_DESCRIPTION}" />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="${DEFAULT_IMAGE_PATH}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta http-equiv="refresh" content="0;url=/" />
  </head>
  <body>
    <div id="root"></div>
    <script>window.location.replace('/');</script>
  </body>
</html>`;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const origin = getRequestOrigin(req);
    const rawUrl =
      (typeof req.headers['x-vercel-original-url'] === 'string' &&
        req.headers['x-vercel-original-url']) ||
      req.url ||
      '/konten';

    const slug = extractSlugFromRequestUrl(rawUrl);
    const [templateHtml, publication] = await Promise.all([
      loadIndexTemplate(origin),
      slug ? fetchPublishedPublicationForSeo(slug) : Promise.resolve(null),
    ]);

    const html = injectSeoMetaIntoHtml(templateHtml, origin, rawUrl, publication);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.end(html);
  } catch {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Terjadi kesalahan saat memuat halaman.');
  }
}
