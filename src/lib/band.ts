import { getBooksByYear } from './books';
import { getPinned, getPosts, getTopics } from './posts';

/**
 * What the homepage band shows, each panel only when it has something: the pinned post,
 * the newest post with a picture, the four most-used topics and the latest books.
 */
export async function getBand() {
  const pinned = await getPinned();
  const photo = (await getPosts()).find((post) => post.data.cover && post.id !== pinned?.id);
  const topics = (await getTopics()).slice(0, 4);
  const books = (await getBooksByYear())[0]?.books.slice(0, 2) ?? [];
  return { pinned, photo, topics, books, isEmpty: !pinned && !photo && !topics.length && !books.length };
}

export type Band = Awaited<ReturnType<typeof getBand>>;
