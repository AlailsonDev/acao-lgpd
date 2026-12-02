import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { canvasTexture } from '../art/MeshBuilder';
import { allActiveTargets, trackedTargets, targetPosition, targetKey } from '../systems/targets';
import { useGame } from '../store';

// Marcadores "!" flutuantes sobre funcionários e objetos com algo a fazer.
function markerTex(color: string) {
  return canvasTexture(128, 160, (c) => {
    c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4;
    c.fillStyle = color;
    c.beginPath();
    c.arc(64, 60, 50, 0, Math.PI * 2);
    c.moveTo(40, 98); c.lineTo(64, 140); c.lineTo(88, 98);
    c.fill();
    c.shadowColor = 'transparent';
    c.lineWidth = 6; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(64, 60, 50, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#ffffff';
    c.font = '900 76px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('!', 64, 64);
  });
}

const POOL = 14;

export function Markers() {
  const mats = useMemo(() => ({
    gold: new THREE.SpriteMaterial({ map: markerTex('#f2a71b'), depthTest: false, transparent: true }),
    blue: new THREE.SpriteMaterial({ map: markerTex('#2a8fbd'), depthTest: false, transparent: true }),
  }), []);
  const sprites = useMemo(() => Array.from({ length: POOL }, () => {
    const s = new THREE.Sprite(mats.blue);
    s.renderOrder = 999;
    s.visible = false;
    return s;
  }), [mats]);
  const cache = useRef<{ t: number; list: { key: string; tracked: boolean; t: any }[] }>({ t: 0, list: [] });

  useFrame((state, dt) => {
    const s = useGame.getState();
    cache.current.t -= dt;
    if (cache.current.t <= 0) {
      cache.current.t = 0.3;
      const tracked = new Set(trackedTargets().map(targetKey));
      const seen = new Set<string>();
      const list: { key: string; tracked: boolean; t: any }[] = [];
      for (const t of allActiveTargets()) {
        const k = targetKey(t);
        if (seen.has(k) || t.type === 'room') continue;
        seen.add(k);
        list.push({ key: k, tracked: tracked.has(k), t });
      }
      cache.current.list = list;
    }
    const hide = s.screen !== 'playing' || !!s.dialog || s.finalStage === 2 || s.finalStage === 3;
    const time = state.clock.elapsedTime;
    sprites.forEach((sp, i) => {
      const item = cache.current.list[i];
      if (!item || hide) { sp.visible = false; return; }
      const pos = targetPosition(item.t);
      if (!pos) { sp.visible = false; return; }
      sp.visible = true;
      sp.material = item.tracked ? mats.gold : mats.blue;
      const bob = Math.sin(time * 3 + i) * 0.08;
      sp.position.set(pos.x, pos.y + bob, pos.z);
      const sc = item.tracked ? 0.55 : 0.42;
      sp.scale.set(sc * 0.8, sc, 1);
    });
  });

  return (
    <group>
      {sprites.map((s, i) => <primitive key={i} object={s} />)}
    </group>
  );
}
