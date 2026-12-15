import { slugify } from './validation';

export type AppRoute =
  | { view: 'home' }
  | { view: 'publications' }
  | { view: 'about' }
  | { view: 'detail'; slug: string }
  | { view: 'link-hub' }
  | { view: 'admin' };

export function parseCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') {
    return { view: 'home' };
  }

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const search = window.location.search;
  const params = new URLSearchParams(search);

  // Check /konten?=perang+dunia+2/ or /konten?slug=... or /konten/slug
  if (pathname === '/konten' || pathname.startsWith('/konten/')) {
    const emptyKeyVal = params.get('');
    const namedVal = params.get('slug') || params.get('id') || params.get('q');
    const pathSlug = pathname.startsWith('/konten/')
      ? pathname.slice('/konten/'.length)
      : '';

    let raw = emptyKeyVal || namedVal || pathSlug || '';
    if (!raw && search.startsWith('?=')) {
      raw = decodeURIComponent(search.slice(2).replace(/\+/g, ' '));
    }

    const cleaned = slugify(raw.replace(/\/+$/, ''));
    if (cleaned) {
      return { view: 'detail', slug: cleaned };
    }
    return { view: 'publications' };
  }

  // Also support root /?=slug just in case
  if (pathname === '/' && search.startsWith('?=')) {
    const raw = params.get('') || decodeURIComponent(search.slice(2).replace(/\+/g, ' '));
    const cleaned = slugify(raw.replace(/\/+$/, ''));
    if (cleaned) {
      return { view: 'detail', slug: cleaned };
    }
  }

  if (pathname === '/publikasi') {
    return { view: 'publications' };
  }

  if (pathname === '/tentang') {
    return { view: 'about' };
  }

  if (pathname === '/link-hub' || pathname === '/links') {
    return { view: 'link-hub' };
  }

  if (pathname === '/admin') {
    return { view: 'admin' };
  }

  return { view: 'home' };
}

export function buildPublicationPath(slug: string): string {
  const cleanSlug = slugify(slug);
  return cleanSlug ? `/konten/${cleanSlug}` : '/';
}

export function buildPublicationShareUrl(slug: string): string {
  if (typeof window === 'undefined') {
    return buildPublicationPath(slug);
  }
  return `${window.location.origin}${buildPublicationPath(slug)}`;
}

export function navigateTo(path: string) {
  if (typeof window === 'undefined') return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
