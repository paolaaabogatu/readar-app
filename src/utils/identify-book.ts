import { FunctionsHttpError } from '@supabase/supabase-js';

import { supabase } from '@/utils/supabase';

export type FoundBook = {
  id: string;
  title: string;
  subtitle: string | null;
  authors: string[];
  year: string | null;
  cover: string | null;
  link: string | null;
};

export type ScanResult = {
  source: 'photo' | 'text';
  /** Cât de bine se potrivește textul cu cartea găsită (0–100). */
  match: number;
  /** Fragmentul din pagină sau rândul scris, pentru „Rândul tău”. */
  passage: string;
  book: FoundBook;
};

/** De ce n-a mers: nu e text în poză, n-am găsit cartea, serviciul nu e pornit sau nu e internet. */
export type ScanError = 'no_text' | 'not_found' | 'unavailable' | 'network';

export class ScanFailed extends Error {
  constructor(public code: ScanError) {
    super(code);
  }
}

/**
 * Găsește cartea după poza unei pagini (base64, JPEG) sau după un rând scris.
 * Toată munca o face funcția Supabase `identify-book` (supabase/functions/identify-book):
 * cheile Google stau acolo, nu în aplicație.
 */
export async function identifyBook(input: { image: string } | { text: string }): Promise<ScanResult> {
  const { data, error } = await supabase.functions.invoke<ScanResult>('identify-book', { body: input });
  if (!error && data?.book) return data;

  if (error instanceof FunctionsHttpError) {
    const body = await error.context.json().catch(() => ({}));
    if (body?.error === 'no_text') throw new ScanFailed('no_text');
    if (body?.error === 'not_found') throw new ScanFailed('not_found');
    console.warn('[scan] identify-book:', error.context.status, body?.error);
    throw new ScanFailed('unavailable');
  }
  console.warn('[scan] identify-book:', error?.name, error?.message);
  // FunctionsFetchError = n-a ajuns la server (internet); FunctionsRelayError = funcția nu e publicată
  throw new ScanFailed(error?.name === 'FunctionsFetchError' ? 'network' : 'unavailable');
}

/** Ține minte scanarea (pentru „Găsite recent”). Dacă tabelul nu există încă, nu stricăm nimic. */
export async function saveScan(result: ScanResult) {
  const { error } = await supabase.from('scans').insert({
    book_id: result.book.id,
    title: result.book.title,
    authors: result.book.authors,
    year: result.book.year,
    cover: result.book.cover,
    passage: result.passage,
    source: result.source,
    match: result.match,
  });
  if (error) console.warn('[scan] Nu am salvat scanarea:', error.message);
}

export const authorLine = (b: Pick<FoundBook, 'authors' | 'year'>) =>
  [b.authors.join(', '), b.year].filter(Boolean).join(' · ');
