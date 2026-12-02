import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { NPCS, type NpcDef } from '../data/npcs';
import { DIALOGUES } from '../data/dialogues';
import { NpcAgent } from './NpcAgent';
import { useCharacter } from './useCharacter';
import { world, bus } from '../systems/bus';
import { useGame } from '../store';

const agents = new Map<string, NpcAgent>();
export const getAgent = (id: string) => agents.get(id);

function NpcView({ def, agent }: { def: NpcDef; agent: NpcAgent }) {
  const { root, ctrl, tick } = useCharacter(def.id);
  const group = useRef<THREE.Group>(null);
  const [bubble, setBubble] = useState<string | null>(null);
  const [near, setNear] = useState(false);
  const barkTimer = useRef(8 + Math.random() * 20);
  const nearRef = useRef(false);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    agent.update(dt);
    const g = group.current;
    if (!g) return;
    g.visible = agent.visible;
    if (!agent.visible) { world.npcPos.delete(def.id); return; }
    g.position.set(agent.x, 0, agent.z);
    g.rotation.y = agent.facing;
    world.npcPos.set(def.id, { x: agent.x, z: agent.z, busy: agent.mode === 'talk' });

    // Durante a conversa, só gesticula quando é a vez dele falar
    let anim = agent.anim;
    const s = useGame.getState();
    if (agent.mode === 'talk' && s.dialog) {
      const node = DIALOGUES[s.dialog.id]?.[s.dialog.index];
      anim = node?.s === def.id && !s.dialog.feedback ? 'talk' : 'idle';
    } else if (s.dialog && (anim === 'sit' || anim === 'work')) {
      // Fala sentado (por exemplo, durante a reunião final)
      const node = DIALOGUES[s.dialog.id]?.[s.dialog.index];
      if (node?.s === def.id) anim = 'sitTalk';
    }
    ctrl.play(anim, anim === 'walk' ? 0.25 : 0.4, anim === 'walk' ? agent.animScale : 1);
    if (anim === 'walk') ctrl.setTimeScale(agent.animScale);
    tick(dt, anim, anim === 'talk' || anim === 'sitTalk');

    // Etiqueta com nome e falas soltas
    const d = Math.hypot(world.player.x - agent.x, world.player.z - agent.z);
    const isNear = d < 3.4 && !s.dialog;
    if (isNear !== nearRef.current) { nearRef.current = isNear; setNear(isNear); }
    barkTimer.current -= dt;
    if (barkTimer.current <= 0) {
      barkTimer.current = 18 + Math.random() * 25;
      if (d < 8 && !s.dialog && agent.mode !== 'talk' && s.screen === 'playing') {
        setBubble(def.barks[Math.floor(Math.random() * def.barks.length)]);
        setTimeout(() => setBubble(null), 3800);
      }
    }
  });

  const focus = (world as any).focus;
  return (
    <group ref={group}>
      <primitive object={root} />
      {(near || bubble) && (
        <Html position={[0, 1.95, 0]} center distanceFactor={5.2} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="npc-tag">
            {bubble && <div className="npc-bubble">{bubble}</div>}
            {near && (
              <div className={`npc-name ${focus?.id === def.id ? 'focus' : ''}`}>
                <strong>{def.name}</strong>
                <span>{def.role}</span>
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

export function Npcs() {
  const list = useMemo(() => {
    agents.clear();
    return NPCS.map((def) => {
      const a = new NpcAgent(def);
      agents.set(def.id, a);
      return { def, agent: a };
    });
  }, []);

  // Estado inicial conforme o progresso salvo
  useEffect(() => {
    const s = useGame.getState();
    const helena = agents.get('helena')!;
    if (s.missions['boas-vindas']?.status !== 'done') helena.mode = 'welcome';
    else { helena.goHome(); helena.placeAtTarget(); }
    if (s.missions['pedido-titular']?.status === 'done') { const a = agents.get('antonio')!; a.mode = 'hidden'; a.visible = false; }
    if (s.finalStage >= 1 && s.finalStage < 4) agents.forEach((a) => { if (a.mode !== 'hidden') { a.gather(); a.placeAtTarget(); } });

    const offs = [
      bus.on('npc:command', ({ id, cmd }: { id: string; cmd: string }) => {
        const a = agents.get(id);
        if (!a) return;
        if (cmd === 'home') { a.mode = 'normal'; a.goHome(); }
        if (cmd === 'leave') setTimeout(() => a.leave(), 600);
      }),
      bus.on('npc:talk', ({ id }: { id: string }) => agents.get(id)?.startTalk()),
      bus.on('dialog:end', ({ npc }: { npc: string | null }) => { if (npc) agents.get(npc)?.endTalk(); }),
      bus.on('final:stage', (stage: number) => {
        if (stage === 1) agents.forEach((a) => { if (a.mode !== 'hidden') { a.speedMul = 1.25; a.gather(); } });
        if (stage === 2) agents.forEach((a) => { if (a.mode === 'gather' && !a.arrived) a.placeAtTarget(); });
        if (stage === 3) agents.forEach((a) => { if (a.mode !== 'hidden') a.mode = 'celebrate'; });
        if (stage === 4) agents.forEach((a) => { if (a.mode !== 'hidden') { a.speedMul = 1; a.goHome(); } });
      }),
      bus.on('quiz:answer', (ok: boolean) => {
        if (!ok) return;
        agents.forEach((a) => {
          if (a.mode === 'gather' && a.arrived && a.target?.kind === 'seat') {
            const prev = a.target.anim;
            a.target.anim = 'sitTalk';
            setTimeout(() => { if (a.target?.kind === 'seat') a.target.anim = prev; }, 1600);
          }
        });
      }),
    ];
    return () => { offs.forEach((o) => o()); world.npcPos.clear(); };
  }, []);

  return (
    <group>
      {list.map(({ def, agent }) => <NpcView key={def.id} def={def} agent={agent} />)}
    </group>
  );
}
