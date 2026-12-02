import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../systems/bus';
import { useGame } from '../store';

// Câmera em terceira pessoa com acompanhamento suave.
// Arrastar com o mouse (ou o dedo) gira a câmera; a roda do mouse aproxima/afasta.
export function CameraRig() {
  const { camera, gl } = useThree();
  const st = useRef({ yaw: 0, pitch: 0.92, dist: 8.2, look: new THREE.Vector3(13, 1, 18), dragging: false, lastX: 0, lastY: 0, menuYaw: 0.6, initialized: false });

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => {
      if (useGame.getState().screen !== 'playing') return;
      st.current.dragging = true; st.current.lastX = e.clientX; st.current.lastY = e.clientY;
      el.setPointerCapture?.(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!st.current.dragging) return;
      const sp = useGame.getState().settings.cameraSpeed;
      st.current.yaw -= (e.clientX - st.current.lastX) * 0.006 * sp;
      st.current.pitch = THREE.MathUtils.clamp(st.current.pitch + (e.clientY - st.current.lastY) * 0.004 * sp, 0.45, 1.3);
      st.current.lastX = e.clientX; st.current.lastY = e.clientY;
    };
    const up = () => { st.current.dragging = false; };
    const wheel = (e: WheelEvent) => {
      if (useGame.getState().screen !== 'playing') return;
      st.current.dist = THREE.MathUtils.clamp(st.current.dist + Math.sign(e.deltaY) * 0.8, 4.5, 15);
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    el.addEventListener('wheel', wheel, { passive: true });
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('wheel', wheel);
    };
  }, [gl]);

  const desired = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = useGame.getState();
    const c = st.current;
    if (s.screen === 'menu' || s.screen === 'create') {
      c.menuYaw += dt * 0.04;
      lookTarget.current.set(16, 0, 11);
      const d = 31, pitch = 0.82;
      desired.current.set(16 + Math.sin(c.menuYaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, 11 + Math.cos(c.menuYaw) * Math.cos(pitch) * d);
      c.initialized = false;
    } else {
      const p = world.player;
      let dist = c.dist, pitch = c.pitch;
      lookTarget.current.set(p.x, 1.1, p.z);
      if (s.dialog?.npc) {
        const n = world.npcPos.get(s.dialog.npc);
        if (n) lookTarget.current.set((p.x + n.x) / 2, 1.25, (p.z + n.z) / 2);
        dist = Math.min(dist, 5.6); pitch = Math.min(pitch, 0.7);
      } else if (s.dialog || s.minigame) {
        dist = Math.min(dist, 6.5);
      }
      if ((s.finalStage === 2 || s.finalStage === 3) && s.screen === 'playing') {
        lookTarget.current.set(12, 1.0, 4.4); dist = 9.5; pitch = 0.95;
      }
      desired.current.set(
        lookTarget.current.x + Math.sin(c.yaw) * Math.cos(pitch) * dist,
        lookTarget.current.y + Math.sin(pitch) * dist,
        lookTarget.current.z + Math.cos(c.yaw) * Math.cos(pitch) * dist,
      );
      if (!c.initialized) { camera.position.copy(desired.current); c.look.copy(lookTarget.current); c.initialized = true; }
    }
    const k = 1 - Math.exp(-dt * (s.screen === 'playing' ? 4.5 : 1.5));
    camera.position.lerp(desired.current, k);
    c.look.lerp(lookTarget.current, k);
    camera.lookAt(c.look);
    world.cameraYaw = c.yaw;
  });
  return null;
}
