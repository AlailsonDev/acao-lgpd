import * as THREE from 'three';
import { MeshBuilder } from './MeshBuilder';
import type { Placement } from '../world/furniture';

// Paleta do escritório
export const C = {
  wood: '#c99a6b', woodDark: '#8b5e3c', woodLight: '#e2c19a', white: '#f1f2f4', offWhite: '#e6e2da',
  metal: '#6b7380', metalLight: '#a9b0bb', metalDark: '#3d434d', black: '#24272e', plastic: '#d8dbe0',
  chairBlue: '#2f5d8a', chairGray: '#4a505c', teal: '#2a9d8f', orange: '#e9894a', red: '#d9534f',
  yellow: '#f2c14e', green: '#5aa469', leaf: '#4f9a4a', leaf2: '#6fbf5b', leaf3: '#3c7d3a', pot: '#d47a4c',
  cardboard: '#c9a26b', cardboardDark: '#a8824f', paper: '#fbfbf7', cork: '#c79a5e', screen: '#7fd3f7',
  stone: '#d9d4cb', fabric: '#5c7fa3', glass: '#bfe6ff',
};

const binderColors = ['#d9534f', '#2a7fba', '#f2c14e', '#5aa469', '#8e6bbf', '#e9894a', '#3d434d', '#2a9d8f'];

export interface BuildCtx {
  mb: MeshBuilder;
  screens: THREE.Matrix4[];     // telas de computador (textura compartilhada instanciada)
  bigScreens: { key: string; matrix: THREE.Matrix4; w: number; h: number }[];
}

const m4 = (x: number, y: number, z: number, ry = 0, rx = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(1, 1, 1));

function markScreen(ctx: BuildCtx, x: number, y: number, z: number, w: number, h: number, ry = 0) {
  const m = ctx.mb.base.clone().multiply(new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(w, h, 1)));
  ctx.screens.push(m);
}

// ───────── Peças reutilizáveis ─────────
export function monitor(ctx: BuildCtx, x: number, z: number, ry = 0, deskY = 0.755, withScreen = true) {
  const { mb } = ctx;
  mb.withBase(m4(x, deskY, z, ry), () => {
    mb.rboxOn(0.22, 0.015, 0.16, 0.006, C.black, 0, 0, 0);
    mb.boxOn(0.04, 0.2, 0.03, C.metalDark, 0, 0, -0.02);
    mb.rbox(0.56, 0.35, 0.035, 0.012, C.black, { pos: [0, 0.31, 0], cls: 'shiny' });
    if (withScreen) markScreen(ctx, 0, 0.31, 0.019, 0.52, 0.31);
  });
}

function keyboardMouse(mb: MeshBuilder, x: number, z: number, y = 0.755) {
  mb.rboxOn(0.42, 0.02, 0.14, 0.006, '#3a3f48', x, y, z);
  mb.rboxOn(0.06, 0.02, 0.09, 0.012, '#3a3f48', x + 0.3, y, z);
}

function mug(mb: MeshBuilder, x: number, z: number, color: string, y = 0.755) {
  mb.cyl(0.035, 0.032, 0.09, color, { pos: [x, y + 0.045, z] }, 10);
  mb.cyl(0.03, 0.03, 0.005, '#4a2c1a', { pos: [x, y + 0.088, z] }, 10);
}

function papers(mb: MeshBuilder, x: number, z: number, n: number, y = 0.755, rot = 0.15) {
  for (let i = 0; i < n; i++) mb.box(0.21, 0.004, 0.297, i % 3 === 2 ? '#fff6d8' : C.paper, { pos: [x + i * 0.01, y + 0.003 + i * 0.005, z], rot: [0, rot + i * 0.12, 0] });
}

export function officeChair(mb: MeshBuilder, x: number, z: number, ry: number, color = C.chairBlue) {
  // Frente (onde a pessoa olha) = +Z local
  mb.withBase(m4(x, 0, z, ry), () => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      mb.box(0.03, 0.03, 0.28, C.metalDark, { pos: [Math.sin(a) * 0.13, 0.05, Math.cos(a) * 0.13], rot: [0, a, 0] });
      mb.sphere(0.028, C.black, { pos: [Math.sin(a) * 0.27, 0.028, Math.cos(a) * 0.27] }, 8, 6);
    }
    mb.cyl(0.025, 0.025, 0.32, C.metal, { pos: [0, 0.22, 0] }, 8);
    mb.rboxOn(0.48, 0.08, 0.46, 0.035, color, 0, 0.38, 0.0);
    mb.rbox(0.46, 0.5, 0.07, 0.035, color, { pos: [0, 0.78, -0.23], rot: [-0.12, 0, 0] });
    mb.box(0.04, 0.3, 0.04, C.metalDark, { pos: [0, 0.55, -0.24] });
    for (const s of [-1, 1]) {
      mb.box(0.03, 0.16, 0.03, C.metalDark, { pos: [s * 0.24, 0.52, -0.02] });
      mb.rbox(0.05, 0.03, 0.24, 0.012, C.black, { pos: [s * 0.24, 0.61, 0.0] });
    }
  });
}

function simpleChair(mb: MeshBuilder, x: number, z: number, ry: number, seat = C.woodLight, frame = C.metalDark) {
  mb.withBase(m4(x, 0, z, ry), () => {
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) mb.cyl(0.015, 0.015, 0.44, frame, { pos: [lx, 0.22, lz] }, 6);
    mb.rboxOn(0.44, 0.04, 0.42, 0.015, seat, 0, 0.44, 0);
    for (const s of [-1, 1]) mb.cyl(0.013, 0.013, 0.42, frame, { pos: [s * 0.19, 0.66, -0.19] }, 6);
    mb.rbox(0.44, 0.16, 0.03, 0.012, seat, { pos: [0, 0.8, -0.2] });
  });
}

function plantFoliage(mb: MeshBuilder, x: number, y: number, z: number, scale: number) {
  const ico = (r: number) => new THREE.IcosahedronGeometry(r, 0);
  const cols = [C.leaf, C.leaf2, C.leaf3];
  const pts = [[0, 0.25, 0], [0.12, 0.12, 0.05], [-0.11, 0.15, -0.04], [0.04, 0.4, -0.06], [-0.06, 0.05, 0.1], [0.08, 0.3, 0.1]];
  pts.forEach(([px, py, pz], i) => mb.add(ico((0.16 - (i % 3) * 0.02) * scale), cols[i % 3], { pos: [x + px * scale, y + py * scale, z + pz * scale], rot: [i, i * 2, 0], scale: [1, 1.2, 1] }));
}

function binderRow(mb: MeshBuilder, x0: number, x1: number, y: number, z: number, seed: number, h = 0.3, d = 0.26) {
  let x = x0;
  let i = seed;
  while (x < x1 - 0.06) {
    const w = 0.055 + ((i * 37) % 5) * 0.008;
    const hh = h - ((i * 13) % 4) * 0.02;
    mb.boxOn(w - 0.006, hh, d, binderColors[i % binderColors.length], x + w / 2, y, z);
    x += w;
    i++;
  }
}

function archiveBox(mb: MeshBuilder, x: number, y: number, z: number, ry = 0, w = 0.38, h = 0.27, d = 0.3) {
  mb.withBase(m4(x, y, z, ry), () => {
    mb.boxOn(w, h, d, C.cardboard, 0, 0, 0);
    mb.boxOn(w + 0.01, 0.04, d + 0.01, C.cardboardDark, 0, h - 0.035, 0);
    mb.box(0.12, 0.07, 0.003, C.paper, { pos: [0, h * 0.5, d / 2 + 0.002] });
  });
}

// ───────── Construtores por tipo ─────────
type Builder = (ctx: BuildCtx, p: Placement) => void;

const BUILDERS: Partial<Record<Placement['type'], Builder>> = {
  desk: (ctx, p) => {
    const { mb } = ctx;
    const top = C.white;
    mb.rboxOn(1.6, 0.045, 0.8, 0.015, top, 0, 0.71, 0);
    mb.boxOn(1.6, 0.012, 0.8, C.woodLight, 0, 0.752, 0);
    for (const [lx, lz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) mb.boxOn(0.05, 0.71, 0.05, C.metalDark, lx, 0, lz);
    mb.boxOn(1.45, 0.38, 0.025, C.metalLight, 0, 0.3, -0.36);
    mb.rboxOn(0.42, 0.6, 0.62, 0.02, C.plastic, 0.52, 0.02, 0.0);
    for (let i = 0; i < 3; i++) mb.box(0.12, 0.015, 0.01, C.metalDark, { pos: [0.52, 0.18 + i * 0.18, 0.315] });
    if (p.props?.dual) {
      monitor(ctx, -0.3, -0.2, 0.18);
      monitor(ctx, 0.32, -0.2, -0.18);
    } else {
      monitor(ctx, 0, -0.2);
    }
    keyboardMouse(mb, 0, 0.08);
    mug(mb, -0.6, 0.15, p.props?.owner === 'roberto' ? '#2a2e36' : binderColors[(p.x * 7) % 8 | 0]);
    if (p.props?.papers) papers(mb, 0.55, 0.05, p.props.papers as number);
    if (p.props?.owner === 'fernanda') {
      // Porta-retratos e um vaso pequeno
      mb.boxOn(0.12, 0.15, 0.02, C.woodDark, -0.45, 0.755, -0.25, { rot: [-0.2, 0.4, 0] });
      plantFoliage(mb, 0.68, 0.82, -0.25, 0.35);
      mb.cyl(0.05, 0.04, 0.08, C.pot, { pos: [0.68, 0.795, -0.25] }, 10);
    }
    if (p.props?.owner === 'lucas') {
      mb.rboxOn(0.32, 0.02, 0.22, 0.01, '#9aa3ad', -0.5, 0.755, 0.05, { rot: [0, 0.3, 0] });
    }
    if (p.props?.note) {
      mb.box(0.08, 0.08, 0.004, C.yellow, { pos: [0.0, 0.85, 0.0] });
    }
    if (p.props?.sign) {
      mb.withBase(m4(0.45, 0.755, 0.25), () => {
        mb.box(0.32, 0.09, 0.03, C.teal, { pos: [0, 0.05, 0], rot: [-0.35, 0, 0] });
      });
    }
    officeChair(mb, 0, 0.66, Math.PI, p.props?.owner === 'helena' ? C.teal : C.chairBlue);
  },

  managerDesk: (ctx, p) => {
    const { mb } = ctx;
    mb.rboxOn(1.9, 0.06, 0.9, 0.02, C.woodDark, 0, 0.7, 0);
    mb.rboxOn(1.85, 0.62, 0.05, 0.02, C.woodDark, 0, 0.08, -0.42);
    mb.rboxOn(0.06, 0.7, 0.88, 0.02, C.woodDark, -0.92, 0, 0);
    mb.rboxOn(0.48, 0.7, 0.85, 0.02, C.woodDark, 0.7, 0, 0);
    monitor(ctx, -0.15, -0.2, 0, 0.76);
    keyboardMouse(mb, -0.15, 0.08, 0.76);
    mb.cyl(0.07, 0.09, 0.02, C.black, { pos: [0.65, 0.77, -0.25] }, 10);
    mb.cyl(0.012, 0.012, 0.32, C.black, { pos: [0.65, 0.93, -0.25] }, 6);
    mb.cyl(0.09, 0.05, 0.1, C.yellow, { pos: [0.6, 1.1, -0.2], rot: [0, 0, 0.6] }, 12);
    mb.boxOn(0.18, 0.13, 0.02, '#3a3f48', -0.75, 0.76, -0.3, { rot: [-0.2, 0.5, 0] });
    papers(mb, 0.45, 0.12, 3, 0.76);
    officeChair(mb, 0, 0.72, Math.PI, '#4a3a33');
  },

  receptionCounter: (ctx) => {
    const { mb } = ctx;
    // Lado do usuário = +Z local; lado do público = -Z local
    mb.rboxOn(3.6, 0.05, 0.62, 0.015, C.white, 0, 0.72, 0.12);
    mb.rboxOn(3.7, 1.08, 0.08, 0.02, C.woodLight, 0, 0, -0.38);
    mb.rboxOn(3.8, 0.05, 0.36, 0.015, C.woodDark, 0, 1.08, -0.32);
    mb.boxOn(3.71, 0.12, 0.085, C.teal, 0, 0.62, -0.38);
    for (const s of [-1, 1]) mb.rboxOn(0.08, 1.08, 0.8, 0.02, C.woodLight, s * 1.84, 0, 0.0);
    monitor(ctx, -0.5, -0.05, 0, 0.77);
    keyboardMouse(mb, -0.5, 0.2, 0.77);
    mug(mb, -1.3, 0.25, C.teal, 0.77);
    mb.rboxOn(0.25, 0.12, 0.2, 0.02, C.black, 1.25, 0.77, 0.15); // telefone
    mb.add(new THREE.TorusGeometry(0.05, 0.015, 6, 12, Math.PI), C.black, { pos: [1.25, 0.93, 0.15], rot: [0, Math.PI / 2, 0] });
    // Campainha e suporte de folhetos do lado do público
    mb.cyl(0.04, 0.05, 0.03, C.metalLight, { pos: [0.9, 1.12, -0.3] }, 12);
    mb.boxOn(0.25, 0.18, 0.08, C.metalLight, -1.3, 1.105, -0.3, { rot: [0.2, 0, 0] });
    officeChair(mb, 0.0, 0.66, Math.PI, C.teal);
  },

  chair: (ctx, p) => simpleChair(ctx.mb, 0, 0, 0, p.props?.meeting ? C.chairBlue : C.woodLight, C.metalDark),

  waitingChair: (ctx) => {
    const { mb } = ctx;
    for (const s of [-1, 1]) {
      mb.box(0.03, 0.03, 0.5, C.metalLight, { pos: [s * 0.25, 0.02, 0] });
      mb.cyl(0.015, 0.015, 0.42, C.metalLight, { pos: [s * 0.25, 0.23, 0.15] }, 6);
      mb.cyl(0.015, 0.015, 0.42, C.metalLight, { pos: [s * 0.25, 0.23, -0.15] }, 6);
      mb.rbox(0.04, 0.03, 0.4, 0.01, C.black, { pos: [s * 0.27, 0.65, 0] });
      mb.cyl(0.012, 0.012, 0.2, C.metalLight, { pos: [s * 0.27, 0.55, 0.12] }, 6);
    }
    mb.rboxOn(0.5, 0.06, 0.46, 0.025, C.orange, 0, 0.42, 0);
    mb.rbox(0.5, 0.42, 0.05, 0.025, C.orange, { pos: [0, 0.72, -0.23], rot: [-0.12, 0, 0] });
  },

  coffeeTable: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(0.9, 0.04, 0.6, 0.015, C.woodLight, 0, 0.4, 0);
    for (const [lx, lz] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) mb.cyl(0.018, 0.018, 0.4, C.metalDark, { pos: [lx, 0.2, lz] }, 6);
    mb.box(0.22, 0.01, 0.3, '#e46a6a', { pos: [-0.15, 0.445, 0], rot: [0, 0.3, 0] });
    mb.box(0.22, 0.01, 0.3, '#5aa0d9', { pos: [0.2, 0.445, 0.05], rot: [0, -0.2, 0] });
  },

  plant: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.24, 0.18, 0.42, C.pot, { pos: [0, 0.21, 0] }, 14);
    mb.cyl(0.25, 0.25, 0.04, '#c26a3f', { pos: [0, 0.42, 0] }, 14);
    mb.cyl(0.22, 0.22, 0.02, '#5b3d2a', { pos: [0, 0.43, 0] }, 14);
    mb.cyl(0.02, 0.025, 0.4, C.woodDark, { pos: [0, 0.62, 0] }, 6);
    plantFoliage(mb, 0, 0.75, 0, 1.25);
  },

  plantSmall: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.16, 0.12, 0.3, '#e8e2d6', { pos: [0, 0.15, 0] }, 12);
    mb.cyl(0.15, 0.15, 0.02, '#5b3d2a', { pos: [0, 0.3, 0] }, 12);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      mb.add(new THREE.ConeGeometry(0.035, 0.45, 5), i % 2 ? C.leaf : C.leaf2, { pos: [Math.sin(a) * 0.05, 0.5, Math.cos(a) * 0.05], rot: [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35] });
    }
  },

  waterCooler: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(0.36, 0.95, 0.36, 0.03, C.white, 0, 0, 0);
    mb.boxOn(0.3, 0.1, 0.02, C.metalLight, 0, 0.55, 0.18);
    mb.box(0.03, 0.04, 0.03, C.red, { pos: [-0.06, 0.7, 0.19] });
    mb.box(0.03, 0.04, 0.03, '#2a7fba', { pos: [0.06, 0.7, 0.19] });
    mb.cyl(0.15, 0.15, 0.4, C.glass, { pos: [0, 1.15, 0], cls: 'glass' }, 14);
    mb.cyl(0.14, 0.14, 0.32, '#8fd0f5', { pos: [0, 1.12, 0], cls: 'glass' }, 14);
    mb.cyl(0.05, 0.05, 0.06, C.glass, { pos: [0, 0.98, 0], cls: 'glass' }, 10);
  },

  printer: (ctx, p) => {
    const { mb } = ctx;
    mb.rboxOn(0.9, 0.62, 0.7, 0.03, C.plastic, 0, 0, 0);
    mb.rboxOn(0.88, 0.25, 0.68, 0.03, '#eef0f3', 0, 0.62, 0);
    mb.rboxOn(0.9, 0.06, 0.7, 0.02, '#5d6470', 0, 0.87, 0);
    for (let i = 0; i < 3; i++) mb.box(0.8, 0.01, 0.01, C.metalLight, { pos: [0, 0.15 + i * 0.16, 0.352] });
    mb.rbox(0.22, 0.1, 0.04, 0.01, C.black, { pos: [0.28, 0.85, 0.34], rot: [-0.5, 0, 0] });
    mb.box(0.18, 0.07, 0.005, '#8fe3a0', { pos: [0.28, 0.86, 0.362], rot: [-0.5, 0, 0], cls: 'glow' });
    mb.boxOn(0.5, 0.02, 0.32, '#cfd3d9', -0.1, 0.62, 0.36);
    void p;
  },

  fileCabinet: (ctx, p) => {
    if (p.props?.hazard) return; // versão interativa é desenhada à parte
    fileCabinetModel(ctx.mb, false);
  },

  bookshelf: (ctx) => {
    const { mb } = ctx;
    mb.boxOn(1.6, 1.9, 0.04, C.woodDark, 0, 0, -0.2);
    for (const s of [-1, 1]) mb.boxOn(0.04, 1.9, 0.42, C.wood, s * 0.78, 0, 0);
    for (let i = 0; i < 5; i++) mb.boxOn(1.56, 0.03, 0.4, C.wood, 0, 0.02 + i * 0.46, 0);
    for (let i = 0; i < 4; i++) binderRow(mb, -0.74, 0.74, 0.05 + i * 0.46, 0.02, i * 3 + 1);
  },

  archiveShelf: (ctx, p) => {
    const { mb } = ctx;
    for (const lx of [-1.98, 0, 1.98]) for (const lz of [-0.28, 0.28]) mb.boxOn(0.04, 2.1, 0.04, C.metalDark, lx, 0, lz);
    for (let i = 0; i < 5; i++) mb.boxOn(4.0, 0.025, 0.6, C.metalLight, 0, 0.08 + i * 0.5, 0);
    const messy = !!p.props?.messy;
    for (let lvl = 0; lvl < 4; lvl++) {
      for (let k = 0; k < 9; k++) {
        if ((k * 7 + lvl * 3) % 11 === 0) continue;
        const jitter = messy ? Math.sin(k * 3.1 + lvl) * 0.12 : 0;
        archiveBox(mb, -1.75 + k * 0.44, 0.105 + lvl * 0.5, 0.05 + jitter * 0.4, jitter, 0.38, 0.26, 0.36);
      }
    }
  },

  meetingTable: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(5.0, 0.06, 1.8, 0.08, C.woodDark, 0, 0.7, 0);
    mb.rboxOn(4.9, 0.02, 1.7, 0.08, C.wood, 0, 0.758, 0);
    for (const s of [-1, 1]) {
      mb.rboxOn(0.5, 0.68, 0.9, 0.04, C.metalDark, s * 1.6, 0.02, 0);
      mb.rboxOn(0.9, 0.04, 1.2, 0.02, C.metalDark, s * 1.6, 0, 0);
    }
    mb.rboxOn(0.32, 0.12, 0.26, 0.03, C.plastic, 0, 0.77, 0.45); // projetor
    mb.cyl(0.05, 0.05, 0.04, C.black, { pos: [0, 0.83, 0.32], rot: [Math.PI / 2, 0, 0] }, 12);
    for (const lx of [-1.8, -0.6, 0.6, 1.8]) {
      for (const s of [-1, 1]) {
        mb.boxOn(0.22, 0.01, 0.3, C.paper, lx, 0.77, s * 0.55);
        mb.cyl(0.004, 0.004, 0.14, '#2a7fba', { pos: [lx + 0.14, 0.78, s * 0.55], rot: [Math.PI / 2, 0, 0.2] }, 5);
      }
    }
    for (const lx of [-1.2, 1.2]) {
      mb.cyl(0.035, 0.035, 0.22, C.glass, { pos: [lx, 0.88, 0], cls: 'glass' }, 10);
      mb.cyl(0.02, 0.02, 0.03, '#2a7fba', { pos: [lx, 1.0, 0] }, 8);
    }
  },

  projectorScreen: (ctx) => {
    const { mb } = ctx;
    mb.rbox(3.0, 0.1, 0.12, 0.03, C.metalDark, { pos: [0, 2.35, 0.06] });
    mb.box(2.9, 1.7, 0.02, C.white, { pos: [0, 1.45, 0.03] });
    ctx.bigScreens.push({ key: 'projetor', matrix: ctx.mb.base.clone().multiply(m4(0, 1.45, 0.045)), w: 2.8, h: 1.6 });
  },

  bulletinBoard: (ctx, p) => {
    const { mb } = ctx;
    if (p.props?.hazard) return;
    mb.rbox(1.5, 1.0, 0.04, 0.02, C.woodDark, { pos: [0, 1.5, 0.02] });
    mb.box(1.4, 0.9, 0.02, C.cork, { pos: [0, 1.5, 0.04] });
    const notes = [[-0.5, 1.75, C.yellow], [-0.1, 1.65, '#9fd3f5'], [0.35, 1.78, '#f7b2c4'], [-0.4, 1.3, C.paper], [0.15, 1.3, '#b5e7a0'], [0.5, 1.38, C.paper]] as const;
    notes.forEach(([nx, ny, col], i) => {
      mb.box(i % 3 === 0 ? 0.25 : 0.18, i % 3 === 0 ? 0.3 : 0.18, 0.005, col, { pos: [nx, ny, 0.055], rot: [0, 0, (i % 2 ? 1 : -1) * 0.06] });
      mb.sphere(0.012, C.red, { pos: [nx, ny + 0.08, 0.062] }, 6, 4);
    });
  },

  whiteboard: (ctx) => {
    const { mb } = ctx;
    mb.rbox(2.0, 1.15, 0.04, 0.02, C.metalLight, { pos: [0, 1.5, 0.02] });
    mb.box(1.92, 1.07, 0.01, '#fdfdfd', { pos: [0, 1.5, 0.045], cls: 'shiny' });
    mb.box(1.8, 0.04, 0.06, C.metalLight, { pos: [0, 0.94, 0.06] });
    const lines = [[-0.5, 1.8, 0.7, '#2a7fba'], [-0.6, 1.65, 0.5, '#2a7fba'], [-0.55, 1.5, 0.6, '#d9534f'], [0.4, 1.7, 0.5, '#5aa469'], [0.45, 1.45, 0.4, '#2a7fba']] as const;
    for (const [lx, ly, w, col] of lines) mb.box(w, 0.025, 0.004, col, { pos: [lx, ly, 0.052] });
    mb.add(new THREE.TorusGeometry(0.14, 0.012, 6, 20), '#d9534f', { pos: [0.35, 1.2, 0.052] });
    for (let i = 0; i < 3; i++) mb.cyl(0.01, 0.01, 0.11, binderColors[i], { pos: [-0.3 + i * 0.12, 0.98, 0.07], rot: [0, 0, Math.PI / 2] }, 6);
  },

  serverRack: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(0.7, 2.0, 0.9, 0.02, '#2a2e36', 0, 0, 0);
    for (let i = 0; i < 9; i++) {
      mb.box(0.6, 0.16, 0.02, i % 3 === 0 ? '#3d434d' : '#343944', { pos: [0, 0.2 + i * 0.2, 0.452] });
      for (let k = 0; k < 4; k++) {
        const col = (i + k) % 5 === 0 ? '#ffb347' : (i * k) % 3 === 0 ? '#3fe08a' : '#4fb6ff';
        mb.box(0.018, 0.018, 0.01, col, { pos: [0.18 + k * 0.03, 0.2 + i * 0.2, 0.465], cls: 'glow' });
      }
    }
    mb.box(0.7, 0.04, 0.92, C.metalDark, { pos: [0, 2.0, 0] });
  },

  networkCabinet: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(0.8, 1.2, 0.6, 0.02, '#2f343d', 0, 0, 0);
    mb.box(0.68, 1.0, 0.01, C.glass, { pos: [0, 0.62, 0.305], cls: 'glass' });
    for (let i = 0; i < 5; i++) {
      mb.box(0.6, 0.06, 0.02, '#4a505c', { pos: [0, 0.3 + i * 0.18, 0.2] });
      for (let k = 0; k < 8; k++) mb.box(0.015, 0.012, 0.01, k % 2 ? '#3fe08a' : '#ffb347', { pos: [-0.25 + k * 0.07, 0.3 + i * 0.18, 0.212], cls: 'glow' });
    }
  },

  securityPanel: (ctx) => {
    const { mb } = ctx;
    mb.rbox(1.5, 0.9, 0.06, 0.02, C.black, { pos: [0, 1.65, 0.03], cls: 'shiny' });
    ctx.bigScreens.push({ key: 'seguranca', matrix: ctx.mb.base.clone().multiply(m4(0, 1.65, 0.062)), w: 1.42, h: 0.82 });
  },

  workbench: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(1.8, 0.05, 0.8, 0.015, C.woodLight, 0, 0.85, 0);
    for (const [lx, lz] of [[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]]) mb.boxOn(0.05, 0.85, 0.05, C.metalDark, lx, 0, lz);
    mb.boxOn(1.7, 0.03, 0.7, C.metal, 0, 0.25, 0);
    mb.rboxOn(0.22, 0.45, 0.45, 0.01, '#2a2e36', -0.45, 0.9, -0.05); // gabinete aberto
    mb.boxOn(0.16, 0.12, 0.02, '#3fae5a', -0.45, 1.05, 0.18);
    mb.boxOn(0.36, 0.02, 0.26, '#9aa3ad', 0.25, 0.9, 0.05, { rot: [0, -0.3, 0] }); // notebook
    mb.box(0.34, 0.22, 0.01, '#9aa3ad', { pos: [0.21, 1.0, -0.06], rot: [-0.3, -0.3, 0] });
    mb.box(0.3, 0.18, 0.004, C.screen, { pos: [0.21, 1.0, -0.053], rot: [-0.3, -0.3, 0], cls: 'glow' });
    for (let i = 0; i < 4; i++) mb.cyl(0.008, 0.008, 0.16, [C.red, C.yellow, C.metalDark, '#2a7fba'][i], { pos: [0.6 + i * 0.05, 0.88, 0.2], rot: [Math.PI / 2, 0, 0] }, 6);
    archiveBox(mb, 0.4, 0.28, 0.0, 0.2, 0.4, 0.22, 0.3);
  },

  kitchenCounter: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(3.6, 0.86, 0.62, 0.02, '#f4efe6', 0, 0, 0);
    mb.rboxOn(3.66, 0.05, 0.68, 0.015, '#7c8592', 0, 0.86, 0);
    for (let i = 0; i < 6; i++) {
      mb.box(0.56, 0.74, 0.01, '#ece5d8', { pos: [-1.5 + i * 0.6, 0.45, 0.312] });
      mb.box(0.12, 0.02, 0.02, C.metalLight, { pos: [-1.5 + i * 0.6, 0.72, 0.325] });
    }
    // Armários superiores
    mb.rboxOn(3.6, 0.6, 0.36, 0.02, '#f4efe6', 0, 1.55, -0.14);
    for (let i = 0; i < 6; i++) mb.box(0.12, 0.02, 0.02, C.metalLight, { pos: [-1.5 + i * 0.6, 1.6, 0.045] });
    // Pia
    mb.boxOn(0.6, 0.02, 0.42, '#b8c0ca', 0.4, 0.905, 0);
    mb.cyl(0.015, 0.015, 0.25, C.metalLight, { pos: [0.4, 1.03, -0.22] }, 8);
    mb.box(0.03, 0.03, 0.16, C.metalLight, { pos: [0.4, 1.15, -0.15] });
    // Cafeteira
    mb.rboxOn(0.32, 0.42, 0.34, 0.03, '#2a2e36', -1.2, 0.91, -0.02);
    mb.boxOn(0.22, 0.04, 0.12, C.red, -1.2, 1.24, 0.15);
    mb.cyl(0.05, 0.045, 0.1, C.white, { pos: [-1.2, 0.98, 0.08] }, 10);
    mb.box(0.08, 0.04, 0.005, '#8fe3a0', { pos: [-1.12, 1.18, 0.152], cls: 'glow' });
    // Micro-ondas
    mb.rboxOn(0.5, 0.3, 0.38, 0.02, C.white, 1.3, 0.91, -0.05);
    mb.box(0.32, 0.2, 0.01, '#2a2e36', { pos: [1.24, 1.06, 0.145], cls: 'shiny' });
    // Chaleira e pote de biscoitos
    mb.cyl(0.08, 0.1, 0.2, C.metalLight, { pos: [-0.5, 1.01, 0.05] }, 12);
    mb.cyl(0.07, 0.07, 0.14, '#e8c070', { pos: [0.95, 0.98, 0.1] }, 12);
  },

  fridge: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(0.78, 1.85, 0.72, 0.04, '#f3f5f7', 0, 0, 0);
    mb.box(0.76, 0.012, 0.01, '#c7ccd3', { pos: [0, 1.25, 0.362] });
    mb.box(0.03, 0.4, 0.04, C.metalLight, { pos: [0.3, 1.5, 0.38] });
    mb.box(0.03, 0.6, 0.04, C.metalLight, { pos: [0.3, 0.75, 0.38] });
    const mags = [C.red, C.yellow, '#2a7fba', C.green];
    mags.forEach((col, i) => mb.box(0.06, 0.06, 0.01, col, { pos: [-0.2 + (i % 2) * 0.15, 1.45 + (i > 1 ? -0.15 : 0), 0.365] }));
    mb.box(0.12, 0.16, 0.004, C.paper, { pos: [-0.05, 0.95, 0.364] });
  },

  roundTable: (ctx, p) => {
    const { mb } = ctx;
    mb.cyl(0.5, 0.5, 0.04, C.white, { pos: [0, 0.74, 0] }, 24);
    mb.cyl(0.04, 0.04, 0.7, C.metalDark, { pos: [0, 0.37, 0] }, 8);
    mb.cyl(0.25, 0.28, 0.03, C.metalDark, { pos: [0, 0.015, 0] }, 16);
    const n = (p.props?.chairs as number) ?? 3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / 5;
      const x = Math.sin(a) * 0.85, z = Math.cos(a) * 0.85;
      // cadeira olhando para o centro
      simpleChair(mb, x, z, a + Math.PI, C.orange, C.metalDark);
    }
    mug(mb, 0.15, 0.1, C.white, 0.76);
  },

  sofa: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(2.0, 0.42, 0.85, 0.06, C.fabric, 0, 0.05, 0);
    mb.rbox(2.0, 0.5, 0.2, 0.08, C.fabric, { pos: [0, 0.65, -0.33] });
    for (const s of [-1, 1]) {
      mb.rboxOn(0.2, 0.6, 0.85, 0.08, '#4d6e90', s * 0.95, 0.05, 0);
      mb.rboxOn(0.85, 0.14, 0.62, 0.06, '#6b8fb4', s * 0.45, 0.45, 0.08);
    }
    mb.rbox(0.36, 0.3, 0.12, 0.06, C.yellow, { pos: [-0.6, 0.72, -0.18], rot: [-0.2, 0.2, 0.1] });
  },

  ticketMachine: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(0.45, 1.35, 0.35, 0.04, C.teal, 0, 0, 0);
    mb.rbox(0.38, 0.28, 0.02, 0.01, C.black, { pos: [0, 1.15, 0.17], rot: [-0.2, 0, 0], cls: 'shiny' });
    mb.box(0.34, 0.24, 0.004, '#bff0ea', { pos: [0, 1.15, 0.183], rot: [-0.2, 0, 0], cls: 'glow' });
    mb.box(0.15, 0.03, 0.02, C.black, { pos: [0, 0.85, 0.18] });
  },

  wallTv: (ctx) => {
    const { mb } = ctx;
    mb.rbox(1.3, 0.76, 0.05, 0.02, C.black, { pos: [0, 1.95, 0.03], cls: 'shiny' });
    ctx.bigScreens.push({ key: 'tv', matrix: ctx.mb.base.clone().multiply(m4(0, 1.95, 0.057)), w: 1.22, h: 0.68 });
  },

  shredder: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(0.45, 0.6, 0.34, 0.03, '#3d434d', 0, 0, 0);
    mb.rboxOn(0.47, 0.1, 0.36, 0.02, C.black, 0, 0.6, 0);
    mb.box(0.3, 0.01, 0.02, '#111', { pos: [0, 0.705, 0] });
    mb.box(0.03, 0.02, 0.01, '#3fe08a', { pos: [0.16, 0.66, 0.18], cls: 'glow' });
  },

  sortingTable: (ctx) => {
    const { mb } = ctx;
    mb.rboxOn(1.6, 0.05, 0.8, 0.015, C.woodLight, 0, 0.72, 0);
    for (const [lx, lz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) mb.boxOn(0.05, 0.72, 0.05, C.metalDark, lx, 0, lz);
    papers(mb, -0.3, 0, 4, 0.77);
    archiveBox(mb, 0.4, 0.77, -0.1, 0.1, 0.36, 0.25, 0.3);
    mb.boxOn(0.25, 0.08, 0.06, C.metalLight, -0.65, 0.77, 0.2);
  },

  trashBin: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.15, 0.12, 0.38, '#7d8590', { pos: [0, 0.19, 0] }, 12);
    mb.add(new THREE.TorusGeometry(0.15, 0.012, 6, 16), '#5d6470', { pos: [0, 0.38, 0], rot: [Math.PI / 2, 0, 0] });
  },

  cableBoxes: (ctx) => {
    const { mb } = ctx;
    archiveBox(mb, -0.2, 0, 0, 0.1, 0.5, 0.35, 0.45);
    archiveBox(mb, 0.25, 0, 0.05, -0.2, 0.4, 0.3, 0.4);
    archiveBox(mb, -0.15, 0.35, 0.02, 0.4, 0.4, 0.25, 0.35);
    mb.add(new THREE.TorusGeometry(0.12, 0.02, 6, 16), '#2a7fba', { pos: [0.25, 0.32, 0.05], rot: [Math.PI / 2, 0, 0] });
  },

  hangingSign: (ctx) => {
    const { mb } = ctx;
    for (const s of [-1, 1]) mb.cyl(0.006, 0.006, 0.4, C.metalDark, { pos: [s * 1.0, 2.5, 0] }, 4);
    mb.rbox(2.3, 0.36, 0.05, 0.02, C.teal, { pos: [0, 2.15, 0] });
    ctx.bigScreens.push({ key: 'atendimento', matrix: ctx.mb.base.clone().multiply(m4(0, 2.15, 0.027)), w: 2.15, h: 0.28 });
    ctx.bigScreens.push({ key: 'atendimento', matrix: ctx.mb.base.clone().multiply(m4(0, 2.15, -0.027, Math.PI)), w: 2.15, h: 0.28 });
  },

  clock: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.2, 0.2, 0.04, C.white, { pos: [0, 2.15, 0.02], rot: [Math.PI / 2, 0, 0] }, 24);
    mb.add(new THREE.TorusGeometry(0.2, 0.02, 6, 24), C.metalDark, { pos: [0, 2.15, 0.03] });
    mb.box(0.012, 0.13, 0.01, C.black, { pos: [0, 2.2, 0.045] });
    mb.box(0.1, 0.012, 0.01, C.black, { pos: [0.05, 2.15, 0.05] });
  },

  tree: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.12, 0.18, 1.6, '#7a5236', { pos: [0, 0.8, 0] }, 8);
    const ico = (r: number) => new THREE.IcosahedronGeometry(r, 1);
    mb.add(ico(1.2), '#4f9a4a', { pos: [0, 2.3, 0], scale: [1, 0.9, 1] });
    mb.add(ico(0.85), '#6fbf5b', { pos: [0.6, 2.7, 0.3] });
    mb.add(ico(0.8), '#3c7d3a', { pos: [-0.6, 2.5, -0.3] });
  },

  palm: (ctx) => {
    const { mb } = ctx;
    // Coqueiro: tronco levemente curvo em segmentos e folhas em leque
    let x = 0, y = 0, lean = 0;
    for (let i = 0; i < 7; i++) {
      const seg = 0.62;
      lean += 0.045;
      const nx = x + Math.sin(lean) * seg, ny = y + Math.cos(lean) * seg;
      mb.cyl(0.12 - i * 0.008, 0.14 - i * 0.008, seg + 0.04, i % 2 ? '#a07a52' : '#8f6a45', { pos: [(x + nx) / 2, (y + ny) / 2, 0], rot: [0, 0, -lean] }, 8);
      x = nx; y = ny;
    }
    for (let k = 0; k < 3; k++) mb.sphere(0.09, '#6b4a2a', { pos: [x + Math.cos(k * 2.1) * 0.1, y - 0.08, Math.sin(k * 2.1) * 0.1] }, 8, 6);
    for (let f = 0; f < 8; f++) {
      const a = (f / 8) * Math.PI * 2;
      mb.withBase(m4(x, y + 0.05, 0, a), () => {
        for (let j = 0; j < 4; j++) {
          mb.box(0.32 - j * 0.04, 0.03, 0.42, j % 2 ? '#4f9a4a' : '#3f8a3e', { pos: [0, -j * j * 0.07, 0.25 + j * 0.38], rot: [0.25 + j * 0.28, 0, 0] });
        }
      });
    }
  },

  topiary: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.3, 0.22, 0.55, '#c9733f', { pos: [0, 0.275, 0] }, 16);
    mb.cyl(0.32, 0.32, 0.06, '#b5622f', { pos: [0, 0.55, 0] }, 16);
    const ico = (r: number) => new THREE.IcosahedronGeometry(r, 1);
    mb.add(ico(0.36), '#4e8f3a', { pos: [0, 0.88, 0] });
    mb.add(ico(0.3), '#5aa046', { pos: [0, 1.32, 0] });
    mb.add(ico(0.22), '#4e8f3a', { pos: [0, 1.68, 0] });
  },

  dracaena: (ctx) => {
    const { mb } = ctx;
    const stems = [[0, 0, 2.3], [0.25, 0.1, 1.7], [-0.2, 0.18, 1.3]];
    stems.forEach(([sx, sz, h], si) => {
      mb.cyl(0.035, 0.05, h, '#8a6a48', { pos: [sx * 0.5, h / 2, sz * 0.5], rot: [sz * 0.2, 0, -sx * 0.2] }, 6);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + si;
        const tilt = 0.6 + (i % 3) * 0.35;
        const col = i % 4 === 0 ? '#c2a64e' : i % 2 ? '#8fae3e' : '#6f9a36';
        mb.add(new THREE.ConeGeometry(0.03, 0.55, 4), col, { pos: [sx + Math.sin(a) * 0.12, h + 0.05, sz + Math.cos(a) * 0.12], rot: [Math.cos(a) * tilt, 0, -Math.sin(a) * tilt] });
      }
    });
  },

  flagpole: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.14, 0.18, 0.12, '#9a9b94', { pos: [0, 0.06, 0] }, 12);
    mb.cyl(0.04, 0.055, 5.4, '#d7dbe0', { pos: [0, 2.7, 0], cls: 'shiny' }, 10);
    mb.sphere(0.07, '#d7dbe0', { pos: [0, 5.45, 0], cls: 'shiny' });
  },

  railing: (ctx, p) => {
    const { mb } = ctx;
    const len = (p.props?.len as number) ?? 5;
    const n = Math.max(2, Math.round(len / 1.2) + 1);
    for (let i = 0; i < n; i++) mb.cyl(0.03, 0.03, 1.0, '#f4f6f8', { pos: [-len / 2 + (i / (n - 1)) * len, 0.5, 0], cls: 'shiny' }, 8);
    for (const y of [1.0, 0.55, 0.15]) mb.cyl(0.025, 0.025, len, '#f4f6f8', { pos: [0, y, 0], rot: [0, 0, Math.PI / 2], cls: 'shiny' }, 8);
  },

  parasol: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.035, 0.035, 2.3, '#e9ecef', { pos: [0, 1.15, 0] }, 8);
    mb.add(new THREE.ConeGeometry(1.25, 0.45, 12), '#f7f8fa', { pos: [0, 2.35, 0] });
    mb.cyl(0.45, 0.45, 0.03, '#ffffff', { pos: [0, 0.72, 0] }, 16);
    mb.cyl(0.04, 0.12, 0.7, '#9aa3ad', { pos: [0, 0.36, 0] }, 8);
  },

  bench: (ctx) => {
    const { mb } = ctx;
    for (let i = 0; i < 3; i++) mb.rboxOn(1.6, 0.04, 0.12, 0.01, C.wood, 0, 0.44, -0.16 + i * 0.16);
    for (let i = 0; i < 2; i++) mb.rbox(1.6, 0.1, 0.03, 0.01, C.wood, { pos: [0, 0.65 + i * 0.13, -0.24] });
    for (const s of [-1, 1]) {
      mb.boxOn(0.05, 0.44, 0.45, C.metalDark, s * 0.7, 0, 0);
      mb.box(0.05, 0.4, 0.04, C.metalDark, { pos: [s * 0.7, 0.66, -0.25] });
    }
  },

  lampPost: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.06, 0.08, 3.2, C.metalDark, { pos: [0, 1.6, 0] }, 8);
    mb.rbox(0.35, 0.12, 0.35, 0.04, C.metalDark, { pos: [0, 3.25, 0] });
    mb.box(0.28, 0.03, 0.28, '#fff2c4', { pos: [0, 3.18, 0], cls: 'glow' });
  },

  docPiles: (ctx) => {
    const { mb } = ctx;
    for (let s = 0; s < 3; s++) {
      for (let i = 0; i < 6 + s; i++) mb.box(0.24, 0.035, 0.32, i % 2 ? '#e8c070' : '#9fc4e8', { pos: [-0.3 + s * 0.3, 0.02 + i * 0.036, 0], rot: [0, Math.sin(i * 1.7 + s) * 0.15, 0] });
    }
  },

  coatRack: (ctx) => {
    const { mb } = ctx;
    mb.cyl(0.2, 0.22, 0.03, C.woodDark, { pos: [0, 0.015, 0] }, 12);
    mb.cyl(0.025, 0.025, 1.75, C.woodDark, { pos: [0, 0.88, 0] }, 8);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      mb.cyl(0.012, 0.012, 0.18, C.woodDark, { pos: [Math.sin(a) * 0.07, 1.68, Math.cos(a) * 0.07], rot: [Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9] }, 5);
    }
    mb.rbox(0.32, 0.6, 0.12, 0.05, '#7a3b3b', { pos: [0.08, 1.35, 0.06], rot: [0, 0, 0.08] });
  },
};

export function fileCabinetModel(mb: MeshBuilder, open: boolean, locked = false) {
  mb.rboxOn(0.7, 1.32, 0.62, 0.02, '#b9bec6', 0, 0, 0);
  for (let i = 0; i < 4; i++) {
    const isOpen = open && i === 1;
    const y = 0.17 + i * 0.31;
    const z = isOpen ? 0.42 : 0.31;
    mb.rbox(0.64, 0.27, 0.03, 0.01, '#cdd2d9', { pos: [0, y, z] });
    mb.box(0.18, 0.025, 0.03, C.metalDark, { pos: [0, y + 0.06, z + 0.025] });
    mb.box(0.08, 0.04, 0.005, C.paper, { pos: [0, y - 0.04, z + 0.017] });
    if (isOpen) {
      mb.boxOn(0.6, 0.22, 0.4, '#a5abb4', 0, y - 0.13, 0.22);
      for (let k = 0; k < 7; k++) mb.box(0.56, 0.2, 0.012, k % 3 === 0 ? '#f2a6a6' : '#e8c070', { pos: [0, y - 0.01 + (k % 2) * 0.02, 0.06 + k * 0.05], rot: [0.1 * (k % 2 ? 1 : -1), 0, 0] });
    }
  }
  if (!locked) {
    mb.box(0.03, 0.06, 0.02, '#e0b84a', { pos: [0.25, 1.25, 0.33] });
    mb.cyl(0.012, 0.012, 0.08, '#e0b84a', { pos: [0.25, 1.18, 0.35] }, 6);
  } else {
    mb.cyl(0.02, 0.02, 0.02, '#e0b84a', { pos: [0.25, 1.25, 0.32], rot: [Math.PI / 2, 0, 0] }, 10);
  }
}

/** Monta todos os móveis estáticos em poucas malhas. */
export function buildStaticFurniture(placements: Placement[]) {
  const mb = new MeshBuilder();
  const ctx: BuildCtx = { mb, screens: [], bigScreens: [] };
  for (const p of placements) {
    const b = BUILDERS[p.type];
    if (!b) continue;
    mb.withBase(m4(p.x, 0, p.z, p.rot ?? 0), () => b(ctx, p));
  }
  const group = mb.build();
  return { group, screens: ctx.screens, bigScreens: ctx.bigScreens };
}

export { m4, archiveBox, papers, binderRow, plantFoliage };
