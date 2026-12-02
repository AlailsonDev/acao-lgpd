import * as THREE from 'three';
import { canvasTexture } from './MeshBuilder';

// Texturas desenhadas em canvas — nenhuma imagem externa é necessária.
const rand = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

function noise(ctx: CanvasRenderingContext2D, w: number, h: number, n: number, colors: string[], size = 2, seed = 7) {
  const r = rand(seed);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(r() * colors.length)];
    ctx.fillRect(r() * w, r() * h, size, size);
  }
}

const cache = new Map<string, THREE.Texture>();
function cached(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) { t = make(); cache.set(key, t); }
  return t;
}

export function floorTexture(kind: string, rx: number, rz: number): THREE.Texture {
  const base = cached(`floor-${kind}`, () => {
    switch (kind) {
      case 'wood': return canvasTexture(512, 512, (c, w, h) => {
        const r = rand(3);
        const plankH = h / 8;
        for (let i = 0; i < 8; i++) {
          const off = (i % 2) * w * 0.4 + r() * 60;
          for (let k = -1; k < 3; k++) {
            const l = 50 + r() * 25;
            c.fillStyle = `hsl(28, 45%, ${l}%)`;
            c.fillRect(off + k * w * 0.6, i * plankH, w * 0.6, plankH);
            c.fillStyle = 'rgba(70,40,20,0.35)';
            c.fillRect(off + k * w * 0.6, i * plankH, 2, plankH);
          }
          c.fillStyle = 'rgba(70,40,20,0.4)';
          c.fillRect(0, i * plankH, w, 2);
          for (let g = 0; g < 14; g++) {
            c.strokeStyle = `rgba(90,55,30,${0.08 + r() * 0.08})`;
            c.beginPath();
            const y = i * plankH + r() * plankH;
            c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 4, w * 0.6, y - 4, w, y + 2); c.stroke();
          }
        }
      }, [1, 1]);
      case 'carpetBlue': return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#7d93ad'; c.fillRect(0, 0, w, h);
        noise(c, w, h, 9000, ['#7189a6', '#8aa0b9', '#6b829e', '#91a6be'], 2, 11);
        c.strokeStyle = 'rgba(40,60,90,0.18)'; c.lineWidth = 2;
        c.strokeRect(1, 1, w - 2, h - 2);
      }, [1, 1]);
      case 'carpetWarm': return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#c99b80'; c.fillRect(0, 0, w, h);
        noise(c, w, h, 9000, ['#bf8f73', '#d3a78c', '#b98a6e', '#d9b096'], 2, 21);
        c.strokeStyle = 'rgba(120,70,50,0.18)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2);
      }, [1, 1]);
      case 'stone': return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#e9e1d2'; c.fillRect(0, 0, w, h);
        noise(c, w, h, 3000, ['#e2d9c8', '#efe8db', '#ddd3c1'], 3, 31);
        c.fillStyle = '#c7bca8'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h);
      }, [1, 1]);
      case 'techTile': return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#b9c2cf'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#a8b2c0';
        for (let y = 24; y < h - 16; y += 18) for (let x = 24; x < w - 16; x += 18) { c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); }
        c.strokeStyle = '#8994a3'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
      }, [1, 1]);
      case 'concrete': return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#b4b1aa'; c.fillRect(0, 0, w, h);
        noise(c, w, h, 7000, ['#aaa79f', '#bdbab3', '#a29f98', '#c4c1ba'], 2, 41);
        c.fillStyle = 'rgba(80,80,80,0.25)'; c.fillRect(0, 0, w, 2); c.fillRect(0, 0, 2, h);
      }, [1, 1]);
      case 'checker': return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#9fcfb5'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2);
        c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, w, 2); c.fillRect(0, h / 2, w, 2); c.fillRect(0, 0, 2, h); c.fillRect(w / 2, 0, 2, h);
      }, [1, 1]);
      case 'grass': return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#7fb069'; c.fillRect(0, 0, w, h);
        noise(c, w, h, 9000, ['#76a862', '#8bbb74', '#6e9f5a', '#93c27b'], 3, 51);
      }, [1, 1]);
      case 'sidewalk': return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#d6d2ca'; c.fillRect(0, 0, w, h);
        noise(c, w, h, 2500, ['#cfcac1', '#ddd9d1'], 3, 61);
        c.fillStyle = '#b5b0a6'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h);
      }, [1, 1]);
      default: return canvasTexture(256, 256, (c, w, h) => {
        c.fillStyle = '#e6e9ee'; c.fillRect(0, 0, w, h);
        noise(c, w, h, 1500, ['#dde1e7', '#eef0f3'], 3, 71);
        c.fillStyle = '#c9ced6'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h);
      }, [1, 1]);
    }
  });
  const t = base.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, rz);
  t.needsUpdate = true;
  return t;
}

export function textPlate(text: string, opts: { bg?: string; fg?: string; w?: number; h?: number; font?: number; sub?: string } = {}) {
  const key = `plate-${text}-${opts.bg}-${opts.fg}-${opts.sub}`;
  return cached(key, () => canvasTexture(opts.w ?? 512, opts.h ?? 112, (c, w, h) => {
    c.fillStyle = opts.bg ?? '#1f6f78';
    c.fillRect(0, 0, w, h);
    c.fillStyle = opts.fg ?? '#ffffff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const fs = opts.font ?? 50;
    c.font = `800 ${fs}px "Nunito", "Segoe UI", Arial, sans-serif`;
    let size = fs;
    while (c.measureText(text).width > w * 0.92 && size > 14) { size -= 2; c.font = `800 ${size}px "Nunito", "Segoe UI", Arial, sans-serif`; }
    c.fillText(text, w / 2, opts.sub ? h * 0.38 : h / 2 + 2);
    if (opts.sub) {
      c.font = `600 ${Math.round(fs * 0.45)}px "Nunito", "Segoe UI", Arial, sans-serif`;
      c.globalAlpha = 0.85;
      c.fillText(opts.sub, w / 2, h * 0.74);
    }
  }));
}

/** Tela genérica de computador (planilhas, sistema interno). */
export function monitorScreenTexture() {
  return cached('screen-generic', () => canvasTexture(256, 160, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e9f4fb'); g.addColorStop(1, '#d4e9f6');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a7fba'; c.fillRect(0, 0, w, 18);
    c.fillStyle = '#ffffff'; c.fillRect(8, 26, 60, h - 34);
    for (let i = 0; i < 6; i++) { c.fillStyle = i === 1 ? '#bfe0f5' : '#e8eef3'; c.fillRect(12, 32 + i * 18, 52, 12); }
    c.fillStyle = '#ffffff'; c.fillRect(76, 26, w - 84, h - 34);
    for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) {
      c.fillStyle = r === 0 ? '#9cc9e8' : r % 2 ? '#f3f7fa' : '#ffffff';
      c.fillRect(80 + k * 42, 30 + r * 16, 40, 14);
    }
    c.fillStyle = '#5aa469'; c.fillRect(w - 50, h - 22, 40, 12);
  }));
}

/** Tela exposta da recepção: lista de cidadãos (borrada para não parecer dados reais). */
export function citizenListTexture(locked: boolean) {
  return cached(`screen-cidadaos-${locked}`, () => canvasTexture(256, 160, (c, w, h) => {
    if (locked) {
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#1f6f78'); g.addColorStop(1, '#2a9d8f');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      c.fillRect(w / 2 - 16, h / 2 - 4, 32, 26);
      c.lineWidth = 5; c.strokeStyle = '#fff';
      c.beginPath(); c.arc(w / 2, h / 2 - 6, 11, Math.PI, 0); c.stroke();
      c.font = '700 14px Arial'; c.textAlign = 'center'; c.fillText('Tela bloqueada', w / 2, h - 20);
      return;
    }
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9534f'; c.fillRect(0, 0, w, 20);
    c.fillStyle = '#fff'; c.font = '700 12px Arial'; c.fillText('CADASTRO DE CIDADÃOS', 8, 14);
    c.fillStyle = '#333'; c.font = '600 10px Arial';
    const names = ['Maria S.', 'João P.', 'Ana L.', 'Pedro A.', 'Rita M.', 'José C.', 'Carla F.'];
    names.forEach((n, i) => {
      c.fillStyle = i % 2 ? '#f6f6f6' : '#ffffff'; c.fillRect(0, 22 + i * 19, w, 19);
      c.fillStyle = '#333'; c.fillText(n, 8, 35 + i * 19);
      c.fillText('***.***.***-**', 80, 35 + i * 19);
      c.fillText('(81) 9****-****', 170, 35 + i * 19);
    });
  }));
}

export function bigScreenTexture(key: string, finalMode = false) {
  return cached(`big-${key}-${finalMode}`, () => {
    switch (key) {
      case 'projetor': return canvasTexture(1024, 576, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#f7fbff'); g.addColorStop(1, '#e3f1f7');
        c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = '#1f6f78'; c.fillRect(0, 0, w, 90);
        c.fillStyle = '#fff'; c.font = '800 54px Nunito, Arial'; c.textAlign = 'center';
        c.fillText(finalMode ? 'TREINAMENTO GERAL — LGPD' : 'OPERAÇÃO LGPD', w / 2, 62);
        c.fillStyle = '#1d2b4a'; c.font = '800 46px Nunito, Arial';
        c.fillText(finalMode ? 'Proteger dados é cuidar de pessoas' : 'Lei nº 13.709/2018', w / 2, 170);
        c.fillStyle = '#1f6f78'; c.font = '700 30px Nunito, Arial';
        c.fillText('Prefeitura do Jaboatão dos Guararapes · Decreto Municipal nº 79/2023', w / 2, 222);
        const items = ['Finalidade', 'Necessidade', 'Segurança', 'Transparência'];
        items.forEach((t, i) => {
          const x = 140 + i * 248;
          c.fillStyle = ['#2a9d8f', '#e9894a', '#2a7fba', '#8e6bbf'][i];
          c.beginPath(); c.arc(x, 330, 70, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#fff'; c.font = '800 60px Nunito, Arial'; c.fillText(['✓', '−', '🔒', '👁'][i], x, 352);
          c.fillStyle = '#1d2b4a'; c.font = '700 30px Nunito, Arial'; c.fillText(t, x, 450);
        });
      });
      case 'seguranca': return canvasTexture(512, 296, (c, w, h) => {
        c.fillStyle = '#0f1b2d'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#3fe08a'; c.font = '700 20px monospace'; c.fillText('PAINEL DE SEGURANÇA', 16, 30);
        c.strokeStyle = '#2a7fba'; c.lineWidth = 3; c.beginPath();
        for (let x = 0; x < 260; x += 8) c.lineTo(16 + x, 200 - Math.sin(x / 18) * 30 - (x % 24));
        c.stroke();
        const bars = [80, 120, 60, 140, 100];
        bars.forEach((b, i) => { c.fillStyle = i === 3 ? '#ffb347' : '#3fe08a'; c.fillRect(300 + i * 38, 260 - b, 26, b); });
        c.fillStyle = '#9fb3c8'; c.font = '600 16px monospace';
        c.fillText('Firewall: ATIVO', 16, 250); c.fillText('Backup: OK', 16, 274);
      });
      case 'tv': return canvasTexture(512, 288, (c, w, h) => {
        c.fillStyle = '#1d2b4a'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#2a9d8f'; c.fillRect(0, 0, w, 60);
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 34px Nunito, Arial'; c.fillText('SENHA', w / 2, 42);
        c.font = '900 120px Nunito, Arial'; c.fillText('043', w / 2, 190);
        c.font = '700 30px Nunito, Arial'; c.fillStyle = '#f2c14e'; c.fillText('GUICHÊ 1', w / 2, 250);
      });
      case 'atendimento': return textPlate('OUVIDORIA E ATENDIMENTO AO CIDADÃO', { bg: '#2a9d8f', w: 1024, h: 132, font: 72 });
      default: return monitorScreenTexture();
    }
  });
}

export function muralTexture(fixed: boolean) {
  return cached(`mural-${fixed}`, () => canvasTexture(512, 340, (c, w, h) => {
    c.fillStyle = '#c79a5e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fffdf5'; c.fillRect(30, 26, w - 60, h - 52);
    c.fillStyle = fixed ? '#2a9d8f' : '#d9534f';
    c.fillRect(30, 26, w - 60, 46);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 26px Nunito, Arial';
    c.fillText('🎂 ANIVERSARIANTES DO MÊS', w / 2, 58);
    c.textAlign = 'left'; c.fillStyle = '#333';
    const rows = ['Ana — 03/11 — RH', 'Bruno — 09/11 — TI', 'Clara — 15/11 — Recepção', 'Diego — 22/11 — Adm.', 'Elisa — 28/11 — Arquivo'];
    rows.forEach((r, i) => {
      c.font = '700 20px Nunito, Arial';
      c.fillText(fixed ? r : r.replace(/ — /, ' — CPF ***.***.***-** — ').slice(0, 44), 50, 104 + i * 40);
      if (!fixed) { c.fillStyle = '#b33'; c.font = '600 14px Nunito, Arial'; c.fillText('Rua..., nº ... · (81) 9....-.... · nasc. 19..', 50, 122 + i * 40); c.fillStyle = '#333'; }
    });
    c.fillStyle = fixed ? '#5aa469' : '#f2c14e';
    c.beginPath(); c.arc(w - 70, h - 70, 28, 0, Math.PI * 2); c.fill();
  }));
}
