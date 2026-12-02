import { useMemo, useState } from 'react';
import { useGame } from '../../game/store';
import { finishMinigame } from '../../game/systems/dialogue';
import { sfx } from '../../game/systems/sfx';
import { bus } from '../../game/systems/bus';
import {
  FORM_FIELDS, CLASS_ITEMS, PHISHING_EMAIL, INCIDENT_ACTIONS, ARCHIVE_DOCS, MURAL_COLUMNS, FINAL_QUIZ,
  REPORT_CHANNEL, REPORT_TO, REPORT_WHEN, REPORT_ITEMS,
  type DataClass, type ArchiveBin, type EmailPart,
} from '../../game/data/minigames';

function award(id: string, mistakes: number) {
  const s = useGame.getState();
  if (mistakes > 0) s.registerAnswer(`mg-${id}`, false);
  return s.registerAnswer(`mg-${id}`, true);
}

function Shell({ title, intro, children, onClose }: { title: string; intro: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="modal-back">
      <div className="modal wide" role="dialog" aria-label={title}>
        <button className="btn ghost small close" onClick={onClose}>✕ Sair</button>
        <h2>{title}</h2>
        <p className="mg-intro">{intro}</p>
        {children}
      </div>
    </div>
  );
}

// ───────── Formulário de inscrição (Marcos) e mural (copa) ─────────
function KeepRemove({ id, title, intro, fields, keepLabel, removeLabel }: {
  id: string; title: string; intro: string; fields: { label: string; keep: boolean; why: string }[]; keepLabel: string; removeLabel: string;
}) {
  const [choice, setChoice] = useState<Record<number, boolean>>({});
  const [checked, setChecked] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState<number | null>(null);
  const allSet = fields.every((_, i) => choice[i] !== undefined);
  const wrong = fields.map((f, i) => choice[i] !== undefined && choice[i] !== f.keep);
  const check = () => {
    setChecked(true);
    const errs = wrong.filter(Boolean).length;
    if (errs === 0) {
      sfx('success');
      setDone(award(id, mistakes));
    } else {
      sfx('bad');
      setMistakes((m) => m + errs);
      useGame.getState().registerAnswer(`mg-${id}`, false);
    }
  };
  return (
    <Shell title={title} intro={intro} onClose={() => finishMinigame(id, false)}>
      <div className="form-sheet">
        {fields.map((f, i) => {
          const state = checked && choice[i] !== undefined ? (wrong[i] ? 'wrong' : 'right') : '';
          return (
            <div key={i} className={`form-row ${state}`}>
              <span>{f.label}</span>
              <div className="toggle">
                <button className={choice[i] === true ? 'keep' : ''} onClick={() => { sfx('click'); setChoice({ ...choice, [i]: true }); setChecked(false); }} disabled={done !== null}>✔ {keepLabel}</button>
                <button className={choice[i] === false ? 'remove' : ''} onClick={() => { sfx('click'); setChoice({ ...choice, [i]: false }); setChecked(false); }} disabled={done !== null}>✖ {removeLabel}</button>
              </div>
              {checked && (wrong[i] || done !== null) && <div className="why">{wrong[i] ? '💡 ' : '✅ '}{f.why}</div>}
            </div>
          );
        })}
      </div>
      <div className="mg-footer">
        <span className="mg-result">
          {done !== null ? `Perfeito! +${done} pontos` : checked ? `Há ${wrong.filter(Boolean).length} item(ns) para rever. Leia as dicas e ajuste.` : 'Decida o que fica e o que sai.'}
        </span>
        {done !== null
          ? <button className="btn gold" onClick={() => finishMinigame(id, true)}>Concluir ✔</button>
          : <button className="btn" onClick={check} disabled={!allSet}>Conferir</button>}
      </div>
    </Shell>
  );
}

// ───────── Classificação de dados (Lucas) ─────────
function Classificacao() {
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<DataClass | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const item = CLASS_ITEMS[i];
  const pick = (c: DataClass) => {
    if (answer) return;
    setAnswer(c);
    const ok = c === item.answer;
    sfx(ok ? 'good' : 'bad');
    if (!ok) setMistakes((m) => m + 1);
  };
  const next = () => {
    if (i + 1 >= CLASS_ITEMS.length) { sfx('success'); setResult(award('classificacao', mistakes)); return; }
    setI(i + 1); setAnswer(null);
  };
  const label: Record<DataClass, string> = { nao: 'Não é dado pessoal', pessoal: 'Dado pessoal', sensivel: 'Dado pessoal sensível' };
  if (result !== null) {
    return (
      <Shell title="🧩 Pessoal ou sensível?" intro="Classificação concluída!" onClose={() => finishMinigame('classificacao', true)}>
        <div className="class-card"><div className="item">{CLASS_ITEMS.length - mistakes} de {CLASS_ITEMS.length} acertos</div><div className="count">+{result} pontos</div></div>
        <div className="mg-footer"><span /> <button className="btn gold" onClick={() => finishMinigame('classificacao', true)}>Concluir ✔</button></div>
      </Shell>
    );
  }
  return (
    <Shell title="🧩 Pessoal ou sensível?" intro="Ajude o Lucas: cada informação é um dado pessoal, um dado pessoal sensível ou não é dado pessoal?" onClose={() => finishMinigame('classificacao', false)}>
      <div className="class-card">
        <div className="count">Item {i + 1} de {CLASS_ITEMS.length}</div>
        <div className="item">{item.label}</div>
      </div>
      <div className="class-options">
        <button className="btn ghost" onClick={() => pick('nao')} disabled={!!answer}>🚫<span>Não é dado pessoal</span></button>
        <button className="btn" onClick={() => pick('pessoal')} disabled={!!answer}>🪪<span>Dado pessoal</span></button>
        <button className="btn gold" onClick={() => pick('sensivel')} disabled={!!answer}>🛡️<span>Dado sensível</span></button>
      </div>
      {answer && (
        <div className={`feedback ${answer === item.answer ? 'ok' : 'bad'}`} style={{ marginTop: '1rem' }}>
          <span className="ico">{answer === item.answer ? '✅' : '💡'}</span>
          <span><strong>{answer === item.answer ? 'Certo! ' : `Resposta: ${label[item.answer]}. `}</strong>{item.why}</span>
        </div>
      )}
      <div className="mg-footer"><span className="mg-result">Erros: {mistakes}</span>{answer && <button className="btn" onClick={next}>Próximo →</button>}</div>
    </Shell>
  );
}

// ───────── E-mail suspeito (Lucas) ─────────
function Phishing() {
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [misses, setMisses] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [pts, setPts] = useState(0);
  const flags = [PHISHING_EMAIL.from, PHISHING_EMAIL.subject, ...PHISHING_EMAIL.body.filter((b): b is EmailPart => typeof b !== 'string' && b.flag)];
  const total = flags.filter((f) => f.flag).length;
  const click = (p: EmailPart) => {
    if (p.flag) {
      if (!found.has(p.id)) { sfx('good'); setFound(new Set(found).add(p.id)); }
    } else { sfx('bad'); setMisses(new Set(misses).add(p.id)); setMistakes((m) => m + 1); }
    setMsg({ ok: p.flag, text: p.why });
  };
  const hot = (p: EmailPart) => (
    <button className={`hot ${found.has(p.id) ? 'found' : misses.has(p.id) ? 'miss' : ''}`} onClick={() => click(p)}>{p.text}</button>
  );
  const wrongSel = INCIDENT_ACTIONS.map((a, i) => sel.has(i) !== a.ok);
  const check = () => {
    setChecked(true);
    const errs = wrongSel.filter(Boolean).length;
    if (errs === 0) { sfx('success'); setPts(award('phishing', mistakes)); setStage(3); }
    else { sfx('bad'); setMistakes((m) => m + errs); }
  };
  return (
    <Shell
      title="📧 Um e-mail urgente"
      intro={stage === 1 ? `Encontre os ${total} sinais de golpe (phishing) no e-mail. Clique nos trechos suspeitos.` : stage === 2 ? 'Agora, o que fazer? Marque TODAS as atitudes corretas diante desse incidente.' : 'Incidente tratado com responsabilidade!'}
      onClose={() => finishMinigame('phishing', false)}
    >
      {stage === 1 && (
        <>
          <div className="email">
            <div className="email-head">
              <div>De: {hot(PHISHING_EMAIL.from)}</div>
              <div>Data: {hot(PHISHING_EMAIL.date)}</div>
              <div>Assunto: <strong>{hot(PHISHING_EMAIL.subject)}</strong></div>
            </div>
            <div className="email-body">
              {PHISHING_EMAIL.body.map((b, i) => (typeof b === 'string' ? <span key={i}>{b}</span> : <span key={i}>{hot(b)}</span>))}
            </div>
          </div>
          {msg && <div className={`feedback ${msg.ok ? 'ok' : 'bad'}`} style={{ marginTop: '.8rem' }}><span className="ico">{msg.ok ? '🚩' : '🤔'}</span><span>{msg.text}</span></div>}
          <div className="mg-footer">
            <span className="mg-result">Sinais encontrados: {found.size} de {total}</span>
            <button className="btn" disabled={found.size < total} onClick={() => { setStage(2); setMsg(null); }}>Continuar →</button>
          </div>
        </>
      )}
      {stage === 2 && (
        <>
          <div className="check-list">
            {INCIDENT_ACTIONS.map((a, i) => (
              <button key={i} className={`check ${sel.has(i) ? 'on' : ''} ${checked ? (wrongSel[i] ? 'wrong' : sel.has(i) ? 'right' : '') : ''}`}
                onClick={() => { sfx('click'); const n = new Set(sel); n.has(i) ? n.delete(i) : n.add(i); setSel(n); setChecked(false); }}>
                <span className="box">{sel.has(i) ? '✓' : ''}</span>{a.text}
              </button>
            ))}
          </div>
          <div className="mg-footer">
            <span className="mg-result">{checked ? 'Ainda há escolhas para rever (em laranja).' : 'Marque todas as corretas.'}</span>
            <button className="btn" onClick={check} disabled={sel.size === 0}>Conferir</button>
          </div>
        </>
      )}
      {stage === 3 && (
        <>
          <div className="feedback ok"><span className="ico">✅</span><span>Agir rápido, avisar a TI e a encarregada, preservar evidências e avaliar o risco. Se houver risco ou dano relevante, a Prefeitura comunica a ANPD e os titulares em até 3 dias úteis (Resolução CD/ANPD nº 15/2024). <strong>+{pts} pontos</strong></span></div>
          <div className="mg-footer"><span /><button className="btn gold" onClick={() => finishMinigame('phishing', true)}>Concluir ✔</button></div>
        </>
      )}
    </Shell>
  );
}

// ───────── Comunicado de incidente (Juliana) ─────────
function Reporte() {
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(1);
  const [to, setTo] = useState<number | null>(null);
  const [when, setWhen] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [pts, setPts] = useState(0);
  const pick = (list: { ok: boolean; why: string }[], i: number, set: (n: number) => void) => {
    set(i);
    const o = list[i];
    sfx(o.ok ? 'good' : 'bad');
    if (!o.ok) setMistakes((m) => m + 1);
    setMsg({ ok: o.ok, text: o.why });
  };
  const wrongSel = REPORT_ITEMS.map((a, i) => sel.has(i) !== a.ok);
  const check = () => {
    setChecked(true);
    const errs = wrongSel.filter(Boolean).length;
    if (errs === 0) { sfx('success'); setPts(award('reporte', mistakes)); setStage(4); setMsg(null); }
    else { sfx('bad'); setMistakes((m) => m + errs); }
  };
  const badPicked = REPORT_ITEMS.map((a, i) => (checked && sel.has(i) && !a.ok ? a.why : null)).filter(Boolean) as string[];
  const intro =
    stage === 1 ? 'Passo 1 de 3: para quem vai o comunicado do incidente?'
    : stage === 2 ? 'Passo 2 de 3: quando enviar?'
    : stage === 3 ? 'Passo 3 de 3: o que deve constar no comunicado? Marque só o que deve ir no e-mail.'
    : 'Comunicado enviado pelo canal certo, na hora certa e com o conteúdo certo!';
  return (
    <Shell title="🚨 Comunicar o incidente" intro={intro} onClose={() => finishMinigame('reporte', false)}>
      <div className="email compose">
        <div className="email-head">
          <div>Para: <strong>{to !== null && REPORT_TO[to].ok ? REPORT_CHANNEL : '…'}</strong></div>
          <div>Assunto: <strong>Incidente com dados pessoais: e-mail enviado ao destinatário errado</strong></div>
        </div>
        {stage === 4 && (
          <div className="email-body">
            {REPORT_ITEMS.filter((a) => a.ok).map((a, i) => <div key={i}>• {a.text}</div>)}
            <div style={{ marginTop: '.4rem' }}>Juliana — Ouvidoria Geral do Município</div>
          </div>
        )}
      </div>
      {stage === 1 && (
        <div className="check-list">
          {REPORT_TO.map((o, i) => (
            <button key={i} className={`check ${to === i ? (o.ok ? 'right' : 'wrong') : ''}`} onClick={() => pick(REPORT_TO, i, setTo)}>
              <span className="box">{to === i ? (o.ok ? '✓' : '✗') : ''}</span>
              <span>{o.text}<br /><small style={{ fontWeight: 600, opacity: 0.75 }}>{o.sub}</small></span>
            </button>
          ))}
        </div>
      )}
      {stage === 2 && (
        <div className="check-list">
          {REPORT_WHEN.map((o, i) => (
            <button key={i} className={`check ${when === i ? (o.ok ? 'right' : 'wrong') : ''}`} onClick={() => pick(REPORT_WHEN, i, setWhen)}>
              <span className="box">{when === i ? (o.ok ? '✓' : '✗') : ''}</span>{o.text}
            </button>
          ))}
        </div>
      )}
      {stage === 3 && (
        <div className="check-list">
          {REPORT_ITEMS.map((a, i) => (
            <button key={i} className={`check ${sel.has(i) ? 'on' : ''} ${checked ? (wrongSel[i] ? 'wrong' : sel.has(i) ? 'right' : '') : ''}`}
              onClick={() => { sfx('click'); const n = new Set(sel); n.has(i) ? n.delete(i) : n.add(i); setSel(n); setChecked(false); }}>
              <span className="box">{sel.has(i) ? '✓' : ''}</span>{a.text}
            </button>
          ))}
        </div>
      )}
      {msg && stage < 3 && (
        <div className={`feedback ${msg.ok ? 'ok' : 'bad'}`} style={{ marginTop: '.8rem' }}>
          <span className="ico">{msg.ok ? '✅' : '💡'}</span><span>{msg.text}</span>
        </div>
      )}
      {stage === 3 && badPicked.length > 0 && (
        <div className="feedback bad" style={{ marginTop: '.8rem' }}><span className="ico">💡</span><span>{badPicked.join(' ')}</span></div>
      )}
      {stage === 1 && (
        <div className="mg-footer"><span /><button className="btn" disabled={to === null || !REPORT_TO[to].ok} onClick={() => { setStage(2); setMsg(null); }}>Continuar →</button></div>
      )}
      {stage === 2 && (
        <div className="mg-footer"><span /><button className="btn" disabled={when === null || !REPORT_WHEN[when].ok} onClick={() => { setStage(3); setMsg(null); }}>Continuar →</button></div>
      )}
      {stage === 3 && (
        <div className="mg-footer">
          <span className="mg-result">{checked ? 'Ainda há escolhas para rever (em laranja).' : 'Marque o que deve constar.'}</span>
          <button className="btn" onClick={check} disabled={sel.size === 0}>Enviar comunicado</button>
        </div>
      )}
      {stage === 4 && (
        <>
          <div className="feedback ok" style={{ marginTop: '.8rem' }}><span className="ico">📨</span><span>Comunicado claro e sem reexpor os dados. Agora o encarregado avalia o risco; se for relevante, a Prefeitura comunica a ANPD e a titular em até 3 dias úteis. <strong>+{pts} pontos</strong></span></div>
          <div className="mg-footer"><span /><button className="btn gold" onClick={() => finishMinigame('reporte', true)}>Concluir ✔</button></div>
        </>
      )}
    </Shell>
  );
}

// ───────── Arquivo (triagem de documentos) ─────────
function Arquivo() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<ArchiveBin | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const doc = ARCHIVE_DOCS[i];
  const bins: { id: ArchiveBin; label: string; ico: string; color: string }[] = [
    { id: 'arquivar', label: 'Arquivar com controle de acesso', ico: '🗄️', color: '#1f6f78' },
    { id: 'eliminar', label: 'Eliminação segura (fragmentar)', ico: '🗑️', color: '#c94a3f' },
    { id: 'rh', label: 'Devolver ao RH (sigiloso)', ico: '🔐', color: '#8e6bbf' },
  ];
  const choose = (b: ArchiveBin) => {
    if (pick) return;
    setPick(b);
    const ok = b === doc.bin;
    sfx(ok ? 'good' : 'bad');
    if (!ok) setMistakes((m) => m + 1);
  };
  const next = () => {
    if (i + 1 >= ARCHIVE_DOCS.length) { sfx('success'); setResult(award('arquivo', mistakes)); return; }
    setI(i + 1); setPick(null);
  };
  if (result !== null) {
    return (
      <Shell title="🗂️ Ordem no Arquivo" intro="Triagem concluída!" onClose={() => finishMinigame('arquivo', true)}>
        <div className="class-card"><div className="item">{ARCHIVE_DOCS.length - mistakes} de {ARCHIVE_DOCS.length} documentos no lugar certo</div><div className="count">+{result} pontos</div></div>
        <div className="mg-footer"><span /><button className="btn gold" onClick={() => finishMinigame('arquivo', true)}>Concluir ✔</button></div>
      </Shell>
    );
  }
  return (
    <Shell title="🗂️ Ordem no Arquivo" intro="Para onde vai cada documento? Lembre-se: no setor público, só se elimina o que a tabela de temporalidade permite, com autorização." onClose={() => finishMinigame('arquivo', false)}>
      <div className="count" style={{ fontWeight: 800, color: '#5a6273', marginBottom: '.4rem' }}>Documento {i + 1} de {ARCHIVE_DOCS.length}</div>
      <div className="archive-doc">📄 {doc.label}</div>
      <div className="bins">
        {bins.map((b) => (
          <button key={b.id} className="bin" style={{ background: b.color, opacity: pick && pick !== b.id && doc.bin !== b.id ? 0.45 : 1 }} onClick={() => choose(b.id)}>
            <span className="ico">{b.ico}</span>{b.label}
          </button>
        ))}
      </div>
      {pick && (
        <div className={`feedback ${pick === doc.bin ? 'ok' : 'bad'}`} style={{ marginTop: '1rem' }}>
          <span className="ico">{pick === doc.bin ? '✅' : '💡'}</span>
          <span><strong>{pick === doc.bin ? 'Isso! ' : `Melhor: ${bins.find((b) => b.id === doc.bin)!.label}. `}</strong>{doc.why}</span>
        </div>
      )}
      <div className="mg-footer"><span className="mg-result">Erros: {mistakes}</span>{pick && <button className="btn" onClick={next}>Próximo →</button>}</div>
    </Shell>
  );
}

// ───────── Quiz final (treinamento) ─────────
function QuizFinal() {
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const q = FINAL_QUIZ[i];
  const pickA = (k: number) => {
    if (ans !== null) return;
    setAns(k);
    const ok = k === q.answer;
    useGame.getState().registerAnswer(`quiz-${i}`, ok);
    sfx(ok ? 'good' : 'bad');
    bus.emit('quiz:answer', ok);
    if (ok) bus.emit('player:celebrate');
    setResults([...results, ok]);
  };
  const next = () => {
    if (i + 1 >= FINAL_QUIZ.length) { finishMinigame('quizFinal', true); return; }
    setI(i + 1); setAns(null);
  };
  return (
    <Shell title="🎓 Desafio final" intro="A equipe toda está torcendo por você!" onClose={() => {}}>
      <div className="quiz-progress">
        {FINAL_QUIZ.map((_, k) => <span key={k} className={k < results.length ? (results[k] ? 'ok' : 'bad') : k === i ? 'cur' : ''} />)}
      </div>
      <div className="class-card"><div className="count">Pergunta {i + 1} de {FINAL_QUIZ.length}</div><div className="item">{q.q}</div></div>
      <div className="choices">
        {q.options.map((o, k) => (
          <button key={k} className="choice" onClick={() => pickA(k)} disabled={ans !== null}
            style={ans !== null ? { borderColor: k === q.answer ? '#2e8b57' : k === ans ? '#d9822b' : undefined, background: k === q.answer ? '#e6f5ec' : undefined } : undefined}>
            <span className="n">{k + 1}</span><span>{o}</span>
          </button>
        ))}
      </div>
      {ans !== null && (
        <div className={`feedback ${ans === q.answer ? 'ok' : 'bad'}`} style={{ marginTop: '.8rem' }}>
          <span className="ico">{ans === q.answer ? '🎉' : '💡'}</span><span>{q.why}</span>
        </div>
      )}
      <div className="mg-footer"><span className="mg-result">Acertos: {results.filter(Boolean).length}</span>{ans !== null && <button className="btn gold" onClick={next}>{i + 1 >= FINAL_QUIZ.length ? 'Finalizar 🎉' : 'Próxima →'}</button>}</div>
    </Shell>
  );
}

export function MinigameHost() {
  const id = useGame((s) => s.minigame);
  const content = useMemo(() => {
    switch (id) {
      case 'formulario':
        return <KeepRemove id="formulario" title="📝 Ficha de inscrição do curso" intro="Finalidade: inscrever servidores em um curso interno de capacitação. Mantenha só o necessário." fields={FORM_FIELDS} keepLabel="Manter" removeLabel="Retirar" />;
      case 'mural':
        return <KeepRemove id="mural" title="🎂 Novo mural de aniversariantes" intro="Finalidade: parabenizar os colegas no mês do aniversário. Que informações devem aparecer no mural?" fields={MURAL_COLUMNS} keepLabel="Mostrar" removeLabel="Ocultar" />;
      case 'classificacao': return <Classificacao />;
      case 'phishing': return <Phishing />;
      case 'reporte': return <Reporte />;
      case 'arquivo': return <Arquivo />;
      case 'quizFinal': return <QuizFinal />;
      default: return null;
    }
  }, [id]);
  return content;
}
