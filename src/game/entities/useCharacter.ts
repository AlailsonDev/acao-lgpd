import { useMemo } from 'react';
import * as THREE from 'three';
import { AnimController } from '../characters/AnimController';
import { createCharacter, createPhone } from '../characters/models';
import type { AnimName } from '../characters/anims';

/**
 * Instancia um personagem realista (GLB já pré-carregado), seu AnimationMixer,
 * o controle das expressões faciais e o celular que aparece na mão quando necessário.
 */
export function useCharacter(id: string) {
  return useMemo(() => {
    const inst = createCharacter(id);
    const ctrl = new AnimController(inst.root, inst.clips);
    ctrl.play('idle', 0);
    const phone = createPhone();
    if (inst.hands.right) {
      inst.hands.right.add(phone);
      phone.position.set(0.09, 0.02, 0.03);
      phone.rotation.set(0, Math.PI / 2, Math.PI / 2);
    }
    let typingT = Math.random() * 10;
    const hands = inst.hands;
    /** Atualiza animação, rosto e detalhes (digitação, celular). */
    const tick = (dt: number, anim: AnimName, talking: boolean) => {
      ctrl.update(dt);
      phone.visible = anim === 'phone';
      if (anim === 'work' && hands.right && hands.left) {
        // Digitação: pequenos toques alternados das mãos sobre o teclado
        typingT += dt * 11;
        hands.right.rotateZ(Math.max(0, Math.sin(typingT)) * 0.14);
        hands.left.rotateZ(Math.max(0, Math.sin(typingT + 1.9)) * 0.14);
      }
      inst.face.update(dt, {
        talking,
        smiling: anim === 'celebrate' || anim === 'wave',
        worried: anim === 'worried',
      });
    };
    return { root: inst.root as THREE.Object3D, ctrl, tick, sex: inst.sex };
  }, [id]);
}

export function lerpAngle(a: number, b: number, t: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
