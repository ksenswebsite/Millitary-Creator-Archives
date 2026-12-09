export type PublicationCategory =
  | 'Artikel'
  | 'Materi'
  | 'Berita'
  | 'Arsip'
  | 'Berita Komunitas'
  | 'Opini';

export const PUBLICATION_CATEGORIES: PublicationCategory[] = [
  'Artikel',
  'Materi',
  'Berita',
  'Arsip',
  'Berita Komunitas',
  'Opini',
];

export type FilterCategory = 'Semua' | PublicationCategory;

export type LinkHubCategory =
  | 'Komunitas'
  | 'Saluran'
  | 'Media Sosial'
  | 'Sumber Daya'
  | 'Lainnya';

export const LINK_HUB_CATEGORIES: LinkHubCategory[] = [
  'Komunitas',
  'Saluran',
  'Media Sosial',
  'Sumber Daya',
  'Lainnya',
];

export interface Publication {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: PublicationCategory;
  author: string;
  image_url: string | null;
  image_path: string | null;
  image_caption: string | null;
  views: number;
  likes: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface LinkHubItem {
  id: string;
  title: string;
  description: string | null;
  url: string;
  category: LinkHubCategory;
  icon: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PublicationFormPayload {
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: PublicationCategory;
  author: string;
  image_url: string | null;
  image_path: string | null;
  image_caption: string | null;
  is_published: boolean;
}

export interface LinkHubFormPayload {
  title: string;
  description: string | null;
  url: string;
  category: LinkHubCategory;
  icon: string;
  sort_order: number;
  is_active: boolean;
}
