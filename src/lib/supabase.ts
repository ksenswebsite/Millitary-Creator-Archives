import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://ekmbieodvvavyqirmzyn.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_jj7BZhuZGiFZDYMBJlm2qQ_bbP3piEr';

export const MEDIA_BUCKET = 'mc-media';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

export function formatSupabaseError(error: unknown): string {
  if (error && typeof error === 'object') {
    const errObj = error as { code?: string; status?: number; message?: string };
    const code = errObj.code || (errObj.status ? `HTTP_${errObj.status}` : 'CONN_ERR');
    return `Gagal Terhubung. Kode Eror: ${code}`;
  }
  return 'Gagal Terhubung. Kode Eror: UNKNOWN';
}
