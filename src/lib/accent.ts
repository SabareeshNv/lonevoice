/**
 * The main colour of a cover picture, found at build time, so each post can pick up a
 * touch of its own picture's colour (the fade behind a title, a thin rule, a tile tint).
 * Text colours never change with it: tags stay pink and dates orange.
 */
import sharp from 'sharp';

export interface Accent {
  /** A bright, readable version of the picture's colour, such as `#d96a3b`. */
  hex: string;
  /** A very dark version as `r g b`, for fades that sit behind white text. */
  tint: string;
}

const cache = new Map<string, Promise<Accent>>();

/** The weighted average of the picture's colours: bright, saturated pixels count most, so a grey sky doesn't win. */
async function measure(path: string): Promise<Accent> {
  const { data, info } = await sharp(path).resize(48, 48, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let r = 0;
  let g = 0;
  let b = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    const [pr, pg, pb] = [data[i], data[i + 1], data[i + 2]];
    const max = Math.max(pr, pg, pb);
    const min = Math.min(pr, pg, pb);
    const lightness = (max + min) / 510;
    const saturation = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));
    const weight = 0.02 + saturation * (1 - Math.abs(2 * lightness - 1));
    r += pr * weight;
    g += pg * weight;
    b += pb * weight;
    total += weight;
  }
  const [h, s] = toHsl(r / total, g / total, b / total);
  const bright = fromHsl(h, Math.max(s, 0.5), 0.55);
  const dark = fromHsl(h, Math.max(s, 0.5) * 0.8, 0.09);
  return { hex: `#${bright.map((v) => v.toString(16).padStart(2, '0')).join('')}`, tint: dark.join(' ') };
}

/** The accent of a cover (an Astro image), measured once per picture. */
export function coverAccent(cover: ImageMetadata): Promise<Accent> {
  // Astro adds the picture's file path to its metadata at build time, though it isn't in the public type.
  const { fsPath: path } = cover as ImageMetadata & { fsPath: string };
  if (!cache.has(path)) cache.set(path, measure(path));
  return cache.get(path)!;
}

/** The CSS custom properties that carry a cover's accent: put them on the element that wraps the post. */
export const accentStyle = (accent: Accent) => `--cover-accent: ${accent.hex}; --cover-tint: ${accent.tint}`;

function toHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}

function fromHsl(h: number, s: number, l: number): [number, number, number] {
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t: number) => {
    t = (t + 1) % 1;
    const v = t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
    return Math.round(v * 255);
  };
  return [channel(h + 1 / 3), channel(h), channel(h - 1 / 3)];
}
