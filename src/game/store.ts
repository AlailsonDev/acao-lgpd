import { create } from 'zustand';
import { MISSIONS, CORE_MISSIONS, SUGGESTED_ORDER } from './data/missions';
import { codexById } from './data/codex';
import { DIALOGUES } from './data/dialogues';
import { FINAL_QUIZ } from './data/minigames';

export type MissionStatus = 'locked' | 'available' | 'active' | 'done';
export interface MissionState { status: MissionStatus; step: number }

export interface Settings {
  textSize: 0 | 1 | 2;
  textSpeed: 0 | 1 | 2; // 0 = instantâneo
  sound: boolean;
  guide: boolean;
  quality: 'alta' | 'media' | 'baixa';
  cameraSpeed: number;
}

export interface Toast { id: number; text: string; kind: 'info' | 'success' | 'mission' | 'codex' | 'warn' }

export interface DialogState {
  id: string;
  index: number;
  feedback: { ok: boolean; partial?: boolean; text: string; then: 'retry' | 'next'; nextIndex: number } | null;
  npc: string | null;
}

export type Modal = null | 'pause' | 'journal' | 'codex' | 'settings' | 'help';

interface SaveData {
  playerName: string;
  preset: string;
  missions: Record<string, MissionState>;
  flags: Record<string, boolean>;
  items: string[];
  score: number;
  attempts: Record<string, number>;
  answered: Record<string, boolean>;
  codex: string[];
  finalStage: number;
  playTime: number;
}

export interface GameState extends SaveData {
  screen: 'menu' | 'create' | 'playing' | 'ending';
  settings: Settings;
  newCodex: string[];
  dialog: DialogState | null;
  modal: Modal;
  minigame: string | null;
  prompt: string | null;
  toasts: Toast[];
  roomName: string | null;
  codexOpenId: string | null;

  setScreen: (s: GameState['screen']) => void;
  newGame: (name: string, preset: string) => void;
  continueGame: () => boolean;
  hasSave: () => boolean;
  save: () => void;
  resetSave: () => void;

  startMission: (id: string) => void;
  setStep: (id: string, n: number) => void;
  completeMission: (id: string) => void;
  setFlag: (k: string, v?: boolean) => void;
  addItem: (id: string) => void;
  removeItem: (id: string) => void;
  addScore: (n: number) => void;
  unlockCodex: (id: string) => void;
  markCodexSeen: () => void;
  registerAnswer: (q: string, ok: boolean, partial?: boolean) => number;

  setDialog: (d: DialogState | null) => void;
  setModal: (m: Modal) => void;
  setMinigame: (m: string | null) => void;
  setPrompt: (p: string | null) => void;
  toast: (text: string, kind?: Toast['kind']) => void;
  dismissToast: (id: number) => void;
  setRoomName: (r: string | null) => void;
  setFinalStage: (n: number) => void;
  updateSettings: (s: Partial<Settings>) => void;
  openCodex: (id: string | null) => void;
  tickTime: (dt: number) => void;
}

const SAVE_KEY = 'operacao-lgpd-save-v1';
const SETTINGS_KEY = 'operacao-lgpd-settings-v1';

function initialMissions(): Record<string, MissionState> {
  const m: Record<string, MissionState> = {};
  for (const def of MISSIONS) m[def.id] = { status: def.requires.length === 0 ? 'available' : 'locked', step: 0 };
  return m;
}

function loadSettings(): Settings {
  const def: Settings = { textSize: 1, textSpeed: 1, sound: true, guide: true, quality: 'media', cameraSpeed: 1 };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...def, ...JSON.parse(raw) };
  } catch { /* armazenamento indisponível */ }
  return def;
}

function blankSave(name = 'Você', preset = 'p1'): SaveData {
  return {
    playerName: name, preset, missions: initialMissions(), flags: {}, items: [], score: 0,
    attempts: {}, answered: {}, codex: [], finalStage: 0, playTime: 0,
  };
}

let toastId = 1;

export const useGame = create<GameState>((set, get) => ({
  ...blankSave(),
  screen: 'menu',
  settings: loadSettings(),
  newCodex: [],
  dialog: null,
  modal: null,
  minigame: null,
  prompt: null,
  toasts: [],
  roomName: null,
  codexOpenId: null,

  setScreen: (screen) => set({ screen }),
  newGame: (name, preset) => {
    set({ ...blankSave(name || 'Você', preset), screen: 'playing', dialog: null, modal: null, minigame: null, newCodex: [], toasts: [] });
    get().save();
  },
  hasSave: () => {
    try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
  },
  continueGame: () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw) as SaveData;
      const missions = { ...initialMissions(), ...data.missions };
      // Ao recarregar durante o final, reinicia a etapa de reunião
      const finalStage = data.finalStage >= 3 ? 4 : data.finalStage > 0 ? 1 : 0;
      set({ ...blankSave(), ...data, missions, finalStage, screen: 'playing', dialog: null, modal: null, minigame: null, newCodex: [] });
      return true;
    } catch { return false; }
  },
  save: () => {
    const s = get();
    const data: SaveData = {
      playerName: s.playerName, preset: s.preset, missions: s.missions, flags: s.flags, items: s.items,
      score: s.score, attempts: s.attempts, answered: s.answered, codex: s.codex, finalStage: s.finalStage, playTime: s.playTime,
    };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch { /* ignora */ }
  },
  resetSave: () => {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignora */ }
  },

  startMission: (id) => {
    const m = get().missions[id];
    if (!m || m.status === 'active' || m.status === 'done' || m.status === 'locked') return;
    set({ missions: { ...get().missions, [id]: { status: 'active', step: 0 } } });
    const def = MISSIONS.find((d) => d.id === id)!;
    if (id !== 'boas-vindas') get().toast(`Nova missão: ${def.title}`, 'mission');
    get().save();
  },
  setStep: (id, n) => {
    const m = get().missions[id];
    if (!m || m.status !== 'active' || m.step >= n) return;
    set({ missions: { ...get().missions, [id]: { ...m, step: n } } });
    get().save();
  },
  completeMission: (id) => {
    const missions = { ...get().missions };
    if (missions[id]?.status === 'done') return;
    missions[id] = { status: 'done', step: 99 };
    const unlocked: string[] = [];
    for (const def of MISSIONS) {
      if (missions[def.id].status === 'locked' && def.requires.every((r) => missions[r]?.status === 'done')) {
        missions[def.id] = { status: 'available', step: 0 };
        unlocked.push(def.id);
      }
    }
    const def = MISSIONS.find((d) => d.id === id)!;
    set({ missions, score: get().score + (def.core ? 50 : 0) });
    if (id !== 'boas-vindas' && id !== 'treinamento') get().toast(`Missão concluída: ${def.title}  (+50)`, 'success');
    if (unlocked.includes('treinamento')) get().toast('Escritório transformado! Fale com a Carol.', 'mission');
    get().save();
  },
  setFlag: (k, v = true) => { set({ flags: { ...get().flags, [k]: v } }); get().save(); },
  addItem: (id) => {
    if (get().items.includes(id)) return;
    set({ items: [...get().items, id] });
    const names: Record<string, string> = { relatorio: 'Relatório de frequência', 'chave-arquivo': 'Chave do Arquivo' };
    get().toast(`Item recebido: ${names[id] ?? id}`, 'info');
  },
  removeItem: (id) => set({ items: get().items.filter((i) => i !== id) }),
  addScore: (n) => set({ score: get().score + n }),
  unlockCodex: (id) => {
    if (get().codex.includes(id)) return;
    set({ codex: [...get().codex, id], newCodex: [...get().newCodex, id] });
    const c = codexById(id);
    if (c) get().toast(`Guia LGPD: nova ficha — ${c.title}`, 'codex');
  },
  markCodexSeen: () => set({ newCodex: [] }),
  registerAnswer: (q, ok, partial = false) => {
    const s = get();
    if (s.answered[q]) return 0;
    if (partial) {
      // Resposta aceitável, mas não a melhor: segue em frente com parte dos pontos
      const pts = (s.attempts[q] ?? 0) === 0 ? 60 : 30;
      set({ answered: { ...s.answered, [q]: true }, score: s.score + pts });
      return pts;
    }
    if (!ok) {
      set({ attempts: { ...s.attempts, [q]: (s.attempts[q] ?? 0) + 1 } });
      return 0;
    }
    const pts = (s.attempts[q] ?? 0) === 0 ? 100 : 40;
    set({ answered: { ...s.answered, [q]: true }, score: s.score + pts });
    return pts;
  },

  setDialog: (dialog) => set({ dialog }),
  setModal: (modal) => set({ modal }),
  setMinigame: (minigame) => set({ minigame }),
  setPrompt: (prompt) => { if (get().prompt !== prompt) set({ prompt }); },
  toast: (text, kind = 'info') => {
    const id = toastId++;
    set({ toasts: [...get().toasts.slice(-3), { id, text, kind }] });
    setTimeout(() => get().dismissToast(id), 4200);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  setRoomName: (roomName) => { if (get().roomName !== roomName) set({ roomName }); },
  setFinalStage: (finalStage) => { set({ finalStage }); get().save(); },
  updateSettings: (s) => {
    const settings = { ...get().settings, ...s };
    set({ settings });
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* ignora */ }
  },
  openCodex: (codexOpenId) => set({ codexOpenId }),
  tickTime: (dt) => set({ playTime: get().playTime + dt }),
}));

// ───── Seletores derivados ─────
export function maturity(missions: Record<string, MissionState>) {
  const done = CORE_MISSIONS.filter((m) => missions[m.id]?.status === 'done').length;
  let v = 10 + (done / CORE_MISSIONS.length) * 80;
  if (missions['treinamento']?.status === 'done') v = 100;
  return Math.round(v);
}

export function trackedMission(missions: Record<string, MissionState>): string | null {
  for (const id of SUGGESTED_ORDER) if (missions[id]?.status === 'active') return id;
  for (const id of SUGGESTED_ORDER) if (missions[id]?.status === 'available') return id;
  return null;
}

/** Pontuação máxima possível (para o certificado). */
export const MAX_SCORE = (() => {
  const questions = Object.values(DIALOGUES).flat().filter((n) => n.q).length; // perguntas nos diálogos
  const minigames = 6 * 100 + FINAL_QUIZ.length * 100;
  return questions * 100 + minigames + CORE_MISSIONS.length * 50;
})();
