import { buildWallSegments, OFFICE_W } from './layout';
import { FOOTPRINTS, PLACEMENTS, type Placement } from './furniture';

export interface AABB {
  id: string;
  minX: number; maxX: number; minZ: number; maxZ: number;
  nav: boolean;      // bloqueia a navegação dos NPCs
  enabled: boolean;  // pode ser desativado (ex.: porta destrancada)
}

export function footprintAABB(p: Placement): AABB | null {
  const fp = FOOTPRINTS[p.type];
  if (!fp) return null;
  const r = p.rot ?? 0;
  const quarter = Math.round(Math.abs(r) / (Math.PI / 2)) % 2 === 1;
  const fw = (p.props?.len as number) ?? fp.w;
  const w = quarter ? fp.d : fw;
  const d = quarter ? fw : fp.d;
  return {
    id: p.id,
    minX: p.x - w / 2, maxX: p.x + w / 2,
    minZ: p.z - d / 2, maxZ: p.z + d / 2,
    nav: fp.nav !== false, enabled: true,
  };
}

function build(): AABB[] {
  const list: AABB[] = [];
  for (const s of buildWallSegments()) {
    if (s.y0 > 0.01) continue; // vergas acima das portas não bloqueiam
    list.push({
      id: `wall-${s.id}`,
      minX: s.cx - s.sx / 2, maxX: s.cx + s.sx / 2,
      minZ: s.cz - s.sz / 2, maxZ: s.cz + s.sz / 2,
      nav: true, enabled: true,
    });
  }
  for (const p of PLACEMENTS) {
    const a = footprintAABB(p);
    if (a) list.push(a);
  }
  // Porta trancada do arquivo (removida quando o jogador obtém a chave)
  list.push({ id: 'door-arquivo', minX: 27.6, maxX: 29.0, minZ: 8.85, maxZ: 9.15, nav: true, enabled: true });
  // Limites da área externa (calçada em frente à entrada)
  list.push({ id: 'ext-w', minX: 4.5, maxX: 5, minZ: 22, maxZ: 30, nav: true, enabled: true });
  list.push({ id: 'ext-e', minX: 21, maxX: 21.5, minZ: 22, maxZ: 30, nav: true, enabled: true });
  list.push({ id: 'ext-s', minX: 4.5, maxX: 21.5, minZ: 27.6, maxZ: 28, nav: true, enabled: true });
  void OFFICE_W;
  return list;
}

export const COLLIDERS: AABB[] = build();

export function setColliderEnabled(id: string, enabled: boolean) {
  const c = COLLIDERS.find((a) => a.id === id);
  if (c) c.enabled = enabled;
}

/** Empurra um círculo para fora de todas as caixas. Retorna a nova posição. */
export function resolveCircle(x: number, z: number, radius: number, extra?: { x: number; z: number; r: number }[]) {
  let px = x, pz = z;
  for (let iter = 0; iter < 3; iter++) {
    for (const b of COLLIDERS) {
      if (!b.enabled) continue;
      const cx = Math.max(b.minX, Math.min(px, b.maxX));
      const cz = Math.max(b.minZ, Math.min(pz, b.maxZ));
      const dx = px - cx, dz = pz - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius) {
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2);
          const push = radius - d;
          px += (dx / d) * push;
          pz += (dz / d) * push;
        } else {
          // centro dentro da caixa: sai pelo lado mais próximo
          const l = px - b.minX, r = b.maxX - px, t = pz - b.minZ, bt = b.maxZ - pz;
          const m = Math.min(l, r, t, bt);
          if (m === l) px = b.minX - radius;
          else if (m === r) px = b.maxX + radius;
          else if (m === t) pz = b.minZ - radius;
          else pz = b.maxZ + radius;
        }
      }
    }
    if (extra) {
      for (const c of extra) {
        const dx = px - c.x, dz = pz - c.z;
        const min = radius + c.r;
        const d2 = dx * dx + dz * dz;
        if (d2 < min * min && d2 > 1e-8) {
          const d = Math.sqrt(d2);
          px += (dx / d) * (min - d);
          pz += (dz / d) * (min - d);
        }
      }
    }
  }
  return { x: px, z: pz };
}

/** Testa se um segmento cruza uma caixa (usado para câmera e visão). */
export function segmentHitsBox(ax: number, az: number, bx: number, bz: number, b: { minX: number; maxX: number; minZ: number; maxZ: number }) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dz = bz - az;
  const clip = (p: number, q: number) => {
    if (Math.abs(p) < 1e-9) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  return clip(-dx, ax - b.minX) && clip(dx, b.maxX - ax) && clip(-dz, az - b.minZ) && clip(dz, b.maxZ - az);
}
