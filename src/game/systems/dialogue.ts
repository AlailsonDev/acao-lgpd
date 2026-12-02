import { useGame } from '../store';
import { DIALOGUES, HELENA_HINTS, type Action, type DNode } from '../data/dialogues';
import { npcDef } from '../data/npcs';
import { trackedMission } from '../store';
import { bus } from './bus';
import { sfx } from './sfx';

const G = () => useGame.getState();

export function startDialogue(id: string, npc: string | null = null) {
  if (!DIALOGUES[id]) return;
  G().setDialog({ id, index: 0, feedback: null, npc });
  bus.emit('dialog:start', { npc });
  runNodeActions(DIALOGUES[id][0]);
}

export function currentNode(): DNode | null {
  const d = G().dialog;
  if (!d) return null;
  return DIALOGUES[d.id]?.[d.index] ?? null;
}

function indexOfId(dialogId: string, nodeId: string) {
  return DIALOGUES[dialogId].findIndex((n) => n.id === nodeId);
}

function goTo(index: number) {
  const d = G().dialog;
  if (!d) return;
  const nodes = DIALOGUES[d.id];
  if (index >= nodes.length) return endDialogue();
  G().setDialog({ ...d, index, feedback: null });
  runNodeActions(nodes[index]);
}

/** Ações que não abrem minijogo rodam ao exibir o nó; minijogos abrem ao avançar. */
const pendingMinigame: { id: string | null } = { id: null };

function runNodeActions(node: DNode | undefined) {
  if (!node?.a) return;
  for (const a of node.a) {
    if (a.do === 'minigame') pendingMinigame.id = a.id;
    else execute(a);
  }
}

export function advance() {
  const d = G().dialog;
  if (!d) return;
  const node = DIALOGUES[d.id][d.index];
  if (d.feedback) {
    const fb = d.feedback;
    if (fb.then === 'retry') G().setDialog({ ...d, feedback: null });
    else goTo(fb.nextIndex);
    return;
  }
  if (node.c) return; // aguardando escolha
  if (node.end) return endDialogue();
  if (pendingMinigame.id) return endDialogue();
  const next = node.go ? indexOfId(d.id, node.go) : d.index + 1;
  goTo(next);
}

export function choose(i: number) {
  const d = G().dialog;
  if (!d) return;
  const node = DIALOGUES[d.id][d.index];
  const choice = node.c?.[i];
  if (!choice) return;
  const isQuestion = node.c!.some((c) => c.ok);
  const partial = isQuestion && !!choice.partial;
  const ok = !isQuestion || !!choice.ok;
  const advances = ok || partial;
  if (node.q) G().registerAnswer(node.q, ok, partial);
  if (isQuestion) sfx(ok ? 'good' : partial ? 'blip' : 'bad');
  choice.a?.forEach(execute);
  const nextIndex = choice.go ? indexOfId(d.id, choice.go) : d.index + 1;
  if (choice.fb) {
    G().setDialog({ ...d, feedback: { ok, partial, text: choice.fb, then: advances ? 'next' : 'retry', nextIndex } });
    if (ok) bus.emit('player:celebrate');
    else if (!partial) bus.emit('player:worried');
  } else if (advances) {
    goTo(nextIndex);
  }
}

export function endDialogue() {
  const d = G().dialog;
  G().setDialog(null);
  bus.emit('dialog:end', { npc: d?.npc ?? null, id: d?.id });
  if (pendingMinigame.id) {
    const id = pendingMinigame.id;
    pendingMinigame.id = null;
    setTimeout(() => G().setMinigame(id), 120);
  }
}

export function execute(a: Action) {
  const s = G();
  switch (a.do) {
    case 'start': s.startMission(a.m); break;
    case 'step': s.setStep(a.m, a.n); break;
    case 'stepIf': if (a.flags.every((f) => G().flags[f])) s.setStep(a.m, a.n); break;
    case 'complete': s.completeMission(a.m); sfx('success'); bus.emit('player:celebrate'); break;
    case 'flag': s.setFlag(a.k, a.v ?? true); bus.emit('hazard:resolved', a.k); break;
    case 'codex': s.unlockCodex(a.id); break;
    case 'item': a.remove ? s.removeItem(a.id) : s.addItem(a.id); break;
    case 'minigame': s.setMinigame(a.id); break;
    case 'npc': bus.emit('npc:command', { id: a.id, cmd: a.cmd }); break;
    case 'final': s.setFinalStage(a.stage); bus.emit('final:stage', a.stage); break;
    case 'door': s.setFlag(`door:${a.id}`); bus.emit('door:open', a.id); break;
  }
}

const FOLLOW_UP: Record<string, string> = {
  formulario: 'marcos-formulario-fim',
  classificacao: 'lucas-classificacao-fim',
  phishing: 'lucas-phishing-fim',
  arquivo: 'obj-arquivo-fim',
  mural: 'obj-copa-mural-fim',
  reporte: 'juliana-incidente-fim',
  quizFinal: 'final-celebracao',
};
const FOLLOW_NPC: Record<string, string | null> = {
  formulario: 'marcos', classificacao: 'lucas', phishing: 'lucas', arquivo: null, mural: null, reporte: 'juliana', quizFinal: 'helena',
};

export function finishMinigame(id: string, success: boolean) {
  G().setMinigame(null);
  if (success && FOLLOW_UP[id]) setTimeout(() => startDialogue(FOLLOW_UP[id], FOLLOW_NPC[id]), 200);
}

// ───────── Escolha do diálogo conforme o progresso ─────────
const st = (id: string) => G().missions[id]?.status;
const step = (id: string) => G().missions[id]?.step ?? 0;
const flag = (k: string) => !!G().flags[k];

export function pickNpcDialogue(npc: string): string {
  const intro = st('boas-vindas') !== 'done';
  if (npc === 'helena') {
    if (intro) return 'helena-boasvindas';
    if (st('reportar-incidente') === 'active' && step('reportar-incidente') >= 2) return 'helena-incidente';
    if (st('treinamento') === 'available') return 'helena-final-convite';
    if (st('treinamento') === 'active') return 'helena-final-aguardando';
    return 'helena-dica';
  }
  if (intro) return `bark-${npc}`;
  switch (npc) {
    case 'juliana': {
      const b = st('balcao-recepcao');
      if (b === 'available') return 'juliana-inicio';
      if (b === 'active') return step('balcao-recepcao') >= 2 ? 'juliana-balcao-final' : 'juliana-aguardando';
      if (st('pedido-titular') === 'active' && step('pedido-titular') >= 1) return 'juliana-titular';
      if (st('lai-transparencia') === 'available' || st('lai-transparencia') === 'active') return 'juliana-lai';
      {
        const r = st('reportar-incidente');
        if (r === 'available') return 'juliana-incidente';
        if (r === 'active') return step('reportar-incidente') >= 2 ? 'juliana-incidente-aguardando' : 'juliana-incidente-retomar';
      }
      break;
    }
    case 'antonio': {
      const p = st('pedido-titular');
      if (p === 'available') return 'antonio-inicio';
      if (p === 'active') return 'antonio-espera';
      if (p === 'locked') return 'antonio-bloqueado';
      break;
    }
    case 'carlos':
      if (st('planilha-carlos') === 'available' || st('planilha-carlos') === 'active') return 'carlos-planilha';
      break;
    case 'marcos':
      if (st('formulario-marcos') === 'available' || st('formulario-marcos') === 'active') return 'marcos-formulario';
      break;
    case 'lucas':
      if (st('dado-pessoal-lucas') === 'available' || st('dado-pessoal-lucas') === 'active') return 'lucas-classificacao';
      if (st('phishing') === 'available' || st('phishing') === 'active') return 'lucas-phishing';
      break;
    case 'roberto': {
      const r = st('senha-roberto');
      if (r === 'available') return 'roberto-inicio';
      if (r === 'active') return flag('ti-postit') ? 'roberto-senha-final' : 'roberto-aguardando';
      break;
    }
    case 'patricia': {
      const r = st('armario-rh');
      if (r === 'available') return 'patricia-inicio';
      if (r === 'active') return flag('rh-armario') ? 'patricia-final' : 'patricia-aguardando';
      break;
    }
    case 'fernanda': {
      const r = st('impressora-fernanda');
      if (r === 'available') return 'fernanda-inicio';
      if (r === 'active') return flag('adm-impressora') ? 'fernanda-final' : 'fernanda-aguardando';
      break;
    }
  }
  return `bark-${npc}`;
}

export function pickObjectDialogue(obj: string): string {
  if (st('boas-vindas') !== 'done') return 'obj-cedo';
  if (obj === 'porta-arquivo') return 'obj-porta-trancada';
  if (flag(obj)) return `obj-ok-${obj}`;
  if (obj === 'arquivo-caixas' && !G().items.includes('chave-arquivo')) return 'obj-porta-trancada';
  return `obj-${obj}`;
}

// Diálogos gerados dinamicamente: falas soltas e dicas da Carol
export function ensureDynamicDialogues() {
  const s = G();
  for (const n of ['carlos', 'patricia', 'roberto', 'juliana', 'marcos', 'fernanda', 'lucas', 'antonio', 'cida']) {
    const def = npcDef(n);
    const line = def.barks[Math.floor(Math.random() * def.barks.length)];
    const extra: DNode[] = [];
    if (s.missions['boas-vindas']?.status !== 'done') extra.push({ s: n, t: 'Ah, você é a pessoa nova? A Carol está esperando você logo ali na entrada!' });
    else if (n === 'cida') extra.push({ s: 'cida', t: 'Ah, e se eu achar papel com dados de alguém por aí, já sei: entrego para a pessoa ou para a Carol. Nada de lixo comum!' });
    DIALOGUES[`bark-${n}`] = [{ s: n, t: line }, ...extra];
  }
  const tracked = trackedMission(s.missions);
  const hint = tracked && HELENA_HINTS[tracked] ? HELENA_HINTS[tracked] : 'Continue explorando o escritório. Cada detalhe conta!';
  DIALOGUES['helena-dica'] = [
    { s: 'helena', t: 'Oi, {nome}! Como está indo?' },
    {
      s: 'helena', t: 'Em que posso ajudar?',
      c: [
        { t: 'Me dá uma dica do que fazer agora?', go: 'dica' },
        { t: 'Pode me lembrar o que faz uma encarregada?', go: 'papel' },
        { t: 'Por enquanto está tudo certo, obrigado(a)!', go: 'tchau' },
      ],
    },
    { id: 'dica', s: 'helena', t: hint, end: true },
    { id: 'papel', s: 'helena', t: 'Eu recebo pedidos e reclamações dos titulares, falo com a ANPD e oriento a equipe. Pode consultar tudo no Guia LGPD, no menu.', end: true },
    { id: 'tchau', s: 'helena', t: 'Ótimo! Estou por aqui se precisar.', end: true },
  ];
}
