import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { AnimName } from './anims';

// Personagens realistas da Microsoft Rocketbox Avatar Library (licença MIT), os mesmos usados
// pelo Avatar Studio, convertidos para GLB otimizado (texturas WebP, malhas comprimidas com meshopt).
// Todos compartilham o mesmo esqueleto, então as animações de captura de movimento servem a qualquer um.

const modelUrls = import.meta.glob('../../assets/models/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const portraitUrls = import.meta.glob('../../assets/portraits/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const byName = (rec: Record<string, string>) => {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(rec)) out[k.split('/').pop()!.replace(/\.\w+$/, '')] = v;
  return out;
};
const MODEL_URL = byName(modelUrls);
const PORTRAIT_URL = byName(portraitUrls);

export type Sex = 'm' | 'f';

/** Avatar de origem de cada personagem (para créditos e manutenção). */
export const CHARACTER_MODELS: Record<string, { sex: Sex; source: string }> = {
  helena: { sex: 'f', source: 'Rocketbox Business_Female_04 (Avatar Studio: Sophia)' },
  juliana: { sex: 'f', source: 'Rocketbox Business_Female_01 (Avatar Studio: Aisha)' },
  patricia: { sex: 'f', source: 'Rocketbox Female_Adult_11' },
  fernanda: { sex: 'f', source: 'Rocketbox Business_Female_02' },
  cida: { sex: 'f', source: 'Rocketbox Female_Adult_02' },
  carlos: { sex: 'm', source: 'Rocketbox Business_Male_06 (Avatar Studio: Arjun)' },
  marcos: { sex: 'm', source: 'Rocketbox Male_Adult_03' },
  roberto: { sex: 'm', source: 'Rocketbox Male_Adult_13' },
  lucas: { sex: 'm', source: 'Rocketbox Male_Adult_02 (Avatar Studio: Noah)' },
  antonio: { sex: 'm', source: 'Rocketbox Male_Adult_14' },
  p1: { sex: 'm', source: 'Rocketbox Male_Adult_08 (Avatar Studio: Ryan)' },
  p2: { sex: 'f', source: 'Rocketbox Female_Adult_05 (Avatar Studio: Mia)' },
  p3: { sex: 'm', source: 'Rocketbox Business_Male_05 (Avatar Studio: Marcus)' },
  p4: { sex: 'f', source: 'Rocketbox Female_Adult_03 (Avatar Studio: Mei)' },
};

export const portraitOf = (id: string) => PORTRAIT_URL[id];

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
// Texturas por <img> em vez de fetch/createImageBitmap: funciona também em visualizadores
// que bloqueiam ou interceptam requisições (como pré-visualizações em iframe isolado).
loader.register((parser) => {
  (parser as unknown as { textureLoader: THREE.Loader }).textureLoader = new THREE.TextureLoader(parser.options.manager);
  return { name: 'textura-por-imagem' };
});

function toBase64(bytes: Uint8Array) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/**
 * Reescreve o GLB para que as texturas embutidas virem imagens data: no próprio JSON.
 * Assim o carregador não precisa criar endereços blob: nem usar fetch — ambos são
 * bloqueados em alguns visualizadores (por exemplo, pré-visualizações em iframe isolado).
 */
function inlineGlbImages(buf: ArrayBuffer): ArrayBuffer {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) return buf; // não é GLB
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen)));
  if (!json.images?.some((im: { bufferView?: number }) => im.bufferView !== undefined)) return buf;
  const binStart = 20 + jsonLen + 8;
  const binLen = dv.getUint32(20 + jsonLen, true);
  const bin = new Uint8Array(buf, binStart, binLen);
  for (const im of json.images) {
    if (im.bufferView === undefined) continue;
    const bv = json.bufferViews[im.bufferView];
    const bytes = bin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength);
    im.uri = `data:${im.mimeType ?? 'image/png'};base64,${toBase64(bytes)}`;
    delete im.bufferView;
    delete im.mimeType;
  }
  let text = JSON.stringify(json);
  while (text.length % 4) text += ' ';
  const jsonBytes = new TextEncoder().encode(text);
  const rest = new Uint8Array(buf, 20 + jsonLen); // cabeçalho e conteúdo do bloco binário
  const out = new Uint8Array(12 + 8 + jsonBytes.length + rest.length);
  const ov = new DataView(out.buffer);
  ov.setUint32(0, 0x46546c67, true);
  ov.setUint32(4, 2, true);
  ov.setUint32(8, out.length, true);
  ov.setUint32(12, jsonBytes.length, true);
  ov.setUint32(16, 0x4e4f534a, true);
  out.set(jsonBytes, 20);
  out.set(rest, 20 + jsonBytes.length);
  return out.buffer;
}

/** Lê um GLB sem fetch nem blob: quando ele já está embutido no HTML (data URI). */
async function loadGlb(url: string) {
  let buf: ArrayBuffer;
  if (url.startsWith('data:')) {
    const bin = atob(url.slice(url.indexOf(',') + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    buf = bytes.buffer;
  } else {
    buf = await (await fetch(url)).arrayBuffer();
  }
  return loader.parseAsync(inlineGlbImages(buf), '');
}

const sceneCache = new Map<string, THREE.Object3D>();
const clipCache = new Map<Sex, THREE.AnimationClip[]>();
const usedOnce = new Set<string>();
let ready = false;

/** Mantém o personagem andando no lugar: o jogo controla o deslocamento. */
function makeInPlace(clip: THREE.AnimationClip) {
  for (const t of clip.tracks) {
    if (!t.name.endsWith('.position')) continue;
    const v = t.values;
    const x0 = v[0], z0 = v[2];
    for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
  }
}

export async function preloadCharacters(onProgress?: (done: number, total: number) => void) {
  if (ready) return;
  const ids = Object.keys(CHARACTER_MODELS);
  const total = ids.length + 2;
  let done = 0;
  const tick = () => onProgress?.(++done, total);
  await Promise.all([
    ...(['m', 'f'] as Sex[]).map(async (sex) => {
      const g = await loadGlb(MODEL_URL[`anims-${sex}`]);
      for (const clip of g.animations) {
        // Remove trilhas de ossos que não existem nos personagens
        clip.tracks = clip.tracks.filter((t) => !t.name.startsWith('Bip01_Footsteps'));
        if (clip.name === 'walk') makeInPlace(clip);
      }
      clipCache.set(sex, g.animations);
      tick();
    }),
    ...ids.map(async (id) => {
      const g = await loadGlb(MODEL_URL[id]);
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.castShadow = true;
        m.receiveShadow = false;
        m.frustumCulled = false; // a caixa de contorno não acompanha a animação do esqueleto
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat.map) mat.map.anisotropy = 4;
        if (mat.alphaTest > 0) mat.alphaToCoverage = true;
      });
      sceneCache.set(id, g.scene);
      tick();
    }),
  ]);
  ready = true;
}

export const charactersReady = () => ready;

export interface CharacterInstance {
  root: THREE.Object3D;
  clips: THREE.AnimationClip[];
  face: FaceController;
  hands: { right: THREE.Object3D | null; left: THREE.Object3D | null };
  sex: Sex;
}

/** Cria uma instância (clona o esqueleto quando o mesmo modelo aparece mais de uma vez). */
export function createCharacter(id: string): CharacterInstance {
  const src = sceneCache.get(id);
  const meta = CHARACTER_MODELS[id];
  if (!src || !meta) throw new Error(`Personagem ${id} não carregado`);
  const root = usedOnce.has(id) ? SkeletonUtils.clone(src) : src;
  usedOnce.add(id);
  const wrapper = new THREE.Group();
  wrapper.name = `personagem-${id}`;
  wrapper.add(root);
  return {
    root: wrapper,
    clips: clipCache.get(meta.sex) ?? [],
    face: new FaceController(root),
    hands: { right: root.getObjectByName('Bip01_R_Hand') ?? null, left: root.getObjectByName('Bip01_L_Hand') ?? null },
    sex: meta.sex,
  };
}

/** Expressões faciais: piscar, falar e sorrir (formas de expressão do próprio modelo). */
export class FaceController {
  private meshes: THREE.Mesh[] = [];
  private blinkIn = 1 + Math.random() * 3;
  private blinkT = -1;
  private talkT = Math.random() * 10;
  private smile = 0;
  private brow = 0;
  private jaw = 0;

  constructor(root: THREE.Object3D) {
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.morphTargetDictionary && m.morphTargetInfluences) this.meshes.push(m);
    });
  }

  private set(name: string, v: number) {
    for (const m of this.meshes) {
      const i = m.morphTargetDictionary![name];
      if (i !== undefined) m.morphTargetInfluences![i] = v;
    }
  }

  update(dt: number, s: { talking?: boolean; smiling?: boolean; worried?: boolean }) {
    // Piscar a cada poucos segundos
    this.blinkIn -= dt;
    if (this.blinkIn <= 0 && this.blinkT < 0) { this.blinkT = 0; this.blinkIn = 2.2 + Math.random() * 3.5; }
    let blink = 0;
    if (this.blinkT >= 0) {
      this.blinkT += dt;
      blink = this.blinkT < 0.07 ? this.blinkT / 0.07 : this.blinkT < 0.16 ? 1 - (this.blinkT - 0.07) / 0.09 : 0;
      if (this.blinkT > 0.16) this.blinkT = -1;
    }
    // Boca durante a fala (sílabas irregulares)
    let jawTarget = 0;
    let visA = 0, visO = 0;
    if (s.talking) {
      this.talkT += dt * 9;
      const syl = Math.max(0, Math.sin(this.talkT) * 0.6 + Math.sin(this.talkT * 1.7 + 1.3) * 0.4);
      jawTarget = syl * 0.32;
      visA = syl * 0.55;
      visO = Math.max(0, Math.sin(this.talkT * 0.6)) * 0.25;
    }
    const k = Math.min(1, dt * 14);
    this.jaw += (jawTarget - this.jaw) * k;
    this.smile += ((s.smiling ? 0.7 : s.talking ? 0.15 : 0) - this.smile) * Math.min(1, dt * 4);
    this.brow += ((s.worried ? 0.8 : 0) - this.brow) * Math.min(1, dt * 4);
    this.set('blink', blink);
    this.set('jawOpen', this.jaw);
    this.set('visemeA', visA * (this.jaw > 0.02 ? 1 : 0));
    this.set('visemeO', visO * (this.jaw > 0.02 ? 1 : 0));
    this.set('smileL', this.smile);
    this.set('smileR', this.smile);
    this.set('browInnerUp', this.brow);
  }
}

/** Celular (objeto na mão durante a animação "phone"). */
export function createPhone() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.145, 0.009), new THREE.MeshStandardMaterial({ color: '#1d1f24', roughness: 0.35, metalness: 0.3 }));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.13), new THREE.MeshBasicMaterial({ color: '#7fc8ee', toneMapped: false }));
  screen.position.z = 0.0051;
  g.add(body, screen);
  g.visible = false;
  return g;
}
