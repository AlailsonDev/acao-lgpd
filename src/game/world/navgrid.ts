// Grade de navegação + A* para os funcionários circularem pelo escritório.
import { COLLIDERS } from './collision';

export const CELL = 0.25;
const MIN_X = -1, MIN_Z = -1, MAX_X = 33, MAX_Z = 28;
export const GW = Math.ceil((MAX_X - MIN_X) / CELL);
export const GH = Math.ceil((MAX_Z - MIN_Z) / CELL);
const INFLATE = 0.3;

let grid: Uint8Array = new Uint8Array(GW * GH);

export function rebuildNavGrid() {
  grid = new Uint8Array(GW * GH);
  for (const b of COLLIDERS) {
    if (!b.enabled || !b.nav) continue;
    const x0 = Math.floor((b.minX - INFLATE - MIN_X) / CELL);
    const x1 = Math.floor((b.maxX + INFLATE - MIN_X) / CELL);
    const z0 = Math.floor((b.minZ - INFLATE - MIN_Z) / CELL);
    const z1 = Math.floor((b.maxZ + INFLATE - MIN_Z) / CELL);
    for (let gz = Math.max(0, z0); gz <= Math.min(GH - 1, z1); gz++) {
      for (let gx = Math.max(0, x0); gx <= Math.min(GW - 1, x1); gx++) grid[gz * GW + gx] = 1;
    }
  }
}
rebuildNavGrid();

const toCell = (x: number, z: number) => [Math.floor((x - MIN_X) / CELL), Math.floor((z - MIN_Z) / CELL)] as const;
const toWorld = (gx: number, gz: number) => ({ x: MIN_X + (gx + 0.5) * CELL, z: MIN_Z + (gz + 0.5) * CELL });
const blocked = (gx: number, gz: number) => gx < 0 || gz < 0 || gx >= GW || gz >= GH || grid[gz * GW + gx] === 1;

function nearestFree(gx: number, gz: number): [number, number] | null {
  if (!blocked(gx, gz)) return [gx, gz];
  for (let r = 1; r < 12; r++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        if (!blocked(gx + dx, gz + dz)) return [gx + dx, gz + dz];
      }
    }
  }
  return null;
}

function lineOfSight(a: { x: number; z: number }, b: { x: number; z: number }) {
  const dist = Math.hypot(b.x - a.x, b.z - a.z);
  const steps = Math.ceil(dist / (CELL * 0.5));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const [gx, gz] = toCell(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t);
    if (blocked(gx, gz)) return false;
  }
  return true;
}

// Heap binário simples
class Heap {
  items: number[] = []; prio: number[] = [];
  push(v: number, p: number) {
    this.items.push(v); this.prio.push(p);
    let i = this.items.length - 1;
    while (i > 0) {
      const pa = (i - 1) >> 1;
      if (this.prio[pa] <= this.prio[i]) break;
      [this.items[pa], this.items[i]] = [this.items[i], this.items[pa]];
      [this.prio[pa], this.prio[i]] = [this.prio[i], this.prio[pa]];
      i = pa;
    }
  }
  pop() {
    const top = this.items[0];
    const lastV = this.items.pop()!, lastP = this.prio.pop()!;
    if (this.items.length) {
      this.items[0] = lastV; this.prio[0] = lastP;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < this.items.length && this.prio[l] < this.prio[m]) m = l;
        if (r < this.items.length && this.prio[r] < this.prio[m]) m = r;
        if (m === i) break;
        [this.items[m], this.items[i]] = [this.items[i], this.items[m]];
        [this.prio[m], this.prio[i]] = [this.prio[i], this.prio[m]];
        i = m;
      }
    }
    return top;
  }
  get size() { return this.items.length; }
}

/** Calcula um caminho suavizado entre dois pontos. O ponto final exato é acrescentado ao fim. */
export function findPath(from: { x: number; z: number }, to: { x: number; z: number }): { x: number; z: number }[] | null {
  const s0 = toCell(from.x, from.z);
  const e0 = toCell(to.x, to.z);
  const s = nearestFree(s0[0], s0[1]);
  const e = nearestFree(e0[0], e0[1]);
  if (!s || !e) return null;
  const start = s[1] * GW + s[0];
  const goal = e[1] * GW + e[0];
  const g = new Float32Array(GW * GH).fill(Infinity);
  const came = new Int32Array(GW * GH).fill(-1);
  const closed = new Uint8Array(GW * GH);
  const heap = new Heap();
  g[start] = 0;
  heap.push(start, 0);
  const ex = e[0], ez = e[1];
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false;
  let guard = 0;
  while (heap.size && guard++ < 60000) {
    const cur = heap.pop();
    if (cur === goal) { found = true; break; }
    if (closed[cur]) continue;
    closed[cur] = 1;
    const cx = cur % GW, cz = (cur / GW) | 0;
    for (const [dx, dz, cost] of dirs) {
      const nx = cx + dx, nz = cz + dz;
      if (blocked(nx, nz)) continue;
      if (dx !== 0 && dz !== 0 && (blocked(cx + dx, cz) || blocked(cx, cz + dz))) continue;
      const ni = nz * GW + nx;
      const ng = g[cur] + cost;
      if (ng < g[ni]) {
        g[ni] = ng;
        came[ni] = cur;
        const h = Math.hypot(nx - ex, nz - ez);
        heap.push(ni, ng + h);
      }
    }
  }
  if (!found) return null;
  const cells: { x: number; z: number }[] = [];
  for (let c = goal; c !== -1; c = came[c]) cells.push(toWorld(c % GW, (c / GW) | 0));
  cells.reverse();
  // Suavização por linha de visada
  const pts: { x: number; z: number }[] = [{ x: from.x, z: from.z }];
  let anchor = pts[0];
  for (let i = 1; i < cells.length; i++) {
    if (!lineOfSight(anchor, cells[i])) {
      anchor = cells[i - 1];
      pts.push(anchor);
    }
  }
  pts.push({ x: to.x, z: to.z });
  return pts.slice(1);
}
