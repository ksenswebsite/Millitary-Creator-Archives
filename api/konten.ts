import fs from 'fs';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import {
  extractSlugFromRequestUrl,
  fetchPublishedPublicationForSeo,
  injectSeoMetaIntoHtml,
} from '../src/lib/seoServer';

interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  send?: (body: string) => void;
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
    path.join(process.cwd(), 'index.html'),
  ];

  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        return fs.readFileSync(filePath, 'utf-8');
      }
    } catch {
      // Try next candidate
    }
  }

  const res = await fetch(`${origin}/index.html`, {
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) {
    throw new Error('Template HTML not found');
  }
  return await res.text();
}

export default async function handler(req: IncomingMessage, res: ServerlessResponse) {
  try {
    const origin = getRequestOrigin(req);
    const rawUrl =
      (typeof req.headers['x-vercel-original-url'] === 'string' &&
        req.headers['x-vercel-original-url']) ||
      req.url ||
      '/konten';

    const [templateHtml, slug] = [
      await loadIndexTemplate(origin),
      extractSlugFromRequestUrl(rawUrl),
    ];

    const publication = slug ? await fetchPublishedPublicationForSeo(slug) : null;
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
