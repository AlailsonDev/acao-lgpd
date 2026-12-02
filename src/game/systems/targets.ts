import { MISSIONS, missionById, type Target } from '../data/missions';
import { objectById } from '../data/objects';
import { ROOMS } from '../world/layout';
import { useGame, trackedMission } from '../store';
import { world } from './bus';

/** Alvo efetivo de uma etapa (trata etapas com mais de um objeto). */
export function resolveStepTarget(missionId: string, step: number): Target[] {
  const s = useGame.getState();
  const def = missionById(missionId);
  if (missionId === 'balcao-recepcao' && step === 1) {
    return (['recepcao-tela', 'recepcao-papeis'] as const).filter((o) => !s.flags[o]).map((id) => ({ type: 'object' as const, id }));
  }
  const st = def.steps[Math.min(step, def.steps.length - 1)];
  return st ? [st.target] : [];
}

export function missionTargets(missionId: string): Target[] {
  const m = useGame.getState().missions[missionId];
  if (!m || m.status === 'done' || m.status === 'locked') return [];
  return resolveStepTarget(missionId, m.status === 'available' ? 0 : m.step);
}

/** Todos os alvos com algo a fazer agora (para os marcadores "!"). */
export function allActiveTargets(): Target[] {
  const out: Target[] = [];
  for (const def of MISSIONS) out.push(...missionTargets(def.id));
  return out;
}

export function trackedTargets(): Target[] {
  const t = trackedMission(useGame.getState().missions);
  return t ? missionTargets(t) : [];
}

export function targetPosition(t: Target): { x: number; z: number; y: number } | null {
  if (t.type === 'npc') {
    const p = world.npcPos.get(t.id);
    return p ? { x: p.x, z: p.z, y: 2.5 } : null;
  }
  if (t.type === 'object') {
    const o = objectById(t.id);
    return o ? { x: o.x, z: o.z, y: o.markerY + 0.45 } : null;
  }
  const r = ROOMS.find((rr) => rr.id === t.id);
  return r ? { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 + 2.5, y: 2.6 } : null;
}

export const targetKey = (t: Target) => `${t.type}:${t.id}`;
