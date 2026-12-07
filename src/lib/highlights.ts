import { getReading } from './books';
import { getPinned, getTopics } from './posts';

/**
 * What the side column ("rail") shows besides search and RSS, each only when it has
 * something: the pinned post, the four most-used topics and the books being read now
 * (switched on as `reading` in the books list; finished books are never shown).
 */
export async function getHighlights() {
  const pinned = await getPinned();
  const topics = (await getTopics()).slice(0, 4);
  const books = (await getReading()).slice(0, 2);
  return { pinned, topics, books };
}
