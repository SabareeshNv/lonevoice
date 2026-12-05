import { getReading } from './books';
import { getPinned, getPosts, getTopics } from './posts';

/**
 * What the homepage band shows, each panel only when it has something: the pinned post,
 * the newest post with a picture, the four most-used topics and the books being read now
 * (switched on as `reading` in the books list).
 */
export async function getBand() {
  const pinned = await getPinned();
  const photo = (await getPosts()).find((post) => post.data.cover && post.id !== pinned?.id);
  const topics = (await getTopics()).slice(0, 4);
  const books = (await getReading()).slice(0, 2);
  return { pinned, photo, topics, books, isEmpty: !pinned && !photo && !topics.length && !books.length };
}

export type Band = Awaited<ReturnType<typeof getBand>>;
