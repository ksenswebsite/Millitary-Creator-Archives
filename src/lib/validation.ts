import {
  LINK_HUB_CATEGORIES,
  PUBLICATION_CATEGORIES,
  type LinkHubCategory,
  type PublicationCategory,
} from '../types/database';

export function slugify(text: string): string {
  return text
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

export function isValidSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeSlug(input: string): string {
  return slugify(input);
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePublicationInput(input: {
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: string;
  author: string;
  imageCaption?: string;
}): ValidationResult {
  const title = input.title.trim();
  const slug = slugify(input.slug || input.title);
  const summary = input.summary.trim();
  const content = input.content.trim();
  const author = input.author.trim();

  if (title.length < 3 || title.length > 200) {
    return { valid: false, error: 'Judul harus antara 3 hingga 200 karakter.' };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length < 2 || slug.length > 180) {
    return { valid: false, error: 'Slug URL tidak valid. Gunakan huruf kecil, angka, dan tanda hubung.' };
  }
  if (summary.length < 10 || summary.length > 500) {
    return { valid: false, error: 'Ringkasan singkat harus antara 10 hingga 500 karakter.' };
  }
  if (content.length < 20 || content.length > 100000) {
    return { valid: false, error: 'Isi konten harus antara 20 hingga 100.000 karakter.' };
  }
  if (!PUBLICATION_CATEGORIES.includes(input.category as PublicationCategory)) {
    return { valid: false, error: 'Kategori publikasi tidak valid.' };
  }
  if (author.length < 2 || author.length > 100) {
    return { valid: false, error: 'Nama penulis harus antara 2 hingga 100 karakter.' };
  }
  if (input.imageCaption && input.imageCaption.trim().length > 250) {
    return { valid: false, error: 'Keterangan gambar maksimal 250 karakter.' };
  }

  return { valid: true };
}

export function validateLinkHubInput(input: {
  title: string;
  description: string;
  url: string;
  category: string;
  sortOrder: number;
}): ValidationResult {
  const title = input.title.trim();
  const url = input.url.trim();
  const description = input.description.trim();

  if (title.length < 2 || title.length > 120) {
    return { valid: false, error: 'Judul tautan harus antara 2 hingga 120 karakter.' };
  }
  if (!isValidSafeUrl(url)) {
    return { valid: false, error: 'URL harus diawali http:// atau https:// yang valid.' };
  }
  if (description.length > 300) {
    return { valid: false, error: 'Deskripsi tautan maksimal 300 karakter.' };
  }
  if (!LINK_HUB_CATEGORIES.includes(input.category as LinkHubCategory)) {
    return { valid: false, error: 'Kategori tautan tidak valid.' };
  }
  if (!Number.isFinite(input.sortOrder) || input.sortOrder < 0 || input.sortOrder > 9999) {
    return { valid: false, error: 'Urutan tampilan harus berupa angka 0–9999.' };
  }

  return { valid: true };
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): ValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: 'Format gambar harus JPG, PNG, atau WebP.' };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: 'Ukuran gambar maksimal 5 MB.' };
  }
  return { valid: true };
}
