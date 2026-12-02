import { world, bus } from './bus';
import { useGame } from '../store';

// Teclado: WASD/setas (mover), Shift (correr), E/Enter/Espaço (interagir/avançar), Esc (menu), J (missões), G (guia).
const keys = new Set<string>();

function updateAxes() {
  let x = 0, z = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) z -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) z += 1;
  world.input.x = x;
  world.input.z = z;
  world.input.run = keys.has('ShiftLeft') || keys.has('ShiftRight');
}

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
}

export function attachKeyboard() {
  const down = (e: KeyboardEvent) => {
    if (isTyping(e)) return;
    const s = useGame.getState();
    if (s.screen !== 'playing') return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    updateAxes();
    if (e.repeat) return;
    if (e.code === 'Escape') {
      if (s.minigame) return; // minijogos têm seu próprio botão de fechar
      if (s.codexOpenId) { s.openCodex(null); return; }
      if (s.modal) { s.setModal(s.modal === 'pause' ? null : 'pause'); return; }
      if (!s.dialog) s.setModal('pause');
      return;
    }
    if (s.modal || s.minigame) return;
    if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') {
      if (s.dialog) bus.emit('dialog:advance');
      else world.interactRequested = true;
    }
    if (s.dialog && /^Digit[1-4]$/.test(e.code)) bus.emit('dialog:choose', Number(e.code.slice(5)) - 1);
    if (!s.dialog && e.code === 'KeyJ') s.setModal('journal');
    if (!s.dialog && e.code === 'KeyG') s.setModal('codex');
  };
  const up = (e: KeyboardEvent) => { keys.delete(e.code); updateAxes(); };
  const blur = () => { keys.clear(); updateAxes(); };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', blur);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
    window.removeEventListener('blur', blur);
  };
}

/** Joystick virtual (telas de toque) escreve diretamente aqui. */
export function setTouchAxes(x: number, z: number) {
  world.input.x = x;
  world.input.z = z;
  world.input.run = Math.hypot(x, z) > 0.92;
}
