import { useEffect, useRef, useState } from 'react';
import { useGame } from '../game/store';
import { DIALOGUES } from '../game/data/dialogues';
import { npcDef, PLAYER_PRESETS } from '../game/data/npcs';
import { portraitOf } from '../game/characters/models';
import { advance, choose } from '../game/systems/dialogue';
import { bus } from '../game/systems/bus';
import { sfx } from '../game/systems/sfx';

function speakerInfo(s: string, playerName: string, preset: string) {
  if (s === 'player') {
    const p = PLAYER_PRESETS.find((pp) => pp.id === preset) ?? PLAYER_PRESETS[0];
    return { name: playerName, role: 'Você', color: p.color, initial: playerName.charAt(0).toUpperCase() || 'V', photo: portraitOf(p.id) };
  }
  if (s === 'narrador') return { name: 'Observação', role: '', color: '#5a6273', initial: '🔍', photo: undefined };
  if (s === 'dica') return { name: 'Dica LGPD', role: 'da Carol', color: '#1f6f78', initial: '💡', photo: undefined };
  const d = npcDef(s);
  return { name: d.name, role: d.role, color: d.color, initial: d.name.charAt(0), photo: portraitOf(d.id) };
}

export function DialogBox() {
  const dialog = useGame((s) => s.dialog);
  const playerName = useGame((s) => s.playerName);
  const preset = useGame((s) => s.preset);
  const speed = useGame((s) => s.settings.textSpeed);
  const [shown, setShown] = useState(0);
  const node = dialog ? DIALOGUES[dialog.id]?.[dialog.index] : null;
  const text = node ? node.t.replace(/\{nome\}/g, playerName) : '';
  const full = shown >= text.length;
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!node) return;
    if (speed === 0) { setShown(text.length); return; }
    setShown(0);
    const cps = speed === 1 ? 55 : 30;
    let i = 0;
    timer.current = window.setInterval(() => {
      i += 1;
      setShown(i);
      if (i % 3 === 0) sfx('type');
      if (i >= text.length && timer.current) window.clearInterval(timer.current);
    }, 1000 / cps);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [dialog?.id, dialog?.index, text, speed]);

  // Atalhos vindos do teclado (E/Enter/Espaço e 1–4)
  useEffect(() => {
    const offA = bus.on('dialog:advance', () => {
      const s = useGame.getState();
      if (!s.dialog) return;
      const n = DIALOGUES[s.dialog.id]?.[s.dialog.index];
      const t = n ? n.t.replace(/\{nome\}/g, s.playerName) : '';
      if (!s.dialog.feedback && n && !n.c && (window as any).__dlgShown < t.length) { setShown(t.length); return; }
      if (!s.dialog.feedback && n?.c) return;
      sfx('blip');
      advance();
    });
    const offC = bus.on('dialog:choose', (i: number) => {
      const s = useGame.getState();
      if (s.dialog && !s.dialog.feedback) choose(i);
    });
    return () => { offA(); offC(); };
  }, []);
  (window as any).__dlgShown = shown;

  if (!dialog || !node) return null;
  const info = speakerInfo(node.s, playerName, preset);
  const fb = dialog.feedback;

  return (
    <div className="dialog-wrap">
      <div className={`dialog ${node.s === 'narrador' ? 'narrator' : ''}`} role="dialog" aria-live="polite">
        <div className="portrait" style={{ background: info.color }} aria-hidden>{info.photo ? <img src={info.photo} alt="" /> : info.initial}</div>
        <div>
          <div className="speaker">{info.name}{info.role && <small>{info.role}</small>}</div>
          {fb ? (
            <>
              <div className={`feedback ${fb.ok ? 'ok' : fb.partial ? 'partial' : 'bad'}`}>
                <span className="ico">{fb.ok ? '✅' : fb.partial ? '🤔' : '💡'}</span>
                <span><strong>{fb.ok ? 'Muito bem! ' : fb.partial ? 'Caminho aceitável, mas dá para melhorar. ' : 'Vamos pensar de novo. '}</strong>{fb.text}</span>
              </div>
              <div className="dialog-actions">
                <button className="btn small" onClick={() => { sfx('blip'); advance(); }} autoFocus>
                  {fb.ok || fb.partial ? 'Continuar' : 'Tentar de novo'} <span style={{ opacity: .7 }}>(E)</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="dialog-text" onClick={() => setShown(text.length)}>{text.slice(0, shown)}</div>
              {node.c && full ? (
                <div className="choices">
                  {node.c.map((c, i) => (
                    <button key={i} className="choice" onClick={() => choose(i)}>
                      <span className="n">{i + 1}</span><span>{c.t}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="dialog-actions">
                  <button className="continue" onClick={() => { if (!full) setShown(text.length); else { sfx('blip'); advance(); } }}>
                    {full ? 'Continuar' : 'Mostrar tudo'} <span className="k">E</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
