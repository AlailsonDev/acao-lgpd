// Planta do escritório (unidades em metros). X = leste, Z = sul, Y = altura.
// O jogador entra pela porta de vidro da recepção, ao sul.

export type RoomId = 'recepcao' | 'administrativa' | 'rh' | 'reunioes' | 'ti' | 'arquivo' | 'copa' | 'corredor' | 'externo';

export interface Room {
  id: RoomId;
  name: string;
  x0: number; z0: number; x1: number; z1: number;
  floor: 'wood' | 'carpetBlue' | 'carpetWarm' | 'stone' | 'techTile' | 'concrete' | 'checker' | 'corridor';
  wall: string; // cor das paredes internas
}

export const OFFICE_W = 32;
export const OFFICE_D = 22;
export const WALL_H = 2.7;
export const WALL_T = 0.2;
export const DOOR_H = 2.2;

export const ROOMS: Room[] = [
  { id: 'ti', name: 'Sala de Tecnologia', x0: 0, z0: 0, x1: 7, z1: 9, floor: 'techTile', wall: '#cfd8e6' },
  { id: 'reunioes', name: 'Sala de Reuniões', x0: 7, z0: 0, x1: 17, z1: 9, floor: 'wood', wall: '#efe3cf' },
  { id: 'rh', name: 'Recursos Humanos', x0: 17, z0: 0, x1: 25, z1: 9, floor: 'carpetWarm', wall: '#f3dccb' },
  { id: 'arquivo', name: 'Arquivo', x0: 25, z0: 0, x1: 32, z1: 9, floor: 'concrete', wall: '#dcd6c8' },
  { id: 'corredor', name: 'Corredor', x0: 0, z0: 9, x1: 32, z1: 12, floor: 'corridor', wall: '#e9edf2' },
  { id: 'copa', name: 'Copa', x0: 0, z0: 12, x1: 8, z1: 22, floor: 'checker', wall: '#d9eedf' },
  { id: 'recepcao', name: 'Recepção', x0: 8, z0: 12, x1: 18, z1: 22, floor: 'stone', wall: '#f1ead9' },
  { id: 'administrativa', name: 'Sala Administrativa', x0: 18, z0: 12, x1: 32, z1: 22, floor: 'carpetBlue', wall: '#dde6f3' },
];

export function roomAt(x: number, z: number): Room | null {
  for (const r of ROOMS) {
    if (x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return r;
  }
  return null;
}

/** Abertura em uma parede. `along` = coordenada inicial ao longo da parede. */
export interface Door {
  id: string;
  along0: number;
  along1: number;
  kind: 'wood' | 'glass' | 'open' | 'locked';
  label?: string; // placa acima da porta
}

export interface WallLine {
  id: string;
  axis: 'x' | 'z'; // 'x' = parede horizontal (corre ao longo de X, em Z fixo)
  fixed: number;
  from: number;
  to: number;
  doors: Door[];
  exterior?: boolean;
}

export const WALL_LINES: WallLine[] = [
  // Paredes externas
  { id: 'n', axis: 'x', fixed: 0, from: 0, to: OFFICE_W, doors: [], exterior: true },
  { id: 'w', axis: 'z', fixed: 0, from: 0, to: OFFICE_D, doors: [], exterior: true },
  { id: 'e', axis: 'z', fixed: OFFICE_W, from: 0, to: OFFICE_D, doors: [], exterior: true },
  {
    id: 's', axis: 'x', fixed: OFFICE_D, from: 0, to: OFFICE_W, exterior: true,
    doors: [{ id: 'entrada', along0: 12, along1: 14.2, kind: 'glass' }],
  },
  // Salas do norte x corredor
  {
    id: 'z9', axis: 'x', fixed: 9, from: 0, to: OFFICE_W,
    doors: [
      { id: 'porta-ti', along0: 4.6, along1: 6.0, kind: 'wood', label: 'TECNOLOGIA' },
      { id: 'porta-reunioes', along0: 11.2, along1: 12.8, kind: 'wood', label: 'REUNIÕES' },
      { id: 'porta-rh', along0: 20.3, along1: 21.7, kind: 'wood', label: 'RECURSOS HUMANOS' },
      { id: 'porta-arquivo', along0: 27.6, along1: 29.0, kind: 'locked', label: 'ARQUIVO' },
    ],
  },
  // Corredor x salas do sul
  {
    id: 'z12', axis: 'x', fixed: 12, from: 0, to: OFFICE_W,
    doors: [
      { id: 'porta-copa', along0: 5.6, along1: 7.0, kind: 'wood', label: 'COPA' },
      { id: 'abertura-recepcao', along0: 10.5, along1: 15.5, kind: 'open', label: 'RECEPÇÃO' },
      { id: 'porta-adm', along0: 19.4, along1: 21.2, kind: 'glass', label: 'ADMINISTRATIVO' },
    ],
  },
  // Divisórias verticais
  { id: 'x7', axis: 'z', fixed: 7, from: 0, to: 9, doors: [] },
  { id: 'x17', axis: 'z', fixed: 17, from: 0, to: 9, doors: [] },
  { id: 'x25', axis: 'z', fixed: 25, from: 0, to: 9, doors: [] },
  { id: 'x8', axis: 'z', fixed: 8, from: 12, to: OFFICE_D, doors: [] },
  { id: 'x18', axis: 'z', fixed: 18, from: 12, to: OFFICE_D, doors: [] },
];

export interface WallSegment {
  id: string;
  cx: number; cz: number; // centro
  sx: number; sz: number; // tamanho
  y0: number; y1: number;  // faixa vertical
  exterior: boolean;
  lineId: string;
}

/** Quebra cada linha de parede em segmentos sólidos + vergas acima das portas. */
export function buildWallSegments(): WallSegment[] {
  const out: WallSegment[] = [];
  for (const line of WALL_LINES) {
    const doors = [...line.doors].sort((a, b) => a.along0 - b.along0);
    let cursor = line.from;
    const pushSeg = (a: number, b: number, y0: number, y1: number, suffix: string) => {
      if (b - a <= 0.01) return;
      const mid = (a + b) / 2;
      const len = b - a;
      const ext = line.exterior ?? false;
      if (line.axis === 'x') {
        out.push({ id: `${line.id}-${suffix}`, cx: mid, cz: line.fixed, sx: len, sz: WALL_T, y0, y1, exterior: ext, lineId: line.id });
      } else {
        out.push({ id: `${line.id}-${suffix}`, cx: line.fixed, cz: mid, sx: WALL_T, sz: len, y0, y1, exterior: ext, lineId: line.id });
      }
    };
    doors.forEach((d, i) => {
      pushSeg(cursor, d.along0, 0, WALL_H, `s${i}`);
      if (d.kind !== 'open') pushSeg(d.along0, d.along1, DOOR_H, WALL_H, `l${i}`);
      else pushSeg(d.along0, d.along1, WALL_H - 0.35, WALL_H, `l${i}`);
      cursor = d.along1;
    });
    pushSeg(cursor, line.to, 0, WALL_H, 'end');
  }
  return out;
}

export function doorWorldInfo(lineId: string, doorId: string) {
  const line = WALL_LINES.find((l) => l.id === lineId)!;
  const d = line.doors.find((dd) => dd.id === doorId)!;
  const mid = (d.along0 + d.along1) / 2;
  const width = d.along1 - d.along0;
  return line.axis === 'x'
    ? { x: mid, z: line.fixed, width, axis: line.axis, door: d }
    : { x: line.fixed, z: mid, width, axis: line.axis, door: d };
}

export function allDoors() {
  const res: { lineId: string; x: number; z: number; width: number; axis: 'x' | 'z'; door: Door }[] = [];
  for (const line of WALL_LINES) {
    for (const d of line.doors) {
      const info = doorWorldInfo(line.id, d.id);
      res.push({ lineId: line.id, ...info });
    }
  }
  return res;
}

export const PLAYER_SPAWN = { x: 13.1, z: 20.6, facing: Math.PI };
