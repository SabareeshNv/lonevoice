/** The share picture of every post, drawn at build time: /og/<post>.png (see src/lib/share-image.ts). */
import type { APIRoute, GetStaticPaths } from 'astro';
import { coverAccent } from '@/lib/accent';
import { dateParts } from '@/lib/format';
import { displayTitle, getPosts, type Post } from '@/lib/posts';
import { shareImage } from '@/lib/share-image';

export const getStaticPaths = (async () => {
  const posts = await getPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Post };
  const { cover, date } = post.data;
  const { day, month, weekday, year } = dateParts(date);
  const png = await shareImage({
    title: displayTitle(post),
    dateLine: `${day} ${month} ${year} · ${weekday}`,
    seed: post.id,
    coverPath: cover ? (cover as ImageMetadata & { fsPath: string }).fsPath : undefined,
    tint: cover ? (await coverAccent(cover)).tint : undefined,
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
