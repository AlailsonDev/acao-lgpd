// Ganchos de depuração (ativos apenas com ?debug na URL ou em desenvolvimento).
import { useGame, MAX_SCORE } from './game/store';
import { bus, world } from './game/systems/bus';
import { DIALOGUES } from './game/data/dialogues';
import * as MG from './game/data/minigames';
import { OBJECTS } from './game/data/objects';

export function installDebug() {
  if (!(import.meta.env.DEV || location.search.includes('debug'))) return;
  (window as any).__lgpd = { useGame, bus, world, DIALOGUES, MG, OBJECTS, MAX_SCORE };
}
