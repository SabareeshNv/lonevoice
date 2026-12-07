import { getReading } from './books';
import { getPinned, getPosts, getTopics } from './posts';

/**
 * What the side column ("rail") shows besides search and RSS, each only when it has
 * something: the pinned post, the newest post with a picture, the four most-used topics
 * and the books being read now (switched on as `reading` in the books list).
 */
export async function getHighlights() {
  const pinned = await getPinned();
  const photo = (await getPosts()).find((post) => post.data.cover && post.id !== pinned?.id);
  const topics = (await getTopics()).slice(0, 4);
  const books = (await getReading()).slice(0, 2);
  return { pinned, photo, topics, books };
}
