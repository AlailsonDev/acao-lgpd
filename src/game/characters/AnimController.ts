import * as THREE from 'three';
import type { AnimName } from './anims';

// Controla o AnimationMixer de um personagem com transições suaves (crossfade).
// Algumas ações do jogo reaproveitam clipes de captura de movimento existentes.
const CLIP_FOR: Partial<Record<AnimName, string>> = { interact: 'point' };

export class AnimController {
  mixer: THREE.AnimationMixer;
  actions = new Map<string, THREE.AnimationAction>();
  current: AnimName | null = null;

  constructor(root: THREE.Object3D, clips: THREE.AnimationClip[]) {
    this.mixer = new THREE.AnimationMixer(root);
    for (const c of clips) this.actions.set(c.name, this.mixer.clipAction(c));
  }

  private get(name: AnimName) {
    return this.actions.get(CLIP_FOR[name] ?? name) ?? null;
  }

  play(name: AnimName, fade = 0.35, timeScale = 1) {
    const next = this.get(name) ?? this.get('idle');
    if (!next) return;
    next.timeScale = timeScale;
    if (this.current === name && next.isRunning()) return;
    const prev = this.current ? this.get(this.current) : null;
    next.reset();
    next.setEffectiveWeight(1);
    next.play();
    if (prev && prev !== next) next.crossFadeFrom(prev, fade, true);
    else next.fadeIn(fade);
    // Cada personagem começa o ciclo num ponto diferente, para não ficarem sincronizados
    if (['idle', 'work', 'sit', 'talk', 'phone', 'use'].includes(name)) next.time = Math.random() * next.getClip().duration;
    this.current = name;
  }

  setTimeScale(ts: number) {
    if (!this.current) return;
    const a = this.get(this.current);
    if (a) a.timeScale = ts;
  }

  update(dt: number) { this.mixer.update(dt); }
}
