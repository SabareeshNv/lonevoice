/**
 * The picture shown when a post is shared (Facebook, X, WhatsApp, Telegram…): 1200 × 630,
 * the post's cover (or its generated poster) with the title over a dark fade and the site
 * name in the corner. Drawn at build time, one per post, at /og/<post>.png.
 *
 * Text is drawn with satori, which turns it into shapes, so the result doesn't depend on
 * which fonts the build machine has. The fonts are the site's own (Open Sans).
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { posterShapes, POSTER_SIZE } from './poster';

export const SHARE_SIZE = { width: 1200, height: 630 } as const;

const fontFile = (weight: 300 | 600) =>
  readFile(join(process.cwd(), 'node_modules/@fontsource/open-sans/files', `open-sans-latin-${weight}-normal.woff`));

let fonts: Promise<{ name: string; data: Buffer; weight: 300 | 600; style: 'normal' }[]> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([fontFile(300), fontFile(600)]).then(([light, bold]) => [
    { name: 'Open Sans', data: light, weight: 300 as const, style: 'normal' as const },
    { name: 'Open Sans', data: bold, weight: 600 as const, style: 'normal' as const },
  ]));

interface ShareImageOptions {
  /** The post's title, or a line of its text for an untitled post. */
  title: string;
  /** "29 NOV 2026 · SUN", already formatted. */
  dateLine: string;
  /** The post's file name: lays out the generated poster when there's no cover. */
  seed: string;
  /** The original file of the cover picture, if the post has one. */
  coverPath?: string;
  /** A very dark shade of the cover's colour as `r g b`, for the fade. */
  tint?: string;
}

/** The picture behind the text: the cover cropped to fit, or the generated poster. */
async function background({ coverPath, seed }: Pick<ShareImageOptions, 'coverPath' | 'seed'>) {
  if (coverPath) return sharp(coverPath).resize(SHARE_SIZE.width, SHARE_SIZE.height, { fit: 'cover' }).toBuffer();
  const gradients = posterShapes(seed).map(
    (shape, i) =>
      `<linearGradient id="g${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shape.from}"/><stop offset="1" stop-color="${shape.to}"/></linearGradient>`,
  );
  const polygons = posterShapes(seed).map((shape, i) => `<polygon points="${shape.points}" fill="url(#g${i})" opacity="${shape.opacity}"/>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_SIZE.width}" height="${SHARE_SIZE.height}" viewBox="0 0 ${POSTER_SIZE.width} ${POSTER_SIZE.height}" preserveAspectRatio="xMidYMid slice"><defs>${gradients.join('')}</defs><rect width="${POSTER_SIZE.width}" height="${POSTER_SIZE.height}" fill="#141414"/>${polygons.join('')}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

export async function shareImage(options: ShareImageOptions): Promise<Buffer> {
  const { title, dateLine, tint = '0 0 0' } = options;
  const [r, g, b] = tint.split(' ');

  // A dark fade over the lower part of the picture, so the title is readable on any cover.
  const fade = `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_SIZE.width}" height="${SHARE_SIZE.height}"><defs><linearGradient id="f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="rgb(${r},${g},${b})" stop-opacity="0.95"/><stop offset="0.55" stop-color="rgb(${r},${g},${b})" stop-opacity="0.75"/><stop offset="1" stop-color="rgb(${r},${g},${b})" stop-opacity="0.1"/></linearGradient></defs><rect width="${SHARE_SIZE.width}" height="${SHARE_SIZE.height}" fill="url(#f)"/></svg>`;

  const text = await satori(
    {
      type: 'div',
      props: {
        style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box', width: SHARE_SIZE.width, height: SHARE_SIZE.height, padding: '56px 72px 64px', color: '#fff', fontFamily: 'Open Sans' },
        children: [
          { type: 'div', props: { style: { fontSize: 46, fontWeight: 300, letterSpacing: '-0.03em' }, children: 'lone voice' } },
          {
            type: 'div',
            props: {
              style: { display: 'flex', flexDirection: 'column' },
              children: [
                { type: 'div', props: { style: { fontSize: 22, fontWeight: 600, letterSpacing: '0.1em', color: '#ff8a1f' }, children: dateLine } },
                { type: 'div', props: { style: { marginTop: 14, fontSize: 68, fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.02em', lineClamp: 3 }, children: title } },
              ],
            },
          },
        ],
      },
    } as Parameters<typeof satori>[0],
    { width: SHARE_SIZE.width, height: SHARE_SIZE.height, fonts: await loadFonts() },
  );

  return sharp(await background(options))
    .composite([{ input: Buffer.from(fade) }, { input: Buffer.from(text) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}
