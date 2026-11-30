import { getCollection } from 'astro:content';

export type Book = Awaited<ReturnType<typeof getBooks>>[number];

/** A web-address-friendly version of a title: "Ikigai: The Japanese Secret…" becomes "ikigai-the-japanese-secret". */
const slugify = (title: string) =>
  title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');

/**
 * Every book, in the order written in `src/content/books.yaml`, each with the `slug` its own
 * page lives at (/books/<slug>/). Two books with the same title get -2, -3… after it.
 */
export async function getBooks() {
  const entries = await getCollection('books');
  const used = new Set<string>();
  return entries.map((entry) => {
    const base = slugify(entry.data.title) || `book-${entry.id}`;
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    return { ...entry, slug };
  });
}

/** Books grouped by the year they were finished, newest year first. */
export async function getBooksByYear() {
  const books = await getBooks();
  const years = Map.groupBy(books, (book) => book.data.year);
  return [...years]
    .sort(([a], [b]) => b - a)
    .map(([year, items]) => ({ year, books: items }));
}
