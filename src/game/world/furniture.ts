// Posicionamento de todos os móveis e objetos do escritório.
// Convenção: rot = 0 → a "frente" do objeto aponta para +Z (sul).
// Para mesas, o lado do usuário (cadeira) fica em +Z local e o monitor em -Z local.

export type FurnitureType =
  | 'desk' | 'managerDesk' | 'receptionCounter' | 'chair' | 'waitingChair' | 'coffeeTable'
  | 'plant' | 'plantSmall' | 'waterCooler' | 'printer' | 'fileCabinet' | 'bookshelf'
  | 'archiveShelf' | 'messyBoxes' | 'meetingTable' | 'projectorScreen' | 'bulletinBoard'
  | 'whiteboard' | 'serverRack' | 'networkCabinet' | 'securityPanel' | 'workbench'
  | 'kitchenCounter' | 'fridge' | 'roundTable' | 'sofa' | 'ticketMachine' | 'wallTv'
  | 'shredder' | 'sortingTable' | 'trashBin' | 'cableBoxes' | 'hangingSign' | 'clock'
  | 'tree' | 'palm' | 'bench' | 'topiary' | 'dracaena' | 'flagpole' | 'railing' | 'parasol' | 'lampPost' | 'docPiles' | 'coatRack';

export interface Placement {
  id: string;
  type: FurnitureType;
  x: number;
  z: number;
  rot?: number;
  props?: Record<string, unknown>;
}

const PI = Math.PI;
const H = PI / 2;

export const PLACEMENTS: Placement[] = [
  // ───────── SALA DE TECNOLOGIA ─────────
  { id: 'rack-1', type: 'serverRack', x: 0.9, z: 0.65 },
  { id: 'rack-2', type: 'serverRack', x: 1.7, z: 0.65 },
  { id: 'rack-3', type: 'serverRack', x: 2.5, z: 0.65 },
  { id: 'rede-ti', type: 'networkCabinet', x: 3.6, z: 0.45 },
  { id: 'painel-seguranca', type: 'securityPanel', x: 0.12, z: 4.6, rot: H },
  { id: 'mesa-roberto', type: 'desk', x: 3.4, z: 4.9, props: { dual: true, owner: 'roberto', hazard: 'ti-postit' } },
  { id: 'bancada-ti', type: 'workbench', x: 6.45, z: 2.6, rot: -H },
  { id: 'caixas-cabos', type: 'cableBoxes', x: 0.8, z: 8.2 },
  { id: 'planta-ti', type: 'plant', x: 6.4, z: 8.35 },
  { id: 'lixo-ti', type: 'trashBin', x: 4.6, z: 4.6 },

  // ───────── SALA DE REUNIÕES ─────────
  { id: 'mesa-reunioes', type: 'meetingTable', x: 12, z: 4.4 },
  { id: 'cad-r1', type: 'chair', x: 10.2, z: 3.15, props: { meeting: true } },
  { id: 'cad-r2', type: 'chair', x: 11.4, z: 3.15, props: { meeting: true } },
  { id: 'cad-r3', type: 'chair', x: 12.6, z: 3.15, props: { meeting: true } },
  { id: 'cad-r4', type: 'chair', x: 13.8, z: 3.15, props: { meeting: true } },
  { id: 'cad-r5', type: 'chair', x: 10.2, z: 5.65, rot: PI, props: { meeting: true } },
  { id: 'cad-r6', type: 'chair', x: 11.4, z: 5.65, rot: PI, props: { meeting: true } },
  { id: 'cad-r7', type: 'chair', x: 12.6, z: 5.65, rot: PI, props: { meeting: true } },
  { id: 'cad-r8', type: 'chair', x: 13.8, z: 5.65, rot: PI, props: { meeting: true } },
  { id: 'cad-r9', type: 'chair', x: 8.85, z: 4.4, rot: H, props: { meeting: true } },
  { id: 'cad-r10', type: 'chair', x: 15.15, z: 4.4, rot: -H, props: { meeting: true } },
  { id: 'tela-projecao', type: 'projectorScreen', x: 12, z: 0.13 },
  { id: 'quadro-avisos', type: 'bulletinBoard', x: 7.12, z: 4.4, rot: H, props: { kind: 'avisos' } },
  { id: 'quadro-branco', type: 'whiteboard', x: 16.88, z: 4.4, rot: -H },
  { id: 'planta-r1', type: 'plant', x: 7.6, z: 0.6 },
  { id: 'planta-r2', type: 'plant', x: 16.4, z: 0.6 },
  { id: 'planta-r3', type: 'plantSmall', x: 16.4, z: 8.4 },

  // ───────── RECURSOS HUMANOS ─────────
  { id: 'mesa-patricia', type: 'desk', x: 19.6, z: 4.6, props: { owner: 'patricia', papers: 3 } },
  { id: 'mesa-rh-2', type: 'desk', x: 23.0, z: 4.6, props: { papers: 2 } },
  { id: 'pilhas-rh', type: 'docPiles', x: 23.0, z: 6.3 },
  { id: 'arq-rh-1', type: 'fileCabinet', x: 18.0, z: 0.45 },
  { id: 'arq-rh-2', type: 'fileCabinet', x: 18.75, z: 0.45 },
  { id: 'arq-rh-3', type: 'fileCabinet', x: 19.5, z: 0.45, props: { hazard: 'rh-armario' } },
  { id: 'arq-rh-4', type: 'fileCabinet', x: 20.25, z: 0.45 },
  { id: 'estante-rh', type: 'bookshelf', x: 23.4, z: 0.38 },
  { id: 'mesa-redonda-rh', type: 'roundTable', x: 23.6, z: 7.7, props: { chairs: 2 } },
  { id: 'planta-rh', type: 'plant', x: 17.6, z: 8.4 },
  { id: 'cabideiro-rh', type: 'coatRack', x: 24.5, z: 0.5 },

  // ───────── ARQUIVO ─────────
  { id: 'estante-a1', type: 'archiveShelf', x: 26.0, z: 3.0, rot: H },
  { id: 'estante-a2', type: 'archiveShelf', x: 28.3, z: 3.0, rot: H, props: { messy: true } },
  { id: 'estante-a3', type: 'archiveShelf', x: 30.7, z: 3.0, rot: H },
  { id: 'caixas-arquivo', type: 'messyBoxes', x: 26.6, z: 7.1, props: { hazard: 'arquivo-caixas' } },
  { id: 'mesa-triagem', type: 'sortingTable', x: 30.4, z: 7.3 },
  { id: 'fragmentadora', type: 'shredder', x: 31.5, z: 8.4 },

  // ───────── CORREDOR ─────────
  { id: 'bebedouro', type: 'waterCooler', x: 16.0, z: 9.45 },
  { id: 'planta-c1', type: 'plant', x: 0.55, z: 9.6 },
  { id: 'planta-c2', type: 'plant', x: 31.45, z: 9.6 },
  { id: 'planta-c3', type: 'plantSmall', x: 9.0, z: 9.45 },
  { id: 'planta-c4', type: 'plantSmall', x: 24.0, z: 9.45 },
  { id: 'relogio', type: 'clock', x: 16.0, z: 11.88, rot: PI },
  { id: 'banco-corredor', type: 'bench', x: 26.2, z: 11.55, rot: PI },
  { id: 'lixo-corredor', type: 'trashBin', x: 17.0, z: 9.4 },

  // ───────── COPA ─────────
  { id: 'bancada-copa', type: 'kitchenCounter', x: 0.42, z: 15.4, rot: H },
  { id: 'geladeira', type: 'fridge', x: 0.48, z: 18.3, rot: H },
  { id: 'mesa-copa-1', type: 'roundTable', x: 3.7, z: 15.8, props: { chairs: 3 } },
  { id: 'mesa-copa-2', type: 'roundTable', x: 4.8, z: 19.4, props: { chairs: 3 } },
  { id: 'mural-copa', type: 'bulletinBoard', x: 2.6, z: 12.12, props: { kind: 'mural', hazard: 'copa-mural' } },
  { id: 'sofa-copa', type: 'sofa', x: 1.9, z: 21.45, rot: PI },
  { id: 'planta-copa', type: 'plant', x: 7.45, z: 21.4 },
  { id: 'planta-copa-2', type: 'plantSmall', x: 7.5, z: 12.6 },
  { id: 'lixo-copa', type: 'trashBin', x: 0.5, z: 20.0 },

  // ───────── RECEPÇÃO ─────────
  { id: 'balcao', type: 'receptionCounter', x: 13.1, z: 16.9, rot: PI, props: { owner: 'juliana' } },
  { id: 'espera-1', type: 'waitingChair', x: 8.55, z: 15.0, rot: H },
  { id: 'espera-2', type: 'waitingChair', x: 8.55, z: 15.75, rot: H },
  { id: 'espera-3', type: 'waitingChair', x: 8.55, z: 16.5, rot: H },
  { id: 'espera-4', type: 'waitingChair', x: 8.55, z: 17.25, rot: H },
  { id: 'espera-5', type: 'waitingChair', x: 8.55, z: 19.2, rot: H },
  { id: 'espera-6', type: 'waitingChair', x: 8.55, z: 19.95, rot: H },
  { id: 'mesinha-espera', type: 'coffeeTable', x: 9.55, z: 18.25 },
  { id: 'totem-senha', type: 'ticketMachine', x: 15.6, z: 20.9 },
  { id: 'tv-recepcao', type: 'wallTv', x: 17.88, z: 16.6, rot: -H },
  { id: 'placa-atendimento', type: 'hangingSign', x: 13.1, z: 16.4, props: { text: 'OUVIDORIA E ATENDIMENTO AO CIDADÃO' } },
  { id: 'planta-rec-1', type: 'plant', x: 8.6, z: 21.4 },
  { id: 'planta-rec-2', type: 'plant', x: 17.4, z: 21.4 },
  { id: 'planta-rec-3', type: 'plantSmall', x: 17.4, z: 12.6 },

  // ───────── SALA ADMINISTRATIVA ─────────
  { id: 'mesa-carlos', type: 'desk', x: 21.2, z: 15.3, props: { owner: 'carlos', papers: 2 } },
  { id: 'mesa-fernanda', type: 'desk', x: 24.0, z: 15.3, props: { owner: 'fernanda', papers: 4 } },
  { id: 'mesa-lucas', type: 'desk', x: 26.8, z: 15.3, props: { owner: 'lucas' } },
  { id: 'mesa-helena', type: 'desk', x: 21.2, z: 18.7, props: { owner: 'helena', sign: 'ENCARREGADA DE DADOS' } },
  { id: 'mesa-ana', type: 'desk', x: 24.0, z: 18.7, props: { note: true } },
  { id: 'mesa-apoio', type: 'desk', x: 26.8, z: 18.7, props: { papers: 1 } },
  { id: 'mesa-marcos', type: 'managerDesk', x: 30.2, z: 17.2, rot: H, props: { owner: 'marcos' } },
  { id: 'impressora', type: 'printer', x: 30.6, z: 12.55, props: { hazard: 'adm-impressora' } },
  { id: 'arq-adm-1', type: 'fileCabinet', x: 24.4, z: 12.45 },
  { id: 'arq-adm-2', type: 'fileCabinet', x: 25.15, z: 12.45 },
  { id: 'arq-adm-3', type: 'fileCabinet', x: 25.9, z: 12.45 },
  { id: 'estante-adm', type: 'bookshelf', x: 31.62, z: 20.6, rot: -H },
  { id: 'planta-adm-1', type: 'plant', x: 18.6, z: 21.4 },
  { id: 'planta-adm-2', type: 'plant', x: 28.6, z: 12.55 },
  { id: 'planta-adm-3', type: 'plantSmall', x: 31.5, z: 14.2 },
  { id: 'lixo-adm', type: 'trashBin', x: 22.6, z: 14.9 },

  // ───────── ÁREA EXTERNA ─────────
  { id: 'arvore-1', type: 'palm', x: 4, z: 26.5 },
  { id: 'arvore-2', type: 'tree', x: 22, z: 27 },
  { id: 'arvore-3', type: 'palm', x: 29, z: 25.8 },
  { id: 'coqueiro-1', type: 'palm', x: 6.0, z: 23.4, rot: 2.4 },
  { id: 'coqueiro-2', type: 'palm', x: 8.6, z: 22.9, rot: 1.9 },
  { id: 'coqueiro-3', type: 'palm', x: 35, z: 20, rot: 0.6 },
  { id: 'coqueiro-4', type: 'palm', x: 7.4, z: 26.2, rot: 2.2 },
  { id: 'dracena-1', type: 'dracaena', x: 5.6, z: 22.7 },
  { id: 'dracena-2', type: 'dracaena', x: 7.3, z: 22.65, rot: 1 },
  { id: 'dracena-3', type: 'dracaena', x: 6.7, z: 24.5, rot: 2 },
  { id: 'dracena-4', type: 'dracaena', x: 9.6, z: 23.5, rot: 3 },
  { id: 'dracena-5', type: 'dracaena', x: 5.4, z: 25.8, rot: 4 },
  { id: 'topiaria-1', type: 'topiary', x: 11.55, z: 22.6 },
  { id: 'topiaria-2', type: 'topiary', x: 14.65, z: 22.6 },
  { id: 'mastro-pe', type: 'flagpole', x: 8.6, z: 24.9 },
  { id: 'mastro-br', type: 'flagpole', x: 9.7, z: 24.6 },
  { id: 'mastro-jg', type: 'flagpole', x: 10.8, z: 24.9 },
  { id: 'guarda-corpo-1', type: 'railing', x: 18.4, z: 23.0, props: { len: 5.0 } },
  { id: 'guarda-corpo-2', type: 'railing', x: 18.4, z: 24.3, props: { len: 5.0 } },
  { id: 'guarda-sol', type: 'parasol', x: 19.4, z: 26.0 },
  { id: 'arvore-4', type: 'tree', x: -3, z: 18 },
  { id: 'arvore-5', type: 'tree', x: 35, z: 12 },

];

/** Pegada de colisão (largura em X local, profundidade em Z local). nav=false → não bloqueia o caminho dos NPCs. */
export const FOOTPRINTS: Partial<Record<FurnitureType, { w: number; d: number; nav?: boolean }>> = {
  desk: { w: 1.6, d: 0.8 },
  managerDesk: { w: 1.9, d: 0.9 },
  receptionCounter: { w: 3.6, d: 0.9 },
  chair: { w: 0.5, d: 0.5, nav: false },
  waitingChair: { w: 0.6, d: 0.6 },
  coffeeTable: { w: 0.9, d: 0.6 },
  plant: { w: 0.55, d: 0.55 },
  plantSmall: { w: 0.4, d: 0.4 },
  waterCooler: { w: 0.45, d: 0.45 },
  printer: { w: 0.9, d: 0.7 },
  fileCabinet: { w: 0.7, d: 0.65 },
  bookshelf: { w: 1.6, d: 0.45 },
  archiveShelf: { w: 4.0, d: 0.6 },
  messyBoxes: { w: 1.4, d: 1.0 },
  meetingTable: { w: 5.0, d: 1.8 },
  serverRack: { w: 0.7, d: 0.9 },
  networkCabinet: { w: 0.8, d: 0.6 },
  workbench: { w: 1.8, d: 0.8 },
  kitchenCounter: { w: 3.6, d: 0.7 },
  fridge: { w: 0.8, d: 0.75 },
  roundTable: { w: 1.0, d: 1.0 },
  sofa: { w: 2.0, d: 0.85 },
  ticketMachine: { w: 0.5, d: 0.4 },
  shredder: { w: 0.5, d: 0.4 },
  sortingTable: { w: 1.6, d: 0.8 },
  trashBin: { w: 0.35, d: 0.35, nav: false },
  cableBoxes: { w: 0.9, d: 0.7 },
  tree: { w: 0.8, d: 0.8 },
  palm: { w: 0.4, d: 0.4 },
  topiary: { w: 0.7, d: 0.7 },
  dracaena: { w: 0.6, d: 0.6 },
  flagpole: { w: 0.25, d: 0.25 },
  railing: { w: 5.0, d: 0.12 },
  parasol: { w: 1.2, d: 1.2 },
  bench: { w: 1.6, d: 0.5 },
  lampPost: { w: 0.25, d: 0.25 },
  docPiles: { w: 0.9, d: 0.5 },
  coatRack: { w: 0.4, d: 0.4 },
};

export interface Seat {
  id: string;
  x: number;
  z: number;
  facing: number; // ângulo Y do personagem sentado
  y: number;
  kind: 'desk' | 'chair' | 'waiting' | 'sofa';
}

/** Converte posição local do objeto para o mundo. */
export function localToWorld(p: Placement, lx: number, lz: number) {
  const r = p.rot ?? 0;
  const c = Math.cos(r), s = Math.sin(r);
  return { x: p.x + lx * c + lz * s, z: p.z - lx * s + lz * c };
}

export function computeSeats(): Seat[] {
  const seats: Seat[] = [];
  for (const p of PLACEMENTS) {
    const r = p.rot ?? 0;
    if (p.type === 'desk' || p.type === 'receptionCounter' || p.type === 'managerDesk') {
      const w = localToWorld(p, 0, p.type === 'managerDesk' ? 0.72 : 0.66);
      seats.push({ id: p.id, x: w.x, z: w.z, facing: r + Math.PI, y: 0.46, kind: 'desk' });
    } else if (p.type === 'chair' || p.type === 'waitingChair') {
      const w = localToWorld(p, 0, -0.02);
      seats.push({ id: p.id, x: w.x, z: w.z, facing: r, y: 0.46, kind: p.type === 'chair' ? 'chair' : 'waiting' });
    } else if (p.type === 'roundTable') {
      const n = (p.props?.chairs as number) ?? 3;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.PI / 5;
        const x = p.x + Math.sin(a) * 0.85;
        const z = p.z + Math.cos(a) * 0.85;
        seats.push({ id: `${p.id}-c${i}`, x, z, facing: a + Math.PI, y: 0.46, kind: 'chair' });
      }
    } else if (p.type === 'sofa') {
      for (const lx of [-0.5, 0.5]) {
        const w = localToWorld(p, lx, 0.05);
        seats.push({ id: `${p.id}-${lx < 0 ? 'a' : 'b'}`, x: w.x, z: w.z, facing: r, y: 0.42, kind: 'sofa' });
      }
    }
  }
  return seats;
}

export const SEATS = computeSeats();
export const seatById = (id: string) => SEATS.find((s) => s.id === id);

/** Pontos de atividade usados pelas rotinas dos funcionários. */
export interface Spot {
  id: string;
  x: number;
  z: number;
  facing: number;
  action: 'use' | 'talk' | 'idle' | 'point' | 'work';
}

export const SPOTS: Spot[] = [
  { id: 'cafeteira', x: 1.25, z: 14.6, facing: -H, action: 'use' },
  { id: 'pia', x: 1.25, z: 16.3, facing: -H, action: 'use' },
  { id: 'geladeira', x: 1.4, z: 18.3, facing: -H, action: 'use' },
  { id: 'copa-papo-a', x: 5.6, z: 14.4, facing: H, action: 'talk' },
  { id: 'copa-papo-b', x: 6.7, z: 14.4, facing: -H, action: 'talk' },
  { id: 'bebedouro', x: 16.0, z: 10.1, facing: PI, action: 'use' },
  { id: 'corredor-papo-a', x: 18.4, z: 10.6, facing: H, action: 'talk' },
  { id: 'corredor-papo-b', x: 19.5, z: 10.6, facing: -H, action: 'talk' },
  { id: 'impressora', x: 30.6, z: 13.35, facing: PI, action: 'use' },
  { id: 'armario-adm', x: 25.15, z: 13.25, facing: PI, action: 'use' },
  { id: 'rack-ti', x: 1.7, z: 1.75, facing: PI, action: 'use' },
  { id: 'bancada-ti', x: 5.65, z: 2.6, facing: H, action: 'use' },
  { id: 'painel-ti', x: 1.0, z: 4.6, facing: -H, action: 'use' },
  { id: 'armarios-rh', x: 19.1, z: 1.3, facing: PI, action: 'use' },
  { id: 'estante-rh', x: 23.4, z: 1.2, facing: PI, action: 'use' },
  { id: 'apresentacao', x: 12.0, z: 1.35, facing: 0, action: 'point' },
  { id: 'quadro-branco', x: 16.1, z: 4.4, facing: H, action: 'point' },
  { id: 'balcao-frente', x: 13.1, z: 17.95, facing: PI, action: 'talk' },
  { id: 'adm-visita-carlos', x: 21.9, z: 16.5, facing: -0.6, action: 'talk' },
  { id: 'adm-visita-fernanda', x: 24.7, z: 16.5, facing: -0.6, action: 'talk' },
  { id: 'adm-visita-lucas', x: 27.5, z: 16.5, facing: -0.6, action: 'talk' },
  { id: 'adm-supervisao', x: 28.4, z: 14.0, facing: -H, action: 'idle' },
  { id: 'janela-ti', x: 3.5, z: 1.4, facing: PI, action: 'idle' },
  { id: 'recepcao-boasvindas', x: 13.1, z: 19.4, facing: 0, action: 'idle' },
  { id: 'saida-externa', x: 13.1, z: 25.5, facing: 0, action: 'idle' },
  { id: 'arquivo-triagem', x: 30.4, z: 6.5, facing: 0, action: 'use' },
  { id: 'limpeza-1', x: 4.0, z: 10.5, facing: H, action: 'use' },
  { id: 'limpeza-2', x: 22.0, z: 10.5, facing: -H, action: 'use' },
  { id: 'limpeza-3', x: 14.5, z: 20.0, facing: 0, action: 'use' },
  { id: 'limpeza-4', x: 29.0, z: 20.8, facing: 0, action: 'use' },
  { id: 'limpeza-5', x: 3.0, z: 18.0, facing: 0, action: 'use' },
];

export const spotById = (id: string) => SPOTS.find((s) => s.id === id)!;
