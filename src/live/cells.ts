// Terminal cell geometry — the live footer and selection region must
// measure DISPLAYED width, not JavaScript string length: a combining
// accent takes no cell, an emoji or a CJK glyph takes two, and an ANSI
// escape takes none. Clipping by string length corrupts all three.
//
// width() counts columns; clip() truncates to a cell budget while
// preserving escape sequences (and appending a reset so a cut line
// never bleeds style into the next one); stripCtl() neutralizes
// untrusted excerpts before they are ever painted.

const ANSI = /\x1b\[[0-9;?]*[a-zA-Z]|\x1b\][^\x07]*\x07/g;
const CTL = /[\x00-\x1f\x7f]/g;

export function stripCtl(s: string): string {
  return s.replace(CTL, " ").replace(ANSI, "");
}

// Zero-width: combining marks, variation selectors, joiners, format
// controls — they ride on the previous glyph, they don't take a cell.
const ZERO = /[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe00-\ufe0f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufe00-\ufe0f\u{1d173}-\u{1d17a}\u{e0100}-\u{e01ef}]/u;

// Two cells: East-Asian wide/fullwidth + emoji pictographs.
const WIDE = /[\u1100-\u115f\u2329\u232a\u2e80-\u303e\u3040-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6\u{1f300}-\u{1faff}\u{1fc00}-\u{1fffd}\u{20000}-\u{2fffd}\u{30000}-\u{3fffd}]/u;

export function width(s: string): number {
  let w = 0;
  const clean = s.replace(ANSI, "");
  for (const ch of clean) {
    if (ZERO.test(ch)) continue;
    w += WIDE.test(ch) ? 2 : 1;
  }
  return w;
}

// Truncate to `max` cells. Escape sequences pass through untouched;
// if the line carried styling, a reset closes it after the ellipsis.
export function clip(s: string, max: number): string {
  const budget = Math.max(0, max);
  if (width(s) <= budget) return s;
  const out: string[] = [];
  let w = 0;
  let styled = false;
  let i = 0;
  const limit = Math.max(0, budget - 1); // room for the ellipsis
  while (i < s.length) {
    ANSI.lastIndex = i;
    const m = ANSI.exec(s);
    if (m && m.index === i) { out.push(m[0]); styled = true; i += m[0].length; continue; }
    const cp = s.codePointAt(i)!;
    const ch = String.fromCodePoint(cp);
    const cw = ZERO.test(ch) ? 0 : WIDE.test(ch) ? 2 : 1;
    if (w + cw > limit) break;
    out.push(ch);
    w += cw;
    i += ch.length;
  }
  return out.join("") + "…" + (styled ? "\x1b[0m" : "");
}
