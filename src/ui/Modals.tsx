import { useEffect } from 'react';
import { useGame, type Settings } from '../game/store';
import { MISSIONS, SUGGESTED_ORDER } from '../game/data/missions';
import { CODEX, codexById } from '../game/data/codex';
import { sfx } from '../game/systems/sfx';

function Modal({ title, children, onClose, wide }: { title: string; children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className={`modal ${wide ? 'wide' : ''}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <button className="btn ghost small close" onClick={onClose} aria-label="Fechar">✕ Fechar</button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

const STATUS_LABEL = { locked: 'Bloqueada', available: 'Disponível', active: 'Em andamento', done: 'Concluída' } as const;

export function Journal() {
  const missions = useGame((s) => s.missions);
  const setModal = useGame((s) => s.setModal);
  const ordered = SUGGESTED_ORDER.map((id) => MISSIONS.find((m) => m.id === id)!);
  const done = ordered.filter((m) => missions[m.id]?.status === 'done').length;
  return (
    <Modal title={`📋 Missões (${done}/${ordered.length})`} onClose={() => setModal(null)}>
      <div className="mission-list">
        {ordered.map((def) => {
          const st = missions[def.id];
          const status = st?.status ?? 'locked';
          return (
            <div key={def.id} className={`mission ${status}`}>
              <h3><span>{status === 'locked' ? '🔒 ' : ''}{def.title}</span><span className={`status ${status}`}>{STATUS_LABEL[status]}</span></h3>
              <p>{status === 'locked' ? 'Conclua outras missões para liberar.' : `${def.room} — ${def.summary}`}</p>
              {(status === 'active' || status === 'done') && (
                <ul>
                  {def.steps.map((s, i) => (
                    <li key={i} className={status === 'done' || i < st.step ? 'ok' : ''}>{s.text}</li>
                  ))}
                </ul>
              )}
              {status === 'available' && <ul><li>{def.steps[0].text}</li></ul>}
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

export function Codex() {
  const unlocked = useGame((s) => s.codex);
  const newOnes = useGame((s) => s.newCodex);
  const openId = useGame((s) => s.codexOpenId);
  const openCodex = useGame((s) => s.openCodex);
  const setModal = useGame((s) => s.setModal);
  const markSeen = useGame((s) => s.markCodexSeen);
  useEffect(() => () => markSeen(), [markSeen]);
  const entry = openId ? codexById(openId) : null;
  if (entry) {
    return (
      <Modal title={`${entry.icon} ${entry.title}`} onClose={() => openCodex(null)}>
        <div className="codex-detail">
          <div className="ref">{entry.ref}</div>
          {entry.body.map((p, i) => <p key={i}>{p}</p>)}
          <div style={{ marginTop: '1rem' }}><button className="btn ghost" onClick={() => openCodex(null)}>← Voltar ao Guia</button></div>
        </div>
      </Modal>
    );
  }
  return (
    <Modal title={`📘 Guia LGPD (${unlocked.length}/${CODEX.length})`} onClose={() => setModal(null)} wide>
      <p className="mg-intro">Fichas desbloqueadas ao longo da aventura. Toque em uma ficha para ler.</p>
      <div className="codex-grid">
        {CODEX.map((c) => {
          const on = unlocked.includes(c.id);
          return (
            <button key={c.id} className={`codex-card ${on ? '' : 'locked'} ${newOnes.includes(c.id) ? 'new' : ''}`} disabled={!on} onClick={() => { sfx('click'); openCodex(c.id); }}>
              <span className="ico">{on ? c.icon : '🔒'}</span>
              <span>{on ? c.title : 'Ficha bloqueada'}{newOnes.includes(c.id) && <><br /><small style={{ color: '#8e6bbf' }}>Nova!</small></>}</span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

function Seg<T extends string | number | boolean>({ value, options, onChange }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map((o) => <button key={String(o.v)} className={o.v === value ? 'on' : ''} onClick={() => { sfx('click'); onChange(o.v); }}>{o.l}</button>)}
    </div>
  );
}

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const st = useGame((s) => s.settings);
  const up = useGame((s) => s.updateSettings);
  const set = <K extends keyof Settings>(k: K) => (v: Settings[K]) => up({ [k]: v } as Partial<Settings>);
  return (
    <Modal title="⚙️ Configurações" onClose={onClose}>
      <div className="settings-row"><div><strong>Tamanho do texto</strong><small>Deixe a leitura mais confortável.</small></div>
        <Seg value={st.textSize} options={[{ v: 0, l: 'A' }, { v: 1, l: 'A+' }, { v: 2, l: 'A++' }]} onChange={set('textSize')} /></div>
      <div className="settings-row"><div><strong>Velocidade do texto</strong><small>Como as falas aparecem na tela.</small></div>
        <Seg value={st.textSpeed} options={[{ v: 2, l: 'Lenta' }, { v: 1, l: 'Normal' }, { v: 0, l: 'Imediata' }]} onChange={set('textSpeed')} /></div>
      <div className="settings-row"><div><strong>Sons</strong><small>Efeitos sonoros do jogo.</small></div>
        <Seg value={st.sound} options={[{ v: true, l: 'Ligados' }, { v: false, l: 'Desligados' }]} onChange={set('sound')} /></div>
      <div className="settings-row"><div><strong>Seta-guia</strong><small>Mostra no chão a direção do próximo objetivo.</small></div>
        <Seg value={st.guide} options={[{ v: true, l: 'Ligada' }, { v: false, l: 'Desligada' }]} onChange={set('guide')} /></div>
      <div className="settings-row"><div><strong>Qualidade gráfica</strong><small>Use "Leve" em computadores mais simples.</small></div>
        <Seg value={st.quality} options={[{ v: 'baixa', l: 'Leve' }, { v: 'media', l: 'Média' }, { v: 'alta', l: 'Alta' }]} onChange={set('quality')} /></div>
      <div className="settings-row"><div><strong>Sensibilidade da câmera</strong><small>Ao arrastar com o mouse ou o dedo.</small></div>
        <Seg value={st.cameraSpeed} options={[{ v: 0.6, l: 'Baixa' }, { v: 1, l: 'Média' }, { v: 1.6, l: 'Alta' }]} onChange={set('cameraSpeed')} /></div>
    </Modal>
  );
}

export function HelpPanel({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="🎮 Como jogar" onClose={onClose}>
      <p className="mg-intro">Você é a nova pessoa responsável por melhorar a cultura de proteção de dados na Prefeitura do Jaboatão dos Guararapes. Converse com a equipe, observe o ambiente e resolva as situações.</p>
      <div className="help-grid">
        <span className="kbd">W A S D</span><span>ou as setas do teclado: caminhar</span>
        <span className="kbd">Shift</span><span>segurar para andar mais rápido</span>
        <span className="kbd">E</span><span>ou Enter: conversar, interagir e avançar os diálogos</span>
        <span className="kbd">1 2 3</span><span>escolher uma resposta</span>
        <span className="kbd">Arrastar</span><span>com o mouse (ou o dedo): girar a câmera · roda do mouse: zoom</span>
        <span className="kbd">J</span><span>abrir as missões</span>
        <span className="kbd">G</span><span>abrir o Guia LGPD</span>
        <span className="kbd">Esc</span><span>pausar e abrir o menu</span>
      </div>
      <p className="mg-intro" style={{ marginTop: '1rem' }}>Em celulares e tablets, use o controle circular para andar e o botão amarelo para interagir. Os sinais <b style={{ color: '#f2a71b' }}>!</b> mostram quem precisa de ajuda; o dourado indica o próximo objetivo. O progresso é salvo automaticamente neste navegador.</p>
    </Modal>
  );
}

export function PauseMenu() {
  const modal = useGame((s) => s.modal);
  const setModal = useGame((s) => s.setModal);
  const setScreen = useGame((s) => s.setScreen);
  const save = useGame((s) => s.save);
  if (modal === 'journal') return <Journal />;
  if (modal === 'codex') return <Codex />;
  if (modal === 'settings') return <SettingsPanel onClose={() => setModal('pause')} />;
  if (modal === 'help') return <HelpPanel onClose={() => setModal('pause')} />;
  if (modal !== 'pause') return null;
  return (
    <Modal title="⏸️ Jogo pausado" onClose={() => setModal(null)}>
      <div className="pause-buttons">
        <button className="btn gold" onClick={() => setModal(null)} autoFocus>▶ Continuar</button>
        <button className="btn" onClick={() => setModal('journal')}>📋 Missões</button>
        <button className="btn" onClick={() => setModal('codex')}>📘 Guia LGPD</button>
        <button className="btn ghost" onClick={() => setModal('help')}>🎮 Como jogar</button>
        <button className="btn ghost" onClick={() => setModal('settings')}>⚙️ Configurações</button>
        <button className="btn ghost" onClick={() => { save(); setModal(null); setScreen('menu'); }}>💾 Salvar e voltar ao menu</button>
      </div>
    </Modal>
  );
}
