/**
 * The six objects of the home page story, each made of the same number of small cubes ("bits").
 * Pure geometry, no WebGL: every function marks cells of a 3D grid, and `build` turns the cells into
 * one Float32Array of [x, y, z, colour + size / 2] per cube.
 */
export const VIOLET = 0;
export const BLUE = 1;
export const CYAN = 2;
export const ORANGE = 3;
export const WHITE = 4;
export const DARK = 5;
export const CORAL = 6;
export const GREEN = 7;
export const DIM = 8;

/** Small seeded generator, so the picture is the same on every visit. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Grid {
  readonly g: number;
  readonly cells = new Map<number, { i: number; j: number; k: number; c: number; s: number }>();
  readonly loose: number[][] = [];
  constructor(g: number) {
    this.g = g;
  }
  id(i: number, j: number, k: number) {
    return (i + 200) * 160000 + (j + 200) * 400 + (k + 200);
  }
  set(i: number, j: number, k: number, c: number, s = 1) {
    this.cells.set(this.id(i, j, k), { i, j, k, c, s });
  }
  /** Marks every cell of a box for which `f` gives a colour. */
  fill(x: [number, number], y: [number, number], z: [number, number], f: (x: number, y: number, z: number) => number, s = 1) {
    const { g } = this;
    for (let i = Math.ceil(x[0] / g); i * g <= x[1]; i++)
      for (let j = Math.ceil(y[0] / g); j * g <= y[1]; j++)
        for (let k = Math.ceil(z[0] / g); k * g <= z[1]; k++) {
          const c = f(i * g, j * g, k * g);
          if (c >= 0) this.set(i, j, k, c, s);
        }
  }
  ball(x: number, y: number, z: number, r: number, c: number, s = 1) {
    this.fill([x - r, x + r], [y - r, y + r], [z - r, z + r], (a, b, d) => ((a - x) ** 2 + (b - y) ** 2 + (d - z) ** 2 <= r * r ? c : -1), s);
  }
  /** Cubes that are hidden on all six sides are never seen, so they are dropped. */
  surface(): number[][] {
    const out: number[][] = [];
    for (const { i, j, k, c, s } of this.cells.values()) {
      const has = (a: number, b: number, d: number) => (this.cells.get(this.id(i + a, j + b, k + d))?.s ?? 0) >= 1;
      if (s >= 1 && has(1, 0, 0) && has(-1, 0, 0) && has(0, 1, 0) && has(0, -1, 0) && has(0, 0, 1) && has(0, 0, -1)) continue;
      out.push([i * this.g, j * this.g, k * this.g, c, s * this.g * 0.9]);
    }
    return [...out, ...this.loose];
  }
}

type Shape = (v: Grid, r: () => number) => void;

const zero: Shape = (v, r) => {
  for (let a = 0; a < Math.PI * 2; a += v.g * 0.22) v.ball(1.24 * Math.cos(a), 1.78 * Math.sin(a), 0, 0.42, VIOLET);
  for (const c of v.cells.values()) {
    const t = (c.j * v.g + 2.2) / 4.4 + (r() - 0.5) * 0.24;
    c.c = t > 0.66 ? VIOLET : t > 0.34 ? BLUE : CYAN;
  }
  v.fill([-0.6, 0.6], [-0.6, 0.6], [-0.6, 0.6], (x, y, z) => (Math.abs(x) + Math.abs(y) + Math.abs(z) < 0.52 ? ORANGE : -1));
};

const chip: Shape = (v) => {
  const { g } = v;
  v.fill([-1.55, 1.55], [-1.55, 1.55], [-0.16, 0.16], () => DARK);
  const top = Math.floor(0.16 / g);
  const half = Math.floor(1.55 / g);
  const die = Math.floor(0.72 / g);
  // printed tracks from the middle to the edge
  for (let n = -3; n <= 3; n++) {
    const at = Math.round((n * 0.36) / g);
    for (let d = die; d <= half; d++) {
      const bend = Math.round(at * (0.55 + 0.45 * Math.min(1, (d - die) / (half - die) / 0.6)));
      for (const [i, j] of [[d, bend], [-d, bend], [bend, d], [bend, -d]] as const) v.set(i, j, top, Math.abs(n) % 2 ? CYAN : BLUE);
    }
  }
  v.fill([-0.72, 0.72], [-0.72, 0.72], [0.16, 0.16 + g * 2], (x, y) => (Math.abs(x) < 0.36 && Math.abs(y) < 0.36 ? ORANGE : VIOLET));
  for (let n = -5; n <= 5; n++) {
    const a = Math.round((n * 0.27) / g);
    for (let d = half + 1; d <= half + Math.round(0.42 / g); d++) for (const [i, j] of [[d, a], [-d, a], [a, d], [a, -d]] as const) v.set(i, j, d > half + 2 ? -1 : 0, WHITE);
  }
};

const snake: Shape = (v) => {
  const turns = 2.55;
  const skin = (u: number) => (Math.sin(u * 62) > 0.1 ? BLUE : CYAN);
  const at = (u: number) => {
    const a = u * Math.PI * 2 * turns + 0.7;
    const R = 1.5 - 0.72 * u;
    return [R * Math.cos(a), -1.45 + 1.62 * u, R * Math.sin(a)] as const;
  };
  for (let u = 0; u <= 1; u += v.g * 0.035) {
    const [x, y, z] = at(u);
    v.ball(x, y, z, Math.min(0.36, 0.1 + u * 1.7), skin(u));
  }
  // the neck rises from the last coil and turns to face you
  const [x0, y0, z0] = at(1);
  const [cx, cy, cz] = [x0 * 1.1 - 0.2, 1.0, z0 - 0.35];
  const [hx, hy, hz] = [0.1, 1.42, 0.72];
  for (let t = 0; t <= 1; t += v.g * 0.2) {
    const q = 1 - t;
    v.ball(q * q * x0 + 2 * q * t * cx + t * t * hx, q * q * y0 + 2 * q * t * cy + t * t * hy, q * q * z0 + 2 * q * t * cz + t * t * hz, 0.35 - 0.05 * Math.sin(t * Math.PI), skin(1 + t * 0.42));
  }
  v.fill([hx - 0.5, hx + 0.5], [hy - 0.4, hy + 0.4], [hz - 0.5, hz + 0.75], (x, y, z) => (((x - hx) / 0.46) ** 2 + ((y - hy) / 0.33) ** 2 + ((z - hz - 0.12) / 0.62) ** 2 <= 1 ? BLUE : -1));
  for (const s of [-1, 1]) v.ball(hx + s * 0.29, hy + 0.2, hz + 0.4, Math.max(0.1, v.g * 0.8), ORANGE);
  for (let t = 0; t < 0.42; t += v.g * 0.5) v.ball(hx, hy - 0.12 - t * 0.12, hz + 0.72 + t, v.g * 0.55, CORAL, 0.6);
};

const cup: Shape = (v, r) => {
  const { g } = v;
  const R = (y: number) => 1.08 + 0.13 * y;
  v.fill([-1.4, 1.4], [-1.05, 0.72], [-1.4, 1.4], (x, y, z) => {
    const d = Math.hypot(x, z);
    if (d > R(y)) return -1;
    if (d > R(y) - g * 1.25 || y < -1.05 + g) return y + (r() - 0.5) * 0.35 > -0.15 ? ORANGE : CORAL;
    return y > 0.45 && y <= 0.45 + g ? DARK : -1;
  });
  v.fill([-1.8, 1.8], [-1.3, -1.3 + g * 1.5], [-1.8, 1.8], (x, y, z) => (Math.hypot(x, z) < (y < -1.3 + g * 0.6 ? 1.2 : 1.75) ? WHITE : -1));
  for (let a = -1.75; a <= 1.75; a += g * 0.4) v.ball(1.12 + 0.52 * Math.cos(a), -0.12 + 0.5 * Math.sin(a), 0, 0.15, ORANGE);
  for (const [x, z, ph, h] of [[-0.45, 0.1, 0, 1.15], [0.05, -0.15, 2.1, 1.5], [0.5, 0.15, 4, 1.05]] as const)
    for (let t = 0; t < 1; t += g * 0.42) v.ball(x + 0.16 * Math.sin(ph + t * 6.4), 0.95 + t * h, z, 0.1 * (1 - t * 0.35), WHITE, 0.72 - t * 0.35);
};

const network: Shape = (v) => {
  const layers = [3, 4, 4, 2];
  const tones = [ORANGE, VIOLET, BLUE, CYAN];
  const node = (l: number, n: number) => [-1.95 + l * 1.3, (n - (layers[l]! - 1) / 2) * 1.06, Math.sin(l * 2.1 + n * 1.7) * 0.32] as const;
  for (let l = 0; l < layers.length; l++) {
    for (let n = 0; n < layers[l]!; n++) {
      const [x, y, z] = node(l, n);
      v.ball(x, y, z, 0.29, tones[l]!);
      for (let m = 0; m < (layers[l + 1] ?? 0); m++) {
        const [a, b, c] = node(l + 1, m);
        const len = Math.hypot(a - x, b - y, c - z);
        const strong = (n * 3 + m * 5 + l) % 4 === 0;
        for (let d = 0.34; d < len - 0.3; d += v.g * 1.05) v.loose.push([x + ((a - x) * d) / len, y + ((b - y) * d) / len, z + ((c - z) * d) / len, strong ? tones[l + 1]! : DIM, v.g * (strong ? 0.5 : 0.32)]);
      }
    }
  }
};

const one: Shape = (v, r) => {
  v.fill([-0.36, 0.36], [-1.75, 1.75], [-0.36, 0.36], () => GREEN);
  v.fill([-1.05, 1.05], [-1.75, -1.25], [-0.36, 0.36], () => GREEN);
  for (let t = 0; t <= 1; t += v.g * 0.4) v.fill([-0.3 - t * 0.72, 0.1 - t * 0.72], [1.4 - t * 0.55 - 0.32, 1.4 - t * 0.55 + 0.34], [-0.36, 0.36], () => GREEN);
  for (const c of v.cells.values()) {
    const t = (c.j * v.g + 1.75) / 3.5 + (r() - 0.5) * 0.26;
    c.c = t > 0.6 ? GREEN : t > 0.26 ? CYAN : BLUE;
  }
};

export const SHAPES: Shape[] = [zero, chip, snake, cup, network, one];

/** Finest grid whose visible cubes still fit the budget. */
export function finest(shape: Shape, n: number): { g: number; count: number } {
  let best = { g: 0.4, count: 0 };
  for (let g = 0.3; g > 0.05; g *= 0.97) {
    const v = new Grid(g);
    shape(v, rng(7));
    const count = v.surface().length;
    if (count > n) return best;
    best = { g, count };
  }
  return best;
}

/** Grid sizes found with `finest` for each budget, so visitors do not wait for that search. */
export const SIZES: Record<number, number[]> = {
  3000: [0.0887, 0.0915, 0.1065, 0.1098, 0.0674, 0.0739],
  1500: [0.124, 0.1318, 0.1489, 0.1489, 0.1002, 0.0972],
};

export function build(shape: Shape, g: number, n: number, seed: number): Float32Array {
  const r = rng(seed);
  const v = new Grid(g);
  shape(v, rng(7));
  const pts = v.surface();
  const spare = n - pts.length;
  // left-over cubes: a few float around as dust, the rest hide inside the object
  for (let i = 0; i < spare; i++) {
    if (i < n * 0.045) {
      const a = r() * Math.PI * 2;
      const e = Math.acos(2 * r() - 1);
      const d = 2.5 + r() * 1.9;
      pts.push([d * Math.sin(e) * Math.cos(a) * 1.25, d * Math.cos(e) * 0.85, d * Math.sin(e) * Math.sin(a) * 0.7, [DIM, VIOLET, BLUE, CYAN][Math.floor(r() * 4)]!, 0.02 + r() * 0.035]);
    } else {
      const at = pts[Math.floor(r() * Math.max(1, n - spare))] ?? [0, 0, 0];
      pts.push([at[0]!, at[1]!, at[2]!, DIM, 0]);
    }
  }
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pts[i], pts[j]] = [pts[j]!, pts[i]!];
  }
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const [x, y, z, c, s] = pts[i]!;
    out.set([x!, y!, z!, c! + Math.min(0.98, s! * 2)], i * 4);
  }
  return out;
}
