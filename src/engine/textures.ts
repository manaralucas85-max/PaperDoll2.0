import { rng, rr, shade, spark4, TAU } from './canvasUtils';
import type { TextureKind } from '../types/paperDoll';

export interface TexStyleOpts {
  base: string;
  dark: string;
  patternColor?: string;
  accentColor?: string;
  tk?: string;
  seed?: number;
  scale?: number;
}

export function knit(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string, sc = 1) {
  g.save();
  g.strokeStyle = c;
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.globalAlpha *= 0.52;
  const s = 17 * sc;
  for (let yy = y; yy < y + h; yy += s) {
    const o = (Math.floor((yy - y) / s) % 2) * (s / 2);
    for (let xx = x + o; xx < x + w; xx += s) {
      g.beginPath();
      g.moveTo(xx, yy);
      g.lineTo(xx + s / 2, yy + s * 0.62);
      g.lineTo(xx + s, yy);
      g.stroke();
    }
  }
  g.restore();
}

export function cableKnit(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  dark: string,
  light: string,
  sc = 1
) {
  knit(g, x, y, w, h, dark, sc);
  g.save();
  const colW = 46 * sc;
  const stepY = 26 * sc;
  for (let cx = x + colW * 0.5; cx < x + w; cx += colW) {
    g.lineCap = 'round';
    for (let yy = y; yy < y + h; yy += stepY) {
      g.strokeStyle = dark;
      g.lineWidth = 8 * sc;
      g.globalAlpha = 0.35;
      g.beginPath();
      g.moveTo(cx - 10 * sc, yy);
      g.bezierCurveTo(cx + 12 * sc, yy + stepY * 0.35, cx - 12 * sc, yy + stepY * 0.65, cx + 10 * sc, yy + stepY);
      g.stroke();

      g.strokeStyle = light;
      g.lineWidth = 4 * sc;
      g.globalAlpha = 0.32;
      g.beginPath();
      g.moveTo(cx + 10 * sc, yy);
      g.bezierCurveTo(cx - 12 * sc, yy + stepY * 0.35, cx + 12 * sc, yy + stepY * 0.65, cx - 10 * sc, yy + stepY);
      g.stroke();
    }
  }
  g.restore();
}

export function rib(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  g.save();
  g.strokeStyle = c;
  g.globalAlpha *= 0.55;
  g.lineWidth = 3;
  g.lineCap = 'round';
  for (let xx = x + 5; xx < x + w; xx += 10) {
    g.beginPath();
    g.moveTo(xx, y + 3);
    g.lineTo(xx, y + h - 3);
    g.stroke();
  }
  g.restore();
}

export function quilt(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string, sc = 1) {
  g.save();
  g.strokeStyle = c;
  g.lineWidth = 2.6;
  g.globalAlpha *= 0.6;
  const s = 44 * sc;
  for (let d = -h; d < w + h; d += s) {
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d + h, y + h);
    g.stroke();
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d - h, y + h);
    g.stroke();
  }
  g.restore();
}

export function plaid(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base = '#c94f4f',
  stripe1 = '#3f7d5c',
  stripe2 = '#2c2622',
  line = '#f4e3c2',
  sc = 1
) {
  g.save();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  g.globalAlpha *= 0.85;
  g.fillStyle = stripe1;
  const s = 62 * sc;
  for (let xx = x + 14 * sc; xx < x + w; xx += s) g.fillRect(xx, y, 24 * sc, h);
  for (let yy = y + 16 * sc; yy < y + h; yy += s) g.fillRect(x, yy, w, 24 * sc);
  g.globalAlpha *= 0.8;
  g.fillStyle = stripe2;
  for (let xx = x + 44 * sc; xx < x + w; xx += s) g.fillRect(xx, y, 6 * sc, h);
  for (let yy = y + 46 * sc; yy < y + h; yy += s) g.fillRect(x, yy, w, 6 * sc);
  g.fillStyle = line;
  for (let xx = x + 2 * sc; xx < x + w; xx += s) g.fillRect(xx, y, 4 * sc, h);
  for (let yy = y + 4 * sc; yy < y + h; yy += s) g.fillRect(x, yy, w, 4 * sc);
  g.restore();
}

export function gingham(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  check: string,
  sc = 1
) {
  g.save();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  const s = 24 * sc;
  g.fillStyle = check;
  g.globalAlpha = 0.4;
  for (let xx = x; xx < x + w; xx += s * 2) g.fillRect(xx, y, s, h);
  for (let yy = y; yy < y + h; yy += s * 2) g.fillRect(x, yy, w, s);
  g.restore();
}

export function houndstooth(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c1: string,
  c2: string,
  sc = 1
) {
  g.save();
  g.fillStyle = c1;
  g.fillRect(x, y, w, h);
  g.fillStyle = c2;
  const s = 26 * sc;
  for (let yy = y; yy < y + h; yy += s) {
    for (let xx = x; xx < x + w; xx += s) {
      g.fillRect(xx, yy, s * 0.5, s * 0.5);
      g.beginPath();
      g.moveTo(xx + s * 0.5, yy);
      g.lineTo(xx + s, yy);
      g.lineTo(xx + s * 0.5, yy + s * 0.5);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(xx, yy + s * 0.5);
      g.lineTo(xx + s * 0.5, yy + s * 0.5);
      g.lineTo(xx, yy + s);
      g.closePath();
      g.fill();
    }
  }
  g.restore();
}

export function denim(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base = '#5d7aa8',
  dark = '#32486e'
) {
  g.save();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(230,240,252,.25)';
  g.lineWidth = 2;
  for (let d = -h; d < w + h; d += 13) {
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d + h, y + h);
    g.stroke();
  }
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, 'rgba(255,255,255,.2)');
  gr.addColorStop(1, dark);
  g.globalAlpha = 0.45;
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.restore();
}

export function velvet(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string
) {
  g.save();
  const gr = g.createRadialGradient(x + w * 0.35, y + h * 0.3, w * 0.08, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.75);
  gr.addColorStop(0, 'rgba(255,255,255,.26)');
  gr.addColorStop(0.5, base);
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(255,255,255,.16)';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(x + w * 0.2, y);
  g.quadraticCurveTo(x + w * 0.38, y + h * 0.5, x + w * 0.18, y + h);
  g.stroke();
  g.restore();
}

export function satin(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string
) {
  g.save();
  const gr = g.createLinearGradient(x, y, x + w, y + h * 0.7);
  gr.addColorStop(0, dark);
  gr.addColorStop(0.32, base);
  gr.addColorStop(0.48, 'rgba(255,255,255,.65)');
  gr.addColorStop(0.65, base);
  gr.addColorStop(1, dark);
  g.globalAlpha = 0.85;
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.restore();
}

export function corduroy(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const step = 11 * sc;
  for (let xx = x; xx < x + w; xx += step) {
    g.strokeStyle = dark;
    g.globalAlpha = 0.45;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(xx, y);
    g.lineTo(xx, y + h);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.2)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(xx + 3, y);
    g.lineTo(xx + 3, y + h);
    g.stroke();
  }
  g.restore();
}

export function lacePattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
  sc = 1
) {
  g.save();
  const s = 34 * sc;
  g.strokeStyle = c;
  g.fillStyle = c;
  for (let yy = y + s * 0.5; yy < y + h; yy += s) {
    const off = (Math.floor((yy - y) / s) % 2) * (s * 0.5);
    for (let xx = x + off; xx < x + w; xx += s) {
      g.globalAlpha = 0.42;
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(xx, yy, s * 0.34, 0, TAU);
      g.stroke();
      g.globalAlpha = 0.65;
      g.beginPath();
      g.arc(xx, yy, s * 0.1, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

export function stripes(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c1: string,
  c2: string,
  s: number
) {
  g.save();
  g.fillStyle = c1;
  g.fillRect(x, y, w, h);
  g.fillStyle = c2;
  for (let yy = y; yy < y + h; yy += s * 2) g.fillRect(x, yy, w, s);
  g.restore();
}

export function fair(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c1: string,
  c2: string,
  c3: string
) {
  g.save();
  g.fillStyle = c1;
  g.fillRect(x, y, w, h);
  g.fillStyle = c2;
  for (let i = x; i < x + w; i += 24) {
    g.beginPath();
    g.moveTo(i, y + h * 0.5);
    g.lineTo(i + 12, y + 4);
    g.lineTo(i + 24, y + h * 0.5);
    g.lineTo(i + 12, y + h - 4);
    g.closePath();
    g.fill();
  }
  g.fillStyle = c3;
  for (let i = x + 12; i < x + w; i += 24) {
    g.beginPath();
    g.arc(i, y + h * 0.5, 3, 0, TAU);
    g.fill();
  }
  g.restore();
}

export function floral(g: CanvasRenderingContext2D, x: number, y: number, s: number, pet: string, cen: string) {
  g.save();
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 - Math.PI / 2;
    g.fillStyle = pet;
    g.beginPath();
    g.arc(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.42, 0, TAU);
    g.fill();
  }
  g.fillStyle = cen;
  g.beginPath();
  g.arc(x, y, s * 0.34, 0, TAU);
  g.fill();
  g.restore();
}

export function sprigs(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  n: number,
  pet: string,
  cen: string,
  sc = 1
) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    floral(g, x + r() * w, y + r() * h, (7 + r() * 5) * sc, pet, cen);
    g.strokeStyle = 'rgba(80,120,80,.5)';
    g.lineWidth = 2;
    const lx = x + r() * w;
    const ly = y + r() * h;
    g.beginPath();
    g.moveTo(lx, ly);
    g.quadraticCurveTo(lx + 6, ly - 8, lx + 12, ly - 10);
    g.stroke();
  }
}

export function reindeer(g: CanvasRenderingContext2D, x: number, y: number, s: number, c: string) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = c;
  const p = new Path2D();
  p.moveTo(-14, 0);
  p.lineTo(10, 0);
  p.lineTo(12, -8);
  p.lineTo(16, -14);
  p.lineTo(22, -16);
  p.lineTo(24, -12);
  p.lineTo(18, -8);
  p.lineTo(16, 2);
  p.lineTo(14, 12);
  p.lineTo(10, 12);
  p.lineTo(10, 4);
  p.lineTo(-8, 4);
  p.lineTo(-8, 12);
  p.lineTo(-12, 12);
  p.lineTo(-12, 0);
  p.closePath();
  g.fill(p);
  g.strokeStyle = c;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(20, -16);
  g.lineTo(18, -27);
  g.moveTo(18, -24);
  g.lineTo(25, -29);
  g.moveTo(18, -22);
  g.lineTo(11, -28);
  g.moveTo(-14, 1);
  g.lineTo(-19, -4);
  g.stroke();
  g.restore();
}

export function sequin(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const stepX = 20 * sc;
  const stepY = 17 * sc;
  const r = 10 * sc;
  for (let row = 0, yy = y; yy < y + h + stepY; row++, yy += stepY) {
    const off = (row % 2) * (stepX * 0.5);
    for (let col = 0, xx = x + off; xx < x + w + stepX; col++, xx += stepX) {
      const shimmer = (row * 7 + col * 11) % 5 === 0;
      g.fillStyle = shimmer ? accent : (row + col) % 2 === 0 ? base : dark;
      g.globalAlpha = shimmer ? 0.92 : 0.72;
      g.beginPath();
      g.arc(xx, yy, r, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.45)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(xx - r * 0.2, yy - r * 0.2, r * 0.52, Math.PI * 1.1, Math.PI * 1.65);
      g.stroke();
    }
  }
  const rnd = rng(42);
  g.fillStyle = pat;
  g.globalAlpha = 0.85;
  for (let i = 0; i < 16; i++) {
    g.fill(spark4(x + rnd() * w, y + rnd() * h, (4 + rnd() * 5) * sc));
  }
  g.restore();
}

export function tropical(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 19,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  for (let i = 0; i < 10; i++) {
    const lx = x + r() * w;
    const ly = y + r() * h;
    const rot = r() * TAU;
    const s = (16 + r() * 14) * sc;
    g.save();
    g.translate(lx, ly);
    g.rotate(rot);
    g.fillStyle = i % 2 === 0 ? accent : dark;
    g.globalAlpha = 0.48;
    for (let f = -2; f <= 2; f++) {
      g.beginPath();
      g.ellipse(f * s * 0.26, 0, s * 0.28, s * 0.9, f * 0.35, 0, TAU);
      g.fill();
    }
    g.restore();
  }
  for (let i = 0; i < 7; i++) {
    floral(g, x + r() * w, y + r() * h, (11 + r() * 6) * sc, pat, accent);
  }
  g.restore();
}

export function tullePattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  pat: string,
  seed = 11,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  g.strokeStyle = pat;
  g.globalAlpha = 0.26;
  g.lineWidth = 1.6;
  const step = 18 * sc;
  for (let d = -h; d < w + h; d += step) {
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d + h * 0.65, y + h);
    g.stroke();
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d - h * 0.65, y + h);
    g.stroke();
  }
  const r = rng(seed);
  g.fillStyle = pat;
  g.globalAlpha = 0.8;
  for (let i = 0; i < 28; i++) {
    g.beginPath();
    g.arc(x + r() * w, y + r() * h, (1.8 + r() * 2.2) * sc, 0, TAU);
    g.fill();
  }
  g.restore();
}

export function waterproof(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  pat: string,
  seed = 7,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const gl = g.createLinearGradient(x, y, x + w, y + h);
  gl.addColorStop(0, 'rgba(255,255,255,.32)');
  gl.addColorStop(0.45, 'rgba(255,255,255,0)');
  gl.addColorStop(0.7, 'rgba(255,255,255,.18)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gl;
  g.fillRect(x, y, w, h);

  const r = rng(seed);
  g.fillStyle = pat;
  g.globalAlpha = 0.55;
  for (let i = 0; i < 22; i++) {
    const dx = x + r() * w;
    const dy = y + r() * h;
    const ds = (4.5 + r() * 3.5) * sc;
    g.beginPath();
    g.moveTo(dx, dy - ds * 1.4);
    g.quadraticCurveTo(dx + ds, dy, dx, dy + ds);
    g.quadraticCurveTo(dx - ds, dy, dx, dy - ds * 1.4);
    g.fill();
  }
  g.restore();
}

export function oilStrokeOverlay(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lightCol: string,
  darkCol: string,
  seed = 17,
  sc = 1,
  count = 42
) {
  g.save();
  const r = rng(seed);
  // Subtle canvas linen weave
  g.strokeStyle = 'rgba(255,248,235,.09)';
  g.lineWidth = 1.4;
  const weaveStep = 14 * sc;
  for (let xx = x; xx < x + w; xx += weaveStep) {
    g.beginPath();
    g.moveTo(xx, y);
    g.lineTo(xx, y + h);
    g.stroke();
  }
  for (let yy = y; yy < y + h; yy += weaveStep) {
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + w, yy);
    g.stroke();
  }

  // Impasto brushstrokes
  for (let i = 0; i < count; i++) {
    const sx = x + r() * w;
    const sy = y + r() * h;
    const len = (18 + r() * 26) * sc;
    const thk = (6 + r() * 7) * sc;
    const ang = -0.55 + (r() - 0.5) * 0.65;
    const isLight = i % 2 === 0;
    g.save();
    g.translate(sx, sy);
    g.rotate(ang);
    // Thin dark paint ridge beneath stroke
    g.fillStyle = darkCol;
    g.globalAlpha = 0.22;
    g.beginPath();
    g.ellipse(1.5 * sc, 2 * sc, len * 0.52, thk * 0.52, 0, 0, TAU);
    g.fill();
    // Main oil brushstroke
    g.fillStyle = isLight ? lightCol : darkCol;
    g.globalAlpha = isLight ? 0.26 : 0.18;
    g.beginPath();
    g.ellipse(0, 0, len * 0.5, thk * 0.48, 0, 0, TAU);
    g.fill();
    // Bristle highlight streak
    if (isLight) {
      g.strokeStyle = 'rgba(255,252,240,.34)';
      g.lineWidth = 1.6 * sc;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-len * 0.34, -thk * 0.18);
      g.quadraticCurveTo(0, -thk * 0.3, len * 0.34, -thk * 0.12);
      g.stroke();
    }
    g.restore();
  }
  g.restore();
}

export function oilPaint(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 33,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  // Subtle canvas cross-weave
  g.strokeStyle = 'rgba(255,250,240,.08)';
  g.lineWidth = 1.5;
  const grid = 12 * sc;
  for (let xx = x; xx < x + w; xx += grid) {
    g.beginPath();
    g.moveTo(xx, y);
    g.lineTo(xx, y + h);
    g.stroke();
  }
  for (let yy = y; yy < y + h; yy += grid) {
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + w, yy);
    g.stroke();
  }

  // Dense layered painterly brushstrokes (impasto)
  const palette = [dark, base, accent, pat, base, dark];
  const areaCount = Math.max(48, Math.min(130, Math.round((w * h) / (1800 * sc * sc))));
  for (let i = 0; i < areaCount; i++) {
    const sx = x + r() * w;
    const sy = y + r() * h;
    const len = (20 + r() * 34) * sc;
    const thk = (7 + r() * 9) * sc;
    const ang = -0.45 + Math.sin((sx + sy) * 0.015) * 0.45 + (r() - 0.5) * 0.4;
    const col = palette[i % palette.length];

    g.save();
    g.translate(sx, sy);
    g.rotate(ang);

    // Shadow ridge under impasto dab
    g.fillStyle = 'rgba(42,24,14,.22)';
    g.beginPath();
    g.ellipse(1.5, 2.2, len * 0.52, thk * 0.54, 0, 0, TAU);
    g.fill();

    // Oil paint dab
    g.globalAlpha = i % 4 === 2 ? 0.85 : 0.72;
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(0, 0, len * 0.5, thk * 0.5, 0, 0, TAU);
    g.fill();

    // Fine bristle striations + specular ridge
    g.globalAlpha = 0.42;
    g.strokeStyle = i % 3 === 0 ? 'rgba(255,252,240,.7)' : dark;
    g.lineWidth = 1.6 * sc;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-len * 0.36, -thk * 0.16);
    g.quadraticCurveTo(0, -thk * 0.34, len * 0.36, -thk * 0.1);
    g.stroke();
    g.restore();
  }
  g.restore();
}

export function oilFloral(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 55,
  sc = 1
) {
  oilPaint(g, x, y, w, h, base, dark, accent, pat, seed, sc);
  g.save();
  const r = rng(seed + 101);
  const nBlossoms = Math.max(8, Math.min(22, Math.round((w * h) / (6500 * sc * sc))));
  for (let i = 0; i < nBlossoms; i++) {
    const fx = x + r() * w;
    const fy = y + r() * h;
    const fs = (10 + r() * 8) * sc;
    const petalCol = i % 2 === 0 ? pat : accent;

    // Painterly leaf strokes behind flower
    g.fillStyle = dark;
    g.globalAlpha = 0.8;
    for (let lf = -1; lf <= 1; lf += 2) {
      g.save();
      g.translate(fx + lf * fs * 0.7, fy + fs * 0.5);
      g.rotate(lf * 0.6);
      g.beginPath();
      g.ellipse(0, 0, fs * 0.72, fs * 0.28, 0, 0, TAU);
      g.fill();
      g.restore();
    }

    // Thick dabbed oil petals
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * TAU + r() * 0.25;
      g.save();
      g.translate(fx + Math.cos(a) * fs * 0.6, fy + Math.sin(a) * fs * 0.6);
      g.rotate(a);
      g.globalAlpha = 0.92;
      g.fillStyle = petalCol;
      g.beginPath();
      g.ellipse(0, 0, fs * 0.56, fs * 0.36, 0, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,252,240,.5)';
      g.lineWidth = 1.4;
      g.stroke();
      g.restore();
    }

    // Impasto blossom center
    g.globalAlpha = 0.95;
    g.fillStyle = i % 2 === 0 ? accent : '#ffe066';
    g.beginPath();
    g.arc(fx, fy, fs * 0.34, 0, TAU);
    g.fill();
  }
  g.restore();
}

export function halloweenPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 66,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);

  // Delicate spiderweb corners & diagonal filaments
  g.strokeStyle = 'rgba(255, 240, 220, 0.24)';
  g.lineWidth = 1.6 * sc;
  const webCorners = [
    [x + 6, y + 8],
    [x + w - 6, y + h * 0.35],
    [x + w * 0.25, y + h - 8],
  ];
  webCorners.forEach(([wx, wy]) => {
    for (let ring = 1; ring <= 4; ring++) {
      g.beginPath();
      g.arc(wx, wy, ring * 22 * sc, 0, TAU);
      g.stroke();
    }
    for (let sp = 0; sp < 8; sp++) {
      const a = (sp / 8) * TAU;
      g.beginPath();
      g.moveTo(wx, wy);
      g.lineTo(wx + Math.cos(a) * 88 * sc, wy + Math.sin(a) * 88 * sc);
      g.stroke();
    }
  });

  // Glowing golden stars, crescent moons & cute bats
  const count = Math.max(8, Math.min(20, Math.round((w * h) / (7500 * sc * sc))));
  for (let i = 0; i < count; i++) {
    const px = x + 16 + r() * Math.max(20, w - 32);
    const py = y + 16 + r() * Math.max(20, h - 32);
    const sz = (7 + r() * 5) * sc;
    if (i % 3 === 0) {
      // Tiny cute bat silhouette
      g.save();
      g.translate(px, py);
      g.rotate((r() - 0.5) * 0.45);
      g.fillStyle = i % 2 === 0 ? dark : '#1b1126';
      g.globalAlpha = 0.72;
      g.beginPath();
      g.moveTo(0, -sz * 0.35);
      g.quadraticCurveTo(sz * 0.7, -sz * 0.9, sz * 1.35, -sz * 0.15);
      g.quadraticCurveTo(sz * 0.75, sz * 0.25, sz * 0.32, sz * 0.35);
      g.lineTo(0, sz * 0.5);
      g.lineTo(-sz * 0.32, sz * 0.35);
      g.quadraticCurveTo(-sz * 0.75, sz * 0.25, -sz * 1.35, -sz * 0.15);
      g.quadraticCurveTo(-sz * 0.7, -sz * 0.9, 0, -sz * 0.35);
      g.closePath();
      g.fill();
      g.restore();
    } else if (i % 3 === 1) {
      g.fillStyle = accent || '#f58c28';
      g.globalAlpha = 0.82;
      g.fill(spark4(px, py, sz * 0.85));
    } else {
      // Crescent moon or glowing dot
      g.fillStyle = pat || '#ffe082';
      g.globalAlpha = 0.75;
      g.beginPath();
      g.arc(px, py, sz * 0.52, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

export function rainbowPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  _base: string,
  _dark: string,
  pat: string,
  seed = 77,
  sc = 1
) {
  g.save();
  const cols = ['#ff7eb3', '#ffa756', '#ffe066', '#6ee7b7', '#7dd3fc', '#c084fc'];
  const bandH = Math.max(14, h / cols.length);
  cols.forEach((c, idx) => {
    g.fillStyle = c;
    g.fillRect(x, y + idx * bandH, w, bandH + 2);
  });
  const gr = g.createLinearGradient(x, y, x, y + h);
  gr.addColorStop(0, 'rgba(255,255,255,0.22)');
  gr.addColorStop(1, 'rgba(80,40,90,0.14)');
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);

  const r = rng(seed);
  g.fillStyle = pat || '#fffdf6';
  for (let i = 0; i < 18; i++) {
    g.globalAlpha = 0.6 + r() * 0.35;
    g.fill(spark4(x + r() * w, y + r() * h, (3.5 + r() * 4.5) * sc));
  }
  g.restore();
}

export function mermaidScalePattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const rw = 26 * sc;
  const rh = 18 * sc;
  for (let row = 0; row * rh < h + rh; row++) {
    const yy = y + row * rh;
    const off = (row % 2) * (rw * 0.5);
    for (let col = -1; col * rw < w + rw; col++) {
      const xx = x + col * rw + off;
      const p = new Path2D();
      p.arc(xx, yy, rw * 0.54, 0, Math.PI);
      g.fillStyle = (row + col) % 3 === 0 ? accent : (row + col) % 2 === 0 ? base : dark;
      g.globalAlpha = 0.35;
      g.fill(p);
      g.strokeStyle = pat || 'rgba(220,255,250,0.65)';
      g.globalAlpha = 0.72;
      g.lineWidth = 2 * sc;
      g.stroke(p);
    }
  }
  g.restore();
}

export function galaxyPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 88,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  for (let i = 0; i < 4; i++) {
    const nx = x + r() * w;
    const ny = y + r() * h;
    const nr = (40 + r() * 60) * sc;
    const ng = g.createRadialGradient(nx, ny, 4, nx, ny, nr);
    ng.addColorStop(0, i % 2 === 0 ? accent : pat);
    ng.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.32;
    g.fillStyle = ng;
    g.beginPath();
    g.arc(nx, ny, nr, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 0.9;
  for (let i = 0; i < 24; i++) {
    const px = x + r() * w;
    const py = y + r() * h;
    if (i % 4 === 0) {
      g.fillStyle = pat || '#fffdf6';
      g.fill(spark4(px, py, (4 + r() * 5) * sc));
    } else {
      g.fillStyle = i % 3 === 0 ? accent : '#fff';
      g.beginPath();
      g.arc(px, py, (1.2 + r() * 2.2) * sc, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

export function juninaPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 99,
  sc = 1
) {
  gingham(g, x, y, w, h, base, pat, sc);
  g.save();
  const r = rng(seed);
  const patchCols = ['#f5c842', '#4dc4b2', '#d9484f', '#a678a8', '#3e7d5a'];
  // Cute stitched patchwork squares & little bunting flags
  for (let i = 0; i < 5; i++) {
    const px = x + 16 + r() * Math.max(24, w - 58);
    const py = y + 18 + r() * Math.max(24, h - 58);
    const sz = (24 + r() * 14) * sc;
    const p = new Path2D();
    rr(p, px, py, sz, sz, 4);
    g.fillStyle = patchCols[i % patchCols.length];
    g.globalAlpha = 0.85;
    g.fill(p);
    g.strokeStyle = 'rgba(255,250,240,0.85)';
    g.lineWidth = 2;
    g.setLineDash([4, 3]);
    g.stroke(p);
    g.setLineDash([]);
  }
  // Tiny string of festive flags across fabric
  g.strokeStyle = dark;
  g.lineWidth = 2;
  g.globalAlpha = 0.7;
  const fy = y + h * 0.45;
  g.beginPath();
  g.moveTo(x, fy);
  g.quadraticCurveTo(x + w / 2, fy + 22, x + w, fy);
  g.stroke();
  for (let k = 1; k <= 6; k++) {
    const fx = x + (k / 7) * w;
    const gy = fy + Math.sin((k / 7) * Math.PI) * 16;
    g.fillStyle = patchCols[(k + 1) % patchCols.length] || accent;
    g.globalAlpha = 0.9;
    g.beginPath();
    g.moveTo(fx - 7 * sc, gy);
    g.lineTo(fx + 7 * sc, gy);
    g.lineTo(fx, gy + 13 * sc);
    g.closePath();
    g.fill();
  }
  g.restore();
}

export function leopardPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  seed = 104,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  const count = Math.max(18, Math.min(48, Math.round((w * h) / (3200 * sc * sc))));
  for (let i = 0; i < count; i++) {
    const sx = x + 10 + r() * Math.max(20, w - 20);
    const sy = y + 10 + r() * Math.max(20, h - 20);
    const rad = (7 + r() * 6) * sc;
    g.save();
    g.translate(sx, sy);
    g.rotate(r() * TAU);
    g.fillStyle = accent || '#b86b35';
    g.globalAlpha = 0.72;
    g.beginPath();
    g.ellipse(0, 0, rad * 0.9, rad * 0.72, 0, 0, TAU);
    g.fill();
    // Rosette C-shaped dark spots
    g.strokeStyle = dark || '#3a2214';
    g.lineWidth = 3.2 * sc;
    g.lineCap = 'round';
    g.globalAlpha = 0.88;
    g.beginPath();
    g.arc(0, 0, rad, 0.25, Math.PI * 1.1);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, rad, Math.PI * 1.35, Math.PI * 1.95);
    g.stroke();
    g.restore();
  }
  g.restore();
}

export function frostCrystalPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  pat: string,
  seed = 108,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  for (let i = 0; i < 20; i++) {
    const px = x + r() * w;
    const py = y + r() * h;
    const sz = (5 + r() * 7) * sc;
    g.strokeStyle = pat || '#ffffff';
    g.lineWidth = 1.6 * sc;
    g.globalAlpha = 0.68;
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      g.beginPath();
      g.moveTo(px - Math.cos(a) * sz, py - Math.sin(a) * sz);
      g.lineTo(px + Math.cos(a) * sz, py + Math.sin(a) * sz);
      g.stroke();
    }
    g.fillStyle = '#ffffff';
    g.globalAlpha = 0.85;
    g.fill(spark4(px, py, sz * 0.55));
  }
  g.restore();
}

export function seashellPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 112,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  for (let i = 0; i < 14; i++) {
    const sx = x + 12 + r() * Math.max(20, w - 24);
    const sy = y + 12 + r() * Math.max(20, h - 24);
    const sz = (9 + r() * 5) * sc;
    g.save();
    g.translate(sx, sy);
    g.rotate((r() - 0.5) * 0.7);
    g.fillStyle = i % 2 === 0 ? pat || '#fff5e4' : accent || '#ffb5c5';
    g.globalAlpha = 0.85;
    g.beginPath();
    g.moveTo(0, sz * 0.7);
    g.quadraticCurveTo(-sz * 1.1, -sz * 0.2, 0, -sz * 0.85);
    g.quadraticCurveTo(sz * 1.1, -sz * 0.2, 0, sz * 0.7);
    g.closePath();
    g.fill();
    g.strokeStyle = dark;
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }
  g.restore();
}

export function peacockPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const stepX = 32 * sc;
  const stepY = 30 * sc;
  for (let row = 0; row * stepY < h + stepY; row++) {
    const yy = y + row * stepY;
    const off = (row % 2) * (stepX * 0.5);
    for (let col = -1; col * stepX < w + stepX; col++) {
      const xx = x + col * stepX + off;
      g.fillStyle = '#0f766e';
      g.globalAlpha = 0.72;
      g.beginPath();
      g.ellipse(xx, yy, 13 * sc, 16 * sc, 0, 0, TAU);
      g.fill();
      g.fillStyle = accent || '#38bdf8';
      g.globalAlpha = 0.85;
      g.beginPath();
      g.ellipse(xx, yy - 2 * sc, 8 * sc, 10 * sc, 0, 0, TAU);
      g.fill();
      g.fillStyle = pat || '#facc15';
      g.globalAlpha = 0.9;
      g.beginPath();
      g.arc(xx, yy - 3 * sc, 4 * sc, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

export function flamePattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  sc = 1
) {
  const gr = g.createLinearGradient(x, y, x, y + h);
  gr.addColorStop(0, dark);
  gr.addColorStop(0.55, base);
  gr.addColorStop(1, accent || '#fde047');
  g.save();
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  const step = 28 * sc;
  for (let xx = x; xx < x + w + step; xx += step) {
    const p = new Path2D();
    p.moveTo(xx - step * 0.5, y + h);
    p.quadraticCurveTo(xx - step * 0.15, y + h * 0.48, xx, y + h * 0.28);
    p.quadraticCurveTo(xx + step * 0.15, y + h * 0.48, xx + step * 0.5, y + h);
    p.closePath();
    g.fillStyle = pat || '#fef08a';
    g.globalAlpha = 0.55;
    g.fill(p);
  }
  g.restore();
}

export function cottonCandyPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  _base: string,
  _dark: string,
  accent: string,
  pat: string,
  seed = 120,
  sc = 1
) {
  g.save();
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, '#ffd6ea');
  gr.addColorStop(0.5, '#e8dcff');
  gr.addColorStop(1, '#c4f0ff');
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  const r = rng(seed);
  for (let i = 0; i < 12; i++) {
    const px = x + r() * w;
    const py = y + r() * h;
    const rad = (18 + r() * 14) * sc;
    g.fillStyle = i % 2 === 0 ? accent || '#fff5fb' : pat || '#e0f7ff';
    g.globalAlpha = 0.45;
    g.beginPath();
    g.arc(px, py, rad, 0, TAU);
    g.fill();
  }
  g.fillStyle = '#ffffff';
  g.globalAlpha = 0.85;
  for (let i = 0; i < 16; i++) {
    g.fill(spark4(x + r() * w, y + r() * h, (3 + r() * 3.5) * sc));
  }
  g.restore();
}

export function candyCanePattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  accent: string,
  pat: string,
  sc = 1
) {
  g.save();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  const s = 26 * sc;
  g.strokeStyle = pat || '#ffffff';
  g.lineWidth = 10 * sc;
  for (let d = -h; d < w + h; d += s * 1.4) {
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d + h, y + h);
    g.stroke();
  }
  g.strokeStyle = accent || '#2f855a';
  g.lineWidth = 3 * sc;
  for (let d = -h + 10 * sc; d < w + h; d += s * 1.4) {
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d + h, y + h);
    g.stroke();
  }
  g.restore();
}

export function applyTexture(
  g: CanvasRenderingContext2D,
  kind: TextureKind | string,
  x: number,
  y: number,
  w: number,
  h: number,
  d: TexStyleOpts
) {
  const sc = d.scale || 1;
  const pat = d.patternColor || 'rgba(255,250,240,.8)';
  if (kind === 'knit') knit(g, x, y, w, h, d.tk || d.dark, sc);
  else if (kind === 'cable') cableKnit(g, x, y, w, h, d.dark, pat, sc);
  else if (kind === 'velvet') velvet(g, x, y, w, h, d.base, d.dark);
  else if (kind === 'corduroy') corduroy(g, x, y, w, h, d.base, d.dark, sc);
  else if (kind === 'satin') satin(g, x, y, w, h, d.base, d.dark);
  else if (kind === 'lace') {
    shade(g, x, y, w, h, d.base, d.dark);
    lacePattern(g, x, y, w, h, pat, sc);
  } else if (kind === 'quilt') {
    quilt(g, x, y, w, h, pat, sc);
    shade(g, x, y, w, h, d.base, d.dark);
  } else if (kind === 'plaid') {
    plaid(g, x, y, w, h, d.base, d.accentColor || '#3f7d5c', d.dark, pat, sc);
  } else if (kind === 'gingham') {
    gingham(g, x, y, w, h, d.base, pat, sc);
  } else if (kind === 'houndstooth') {
    houndstooth(g, x, y, w, h, d.base, pat, sc);
  } else if (kind === 'denim') denim(g, x, y, w, h, d.base, d.dark);
  else if (kind === 'stripe') stripes(g, x, y, w, h, d.base, d.patternColor || d.dark, 17 * sc);
  else if (kind === 'fair') {
    knit(g, x, y, w, h, 'rgba(190,160,110,.45)', sc);
    fair(g, x, y + h * 0.28, w, 32, d.accentColor || '#d9484f', pat, d.dark);
    fair(g, x, y + h * 0.72, w, 26, d.dark, pat, d.accentColor || '#d9484f');
    reindeer(g, x + w * 0.32, y + h * 0.52, 1.5, d.dark);
    reindeer(g, x + w * 0.62, y + h * 0.52, 1.5, d.dark);
  } else if (kind === 'floral') {
    shade(g, x, y, w, h, d.base, d.dark);
    sprigs(g, x, y, w, h, d.seed || 9, 8, pat, d.accentColor || '#d9484f', sc);
  } else if (kind === 'dots') {
    shade(g, x, y, w, h, d.base, d.dark);
    const r = rng(d.seed || 5);
    g.fillStyle = pat;
    g.globalAlpha = 0.65;
    for (let i = 0; i < 65; i++) {
      g.beginPath();
      g.arc(x + r() * w, y + r() * h, (2.6 + r() * 2.2) * sc, 0, TAU);
      g.fill();
    }
  } else if (kind === 'spark') {
    shade(g, x, y, w, h, d.base, d.dark);
    const r = rng(d.seed || 6);
    g.fillStyle = pat;
    for (let i = 0; i < 24; i++) g.fill(spark4(x + r() * w, y + r() * h, (3 + r() * 4) * sc));
  } else if (kind === 'sequin') {
    sequin(g, x, y, w, h, d.base, d.dark, d.accentColor || '#eda73f', pat, sc);
  } else if (kind === 'tropical') {
    tropical(g, x, y, w, h, d.base, d.dark, d.accentColor || '#3e7d5a', pat, d.seed || 19, sc);
  } else if (kind === 'tulle') {
    tullePattern(g, x, y, w, h, d.base, d.dark, pat, d.seed || 11, sc);
  } else if (kind === 'waterproof') {
    waterproof(g, x, y, w, h, d.base, d.dark, pat, d.seed || 7, sc);
  } else if (kind === 'oil_paint') {
    oilPaint(g, x, y, w, h, d.base, d.dark, d.accentColor || '#eda73f', pat, d.seed || 33, sc);
  } else if (kind === 'oil_floral') {
    oilFloral(g, x, y, w, h, d.base, d.dark, d.accentColor || '#e3a83b', pat, d.seed || 55, sc);
  } else if (kind === 'halloween') {
    halloweenPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#f58c28', pat, d.seed || 66, sc);
  } else if (kind === 'rainbow') {
    rainbowPattern(g, x, y, w, h, d.base, d.dark, pat, d.seed || 77, sc);
  } else if (kind === 'mermaid_scale') {
    mermaidScalePattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#a7f3d0', pat, sc);
  } else if (kind === 'galaxy') {
    galaxyPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#c084fc', pat, d.seed || 88, sc);
  } else if (kind === 'junina') {
    juninaPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#f5c842', pat, d.seed || 99, sc);
  } else if (kind === 'leopard') {
    leopardPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#c27b38', d.seed || 104, sc);
  } else if (kind === 'frost_crystal') {
    frostCrystalPattern(g, x, y, w, h, d.base, d.dark, pat, d.seed || 108, sc);
  } else if (kind === 'seashell') {
    seashellPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#ffb5c5', pat, d.seed || 112, sc);
  } else if (kind === 'peacock') {
    peacockPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#38bdf8', pat, sc);
  } else if (kind === 'flame') {
    flamePattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#fde047', pat, sc);
  } else if (kind === 'cotton_candy') {
    cottonCandyPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#fff5fb', pat, d.seed || 120, sc);
  } else if (kind === 'candy_cane') {
    candyCanePattern(g, x, y, w, h, d.base, d.accentColor || '#2f855a', pat, sc);
  } else if (kind === 'plain') {
    shade(g, x, y, w, h, d.base, d.dark);
  }
}
