import { MEDIA_BUCKET, supabase } from './supabase';
import type {
  LinkHubFormPayload,
  LinkHubItem,
  Publication,
  PublicationFormPayload,
} from '../types/database';

export async function fetchPublishedPublications(): Promise<Publication[]> {
  const { data, error } = await supabase
    .from('publications')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Publication[];
}

export async function fetchPublicationBySlug(slug: string): Promise<Publication | null> {
  const { data, error } = await supabase
    .from('publications')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) throw error;
  return (data as Publication | null) ?? null;
}

export async function incrementPublicationView(pubId: string): Promise<number | null> {
  const { data, error } = await supabase.rpc('increment_publication_view', {
    pub_id: pubId,
  });
  if (error) return null;
  return typeof data === 'number' ? data : null;
}

export async function togglePublicationLike(pubId: string, delta: 1 | -1): Promise<number> {
  const { data, error } = await supabase.rpc('toggle_publication_like', {
    pub_id: pubId,
    delta,
  });
  if (error) throw error;
  return typeof data === 'number' ? data : 0;
}

export async function fetchActiveLinkHub(): Promise<LinkHubItem[]> {
  const { data, error } = await supabase
    .from('link_hub')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as LinkHubItem[];
}

// Admin Operations
export async function checkIsAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return false;
  return Boolean(data?.user_id);
}

export async function fetchAllPublicationsAdmin(): Promise<Publication[]> {
  const { data, error } = await supabase
    .from('publications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Publication[];
}

export async function createPublication(payload: PublicationFormPayload): Promise<Publication> {
  const { data, error } = await supabase
    .from('publications')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data as Publication;
}

export async function updatePublication(
  id: string,
  payload: Partial<PublicationFormPayload>
): Promise<Publication> {
  const { data, error } = await supabase
    .from('publications')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Publication;
}

export async function deletePublication(id: string, imagePath: string | null): Promise<void> {
  if (imagePath) {
    await deleteStorageImage(imagePath);
  }
  const { error } = await supabase.from('publications').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadPublicationImage(
  file: File
): Promise<{ publicUrl: string; path: string }> {
  const ext =
    file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const uniqueId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const path = `publications/${Date.now()}-${uniqueId}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return {
    publicUrl: data.publicUrl,
    path,
  };
}

export async function deleteStorageImage(path: string): Promise<void> {
  if (!path) return;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([path]);
  if (error) {
    // Do not block record deletion if storage object was already removed
    console.warn('Storage cleanup warning:', error.message);
  }
}

export async function fetchAllLinkHubAdmin(): Promise<LinkHubItem[]> {
  const { data, error } = await supabase
    .from('link_hub')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as LinkHubItem[];
}

export async function createLinkHubItem(payload: LinkHubFormPayload): Promise<LinkHubItem> {
  const { data, error } = await supabase
    .from('link_hub')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data as LinkHubItem;
}

export async function updateLinkHubItem(
  id: string,
  payload: Partial<LinkHubFormPayload>
): Promise<LinkHubItem> {
  const { data, error } = await supabase
    .from('link_hub')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as LinkHubItem;
}

export async function deleteLinkHubItem(id: string): Promise<void> {
  const { error } = await supabase.from('link_hub').delete().eq('id', id);
  if (error) throw error;
}
