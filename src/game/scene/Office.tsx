import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ROOMS, buildWallSegments, roomAt, allDoors, WALL_H, WALL_T, DOOR_H, OFFICE_D, type WallSegment } from '../world/layout';
import { PLACEMENTS } from '../world/furniture';
import { buildStaticFurniture } from '../art/furnitureModels';
import { MeshBuilder } from '../art/MeshBuilder';
import { floorTexture, textPlate, monitorScreenTexture, bigScreenTexture } from '../art/textures';
import { segmentHitsBox } from '../world/collision';
import { world, bus } from '../systems/bus';
import { useGame } from '../store';

// ───────── Objetos presos às paredes também ficam translúcidos quando tapam a visão ─────────
type Box2 = { minX: number; maxX: number; minZ: number; maxZ: number };
export function occludes(camX: number, camZ: number, b: Box2) {
  const p = world.player;
  if (segmentHitsBox(camX, camZ, p.x, p.z, b)) return true;
  const cx = (b.minX + b.maxX) / 2;
  const horizontal = b.maxX - b.minX >= b.maxZ - b.minZ;
  return horizontal && b.minZ > p.z && b.minZ - p.z < 6 && camZ > b.maxZ && Math.abs(cx - p.x) < (b.maxX - b.minX) / 2 + 3;
}

export function FadeGroup({ box, children }: { box: Box2; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const mats = useRef<{ m: THREE.Material; base: number; tr: boolean }[]>([]);
  const op = useRef(1);
  const { camera } = useThree();
  useEffect(() => {
    const list: { m: THREE.Material; base: number; tr: boolean }[] = [];
    ref.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const m = (mesh.material as THREE.Material).clone();
      mesh.material = m;
      list.push({ m, base: m.opacity, tr: m.transparent });
    });
    mats.current = list;
  }, []);
  useFrame((_, dt) => {
    const target = occludes(camera.position.x, camera.position.z, box) ? 0.12 : 1;
    if (Math.abs(target - op.current) < 0.002 && op.current === 1) return;
    op.current += (target - op.current) * Math.min(1, dt * 7);
    if (Math.abs(op.current - 1) < 0.01) op.current = 1;
    for (const e of mats.current) {
      e.m.opacity = e.base * op.current;
      const tr = e.tr || op.current < 0.99;
      if (e.m.transparent !== tr) { e.m.transparent = tr; e.m.needsUpdate = true; }
      e.m.depthWrite = !tr;
    }
  });
  return <group ref={ref}>{children}</group>;
}

export const wallBox = (x: number, z: number, along: 'x' | 'z', half: number): Box2 =>
  along === 'x' ? { minX: x - half, maxX: x + half, minZ: z - 0.2, maxZ: z + 0.2 } : { minX: x - 0.2, maxX: x + 0.2, minZ: z - half, maxZ: z + half };

// ───────── Pisos ─────────
function Floors() {
  const floors = useMemo(() => ROOMS.map((r) => {
    const w = r.x1 - r.x0, d = r.z1 - r.z0;
    const scale = r.floor === 'wood' ? 3 : r.floor === 'checker' ? 1.2 : r.floor === 'stone' ? 1.5 : r.floor === 'corridor' ? 1.2 : 1.0;
    return { r, w, d, tex: floorTexture(r.floor, w / scale, d / scale) };
  }), []);
  const grass = useMemo(() => floorTexture('grass', 30, 30), []);
  const side = useMemo(() => floorTexture('sidewalk', 16, 6), []);
  return (
    <group>
      {floors.map(({ r, w, d, tex }) => (
        <mesh key={r.id} rotation-x={-Math.PI / 2} position={[r.x0 + w / 2, 0.001, r.z0 + d / 2]} receiveShadow>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial map={tex} roughness={r.floor === 'wood' || r.floor === 'corridor' ? 0.55 : 0.9} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[16, -0.01, 14]} receiveShadow>
        <planeGeometry args={[90, 70]} />
        <meshStandardMaterial map={grass} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[13, 0.0, 25]} receiveShadow>
        <planeGeometry args={[17, 6.2]} />
        <meshStandardMaterial map={side} roughness={0.95} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[16, -0.005, 31]} receiveShadow>
        <planeGeometry args={[90, 6]} />
        <meshStandardMaterial color="#5b6170" roughness={0.95} />
      </mesh>
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[-20 + i * 6, 0.0, 31]}>
          <planeGeometry args={[2.4, 0.18]} />
          <meshBasicMaterial color="#f4f1e6" />
        </mesh>
      ))}
    </group>
  );
}

// ───────── Paredes (cada face recebe a cor da sala para onde aponta) ─────────
const EXTERIOR = new THREE.Color('#1c3da6');
const CAP = new THREE.Color('#cdc6b8');

function wallGeometry(s: WallSegment) {
  const h = s.y1 - s.y0;
  const geos: THREE.BufferGeometry[] = [];
  const main = new THREE.BoxGeometry(s.sx, h, s.sz).toNonIndexed();
  main.translate(s.cx, s.y0 + h / 2, s.cz);
  geos.push(main);
  if (s.y0 < 0.01) {
    const sk = new THREE.BoxGeometry(s.sx + (s.sx > s.sz ? 0 : 0.03), 0.1, s.sz + (s.sz > s.sx ? 0 : 0.03)).toNonIndexed();
    sk.translate(s.cx, 0.05, s.cz);
    (sk as any).userData = { skirting: true };
    geos.push(sk);
  }
  for (const g of geos) {
    const pos = g.getAttribute('position');
    const nor = g.getAttribute('normal');
    const col = new Float32Array(pos.count * 3);
    const isSkirt = !!(g as any).userData?.skirting;
    for (let i = 0; i < pos.count; i += 3) {
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
      const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      const nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
      let c: THREE.Color;
      if (ny > 0.5) c = CAP;
      else {
        const room = roomAt(cx + nx * 0.3, cz + nz * 0.3);
        c = room ? new THREE.Color(room.wall) : EXTERIOR;
        if (isSkirt) c = c.clone().multiplyScalar(0.62);
      }
      for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.deleteAttribute('uv');
  }
  return mergeGeometries(geos)!;
}

function Walls() {
  const segs = useMemo(() => buildWallSegments().map((s) => {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, transparent: false });
    return {
      s, geo: wallGeometry(s), mat,
      box: { minX: s.cx - s.sx / 2 - 0.05, maxX: s.cx + s.sx / 2 + 0.05, minZ: s.cz - s.sz / 2 - 0.05, maxZ: s.cz + s.sz / 2 + 0.05 },
      opacity: 1,
    };
  }), []);
  const { camera } = useThree();
  useFrame((_, dt) => {
    const p = world.player;
    for (const w of segs) {
      // Paredes entre a câmera e o jogador ficam translúcidas
      const block = segmentHitsBox(camera.position.x, camera.position.z, p.x, p.z, w.box) && camera.position.y < 30;
      const near = Math.abs(w.s.cz - p.z) < 6 && w.s.sx > w.s.sz && w.s.cz > p.z && camera.position.z > w.s.cz;
      const target = block || (near && Math.abs(w.s.cx - p.x) < w.s.sx / 2 + 3) ? 0.16 : 1;
      w.opacity += (target - w.opacity) * Math.min(1, dt * 7);
      const transparent = w.opacity < 0.98;
      if (w.mat.transparent !== transparent) { w.mat.transparent = transparent; w.mat.depthWrite = !transparent; w.mat.needsUpdate = true; }
      w.mat.opacity = w.opacity;
    }
  });
  return (
    <group>
      {segs.map((w) => (
        <mesh key={w.s.id} geometry={w.geo} material={w.mat} castShadow receiveShadow />
      ))}
    </group>
  );
}

// ───────── Portas ─────────
function WoodDoor({ x, z, width, lineId, locked }: { x: number; z: number; width: number; lineId: string; locked: boolean }) {
  const side = lineId === 'z9' ? -1 : 1;
  const leaf = useRef<THREE.Group>(null);
  const open = useRef(!locked);
  useEffect(() => {
    if (locked && useGame.getState().flags['door:porta-arquivo']) open.current = true;
    return bus.on('door:open', (id: string) => { if (id === 'porta-arquivo') open.current = true; });
  }, [locked]);
  useFrame((_, dt) => {
    if (!leaf.current) return;
    const target = open.current ? (side < 0 ? Math.PI / 2 : -Math.PI / 2) * 0.95 : 0;
    leaf.current.rotation.y += (target - leaf.current.rotation.y) * Math.min(1, dt * 3);
  });
  const hingeX = x - width / 2 + 0.04;
  const color = locked ? '#7a4a2e' : '#a8754f';
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[x + s * (width / 2 + 0.03), DOOR_H / 2, z]} castShadow>
          <boxGeometry args={[0.07, DOOR_H, WALL_T + 0.06]} />
          <meshStandardMaterial color="#6e4a33" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[x, DOOR_H + 0.03, z]}>
        <boxGeometry args={[width + 0.14, 0.07, WALL_T + 0.06]} />
        <meshStandardMaterial color="#6e4a33" roughness={0.7} />
      </mesh>
      <group ref={leaf} position={[hingeX, 0, z]}>
        <mesh position={[(width - 0.08) / 2, (DOOR_H - 0.04) / 2, 0]} castShadow>
          <boxGeometry args={[width - 0.08, DOOR_H - 0.04, 0.045]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
        <mesh position={[width - 0.2, 1.0, 0.04]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <meshStandardMaterial color="#d8c27a" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[width - 0.2, 1.0, -0.04]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <meshStandardMaterial color="#d8c27a" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

function SlidingGlassDoor({ x, z, width }: { x: number; z: number; width: number }) {
  const l = useRef<THREE.Mesh>(null);
  const r = useRef<THREE.Mesh>(null);
  const amt = useRef(0);
  useFrame((_, dt) => {
    let near = Math.hypot(world.player.x - x, world.player.z - z) < 2.6;
    world.npcPos.forEach((p) => { if (Math.hypot(p.x - x, p.z - z) < 2.4) near = true; });
    amt.current += ((near ? 1 : 0) - amt.current) * Math.min(1, dt * 4);
    const off = amt.current * (width / 2 - 0.05);
    if (l.current) l.current.position.x = x - width / 4 - off;
    if (r.current) r.current.position.x = x + width / 4 + off;
  });
  return (
    <group>
      {[l, r].map((ref, i) => (
        <mesh key={i} ref={ref} position={[x + (i ? 1 : -1) * width / 4, DOOR_H / 2, z]}>
          <boxGeometry args={[width / 2, DOOR_H, 0.04]} />
          <meshStandardMaterial color="#bfe6ff" transparent opacity={0.35} roughness={0.05} depthWrite={false} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[x + s * (width / 2 + 0.03), DOOR_H / 2, z]}>
          <boxGeometry args={[0.07, DOOR_H, WALL_T + 0.06]} />
          <meshStandardMaterial color="#8d95a1" metalness={0.4} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[x, DOOR_H + 0.04, z]}>
        <boxGeometry args={[width + 0.14, 0.08, WALL_T + 0.08]} />
        <meshStandardMaterial color="#8d95a1" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}

function GlassSwingDoor({ x, z, width }: { x: number; z: number; width: number }) {
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[x + s * (width / 2 + 0.03), DOOR_H / 2, z]}>
          <boxGeometry args={[0.07, DOOR_H, WALL_T + 0.06]} />
          <meshStandardMaterial color="#8d95a1" metalness={0.4} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[x - width / 2 + 0.05, DOOR_H / 2, z + (width - 0.1) / 2]} rotation-y={Math.PI / 2}>
        <boxGeometry args={[width - 0.1, DOOR_H - 0.05, 0.03]} />
        <meshStandardMaterial color="#bfe6ff" transparent opacity={0.35} roughness={0.05} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Doors() {
  const doors = useMemo(() => allDoors(), []);
  return (
    <group>
      {doors.map((d) => {
        if (d.door.kind === 'open') return null;
        const box = wallBox(d.x, d.z, d.axis === 'x' ? 'x' : 'z', d.width / 2 + 0.3);
        let el: React.ReactNode;
        if (d.door.kind === 'glass' && d.lineId === 's') el = <SlidingGlassDoor x={d.x} z={d.z} width={d.width} />;
        else if (d.door.kind === 'glass') el = <GlassSwingDoor x={d.x} z={d.z} width={d.width} />;
        else el = <WoodDoor x={d.x} z={d.z} width={d.width} lineId={d.lineId} locked={d.door.kind === 'locked'} />;
        return <FadeGroup key={d.door.id} box={box}>{el}</FadeGroup>;
      })}
    </group>
  );
}

// ───────── Placas sobre as portas e fachada ─────────
function Signs() {
  const doors = useMemo(() => allDoors().filter((d) => d.door.label), []);
  return (
    <group>
      {doors.map((d) => {
        const tex = textPlate(d.door.label!, { bg: d.door.kind === 'locked' ? '#8a5a3c' : '#1f6f78' });
        const y = d.door.kind === 'open' ? WALL_H - 0.18 : DOOR_H + 0.25;
        const faces = d.lineId === 's' ? [1] : [1, -1];
        return faces.map((s) => (
          <FadeGroup key={`${d.door.id}-${s}`} box={wallBox(d.x, d.z, 'x', 1)}>
            <mesh position={[d.x, y, d.z + s * (WALL_T / 2 + 0.012)]} rotation-y={s > 0 ? 0 : Math.PI}>
              <planeGeometry args={[Math.min(1.9, d.width + 0.6), 0.32]} />
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
          </FadeGroup>
        ));
      })}

    </group>
  );
}

// ───────── Janelas ─────────
function Windows() {
  const list = useMemo(() => {
    const out: { pos: [number, number, number]; rotY: number }[] = [];
    for (const x of [4.5, 9.0, 15.2, 19.0, 22.0, 27.0, 30.4]) out.push({ pos: [x, 1.7, WALL_T / 2 + 0.005], rotY: 0 });
    for (const z of [3.0, 6.8, 20.4]) out.push({ pos: [WALL_T / 2 + 0.005, 1.7, z], rotY: Math.PI / 2 });
    for (const z of [2.0, 6.2, 14.6, 17.4]) out.push({ pos: [32 - WALL_T / 2 - 0.005, 1.7, z], rotY: -Math.PI / 2 });
    for (const x of [4.6, 10.0, 16.4, 22.0, 25.4, 29.0]) {
      out.push({ pos: [x, 1.7, OFFICE_D - WALL_T / 2 - 0.005], rotY: Math.PI });
    }
    return out;
  }, []);
  const windowModel = useMemo(() => {
    const mb = new MeshBuilder();
    mb.box(1.5, 1.05, 0.01, '#cfeaff', { cls: 'glow' });
    mb.box(0.05, 1.05, 0.012, '#ffffff', { pos: [0, 0, 0.01], cls: 'glow' });
    mb.box(1.5, 0.05, 0.012, '#ffffff', { pos: [0, 0, 0.01], cls: 'glow' });
    mb.box(1.6, 0.06, 0.04, '#ffffff', { pos: [0, 0.54, 0.01], cls: 'glow' });
    mb.box(1.65, 0.06, 0.1, '#e9e9e9', { pos: [0, -0.56, 0.04], cls: 'glow' });
    return mb.build({ castShadow: false, receiveShadow: false });
  }, []);
  return (
    <group>
      {list.map((w, i) => (
        <FadeGroup key={i} box={wallBox(w.pos[0], w.pos[2], Math.abs(Math.sin(w.rotY)) < 0.5 ? 'x' : 'z', 0.85)}>
          <primitive object={windowModel.clone()} position={w.pos} rotation-y={w.rotY} />
        </FadeGroup>
      ))}
    </group>
  );
}

// ───────── Móveis estáticos + telas ─────────
function StaticFurniture() {
  const { group, screens, bigScreens } = useMemo(() => buildStaticFurniture(PLACEMENTS), []);
  const inst = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({ map: monitorScreenTexture(), toneMapped: false });
    const im = new THREE.InstancedMesh(geo, mat, screens.length);
    screens.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    return im;
  }, [screens]);
  const finalStage = useGame((s) => s.finalStage);
  return (
    <group>
      <primitive object={group} />
      <primitive object={inst} />
      {bigScreens.map((b, i) => {
        const pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
        b.matrix.decompose(pos, q, sc);
        return (
          <mesh key={i} position={pos} quaternion={q}>
            <planeGeometry args={[b.w, b.h]} />
            <meshBasicMaterial map={bigScreenTexture(b.key, b.key === 'projetor' && finalStage >= 1)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

// ───────── Iluminação ─────────
function Lights() {
  const quality = useGame((s) => s.settings.quality);
  const light = useRef<THREE.DirectionalLight>(null);
  const { scene } = useThree();
  useEffect(() => {
    if (!light.current) return;
    const t = new THREE.Object3D();
    t.position.set(16, 0, 13);
    scene.add(t);
    light.current.target = t;
    return () => { scene.remove(t); };
  }, [scene]);
  const size = quality === 'alta' ? 4096 : 2048;
  return (
    <>
      <hemisphereLight args={['#fffaf0', '#b7a88f', 0.85]} />
      <ambientLight intensity={0.22} />
      <directionalLight
        key={quality}
        ref={light}
        position={[26, 34, 30]}
        intensity={1.75}
        color="#fff4e2"
        castShadow={quality !== 'baixa'}
        shadow-mapSize-width={size}
        shadow-mapSize-height={size}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  );
}

export function Office() {
  return (
    <group>
      <Lights />
      <Floors />
      <Walls />
      <Doors />
      <Signs />
      <Windows />
      <StaticFurniture />
    </group>
  );
}
