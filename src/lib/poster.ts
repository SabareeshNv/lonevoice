/**
 * A generated picture for a post that has none: angled pink-to-orange shapes like the
 * ones behind the header, laid out differently for every post. The layout comes from the
 * post's file name, so a post always gets the same picture, on every build.
 *
 * Used by the timeline card and post page (src/components/PosterArt.astro) and by the
 * share image (src/lib/share-image.ts), so the same picture appears everywhere.
 */

export interface PosterShape {
  points: string;
  from: string;
  to: string;
  opacity: number;
}

/** The poster is drawn on a 760 × 560 sheet and cropped to fit its frame. */
export const POSTER_SIZE = { width: 760, height: 560 } as const;

/** Gradient pairs, all taken from the site's colours. */
const BLENDS: [string, string][] = [
  ['#e6007e', '#ff6a00'],
  ['#ff6a00', '#b0005a'],
  ['#d6006f', '#8f004a'],
  ['#f25c05', '#d6006f'],
  ['#b84200', '#e6007e'],
];

/** A small seeded random number generator (mulberry32), so a name always gives the same numbers. */
function random(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function posterShapes(seed: string): PosterShape[] {
  const next = random(seed);
  const { width, height } = POSTER_SIZE;
  const lean = 150 + next() * 170; // how far the shapes slant: the top sits this far right of the bottom
  const count = 4 + Math.floor(next() * 2);
  const shapes: PosterShape[] = [];
  for (let i = 0; i < count; i++) {
    const [from, to] = BLENDS[Math.floor(next() * BLENDS.length)];
    const wide = 70 + next() * 200;
    const left = next() * (width - 120);
    // Wider shapes sit further back and are fainter; narrow ones are brighter.
    shapes.push({
      points: `${left + lean + wide},0 ${left + lean},0 ${left},${height} ${left + wide},${height}`,
      from,
      to,
      opacity: +(0.3 + next() * 0.55).toFixed(2),
    });
  }
  return shapes.sort((a, b) => b.points.length - a.points.length || a.opacity - b.opacity);
}
