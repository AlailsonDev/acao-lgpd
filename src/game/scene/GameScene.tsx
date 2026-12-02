import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Office } from './Office';
import { Hazards } from './Hazards';
import { Facade } from './Facade';
import { Markers } from './Markers';
import { CameraRig } from './CameraRig';
import { Confetti } from './Confetti';
import { Player } from '../entities/Player';
import { Npcs } from '../entities/Npcs';
import { useGame } from '../store';
import { bus } from '../systems/bus';
import { setColliderEnabled } from '../world/collision';
import { rebuildNavGrid } from '../world/navgrid';
import { sfx } from '../systems/sfx';

/** Coordena portas e o encerramento do jogo. */
function Director() {
  useEffect(() => {
    const syncDoor = () => {
      const open = !!useGame.getState().flags['door:porta-arquivo'];
      setColliderEnabled('door-arquivo', !open);
      rebuildNavGrid();
    };
    syncDoor();
    const offs = [
      bus.on('door:open', syncDoor),
      bus.on('final:stage', (stage: number) => {
        if (stage === 3) {
          sfx('fanfare');
          const s = useGame.getState();
          s.completeMission('treinamento');
          setTimeout(() => useGame.getState().setScreen('ending'), 5200);
        }
      }),
    ];
    const timer = setInterval(() => {
      const s = useGame.getState();
      if (s.screen === 'playing') { s.tickTime(5); s.save(); }
    }, 5000);
    return () => { offs.forEach((o) => o()); clearInterval(timer); };
  }, []);
  return null;
}

export function GameScene() {
  const quality = useGame((s) => s.settings.quality);
  const screen = useGame((s) => s.screen);
  const dpr: [number, number] = quality === 'alta' ? [1, 2] : quality === 'media' ? [1, 1.5] : [0.7, 1];
  return (
    <Canvas
      className="game-canvas"
      shadows={quality !== 'baixa' ? { type: THREE.PCFSoftShadowMap } : false}
      dpr={dpr}
      gl={{ antialias: quality !== 'baixa', powerPreference: 'high-performance' }}
      camera={{ fov: 45, near: 0.1, far: 160, position: [40, 30, 40] }}
      onCreated={({ gl }) => {
        if ((window as any).__lgpd) (window as any).__lgpd.gl = gl;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <color attach="background" args={['#cde7f5']} />
      <fog attach="fog" args={['#cde7f5', 48, 110]} />
      <Suspense fallback={null}>
        <Office />
        <Hazards />
        <Facade />
        <Npcs />
        {(screen === 'playing' || screen === 'ending') && <Player />}
        <Markers />
        <Confetti />
      </Suspense>
      <CameraRig />
      <Director />
    </Canvas>
  );
}
