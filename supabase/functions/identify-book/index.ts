/**
 * identify-book — Supabase Edge Function.
 *
 * Primește fie poza unei pagini (base64), fie un rând scris de cititor, și întoarce cartea:
 *   1. poză → Google Cloud Vision (DOCUMENT_TEXT_DETECTION) → textul paginii
 *   2. text → câteva fraze exacte → Google Books (căutare în textul cărților)
 *   3. primul rezultat bun → titlu, autor, an, copertă, fragmentul și potrivirea
 *
 * Secrete (Supabase → Edge Functions → Secrets), NICIODATĂ în aplicație:
 *   GOOGLE_VISION_API_KEY  – obligatoriu pentru poze
 *   GOOGLE_BOOKS_API_KEY   – opțional (fără el merge, dar cu limită mică pe zi)
 *
 * Deploy: npx supabase functions deploy identify-book   (docs/configurare.md → „Scanare”)
 */
import { cleanText, excerpt, guessLanguage, keywords, matchScore, phrases, pickBest } from './match.ts';

type Body = { image?: string; text?: string };
type Volume = {
  id: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publishedDate?: string;
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    infoLink?: string;
    language?: string;
  };
  searchInfo?: { textSnippet?: string };
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

async function ocr(imageBase64: string): Promise<string> {
  const key = Deno.env.get('GOOGLE_VISION_API_KEY');
  if (!key) throw new Error('vision_not_configured');
  const res = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requests: [
        {
          image: { content: imageBase64 },
          features: [{ type: 'DOCUMENT_TEXT_DETECTION' }],
          imageContext: { languageHints: ['ro', 'en'] },
        },
      ],
    }),
  });
  const data = await res.json();
  if (!res.ok || data.responses?.[0]?.error) {
    console.error('vision', res.status, JSON.stringify(data).slice(0, 500));
    throw new Error('vision_failed');
  }
  return data.responses?.[0]?.fullTextAnnotation?.text ?? '';
}

async function books(q: string, lang: string | null): Promise<Volume[]> {
  const key = Deno.env.get('GOOGLE_BOOKS_API_KEY');
  const url = new URL('https://www.googleapis.com/books/v1/volumes');
  url.searchParams.set('q', q);
  url.searchParams.set('maxResults', '20');
  if (lang) url.searchParams.set('langRestrict', lang);
  url.searchParams.set('printType', 'books');
  if (key) url.searchParams.set('key', key);
  const res = await fetch(url);
  if (!res.ok) {
    console.error('books', res.status, (await res.text()).slice(0, 300));
    return [];
  }
  const data = await res.json();
  return (data.items ?? []).filter((v: Volume) => v.volumeInfo?.title);
}

const stripHtml = (s = '') =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  try {
    const source = body.image ? 'photo' : 'text';
    const raw = body.image ? await ocr(body.image) : (body.text ?? '');
    const text = body.image ? cleanText(raw) : raw.replace(/\s+/g, ' ').trim();
    if (text.split(' ').length < 2) return json({ error: 'no_text' }, 422);

    // Întâi fraze exacte (cele mai sigure), apoi cuvintele-cheie, fără ghilimele
    const tries = [...phrases(text).map((p) => ({ q: `"${p}"`, phrase: p }))];
    const kw = keywords(text);
    if (kw.length >= 3) tries.push({ q: kw.join(' '), phrase: kw.join(' ') });

    const lang = guessLanguage(text);
    for (const t of tries) {
      // Întâi doar în limba textului; dacă nu e nimic, în orice limbă
      let found = await books(t.q, lang);
      if (!found.length && lang) found = await books(t.q, null);
      const best = pickBest(
        found.map((v) => ({
          v,
          id: v.id,
          authors: v.volumeInfo?.authors ?? [],
          language: v.volumeInfo?.language,
          snippetScore: matchScore(t.phrase, stripHtml(v.searchInfo?.textSnippet)),
        })),
        lang,
      );
      if (!best) continue;
      // Căutarea fără ghilimele găsește ușor ceva oarecare: o acceptăm doar dacă fragmentul chiar seamănă
      const exact = t.q.startsWith('"');
      if (!exact && best.score < 50) continue;

      const info = best.v.volumeInfo!;
      const cover = (info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail)?.replace('http://', 'https://');
      return json({
        source,
        match: Math.max(best.score, exact ? 80 : 0),
        passage: source === 'text' ? text : excerpt(text, t.phrase),
        book: {
          id: best.v.id,
          title: info.title,
          subtitle: info.subtitle ?? null,
          authors: info.authors ?? [],
          year: info.publishedDate?.slice(0, 4) ?? null,
          cover: cover ? cover.replace('&edge=curl', '') : null,
          link: info.infoLink ?? null,
          language: info.language ?? null,
        },
      });
    }
    return json({ error: 'not_found', text: excerpt(text) }, 404);
  } catch (e) {
    const code = e instanceof Error ? e.message : 'failed';
    console.error('identify-book', code);
    return json(
      { error: code === 'vision_not_configured' ? code : 'failed' },
      code === 'vision_not_configured' ? 503 : 500,
    );
  }
});
