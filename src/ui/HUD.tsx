import { useEffect, useState } from 'react';
import { useGame, maturity, trackedMission } from '../game/store';
import { missionById } from '../game/data/missions';
import { world } from '../game/systems/bus';

export function HUD() {
  const missions = useGame((s) => s.missions);
  const score = useGame((s) => s.score);
  const prompt = useGame((s) => s.prompt);
  const dialog = useGame((s) => s.dialog);
  const minigame = useGame((s) => s.minigame);
  const modal = useGame((s) => s.modal);
  const toasts = useGame((s) => s.toasts);
  const roomName = useGame((s) => s.roomName);
  const newCodex = useGame((s) => s.newCodex);
  const finalStage = useGame((s) => s.finalStage);
  const setModal = useGame((s) => s.setModal);
  const mat = maturity(missions);
  const tracked = trackedMission(missions);
  const def = tracked ? missionById(tracked) : null;
  const m = tracked ? missions[tracked] : null;
  const stepText = def && m ? (m.status === 'available' ? def.steps[0].text : def.steps[Math.min(m.step, def.steps.length - 1)].text) : null;
  const [bannerKey, setBannerKey] = useState(0);
  useEffect(() => { setBannerKey((k) => k + 1); }, [roomName]);
  const busy = !!dialog || !!minigame || !!modal;

  return (
    <>
      <div className="hud-top-left">
        <div className="hud-card">
          <div className="maturity-label"><span>Maturidade LGPD: {mat}%</span><span className="score">⭐ {score}</span></div>
          <div className="maturity-bar" role="progressbar" aria-valuenow={mat} aria-valuemin={0} aria-valuemax={100}>
            <div className="maturity-fill" style={{ width: `${mat}%` }} />
          </div>
        </div>
        {def && stepText && !busy && finalStage < 2 && (
          <div className="hud-card objective">
            <div className="tag">{m?.status === 'active' ? 'Objetivo atual' : 'Próximo passo sugerido'}</div>
            <div className="title">{def.title}</div>
            <div className="step"><span>➜</span><span>{stepText}</span></div>
          </div>
        )}
      </div>
      <div className="hud-top-right">
        <button className="icon-btn" onClick={() => setModal('journal')} aria-label="Missões"><span className="ico">📋</span>Missões<span className="key">J</span></button>
        <button className="icon-btn" onClick={() => { setModal('codex'); }} aria-label="Guia LGPD">
          <span className="ico">📘</span>Guia<span className="key">G</span>
          {newCodex.length > 0 && <span className="badge-dot">{newCodex.length}</span>}
        </button>
        <button className="icon-btn" onClick={() => setModal('pause')} aria-label="Menu"><span className="ico">⏸️</span>Menu<span className="key">Esc</span></button>
      </div>
      {roomName && !busy && <div key={bannerKey} className="room-banner">{roomName}</div>}
      {prompt && !busy && (
        <button className="prompt" onClick={() => { world.interactRequested = true; }}>
          <span className="k">E</span>{prompt}
        </button>
      )}
      <div className="toasts">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.text}</div>)}
      </div>
    </>
  );
}
