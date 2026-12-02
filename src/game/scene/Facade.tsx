import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MeshBuilder, canvasTexture } from '../art/MeshBuilder';
import { PLACEMENTS } from '../world/furniture';
import { OFFICE_D, OFFICE_W, WALL_T } from '../world/layout';
import { FadeGroup, wallBox } from './Office';

// Fachada inspirada na sede atual da Prefeitura: revestimento em painéis azuis,
// entrada envidraçada com marquise, mastros com bandeiras, rampa com guarda-corpo e muro baixo.

const Z = OFFICE_D + WALL_T / 2; // face externa da parede sul
const PANEL = ['#2448c2', '#2246bd', '#264bc6'];
const GLASS_X0 = 10.8, GLASS_X1 = 15.4, GLASS_TOP = 2.4;
const WINDOWS = [2.8, 6.4, 17.4, 26.2, 29.6];

function buildPanels(x0: number, x1: number) {
  const mb = new MeshBuilder();
  const cw = 1.6, rh = 0.8;
  for (let x = x0; x < x1 - 0.01; x += cw) {
    const cx = x + cw / 2;
    for (let r = 0; r < 4; r++) {
      const y = r * rh + rh / 2;
      if (cx > GLASS_X0 && cx < GLASS_X1 && y < GLASS_TOP) continue;
      mb.box(cw - 0.04, rh - 0.04, 0.03, PANEL[(Math.round(cx * 3) + r) % 3], { pos: [cx, y, Z + 0.02], cls: 'shiny' });
    }
  }
  // Rufo (acabamento no topo)
  mb.box(x1 - x0, 0.06, 0.12, '#cfd5dd', { pos: [(x0 + x1) / 2, 3.22, Z + 0.03] });
  for (const wx of WINDOWS) {
    if (wx < x0 || wx >= x1) continue;
    mb.box(1.8, 0.72, 0.03, '#f2f4f7', { pos: [wx, 1.3, Z + 0.045] });
    mb.box(1.68, 0.6, 0.02, '#2f4a5a', { pos: [wx, 1.3, Z + 0.06], cls: 'shiny' });
    mb.box(0.03, 0.6, 0.025, '#f2f4f7', { pos: [wx, 1.3, Z + 0.065] });
  }
  return mb.build();
}

function buildEntrance() {
  const mb = new MeshBuilder();
  // Pele de vidro ao redor da porta
  for (const [a, b] of [[GLASS_X0, 12.0], [14.2, GLASS_X1]]) {
    mb.box(b - a, GLASS_TOP - 0.05, 0.02, '#9fd3e6', { pos: [(a + b) / 2, GLASS_TOP / 2, Z + 0.03], cls: 'glass' });
  }
  for (const x of [GLASS_X0, 11.4, 12.0, 14.2, 14.8, GLASS_X1]) mb.box(0.06, GLASS_TOP, 0.06, '#3a3f48', { pos: [x, GLASS_TOP / 2, Z + 0.04] });
  for (const y of [0.04, 1.2, GLASS_TOP]) {
    mb.box(12.0 - GLASS_X0, 0.06, 0.06, '#3a3f48', { pos: [(GLASS_X0 + 12) / 2, y, Z + 0.04] });
    mb.box(GLASS_X1 - 14.2, 0.06, 0.06, '#3a3f48', { pos: [(GLASS_X1 + 14.2) / 2, y, Z + 0.04] });
  }
  mb.box(GLASS_X1 - GLASS_X0 + 0.1, 0.22, 0.04, '#9fd3e6', { pos: [13.1, 2.3, Z + 0.035], cls: 'glass' });
  // Marquise
  const cz = Z + 0.8;
  mb.box(5.0, 0.08, 1.6, '#eef1f5', { pos: [13.1, 2.62, cz] });
  mb.box(5.06, 0.16, 0.08, '#3a3f48', { pos: [13.1, 2.62, cz + 0.8] });
  for (const s of [-1, 1]) mb.box(0.08, 0.16, 1.6, '#3a3f48', { pos: [13.1 + s * 2.5, 2.62, cz] });
  for (const x of [11.3, 12.5, 13.7, 14.9]) mb.box(0.06, 0.1, 1.6, '#3a3f48', { pos: [x, 2.53, cz] });
  for (const s of [-1, 1]) {
    const len = Math.hypot(0.75, 1.5);
    mb.cyl(0.015, 0.015, len, '#3a3f48', { pos: [13.1 + s * 1.9, 2.98, Z + 0.75], rot: [Math.atan2(1.5, 0.75) - Math.PI / 2, 0, 0] }, 6);
  }
  // Soleira
  mb.box(GLASS_X1 - GLASS_X0 + 0.6, 0.04, 1.4, '#c9c6bf', { pos: [13.1, 0.02, Z + 0.7] });
  return mb.build();
}

function buildLowWall() {
  const mb = new MeshBuilder();
  const h = 0.9, t = 0.28;
  mb.box(17.0, h, t, '#9c9d95', { pos: [13.0, h / 2, 27.75] });
  mb.box(t, h, 27.75 - Z, '#9c9d95', { pos: [4.72, h / 2, (Z + 27.75) / 2] });
  mb.box(t, h, 27.75 - Z, '#9c9d95', { pos: [21.28, h / 2, (Z + 27.75) / 2] });
  mb.box(17.1, 0.05, t + 0.06, '#b5b6ae', { pos: [13.0, h + 0.025, 27.75] });
  // Manchas do concreto
  for (let i = 0; i < 14; i++) mb.box(0.4 + (i % 3) * 0.3, 0.25 + (i % 2) * 0.2, 0.01, '#868780', { pos: [5.3 + i * 1.15, 0.3 + (i % 3) * 0.12, 27.75 + t / 2 + 0.005] });
  return mb.build();
}

function signTexture() {
  return canvasTexture(1024, 300, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#ffffff';
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowOffsetY = 4; c.shadowBlur = 6;
    c.font = '900 118px "Nunito", Arial, sans-serif';
    c.fillText('JABOATÃO', 20, 125);
    c.font = '900 92px "Nunito", Arial, sans-serif';
    c.fillText('DOS GUARARAPES', 20, 222);
    c.font = '800 46px "Nunito", Arial, sans-serif';
    c.fillText('PREFEITURA MUNICIPAL', 24, 285);
  });
}

// ───────── Bandeiras (desenhos simplificados) ─────────
function flagBrasil() {
  return canvasTexture(300, 210, (c, w, h) => {
    c.fillStyle = '#009c3b'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffdf00'; c.beginPath(); c.moveTo(w * 0.5, h * 0.08); c.lineTo(w * 0.94, h * 0.5); c.lineTo(w * 0.5, h * 0.92); c.lineTo(w * 0.06, h * 0.5); c.fill();
    c.fillStyle = '#002776'; c.beginPath(); c.arc(w / 2, h / 2, h * 0.25, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.beginPath(); c.arc(w * 0.5, h * 0.95, h * 0.53, Math.PI * 1.33, Math.PI * 1.67); c.stroke();
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * 0.43 + (i * 23) % 50, h * 0.55 + (i * 13) % 26, 2.2, 0, Math.PI * 2); c.fill(); }
  });
}
function star(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.fill();
}
function flagPernambuco() {
  return canvasTexture(300, 200, (c, w, h) => {
    const top = h * 0.6;
    c.fillStyle = '#1f4fa0'; c.fillRect(0, 0, w, top);
    c.fillStyle = '#ffffff'; c.fillRect(0, top, w, h - top);
    const cx = w / 2, cy = top * 0.78;
    [['#e23d28', 46], ['#f7d117', 38], ['#2e9e44', 30]].forEach(([col, r]) => {
      c.strokeStyle = col as string; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, r as number, Math.PI, 0); c.stroke();
    });
    c.fillStyle = '#f7d117'; star(c, cx, cy - 62, 13);
    c.beginPath(); c.arc(cx, cy - 4, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e23d28'; c.fillRect(cx - 5, top + 12, 10, 52); c.fillRect(cx - 20, top + 26, 40, 10);
  });
}
function flagMunicipio() {
  // Versão simplificada, apenas com as cores (sem brasão)
  return canvasTexture(300, 200, (c, w, h) => {
    c.fillStyle = '#1f8a3c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(w * 0.35, 0); c.lineTo(w, 0); c.lineTo(w, h * 0.55); c.closePath(); c.fill();
    c.fillStyle = '#1f3f9e'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.42, 0); c.lineTo(0, h * 0.75); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w * 0.52, h * 0.5, h * 0.15, 0, Math.PI * 2); c.fill();
  });
}

function Flag({ x, z, tex, phase }: { x: number; z: number; tex: THREE.Texture; phase: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(1.5, 1.0, 14, 6), []);
  const base = useMemo(() => Float32Array.from(geo.getAttribute('position').array as Float32Array), [geo]);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime * 3.2 + phase;
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1];
      const k = (bx + 0.75) / 1.5;
      pos.setZ(i, Math.sin(bx * 3.5 - t) * 0.12 * k + Math.sin(by * 2 + t * 0.7) * 0.03 * k);
      pos.setY(i, by - k * k * 0.06);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <mesh ref={mesh} geometry={geo} position={[x + 0.78, 4.85, z]} castShadow>
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.85} />
    </mesh>
  );
}

export function Facade() {
  const chunks = useMemo(() => {
    const out: { x0: number; x1: number; group: THREE.Group }[] = [];
    for (let x = 0; x < OFFICE_W; x += 6.4) out.push({ x0: x, x1: Math.min(OFFICE_W, x + 6.4), group: buildPanels(x, Math.min(OFFICE_W, x + 6.4)) });
    return out;
  }, []);
  const entrance = useMemo(() => buildEntrance(), []);
  const lowWall = useMemo(() => buildLowWall(), []);
  const sign = useMemo(() => signTexture(), []);
  const flags = useMemo(() => {
    const pos = (id: string) => PLACEMENTS.find((p) => p.id === id)!;
    return [
      { p: pos('mastro-pe'), tex: flagPernambuco() },
      { p: pos('mastro-br'), tex: flagBrasil() },
      { p: pos('mastro-jg'), tex: flagMunicipio() },
    ];
  }, []);
  return (
    <group>
      {chunks.map((c, i) => (
        <FadeGroup key={i} box={wallBox((c.x0 + c.x1) / 2, OFFICE_D, 'x', (c.x1 - c.x0) / 2)}>
          <primitive object={c.group} />
        </FadeGroup>
      ))}
      <FadeGroup box={wallBox(13.1, OFFICE_D + 0.4, 'x', 2.6)}>
        <primitive object={entrance} />
      </FadeGroup>
      <FadeGroup box={wallBox(21.6, OFFICE_D, 'x', 2.8)}>
        <mesh position={[21.7, 2.3, Z + 0.06]}>
          <planeGeometry args={[4.4, 1.29]} />
          <meshBasicMaterial map={sign} transparent toneMapped={false} depthWrite={false} />
        </mesh>
      </FadeGroup>
      <primitive object={lowWall} />
      {flags.map((f, i) => <Flag key={i} x={f.p.x} z={f.p.z} tex={f.tex} phase={i * 1.7} />)}
    </group>
  );
}
