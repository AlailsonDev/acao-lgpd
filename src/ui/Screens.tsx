import { useEffect, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame, maturity, MAX_SCORE } from '../game/store';
import { PLAYER_PRESETS } from '../game/data/npcs';
import { useCharacter } from '../game/entities/useCharacter';
import { portraitOf } from '../game/characters/models';
import type { AnimName } from '../game/characters/anims';
import { SettingsPanel, HelpPanel } from './Modals';
import { bus } from '../game/systems/bus';
import { PLAYER_SPAWN } from '../game/world/layout';
import { sfx } from '../game/systems/sfx';
import logoPrefeitura from '../assets/logos/logo-prefeitura-jaboatao.png';
import logoCgm from '../assets/logos/logo-cgm.png';
import logoCri from '../assets/logos/logo-cri.png';
import logoCtrlLab from '../assets/logos/logo-ctrl-lab.png';

// Logos de realização exibidas no menu principal
const LOGOS = [
  { id: 'prefeitura', src: logoPrefeitura, nome: 'Prefeitura do Jaboatão dos Guararapes' },
  { id: 'cgm', src: logoCgm, nome: 'Controladoria Geral do Município' },
  { id: 'cri', src: logoCri, nome: 'CRI – Comitê de Relações Institucionais' },
  { id: 'ctrl-lab', src: logoCtrlLab, nome: 'Ctrl Lab – Inovação em Controle' },
];

function MenuLogos() {
  return (
    <div className="menu-logos" aria-label="Realização">
      {LOGOS.map((l, i) => (
        <span key={l.id} className="menu-logo-item">
          {i > 0 && <span className="logo-sep" aria-hidden="true" />}
          <img className={`logo-${l.id}`} src={l.src} alt={l.nome} title={l.nome} />
        </span>
      ))}
    </div>
  );
}

export function MainMenu() {
  const hasSave = useGame((s) => s.hasSave)();
  const setScreen = useGame((s) => s.setScreen);
  const continueGame = useGame((s) => s.continueGame);
  const [panel, setPanel] = useState<null | 'settings' | 'help' | 'about'>(null);
  return (
    <div className="menu-screen">
      <div className="menu-card">
        <MenuLogos />
        <span className="logo-badge">🛡️ JOGO EDUCATIVO</span>
        <h1 className="menu-title">Operação <span>LGPD</span></h1>
        <div className="menu-sub">O Escritório</div>
        <p className="menu-desc">Assuma a missão de fortalecer a cultura de proteção de dados na Prefeitura do Jaboatão dos Guararapes. Converse com a equipe, resolva situações do dia a dia e aprenda na prática a LGPD (Lei nº 13.709/2018) e a Política Municipal de Proteção de Dados Pessoais.</p>
        <div className="menu-buttons">
          {hasSave && <button className="btn gold" onClick={() => { sfx('open'); if (continueGame()) bus.emit('player:teleport', { x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z, facing: PLAYER_SPAWN.facing }); }}>▶ Continuar jogo</button>}
          <button className={`btn ${hasSave ? '' : 'gold'}`} onClick={() => { sfx('open'); setScreen('create'); }}>✨ Novo jogo</button>
          <button className="btn ghost" onClick={() => setPanel('help')}>🎮 Como jogar</button>
          <button className="btn ghost" onClick={() => setPanel('settings')}>⚙️ Configurações</button>
          <button className="btn ghost" onClick={() => setPanel('about')}>ℹ️ Sobre</button>
        </div>
        <div className="menu-foot">Conteúdo educativo de conscientização. Não substitui orientação jurídica.</div>
      </div>
      {panel === 'settings' && <SettingsPanel onClose={() => setPanel(null)} />}
      {panel === 'help' && <HelpPanel onClose={() => setPanel(null)} />}
      {panel === 'about' && (
        <div className="modal-back" onClick={() => setPanel(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="btn ghost small close" onClick={() => setPanel(null)}>✕ Fechar</button>
            <h2>ℹ️ Sobre o jogo</h2>
            <p className="mg-intro">Operação LGPD — O Escritório é um jogo 3D de conscientização sobre a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018) na administração pública municipal.</p>
            <p className="mg-intro">O jogo é ambientado na Prefeitura do Jaboatão dos Guararapes para fins de capacitação. Os personagens e as situações são fictícios, e o jogo não é um canal oficial da Prefeitura: pedidos reais devem ser feitos pelos canais da Ouvidoria Geral do Município.</p>
            <p className="mg-intro">As referências legais citadas no Guia LGPD foram escritas em linguagem simples e devem ser conferidas no texto oficial da LGPD, nos decretos municipais e nas orientações da ANPD.</p>
            <p className="mg-intro">Personagens e animações: Microsoft Rocketbox Avatar Library (a mesma do Avatar Studio), © Microsoft Corporation, licença MIT, com captura de movimento real. Cenário e móveis são modelos 3D originais do jogo. Tudo funciona sem arquivos externos.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function PreviewModel({ preset }: { preset: string }) {
  const { root, ctrl, tick } = useCharacter(preset);
  const [anim, setAnim] = useState<AnimName>('wave');
  useEffect(() => {
    const seq: AnimName[] = ['wave', 'idle', 'talk', 'idle', 'celebrate', 'idle'];
    let i = 0;
    const t = setInterval(() => { i = (i + 1) % seq.length; setAnim(seq[i]); }, 2600);
    return () => clearInterval(t);
  }, [preset]);
  useEffect(() => { ctrl.play(anim, 0.4); }, [anim, ctrl]);
  useFrame((state, dt) => {
    tick(Math.min(dt, 0.05), anim, anim === 'talk');
    root.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.35;
  });
  return <primitive object={root} />;
}

export function CreateScreen() {
  const newGame = useGame((s) => s.newGame);
  const setScreen = useGame((s) => s.setScreen);
  const [name, setName] = useState('');
  const [preset, setPreset] = useState('p1');
  const start = () => {
    sfx('success');
    newGame(name.trim() || 'Alex', preset);
    bus.emit('player:teleport', { x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z, facing: PLAYER_SPAWN.facing });
  };
  return (
    <div className="create-screen">
      <div className="create-card">
        <div className="create-preview">
          <Canvas camera={{ position: [0, 1.0, 3.9], fov: 34 }} shadows dpr={[1, 1.5]} onCreated={({ gl, camera }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; camera.lookAt(0, 0.92, 0); }}>
            <hemisphereLight args={['#ffffff', '#9fb3c8', 1.1]} />
            <directionalLight position={[2, 4, 3]} intensity={1.5} castShadow />
            <PreviewModel preset={preset} />
            <mesh rotation-x={-Math.PI / 2} receiveShadow>
              <circleGeometry args={[1.2, 40]} />
              <meshStandardMaterial color="#b9d8ea" />
            </mesh>
          </Canvas>
        </div>
        <div>
          <h2>Seu primeiro dia</h2>
          <p className="mg-intro" style={{ margin: 0 }}>Você acaba de assumir a missão de cuidar da proteção de dados pessoais na Prefeitura do Jaboatão dos Guararapes.</p>
          <div className="field">
            <label htmlFor="nome">Como você quer ser chamado(a)?</label>
            <input id="nome" maxLength={18} placeholder="Digite seu nome" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') start(); }} autoFocus />
          </div>
          <div className="field">
            <label>Escolha a aparência</label>
            <div className="preset-grid">
              {PLAYER_PRESETS.map((p) => (
                <button key={p.id} className={`preset ${preset === p.id ? 'active' : ''}`} onClick={() => { sfx('click'); setPreset(p.id); }}>
                  <img className="swatch" src={portraitOf(p.id)} alt="" />
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mg-footer" style={{ marginTop: '1.4rem' }}>
            <button className="btn ghost" onClick={() => setScreen('menu')}>← Voltar</button>
            <button className="btn gold" onClick={start}>Começar a aventura ▶</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}min` : `${m} min`;
}

export function EndScreen() {
  const s = useGame();
  const ratio = s.score / MAX_SCORE;
  const level = ratio >= 0.85 ? { t: 'Nível Ouro', i: '🥇' } : ratio >= 0.65 ? { t: 'Nível Prata', i: '🥈' } : { t: 'Nível Bronze', i: '🥉' };
  const date = new Date().toLocaleDateString('pt-BR');
  let canPrint = true;
  try { canPrint = window.self === window.top; } catch { canPrint = false; }
  return (
    <div className="end-screen">
      <div className="certificate">
        <div className="seal">{level.i}</div>
        <h1>Certificado de Agente de Proteção de Dados</h1>
        <p>Certificamos que</p>
        <div className="name">{s.playerName}</div>
        <p>concluiu o jogo educativo <strong>Operação LGPD — O Escritório</strong>, ambientado na Prefeitura do Jaboatão dos Guararapes, aplicando boas práticas de proteção de dados pessoais conforme a Lei nº 13.709/2018.</p>
        <div className="stats">
          <div className="stat"><b>{s.score}</b><span>pontos · {level.t}</span></div>
          <div className="stat"><b>{maturity(s.missions)}%</b><span>maturidade do escritório</span></div>
          <div className="stat"><b>{s.codex.length}</b><span>fichas do Guia LGPD</span></div>
        </div>
        <p style={{ fontSize: '.95rem', color: '#5a6273' }}>Tempo de jogo: {formatTime(s.playTime)} · {date} · Certificado do jogo, para fins educativos.</p>
        <div className="end-buttons">
          {canPrint && <button className="btn gold" onClick={() => { try { window.print(); } catch { /* impressão indisponível */ } }}>🖨️ Imprimir certificado</button>}
          <button className="btn" onClick={() => { s.setFinalStage(4); bus.emit('final:stage', 4); s.setScreen('playing'); }}>🏢 Continuar explorando</button>
          <button className="btn ghost" onClick={() => { s.setFinalStage(4); s.setScreen('menu'); }}>Menu principal</button>
        </div>
      </div>
    </div>
  );
}
