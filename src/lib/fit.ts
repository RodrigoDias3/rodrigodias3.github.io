/** Advance widths of the display font, in thousandths of an em. */
const advance: Record<string, number> = {
  A: 861, B: 761, C: 832, D: 813, E: 703, F: 664, G: 870, H: 860, I: 303, J: 465, K: 843, L: 606, M: 1009, N: 870, O: 865, P: 734, Q: 908, R: 797, S: 736, T: 680, U: 794, V: 869, W: 1142, X: 846, Y: 814, Z: 696,
  a: 717, b: 716, c: 665, d: 717, e: 684, f: 415, g: 690, h: 708, i: 287, j: 287, k: 708, l: 287, m: 1099, n: 708, o: 686, p: 716, q: 717, r: 430, s: 615, t: 451, u: 709, v: 673, w: 915, x: 686, y: 657, z: 592, " ": 298, ".": 245,
};

/** Letter spacing of fitted names, in em. The style sheet uses the same value. */
export const TRACKING = -0.045;

/** How wide a text is, in em, so that a name can be set to fill its line exactly. */
export const emWidth = (text: string) =>
  [...text].reduce((w, c) => w + (advance[c] ?? 720) / 1000 + TRACKING, 0) + 0.02;
