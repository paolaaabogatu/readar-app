/**
 * Din textul citit de pe pagină (OCR) sau scris de cititor alegem fraze bune de căutat în Google Books
 * și calculăm cât de bine se potrivește rezultatul. Fără dependențe: rulează în Deno (Supabase) și în Node (teste).
 */

const STOP = new Set(
  (
    'și sau dar că de la în pe cu din pentru care ce se să nu mai un o ale al lui a fi este era sunt am ai au ' +
    'the and of to in a is that it was for on with as his her he she they you i'
  ).split(' '),
);

export const words = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[„”“"«»‚'’`]/g, '')
    .split(/[^\p{L}\p{N}-]+/u)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter(Boolean);

/** Curăță textul OCR: unește cuvintele despărțite la capăt de rând și scoate rândurile-zgomot (numere de pagină, titluri scurte). */
export function cleanText(raw: string): string {
  const lines = raw
    .replace(/(\p{L})-\n(\p{L})/gu, '$1$2')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => words(l).length >= 3 && !/^\d+$/.test(l) && l !== l.toUpperCase()); // fără titluri curente (MAJUSCULE)
  return lines.join(' ').replace(/\s+/g, ' ').trim();
}

/** Câteva fraze de 6–8 cuvinte, din mijlocul textului (marginile paginii sunt cel mai des tăiate în poză). */
export function phrases(text: string, max = 3): string[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length <= 8) return tokens.length >= 2 ? [tokens.join(' ')] : [];
  const out: string[] = [];
  const len = 7;
  const starts = [0.35, 0.15, 0.6].map((f) => Math.min(tokens.length - len, Math.floor(tokens.length * f)));
  for (const s of starts) {
    const p = tokens
      .slice(s, s + len)
      .join(' ')
      .replace(/[,;:.!?()„”“"«»—–]/g, '')
      .replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
    if (p && !out.includes(p)) out.push(p);
    if (out.length >= max) break;
  }
  return out;
}

/** Cuvintele cele mai „rare” (lungi, nu de legătură), pentru căutarea de rezervă fără ghilimele. */
export function keywords(text: string, max = 8): string[] {
  const seen = new Set<string>();
  return words(text)
    .filter((w) => w.length > 3 && !STOP.has(w) && !/^\d+$/.test(w))
    .sort((a, b) => b.length - a.length)
    .filter((w) => (seen.has(w) ? false : (seen.add(w), true)))
    .slice(0, max);
}

/** Cât din fraza căutată apare în fragmentul găsit (0–100). */
export function matchScore(query: string, found: string): number {
  const q = [...new Set(words(query).filter((w) => !STOP.has(w)))];
  if (!q.length) return 0;
  const f = new Set(words(found));
  const hit = q.filter((w) => f.has(w)).length;
  return Math.round((hit / q.length) * 100);
}

/** Un fragment scurt din text pentru „Rândul tău”, tăiat la un cuvânt întreg. */
export function excerpt(text: string, around?: string, maxLen = 160): string {
  let start = 0;
  if (around) {
    const i = text.toLowerCase().indexOf(around.toLowerCase());
    if (i > 0) start = Math.max(0, text.lastIndexOf(' ', Math.max(0, i - 40)) + 1);
  }
  let s = text.slice(start);
  if (s.length > maxLen) s = s.slice(0, s.lastIndexOf(' ', maxLen)) + '…';
  return (start > 0 ? '…' : '') + s;
}

/** Limba textului, după diacritice: „ro” sau null (necunoscută). */
export function guessLanguage(text: string): 'ro' | null {
  return /[ăâîșțşţ]/i.test(text) ? 'ro' : null;
}

export type Candidate = { id: string; authors: string[]; language?: string; snippetScore: number };

/**
 * Alege cartea dintre rezultate. Contează, în ordine:
 * fraza chiar apare în fragment; limba e aceeași cu a textului; autorul apare în mai multe rezultate
 * (o carte cunoscută are multe ediții, pe când o lucrare care doar o citează apare o dată).
 */
export function pickBest<T extends Candidate>(items: T[], lang: string | null): (T & { score: number }) | null {
  const freq = new Map<string, number>();
  for (const it of items)
    for (const a of new Set(it.authors.map((x) => x.toLowerCase()))) freq.set(a, (freq.get(a) ?? 0) + 1);
  const ranked = items.map((it) => {
    const authorBoost = Math.max(0, ...it.authors.map((a) => (freq.get(a.toLowerCase()) ?? 1) - 1));
    const langBoost = lang && it.language ? (it.language === lang ? 25 : -25) : 0;
    return { ...it, score: it.snippetScore, rank: it.snippetScore + langBoost + Math.min(authorBoost, 4) * 8 };
  });
  ranked.sort((a, b) => b.rank - a.rank);
  return ranked[0] ?? null;
}
