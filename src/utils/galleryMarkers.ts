// Purpose: Util - src/utils/galleryMarkers.ts (The one gallery marker format)
//
// Blog bodies and project write-ups store their galleries with the same block:
//
//   [gallery
//   {video[0], "App trailer"},
//   {image[0], "The interior zones."}]
//
// `image[n]` indexes the frontmatter `scenes`, `video[n]` the frontmatter
// `videos`; each item may carry its own caption. This module is the only place
// the syntax is understood, so the blog parser and the project parser can never
// disagree about what a gallery is.

export type GalleryMarkerKind = "image" | "video";

export interface GalleryMarker {
  kind: GalleryMarkerKind;
  index: number;
  caption: string;
}

/** First line of a gallery block: `[gallery` on its own, or `[gallery {…}]`. */
export const GALLERY_OPEN_RE = /^\[gallery(?:\s|$)/i;

/**
 * One item inside a block: `{image[0]}`, `{video[1], "caption"}`. Straight or
 * curly quotes are both accepted; an unquoted trailing description still parses
 * so a half-written marker never turns into body text.
 */
const GALLERY_ITEM_RE =
  /\{\s*(image|video)\s*\[\s*(\d+)\s*\]\s*(?:,\s*(?:"([^"]*)"|'([^']*)'|([^,}]*)))?\s*\}/gi;

/**
 * A whole block inside rendered HTML, for stripping it from the prose. Items
 * are matched as a unit (`{…}`) so the `]` of `image[0]` cannot be mistaken for
 * the block's own closing bracket.
 */
export const GALLERY_BLOCK_RE =
  /\[gallery(?=[\s\]])[^\S\n]*(?:[^\[\]{}]+|\{[^{}]*\}|\[[^\]]*\])*?\]/gi;

/** Pull every `{image[n]}` / `{video[n]}` item out of a block's text. */
export function parseGalleryMarkers(text: string): GalleryMarker[] {
  const markers: GalleryMarker[] = [];

  for (const match of text.matchAll(GALLERY_ITEM_RE)) {
    const index = Number.parseInt(match[2], 10);
    if (!Number.isInteger(index) || index < 0) continue;

    const caption = (match[3] ?? match[4] ?? match[5] ?? "").trim();

    markers.push({
      kind: match[1].toLowerCase() as GalleryMarkerKind,
      index,
      caption,
    });
  }

  return markers;
}

/**
 * Read the block that starts at `lines[start]` (the `[gallery` line) and return
 * its items plus the index of its last line, so a caller walking the body can
 * skip past the whole block. An unterminated block stops at the next blank line.
 */
export function readGalleryBlock(
  lines: string[],
  start: number,
): { markers: GalleryMarker[]; end: number } {
  let end = start;
  let text = lines[start].trim().replace(/^\[gallery/i, "");

  while (!text.trimEnd().endsWith("]") && end + 1 < lines.length) {
    const next = lines[end + 1].trim();
    if (!next) break;

    end += 1;
    text += `\n${next}`;
  }

  return { markers: parseGalleryMarkers(text), end };
}
