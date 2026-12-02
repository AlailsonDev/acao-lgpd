import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MeshBuilder } from '../art/MeshBuilder';
import { C, fileCabinetModel, archiveBox, papers, m4 } from '../art/furnitureModels';
import { citizenListTexture, muralTexture } from '../art/textures';
import { useGame } from '../store';

// Objetos que mudam de aparência quando a situação é resolvida.

function useResolved(id: string) {
  return useGame((s) => !!s.flags[id]);
}

function build(fn: (mb: MeshBuilder) => void) {
  const mb = new MeshBuilder();
  fn(mb);
  return mb.build();
}

function ReceptionMonitor() {
  const resolved = useResolved('recepcao-tela');
  const grp = useRef<THREE.Group>(null);
  const body = useMemo(() => build((mb) => {
    mb.rboxOn(0.22, 0.015, 0.16, 0.006, C.black, 0, 0, 0);
    mb.boxOn(0.04, 0.38, 0.03, C.metalDark, 0, 0, -0.02);
    mb.rbox(0.56, 0.35, 0.035, 0.012, C.black, { pos: [0, 0.47, 0], cls: 'shiny' });
  }), []);
  useFrame((_, dt) => {
    if (!grp.current) return;
    const target = resolved ? Math.PI : 0.25;
    grp.current.rotation.y += (target - grp.current.rotation.y) * Math.min(1, dt * 4);
  });
  return (
    <group ref={grp} position={[14.15, 0.775, 16.78]}>
      <primitive object={body} />
      <mesh position={[0, 0.47, 0.019]}>
        <planeGeometry args={[0.52, 0.31]} />
        <meshBasicMaterial map={citizenListTexture(resolved)} toneMapped={false} />
      </mesh>
    </group>
  );
}

function ReceptionPapers() {
  const resolved = useResolved('recepcao-papeis');
  const g = useMemo(() => build((mb) => papers(mb, 0, 0, 6, 0, 0.3)), []);
  return <primitive object={g} position={[12.1, 1.11, 17.22]} visible={!resolved} />;
}

function PostIt() {
  const resolved = useResolved('ti-postit');
  return (
    <mesh position={[3.32, 1.19, 4.735]} rotation-y={0.18} visible={!resolved}>
      <boxGeometry args={[0.08, 0.08, 0.004]} />
      <meshStandardMaterial color="#ffe14d" emissive="#5a4a00" />
    </mesh>
  );
}

function RhCabinet() {
  const resolved = useResolved('rh-armario');
  const open = useMemo(() => build((mb) => fileCabinetModel(mb, true, false)), []);
  const closed = useMemo(() => build((mb) => fileCabinetModel(mb, false, true)), []);
  return (
    <group position={[19.5, 0, 0.45]}>
      <primitive object={open} visible={!resolved} />
      <primitive object={closed} visible={resolved} />
    </group>
  );
}

function PrinterPapers() {
  const resolved = useResolved('adm-impressora');
  const g = useMemo(() => build((mb) => papers(mb, 0, 0, 5, 0, 0.05)), []);
  return <primitive object={g} position={[30.5, 0.645, 12.9]} visible={!resolved} />;
}

function ArchiveBoxes() {
  const resolved = useResolved('arquivo-caixas');
  const messy = useMemo(() => build((mb) => {
    archiveBox(mb, -0.4, 0, -0.2, 0.4);
    archiveBox(mb, 0.25, 0, 0.15, -0.6);
    archiveBox(mb, -0.1, 0.27, -0.1, 0.9);
    mb.withBase(m4(0.5, 0.15, -0.35, 0.2, 1.4), () => archiveBox(mb, 0, 0, 0, 0));
    for (let i = 0; i < 9; i++) mb.box(0.21, 0.004, 0.297, i % 3 ? C.paper : '#f2a6a6', { pos: [Math.sin(i * 2.3) * 0.7, 0.004 + i * 0.001, Math.cos(i * 1.7) * 0.5], rot: [0, i * 0.7, 0] });
  }), []);
  const neat = useMemo(() => build((mb) => {
    for (let i = 0; i < 3; i++) {
      archiveBox(mb, -0.25, i * 0.27, 0, 0);
      if (i < 2) archiveBox(mb, 0.2, i * 0.27, 0, 0);
    }
    mb.box(0.12, 0.05, 0.003, '#5aa469', { pos: [-0.25, 0.68, 0.153] });
  }), []);
  return (
    <group position={[26.6, 0, 7.1]}>
      <primitive object={messy} visible={!resolved} />
      <primitive object={neat} visible={resolved} />
    </group>
  );
}

function Mural() {
  const resolved = useResolved('copa-mural');
  const frame = useMemo(() => build((mb) => mb.rbox(1.55, 1.05, 0.04, 0.02, C.woodDark, { pos: [0, 0, 0] })), []);
  return (
    <group position={[2.6, 1.55, 12.13]}>
      <primitive object={frame} />
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[1.45, 0.96]} />
        <meshStandardMaterial map={muralTexture(resolved)} roughness={0.9} />
      </mesh>
    </group>
  );
}

export function Hazards() {
  return (
    <group>
      <ReceptionMonitor />
      <ReceptionPapers />
      <PostIt />
      <RhCabinet />
      <PrinterPapers />
      <ArchiveBoxes />
      <Mural />
    </group>
  );
}
