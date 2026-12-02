import type { NpcDef, Activity } from '../data/npcs';
import { seatById, spotById, type Seat, type Spot } from '../world/furniture';
import { findPath } from '../world/navgrid';
import { world } from '../systems/bus';
import type { AnimName } from '../characters/anims';
import { lerpAngle } from './useCharacter';

// Cérebro dos funcionários: escolhe atividades da rotina, calcula caminhos e decide animações.

const reserved = new Map<string, string>(); // alvo → npc

type Mode = 'normal' | 'talk' | 'gather' | 'leave' | 'welcome' | 'celebrate' | 'hidden';

const MEETING_SEATS: Record<string, string> = {
  carlos: 'cad-r1', patricia: 'cad-r2', roberto: 'cad-r3', juliana: 'cad-r4', fernanda: 'cad-r5',
  lucas: 'cad-r6', cida: 'cad-r7', marcos: 'cad-r9',
};

export class NpcAgent {
  def: NpcDef;
  x = 0; z = 0; facing = 0;
  mode: Mode = 'normal';
  path: { x: number; z: number }[] = [];
  activity: Activity | null = null;
  target: { kind: 'seat'; seat: Seat; anim: AnimName } | { kind: 'spot'; spot: Spot; anim: AnimName } | null = null;
  arrived = false;
  timer = 0;
  sitting = false;
  anim: AnimName = 'idle';
  animScale = 1;
  waitTimer = 0;
  snap = 0; // progresso do encaixe na cadeira
  talkFacing = 0;
  resumeAfterTalk: { seat?: Seat; spot?: Spot; anim: AnimName } | null = null;
  visible = true;
  speedMul = 1;

  constructor(def: NpcDef) {
    this.def = def;
    const start = def.initial ?? def.home;
    if (start.kind === 'seat') {
      const s = seatById(start.target)!;
      this.x = s.x; this.z = s.z; this.facing = s.facing;
      this.target = { kind: 'seat', seat: s, anim: (def.home.anim as AnimName) ?? 'work' };
      this.arrived = true; this.sitting = true; this.snap = 1;
      this.anim = this.target.anim;
      reserved.set(s.id, def.id);
    } else {
      const sp = spotById(start.target);
      this.x = sp.x; this.z = sp.z; this.facing = sp.facing;
      this.target = { kind: 'spot', spot: sp, anim: 'idle' };
      this.arrived = true;
      this.anim = 'idle';
    }
    this.timer = 4 + Math.random() * 10;
  }

  private release() {
    if (!this.target) return;
    const id = this.target.kind === 'seat' ? this.target.seat.id : this.target.spot.id;
    if (reserved.get(id) === this.def.id) reserved.delete(id);
  }

  goTo(kind: 'seat' | 'spot', targetId: string, anim: AnimName) {
    this.release();
    if (kind === 'seat') {
      const s = seatById(targetId);
      if (!s) return false;
      this.target = { kind: 'seat', seat: s, anim };
      reserved.set(s.id, this.def.id);
      this.computePath(s.x, s.z);
    } else {
      const sp = spotById(targetId);
      if (!sp) return false;
      this.target = { kind: 'spot', spot: sp, anim };
      reserved.set(sp.id, this.def.id);
      this.computePath(sp.x, sp.z);
    }
    this.arrived = false;
    this.sitting = false;
    this.snap = 0;
    return true;
  }

  private computePath(tx: number, tz: number) {
    const p = findPath({ x: this.x, z: this.z }, { x: tx, z: tz });
    this.path = p ?? [{ x: tx, z: tz }];
  }

  private pickActivity() {
    const options = this.def.schedule.filter((a) => {
      if (a === this.activity && this.def.schedule.length > 1) return false;
      const holder = reserved.get(a.target);
      return !holder || holder === this.def.id;
    });
    if (!options.length) { this.timer = 5; return; }
    const total = options.reduce((s, a) => s + a.weight, 0);
    let r = Math.random() * total;
    let chosen = options[0];
    for (const a of options) { r -= a.weight; if (r <= 0) { chosen = a; break; } }
    this.activity = chosen;
    const anim: AnimName = chosen.anim ?? (chosen.kind === 'seat' ? 'sit' : (spotById(chosen.target)?.action === 'talk' ? 'talk' : spotById(chosen.target)?.action === 'point' ? 'point' : spotById(chosen.target)?.action === 'idle' ? 'idle' : 'use'));
    this.goTo(chosen.kind, chosen.target, anim);
    this.timer = chosen.dur[0] + Math.random() * (chosen.dur[1] - chosen.dur[0]);
  }

  goHome() {
    const h = this.def.home;
    this.mode = 'normal';
    this.goTo(h.kind, h.target, h.anim as AnimName);
    this.timer = 20 + Math.random() * 10;
  }

  leave() {
    this.mode = 'leave';
    this.release();
    this.target = { kind: 'spot', spot: spotById('saida-externa'), anim: 'idle' };
    this.computePath(13.1, 25.5);
    this.arrived = false; this.sitting = false; this.snap = 0;
  }

  gather() {
    this.mode = 'gather';
    if (this.def.id === 'helena') this.goTo('spot', 'apresentacao', 'point');
    else if (MEETING_SEATS[this.def.id]) this.goTo('seat', MEETING_SEATS[this.def.id], 'sit');
  }

  /** Teleporta direto ao destino (ao carregar um jogo salvo, por exemplo). */
  placeAtTarget() {
    if (!this.target) return;
    if (this.target.kind === 'seat') {
      this.x = this.target.seat.x; this.z = this.target.seat.z; this.facing = this.target.seat.facing;
      this.sitting = true; this.snap = 1;
    } else {
      this.x = this.target.spot.x; this.z = this.target.spot.z; this.facing = this.target.spot.facing;
    }
    this.path = [];
    this.arrived = true;
    this.anim = this.target.anim;
  }

  startTalk() {
    if (this.mode === 'hidden') return;
    const prevMode = this.mode;
    this.resumeAfterTalk = this.target && this.arrived
      ? (this.target.kind === 'seat' ? { seat: this.target.seat, anim: this.target.anim } : { spot: this.target.spot, anim: this.target.anim })
      : null;
    this.mode = 'talk';
    (this as any).prevMode = prevMode;
    this.path = [];
  }

  endTalk() {
    if (this.mode !== 'talk') return;
    const prev = (this as any).prevMode as Mode;
    this.mode = prev === 'welcome' ? 'welcome' : prev === 'gather' ? 'gather' : 'normal';
    if (this.resumeAfterTalk) {
      this.arrived = true;
      if (this.resumeAfterTalk.seat) { this.sitting = true; this.snap = 0.4; }
    } else if (this.mode === 'gather') {
      this.gather();
    } else {
      this.timer = 0.5;
    }
  }

  update(dt: number) {
    if (this.mode === 'hidden') return;
    const player = world.player;

    if (this.mode === 'talk') {
      const dx = player.x - this.x, dz = player.z - this.z;
      this.sitting = false;
      // Levanta da cadeira suavemente
      this.facing = lerpAngle(this.facing, Math.atan2(dx, dz), Math.min(1, dt * 6));
      this.anim = 'talk';
      return;
    }

    if (this.mode === 'celebrate') {
      this.sitting = false;
      this.facing = lerpAngle(this.facing, Math.atan2(player.x - this.x, player.z - this.z), Math.min(1, dt * 3));
      this.anim = 'celebrate';
      return;
    }

    if (this.mode === 'welcome') {
      const d = Math.hypot(player.x - this.x, player.z - this.z);
      this.facing = lerpAngle(this.facing, Math.atan2(player.x - this.x, player.z - this.z), Math.min(1, dt * 3));
      this.anim = d < 6 && d > 1.6 ? 'wave' : 'idle';
      return;
    }

    // Caminhando
    if (this.path.length) {
      const next = this.path[0];
      const dx = next.x - this.x, dz = next.z - this.z;
      const d = Math.hypot(dx, dz);
      // Espera se o jogador estiver bloqueando o caminho
      const pdx = player.x - this.x, pdz = player.z - this.z;
      const pd = Math.hypot(pdx, pdz);
      const ahead = d > 0.01 && pd < 0.85 && (pdx * dx + pdz * dz) / (pd * d + 1e-6) > 0.4;
      if (ahead) {
        this.waitTimer += dt;
        this.anim = 'idle';
        this.facing = lerpAngle(this.facing, Math.atan2(pdx, pdz), Math.min(1, dt * 4));
        if (this.waitTimer > 2.5 && this.target) {
          this.waitTimer = 0;
          const t = this.target.kind === 'seat' ? this.target.seat : this.target.spot;
          this.computePath(t.x, t.z);
        }
        return;
      }
      this.waitTimer = 0;
      const speed = this.def.speed * this.speedMul;
      const step = Math.min(d, speed * dt);
      if (d > 0.001) {
        this.x += (dx / d) * step;
        this.z += (dz / d) * step;
        this.facing = lerpAngle(this.facing, Math.atan2(dx, dz), Math.min(1, dt * 9));
      }
      if (d < 0.06) this.path.shift();
      this.anim = 'walk';
      this.animScale = speed / 1.35;
      if (!this.path.length) {
        this.arrived = true;
        if (this.mode === 'leave') { this.mode = 'hidden'; this.visible = false; return; }
        if (this.target?.kind === 'seat') { this.sitting = true; this.snap = 0; }
      }
      return;
    }

    // Chegou ao destino
    if (this.target && this.arrived) {
      if (this.target.kind === 'seat') {
        const s = this.target.seat;
        this.snap = Math.min(1, this.snap + dt * 2.5);
        this.x += (s.x - this.x) * Math.min(1, dt * 8);
        this.z += (s.z - this.z) * Math.min(1, dt * 8);
        this.facing = lerpAngle(this.facing, s.facing, Math.min(1, dt * 8));
        this.anim = this.target.anim;
      } else {
        const sp = this.target.spot;
        this.facing = lerpAngle(this.facing, sp.facing, Math.min(1, dt * 5));
        this.anim = this.target.anim;
      }
      this.animScale = 1;
    } else {
      this.anim = 'idle';
    }

    if (this.mode === 'normal' && this.def.schedule.length > 1) {
      this.timer -= dt;
      if (this.timer <= 0) this.pickActivity();
    }
  }
}
