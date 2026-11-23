/**
 * HOW LONG A GALLERY WAITS BEFORE IT MOVES ON ITS OWN.
 *
 * Every carousel starts advancing this many milliseconds after the page loads,
 * so a gallery is never a still frame nobody knows how to move. The first
 * interaction with a strip — hover, click, focus, wheel or swipe — stops its
 * slideshow for good, and `prefers-reduced-motion` turns it off entirely.
 *
 * Set to 0 to disable auto-advance site-wide.
 */
export const CAROUSEL_AUTOPLAY_MS = 8000;
