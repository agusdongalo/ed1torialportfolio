// Measures a glyph's real pixel shape so a camera "dive" can be anchored to a
// point that is guaranteed to be inside the ink (or inside the counter of an "O").

export interface GlyphInfo {
  /** anchor point, em units, x from glyph origin, y from the *top of a line-height:1 box* */
  xEm: number;
  yEm: number;
  /** radius of the largest inscribed circle around the anchor (em) */
  rEm: number;
  /** extents of the empty region around the anchor (hole mode), em */
  rxEm: number;
  ryEm: number;
}

export function analyzeGlyph(
  char: string,
  family: string,
  weight: number | string,
  mode: "solid" | "hole"
): GlyphInfo {
  const S = 200;
  const step = 2;
  const W = Math.ceil(S * 1.6);
  const H = Math.ceil(S * 1.8);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `${weight} ${S}px ${family}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#000";
  const x0 = S * 0.3;
  const baseY = S * 1.3;
  const m = ctx.measureText(char);
  ctx.fillText(char, x0, baseY);
  const asc = (m.fontBoundingBoxAscent ?? S * 0.95) / S;
  const desc = (m.fontBoundingBoxDescent ?? S * 0.25) / S;
  const baselineTop = (1 - (asc + desc)) / 2 + asc; // em from top of line-height:1 box

  const data = ctx.getImageData(0, 0, W, H).data;
  const cols = Math.floor(W / step);
  const rows = Math.floor(H / step);
  const ink = new Uint8Array(cols * rows);
  let minX = cols,
    maxX = 0,
    minY = rows,
    maxY = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = data[((j * step) * W + i * step) * 4 + 3];
      if (a > 128) {
        ink[j * cols + i] = 1;
        if (i < minX) minX = i;
        if (i > maxX) maxX = i;
        if (j < minY) minY = j;
        if (j > maxY) maxY = j;
      }
    }
  }
  // Chamfer distance transform: distance to nearest cell of the *opposite* class
  const target = mode === "solid" ? 1 : 0;
  const INF = 1e6;
  const d = new Float32Array(cols * rows);
  for (let k = 0; k < d.length; k++) d[k] = ink[k] === target ? INF : 0;
  const at = (i: number, j: number) =>
    i < 0 || j < 0 || i >= cols || j >= rows ? 0 : d[j * cols + i];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      if (d[k] === 0) continue;
      d[k] = Math.min(d[k], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + 1.414, at(i + 1, j - 1) + 1.414);
    }
  for (let j = rows - 1; j >= 0; j--)
    for (let i = cols - 1; i >= 0; i--) {
      const k = j * cols + i;
      if (d[k] === 0) continue;
      d[k] = Math.min(d[k], at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + 1.414, at(i - 1, j + 1) + 1.414);
    }

  // Pick the best anchor
  let best = -1,
    bi = 0,
    bj = 0;
  const cx = (minX + maxX) / 2,
    cy = (minY + maxY) / 2;
  for (let j = minY; j <= maxY; j++)
    for (let i = minX; i <= maxX; i++) {
      if (ink[j * cols + i] !== target) continue;
      if (mode === "hole") {
        // the counter must be near the glyph centre
        if (Math.abs(i - cx) > (maxX - minX) * 0.25 || Math.abs(j - cy) > (maxY - minY) * 0.3) continue;
      }
      const v = d[j * cols + i] - 0.002 * Math.hypot(i - cx, j - cy);
      if (v > best) {
        best = v;
        bi = i;
        bj = j;
      }
    }

  // extents of the empty region (hole mode) by ray marching from the anchor
  const march = (dx: number, dy: number) => {
    let i = bi,
      j = bj,
      n = 0;
    while (i > 0 && j > 0 && i < cols - 1 && j < rows - 1 && ink[j * cols + i] === target) {
      i += dx;
      j += dy;
      n++;
    }
    return n * step;
  };
  const left = march(-1, 0),
    right = march(1, 0),
    up = march(0, -1),
    down = march(0, 1);

  return {
    xEm: (bi * step - x0) / S,
    yEm: baselineTop + (bj * step - baseY) / S,
    rEm: (best * step) / S,
    rxEm: Math.min(left, right) / S,
    ryEm: Math.min(up, down) / S,
  };
}

export async function ensureFonts() {
  try {
    await Promise.all([
      document.fonts.load('400 100px "Anton"'),
      document.fonts.load('400 16px "Space Grotesk"'),
    ]);
    await document.fonts.ready;
  } catch {
    /* fall back to system fonts */
  }
}
