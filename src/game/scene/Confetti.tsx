import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../store';

// Confete da comemoração final, na Sala de Reuniões.
const N = 260;
const COLORS = ['#f2c14e', '#2a9d8f', '#e9894a', '#d9534f', '#5aa469', '#2a7fba', '#8e6bbf'];

export function Confetti() {
  const active = useGame((s) => s.finalStage >= 3);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => Array.from({ length: N }, () => ({
    x: 8 + Math.random() * 8, y: 2.5 + Math.random() * 4, z: 0.5 + Math.random() * 8,
    vy: 0.6 + Math.random() * 0.8, rx: Math.random() * 6, ry: Math.random() * 6, spin: 2 + Math.random() * 4, sway: Math.random() * 6,
  })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.06, 0.1), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), []);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m || !active) return;
    const t = state.clock.elapsedTime;
    data.forEach((d, i) => {
      d.y -= d.vy * dt;
      if (d.y < 0.02) d.y = 3 + Math.random() * 2;
      d.rx += d.spin * dt; d.ry += d.spin * 0.7 * dt;
      dummy.position.set(d.x + Math.sin(t + d.sway) * 0.2, d.y, d.z);
      dummy.rotation.set(d.rx, d.ry, 0);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < N; i++) m.setColorAt(i, new THREE.Color(COLORS[i % COLORS.length]));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);

  return <instancedMesh ref={mesh} args={[geo, mat, N]} visible={active} frustumCulled={false} />;
}
