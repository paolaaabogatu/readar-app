/**
 * Cărți și citate de pe Acasă. Deocamdată sunt fixe, în aplicație (clasici români în domeniul public);
 * mai târziu vin din Supabase. Coperțile sunt desenate în aplicație (culoare + titlu), nu imagini.
 */
export type Book = {
  id: string;
  title: string;
  author: string;
  /** Timpul de citit pentru „pagina zilei”. */
  minutes: number;
  /** Culoarea copertei (din paleta Readar). */
  cover: string;
  quote: string;
};

export type Quote = { id: string; text: string; author: string; source: string };

export const BOOKS: Book[] = [
  {
    id: 'luceafarul',
    title: 'Luceafărul',
    author: 'Mihai Eminescu',
    minutes: 25,
    cover: '#2f5d93',
    quote: '„A fost odată ca-n povești,\nA fost ca niciodată…”',
  },
  {
    id: 'amintiri',
    title: 'Amintiri din copilărie',
    author: 'Ion Creangă',
    minutes: 30,
    cover: '#0b2a52',
    quote: '„Stau câteodată și-mi aduc aminte ce vremi și ce oameni mai erau în părțile noastre…”',
  },
  {
    id: 'moara',
    title: 'Moara cu noroc',
    author: 'Ioan Slavici',
    minutes: 35,
    cover: '#6b533e',
    quote:
      '„Omul să fie mulțumit cu sărăcia sa, căci, dacă e vorba, nu bogăția, ci liniștea colibei tale te face fericit.”',
  },
  {
    id: 'harap-alb',
    title: 'Povestea lui Harap-Alb',
    author: 'Ion Creangă',
    minutes: 40,
    cover: '#a3474d',
    quote: '„Dumnezeu să ne ție, că cuvântul din poveste, înainte mult mai este.”',
  },
];

export const QUOTES: Quote[] = [
  {
    id: 'q1',
    text: '„Stau câteodată și-mi aduc aminte ce vremi și ce oameni mai erau în părțile noastre…”',
    author: 'Ion Creangă',
    source: 'Amintiri din copilărie',
  },
  {
    id: 'q2',
    text: '„A fost odată ca-n povești, / A fost ca niciodată…”',
    author: 'Mihai Eminescu',
    source: 'Luceafărul',
  },
  {
    id: 'q3',
    text: '„Cu mâine zilele-ți adaugi, / Cu ieri viața ta o scazi”',
    author: 'Mihai Eminescu',
    source: 'Glossă',
  },
];

/** Cartea zilei: se schimbă la miezul nopții, prin rotație. */
export function bookOfTheDay(date = new Date()): Book {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86_400_000);
  return BOOKS[dayOfYear % BOOKS.length];
}
