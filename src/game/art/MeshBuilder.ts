import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Classes de material compartilhadas por todo o jogo.
// Cada objeto é montado com várias peças e depois mesclado em uma malha por classe,
// o que reduz drasticamente as chamadas de desenho.
export type MatClass = 'std' | 'shiny' | 'glow' | 'glass' | 'skin';

const materialCache = new Map<string, THREE.Material>();

export function sharedMaterial(cls: MatClass, skinned = false): THREE.Material {
  const key = `${cls}:${skinned}`;
  let m = materialCache.get(key);
  if (m) return m;
  switch (cls) {
    case 'glow':
      m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
      break;
    case 'glass':
      m = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, depthWrite: false });
      break;
    case 'shiny':
      m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.15 });
      break;
    case 'skin':
      m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
      break;
    default:
      m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
  }
  materialCache.set(key, m);
  return m;
}

const tmpColor = new THREE.Color();
const tmpMat = new THREE.Matrix4();
const tmpQuat = new THREE.Quaternion();
const tmpEuler = new THREE.Euler();

export interface PartOpts {
  pos?: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number];
  cls?: MatClass;
  bone?: number;
}

interface Part { geo: THREE.BufferGeometry; cls: MatClass; bone: number }

export class MeshBuilder {
  parts: Part[] = [];
  /** Matriz-base aplicada a todas as próximas peças (para montar sub-objetos). */
  base = new THREE.Matrix4();

  add(geo: THREE.BufferGeometry, color: string | number, o: PartOpts = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv');
    if (g.getAttribute('uv1')) g.deleteAttribute('uv1');
    tmpEuler.set(...(o.rot ?? [0, 0, 0]));
    tmpQuat.setFromEuler(tmpEuler);
    tmpMat.compose(new THREE.Vector3(...(o.pos ?? [0, 0, 0])), tmpQuat, new THREE.Vector3(...(o.scale ?? [1, 1, 1])));
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(this.base, tmpMat));
    const n = g.getAttribute('position').count;
    const col = new Float32Array(n * 3);
    tmpColor.set(color);
    // Cores em espaço linear (o renderer converte para sRGB)
    for (let i = 0; i < n; i++) { col[i * 3] = tmpColor.r; col[i * 3 + 1] = tmpColor.g; col[i * 3 + 2] = tmpColor.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.parts.push({ geo: g, cls: o.cls ?? 'std', bone: o.bone ?? -1 });
    return this;
  }

  box(w: number, h: number, d: number, color: string | number, o: PartOpts = {}) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, o);
  }
  rbox(w: number, h: number, d: number, r: number, color: string | number, o: PartOpts = {}) {
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.002, rr)), color, o);
  }
  cyl(rt: number, rb: number, h: number, color: string | number, o: PartOpts = {}, seg = 16) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, o);
  }
  sphere(r: number, color: string | number, o: PartOpts = {}, ws = 16, hs = 12) {
    return this.add(new THREE.SphereGeometry(r, ws, hs), color, o);
  }
  capsule(r: number, len: number, color: string | number, o: PartOpts = {}) {
    return this.add(new THREE.CapsuleGeometry(r, len, 4, 12), color, o);
  }
  /** Caixa "em pé" apoiada no chão: y é a base. */
  boxOn(w: number, h: number, d: number, color: string | number, x: number, y: number, z: number, o: PartOpts = {}) {
    return this.box(w, h, d, color, { ...o, pos: [x, y + h / 2, z] });
  }
  rboxOn(w: number, h: number, d: number, r: number, color: string | number, x: number, y: number, z: number, o: PartOpts = {}) {
    return this.rbox(w, h, d, r, color, { ...o, pos: [x, y + h / 2, z] });
  }

  withBase(m: THREE.Matrix4, fn: () => void) {
    const prev = this.base.clone();
    this.base = prev.clone().multiply(m);
    fn();
    this.base = prev;
  }

  /** Mescla tudo em uma malha por classe de material. */
  build(opts: { castShadow?: boolean; receiveShadow?: boolean } = {}): THREE.Group {
    const group = new THREE.Group();
    const byCls = new Map<MatClass, THREE.BufferGeometry[]>();
    for (const p of this.parts) {
      const arr = byCls.get(p.cls) ?? [];
      arr.push(p.geo);
      byCls.set(p.cls, arr);
    }
    for (const [cls, geos] of byCls) {
      const merged = mergeGeometries(geos, false);
      if (!merged) continue;
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, sharedMaterial(cls));
      mesh.castShadow = opts.castShadow ?? (cls !== 'glow' && cls !== 'glass');
      mesh.receiveShadow = opts.receiveShadow ?? cls !== 'glow';
      mesh.name = `merged-${cls}`;
      group.add(mesh);
    }
    for (const p of this.parts) p.geo.dispose();
    this.parts = [];
    return group;
  }

}

/** Gera textura de canvas (para pisos, telas, placas). */
export function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, repeat?: [number, number]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}
