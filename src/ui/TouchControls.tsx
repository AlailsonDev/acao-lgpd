import { useEffect, useRef, useState } from 'react';
import { setTouchAxes } from '../game/systems/input';
import { world, bus } from '../game/systems/bus';
import { useGame } from '../game/store';

// Joystick virtual + botão de ação para telas de toque.
export function TouchControls() {
  const [enabled, setEnabled] = useState(() => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const pid = useRef<number | null>(null);
  const prompt = useGame((s) => s.prompt);
  const dialog = useGame((s) => s.dialog);

  useEffect(() => {
    const onTouch = () => setEnabled(true);
    window.addEventListener('touchstart', onTouch, { once: true });
    return () => window.removeEventListener('touchstart', onTouch);
  }, []);

  if (!enabled) return null;

  const move = (e: React.PointerEvent) => {
    if (pid.current !== e.pointerId || !base.current || !knob.current) return;
    const r = base.current.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 20;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max; }
    knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
    setTouchAxes(dx / max, dy / max);
  };
  const end = () => {
    pid.current = null;
    if (knob.current) knob.current.style.transform = '';
    setTouchAxes(0, 0);
  };

  return (
    <>
      <div
        ref={base}
        className="touch-stick"
        onPointerDown={(e) => { pid.current = e.pointerId; (e.target as HTMLElement).setPointerCapture(e.pointerId); move(e); }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div ref={knob} className="touch-knob" />
      </div>
      <button
        className="touch-act"
        disabled={!prompt && !dialog}
        onPointerDown={(e) => {
          e.preventDefault();
          if (useGame.getState().dialog) bus.emit('dialog:advance');
          else world.interactRequested = true;
        }}
      >
        {dialog ? 'Avançar' : 'Interagir'}
      </button>
    </>
  );
}
