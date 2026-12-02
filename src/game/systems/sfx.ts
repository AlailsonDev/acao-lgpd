// Efeitos sonoros sintetizados (Web Audio), sem arquivos externos.
import { useGame } from '../store';

let ctx: AudioContext | null = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.12) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

export type Sfx = 'blip' | 'open' | 'good' | 'bad' | 'success' | 'step' | 'click' | 'fanfare' | 'type';

export function sfx(kind: Sfx) {
  if (!useGame.getState().settings.sound) return;
  switch (kind) {
    case 'blip': tone(660, 0, 0.06, 'triangle', 0.05); break;
    case 'type': tone(520 + Math.random() * 80, 0, 0.03, 'square', 0.015); break;
    case 'click': tone(880, 0, 0.05, 'triangle', 0.06); break;
    case 'open': tone(520, 0, 0.08, 'triangle', 0.07); tone(780, 0.06, 0.1, 'triangle', 0.07); break;
    case 'good': tone(660, 0, 0.12, 'sine', 0.1); tone(990, 0.1, 0.18, 'sine', 0.1); break;
    case 'bad': tone(300, 0, 0.14, 'triangle', 0.08); tone(240, 0.12, 0.2, 'triangle', 0.08); break;
    case 'success': [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.22, 'sine', 0.09)); break;
    case 'fanfare': [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.08)); break;
    case 'step': tone(120 + Math.random() * 30, 0, 0.04, 'sine', 0.02); break;
  }
}
