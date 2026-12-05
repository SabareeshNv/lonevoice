import { getCollection } from 'astro:content';

export type Book = Awaited<ReturnType<typeof getBooks>>[number];

/** Every book, in the order written in `src/content/books.yaml`. */
export const getBooks = () => getCollection('books');

/** The books being read now (switched on as `reading`), in the file's order. */
export async function getReading() {
  return (await getBooks()).filter((book) => book.data.reading);
}

/** Finished books grouped by the year they were finished, newest year first. */
export async function getBooksByYear() {
  const finished = (await getBooks()).filter((book) => !book.data.reading && book.data.year !== undefined);
  const years = Map.groupBy(finished, (book) => book.data.year ?? 0);
  return [...years].sort(([a], [b]) => b - a).map(([year, items]) => ({ year, books: items }));
}
