/**
 * Covers are made in several widths and the browser picks the one its screen needs (a
 * phone at 3x needs about 1100 px, a retina laptop about 1500 px). A cover is never made
 * wider than the original picture, so use pictures at least 1600 px wide.
 */
export const COVER_WIDTHS = [480, 720, 960, 1280, 1600, 2000];

/**
 * How wide a timeline card's cover is shown, at each layout (see theme.css for the
 * breakpoints): the content column minus the date column and gutters.
 */
export const CARD_COVER_SIZES =
  '(min-width: 90rem) 46rem, (min-width: 64rem) calc(100vw - 33rem), (min-width: 48rem) calc(100vw - 10rem), calc(100vw - 2rem)';

/** How wide the cover at the top of a post page is shown: full width on phones. */
export const POST_COVER_SIZES =
  '(min-width: 90rem) 65rem, (min-width: 48rem) calc(100vw - 13rem), (min-width: 40rem) calc(100vw - 3rem), 100vw';
