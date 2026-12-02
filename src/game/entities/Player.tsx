import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCharacter, lerpAngle } from './useCharacter';
import { PLAYER_PRESETS, npcDef } from '../data/npcs';
import { OBJECTS } from '../data/objects';
import { DIALOGUES } from '../data/dialogues';
import { useGame } from '../store';
import { world, bus } from '../systems/bus';
import { resolveCircle, COLLIDERS, segmentHitsBox } from '../world/collision';
import { roomAt, PLAYER_SPAWN } from '../world/layout';
import { startDialogue, pickNpcDialogue, pickObjectDialogue, ensureDynamicDialogues } from '../systems/dialogue';
import { trackedTargets, targetPosition } from '../systems/targets';
import { sfx } from '../systems/sfx';
import type { AnimName } from '../characters/anims';

const WALLS = COLLIDERS.filter((c) => c.id.startsWith('wall-'));
const RADIUS = 0.28;

function visible(ax: number, az: number, bx: number, bz: number) {
  for (const w of WALLS) if (segmentHitsBox(ax, az, bx, bz, w)) return false;
  return true;
}

export function Player() {
  const preset = useGame((s) => s.preset);
  const modelId = (PLAYER_PRESETS.find((p) => p.id === preset) ?? PLAYER_PRESETS[0]).id;
  const { root, ctrl, tick } = useCharacter(modelId);
  const group = useRef<THREE.Group>(null);
  const arrow = useRef<THREE.Group>(null);
  const st = useRef({
    x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z, y: 0, vy: 0, vx: 0, vz: 0,
    facing: PLAYER_SPAWN.facing, targetFacing: PLAYER_SPAWN.facing,
    override: null as null | { anim: AnimName; until: number },
    focus: null as null | { kind: 'npc' | 'object'; id: string },
    roomTimer: 0, lastRoom: '',
  });

  useEffect(() => {
    world.player.x = st.current.x;
    world.player.z = st.current.z;
    const offs = [
      bus.on('player:celebrate', () => { st.current.override = { anim: 'celebrate', until: performance.now() + 1500 }; }),
      bus.on('player:worried', () => { st.current.override = { anim: 'worried', until: performance.now() + 1300 }; }),
      bus.on('dialog:start', ({ npc }: { npc: string | null }) => {
        if (!npc) return;
        const p = world.npcPos.get(npc);
        if (p) st.current.targetFacing = Math.atan2(p.x - st.current.x, p.z - st.current.z);
      }),
      bus.on('player:teleport', ({ x, z, facing }: { x: number; z: number; facing: number }) => {
        Object.assign(st.current, { x, z, facing, targetFacing: facing, vx: 0, vz: 0 });
      }),
    ];
    return () => offs.forEach((o) => o());
  }, []);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = useGame.getState();
    const p = st.current;
    const frozen = !!s.dialog || !!s.modal || !!s.minigame || s.screen !== 'playing' || s.finalStage === 2 || s.finalStage === 3;

    // ── Movimento relativo à câmera ──
    const yaw = world.cameraYaw;
    let ix = frozen ? 0 : world.input.x;
    let iz = frozen ? 0 : world.input.z;
    const len = Math.hypot(ix, iz);
    if (len > 1) { ix /= len; iz /= len; }
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const mx = rx * ix + fx * -iz;
    const mz = rz * ix + fz * -iz;
    const speed = world.input.run ? 3.0 : 1.9;
    const tvx = mx * speed, tvz = mz * speed;
    const acc = Math.min(1, dt * 10);
    p.vx += (tvx - p.vx) * acc;
    p.vz += (tvz - p.vz) * acc;

    const extras: { x: number; z: number; r: number }[] = [];
    world.npcPos.forEach((n) => extras.push({ x: n.x, z: n.z, r: 0.26 }));
    const res = resolveCircle(p.x + p.vx * dt, p.z + p.vz * dt, RADIUS, extras);
    p.x = res.x; p.z = res.z;

    // Gravidade: o personagem sempre volta ao chão
    p.vy -= 20 * dt;
    p.y += p.vy * dt;
    if (p.y <= 0) { p.y = 0; p.vy = 0; }

    const moving = Math.hypot(p.vx, p.vz) > 0.25;
    if (moving && !frozen) p.targetFacing = Math.atan2(p.vx, p.vz);
    p.facing = lerpAngle(p.facing, p.targetFacing, Math.min(1, dt * 12));

    if (group.current) {
      group.current.position.set(p.x, p.y, p.z);
      group.current.rotation.y = p.facing;
    }
    world.player.x = p.x; world.player.z = p.z; world.player.facing = p.facing;

    // ── Animação ──
    const now = performance.now();
    if (p.override && now > p.override.until) p.override = null;
    let anim: AnimName = 'idle';
    let ts = 1;
    if (p.override) anim = p.override.anim;
    else if (s.dialog) {
      const node = DIALOGUES[s.dialog.id]?.[s.dialog.index];
      anim = node?.s === 'player' && !s.dialog.feedback ? 'talk' : 'idle';
    } else if (s.finalStage === 3) anim = 'celebrate';
    else if (moving) { anim = 'walk'; ts = Math.hypot(p.vx, p.vz) / 1.35; }
    ctrl.play(anim, anim === 'walk' ? 0.25 : 0.35, ts);
    if (anim === 'walk') ctrl.setTimeScale(ts);
    const playerTalking = !!s.dialog && !s.dialog.feedback && DIALOGUES[s.dialog.id]?.[s.dialog.index]?.s === 'player';
    tick(dt, anim, playerTalking);

    // ── Interação contextual ──
    let best: { kind: 'npc' | 'object'; id: string; label: string; score: number } | null = null;
    if (!frozen) {
      const fdx = Math.sin(p.facing), fdz = Math.cos(p.facing);
      world.npcPos.forEach((n, id) => {
        const dx = n.x - p.x, dz = n.z - p.z;
        const d = Math.hypot(dx, dz);
        if (d > 2.0) return;
        const dot = d > 0.01 ? (dx * fdx + dz * fdz) / d : 1;
        if (dot < -0.2 && d > 1.0) return;
        if (!visible(p.x, p.z, n.x, n.z)) return;
        const score = d - dot * 0.6;
        if (!best || score < best.score) best = { kind: 'npc', id, label: `Conversar com ${npcDef(id).name}`, score };
      });
      for (const o of OBJECTS) {
        if (o.id === 'porta-arquivo' && s.flags['door:porta-arquivo']) continue;
        const dx = o.x - p.x, dz = o.z - p.z;
        const d = Math.hypot(dx, dz);
        if (d > 1.75) continue;
        if (o.id !== 'porta-arquivo' && !visible(p.x, p.z, o.x, o.z) && d > 0.9) continue;
        const dot = d > 0.01 ? (dx * fdx + dz * fdz) / d : 1;
        // Situações ainda não resolvidas têm prioridade sobre conversas
        const score = d - dot * 0.6 + (s.flags[o.id] ? 0.25 : -0.35);
        if (!best || score < best.score) best = { kind: 'object', id: o.id, label: s.flags[o.id] ? 'Observar' : o.label, score };
      }
    }
    const b = best as typeof best;
    s.setPrompt(b ? b.label : null);
    p.focus = b ? { kind: b.kind, id: b.id } : null;
    (world as any).focus = p.focus;

    if (world.interactRequested) {
      world.interactRequested = false;
      if (b && !frozen) {
        ensureDynamicDialogues();
        sfx('open');
        if (b.kind === 'npc') {
          bus.emit('npc:talk', { id: b.id });
          startDialogue(pickNpcDialogue(b.id), b.id);
        } else {
          const o = OBJECTS.find((oo) => oo.id === b.id)!;
          p.targetFacing = Math.atan2(o.x - p.x, o.z - p.z);
          p.override = { anim: 'interact', until: now + 900 };
          startDialogue(pickObjectDialogue(b.id), null);
        }
      }
    }

    // ── Sala atual e gatilho do treinamento final ──
    const room = roomAt(p.x, p.z);
    const roomName = room ? room.name : 'Área externa';
    s.setRoomName(roomName);
    if (s.finalStage === 1 && room?.id === 'reunioes' && !s.dialog) {
      p.roomTimer += dt;
      if (p.roomTimer > 1.2) {
        p.roomTimer = 0;
        s.setFinalStage(2);
        bus.emit('final:stage', 2);
        startDialogue('final-reuniao', 'helena');
      }
    } else p.roomTimer = 0;

    // ── Seta-guia até o objetivo ──
    if (arrow.current) {
      const targets = s.settings.guide && !frozen ? trackedTargets() : [];
      let tp: { x: number; z: number } | null = null;
      let bestD = Infinity;
      for (const t of targets) {
        const pos = targetPosition(t);
        if (!pos) continue;
        const d = Math.hypot(pos.x - p.x, pos.z - p.z);
        if (d < bestD) { bestD = d; tp = pos; }
      }
      const show = !!tp && bestD > 2.6;
      arrow.current.visible = show;
      if (show && tp) {
        arrow.current.position.set(p.x, 0.04, p.z);
        arrow.current.rotation.y = Math.atan2(tp.x - p.x, tp.z - p.z);
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.08;
        arrow.current.scale.setScalar(pulse);
      }
    }
  });

  const arrowShape = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 1.25); sh.lineTo(0.32, 0.85); sh.lineTo(0.12, 0.85); sh.lineTo(0.12, 0.6);
    sh.lineTo(-0.12, 0.6); sh.lineTo(-0.12, 0.85); sh.lineTo(-0.32, 0.85); sh.closePath();
    return sh;
  }, []);

  return (
    <>
      <group ref={group}>
        <primitive object={root} />
      </group>
      <group ref={arrow} visible={false}>
        <mesh rotation-x={Math.PI / 2}>
          <shapeGeometry args={[arrowShape]} />
          <meshBasicMaterial color="#f2b632" transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.42, 0.5, 32]} />
          <meshBasicMaterial color="#f2b632" transparent opacity={0.55} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}
