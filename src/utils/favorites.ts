import type { FoundBook } from '@/utils/identify-book';
import { supabase } from '@/utils/supabase';

export type Favorite = {
  id: string;
  book_id: string;
  title: string;
  authors: string[];
  year: string | null;
  cover: string | null;
  passage: string | null;
  created_at: string;
};

/** Favorite: tabelul `favorites` din Supabase (docs/supabase/scans-favorites.sql). */
export async function listFavorites(): Promise<Favorite[]> {
  const { data, error } = await supabase.from('favorites').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function isFavorite(bookId: string): Promise<boolean> {
  const { count } = await supabase.from('favorites').select('id', { count: 'exact', head: true }).eq('book_id', bookId);
  return (count ?? 0) > 0;
}

export async function addFavorite(book: FoundBook, passage: string | null) {
  const { error } = await supabase.from('favorites').upsert(
    {
      book_id: book.id,
      title: book.title,
      authors: book.authors,
      year: book.year,
      cover: book.cover,
      passage,
    },
    { onConflict: 'user_id,book_id' },
  );
  if (error) throw error;
}

export async function removeFavorite(bookId: string) {
  const { error } = await supabase.from('favorites').delete().eq('book_id', bookId);
  if (error) throw error;
}

export type RecentScan = {
  id: string;
  title: string;
  authors: string[];
  source: 'photo' | 'text';
  created_at: string;
};

/** Ultimele cărți găsite, pentru Acasă. */
export async function listRecentScans(limit = 3): Promise<RecentScan[]> {
  const { data, error } = await supabase
    .from('scans')
    .select('id,title,authors,source,created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}
