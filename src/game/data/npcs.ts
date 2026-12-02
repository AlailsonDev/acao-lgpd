
export type NpcId = 'carlos' | 'patricia' | 'roberto' | 'juliana' | 'marcos' | 'fernanda' | 'lucas' | 'helena' | 'antonio' | 'cida';

export interface Activity {
  kind: 'seat' | 'spot';
  target: string;
  weight: number;
  dur: [number, number];
  anim?: 'work' | 'sit' | 'use' | 'talk' | 'idle' | 'point' | 'phone';
}

export interface NpcDef {
  id: NpcId;
  name: string;
  role: string;
  personality: string;
  color: string; // cor de destaque na interface
  home: { kind: 'seat' | 'spot'; target: string; anim: 'work' | 'sit' | 'idle' };
  schedule: Activity[];
  barks: string[];
  speed: number;
  initial?: { kind: 'seat' | 'spot'; target: string };
}

export const NPCS: NpcDef[] = [
  {
    id: 'carlos', color: '#4a78a8', name: 'Carlos', role: 'Assistente administrativo',
    personality: 'Comunicativo, apressado e um pouco desatento.',
    home: { kind: 'seat', target: 'mesa-carlos', anim: 'work' },
    schedule: [
      { kind: 'seat', target: 'mesa-carlos', weight: 5, dur: [14, 26], anim: 'work' },
      { kind: 'spot', target: 'impressora', weight: 2, dur: [4, 7] },
      { kind: 'spot', target: 'corredor-papo-a', weight: 2, dur: [8, 12] },
      { kind: 'spot', target: 'adm-visita-fernanda', weight: 1.5, dur: [6, 10] },
      { kind: 'spot', target: 'cafeteira', weight: 1.5, dur: [5, 8] },
      { kind: 'spot', target: 'corredor-papo-a', weight: 1.5, dur: [6, 10], anim: 'phone' },
    ],
    barks: ['Alguém viu meu carregador?', 'Oxe, mandei! ...Pra quem eu mandei mesmo?', 'O expediente vai até as duas, bora agilizar!', 'Reunião às três, não esquece!', 'Esse e-mail vai pra todo mundo, rapidinho.'],
    speed: 1.55,
  },
  {
    id: 'patricia', color: '#7d5a8c', name: 'Patrícia', role: 'Recursos Humanos',
    personality: 'Organizada, mas com muitos documentos acumulados.',
    home: { kind: 'seat', target: 'mesa-patricia', anim: 'work' },
    schedule: [
      { kind: 'seat', target: 'mesa-patricia', weight: 5, dur: [16, 28], anim: 'work' },
      { kind: 'spot', target: 'armarios-rh', weight: 2.5, dur: [6, 10] },
      { kind: 'spot', target: 'estante-rh', weight: 1.5, dur: [5, 8] },
      { kind: 'seat', target: 'mesa-copa-1-c1', weight: 1.2, dur: [10, 14], anim: 'sit' },
    ],
    barks: ['Quarenta pastas para revisar até sexta...', 'Cadê a ficha do concurso de 2019?', 'Férias de julho, férias de julho...'],
    speed: 1.35,
  },
  {
    id: 'roberto', color: '#5a6070', name: 'Roberto', role: 'Técnico de informática',
    personality: 'Domina a tecnologia, mas às vezes relaxa nas práticas de segurança.',
    home: { kind: 'seat', target: 'mesa-roberto', anim: 'work' },
    schedule: [
      { kind: 'seat', target: 'mesa-roberto', weight: 5, dur: [16, 26], anim: 'work' },
      { kind: 'spot', target: 'rack-ti', weight: 2.5, dur: [7, 11] },
      { kind: 'spot', target: 'bancada-ti', weight: 2, dur: [7, 11] },
      { kind: 'spot', target: 'painel-ti', weight: 1.5, dur: [5, 8] },
      { kind: 'spot', target: 'adm-visita-lucas', weight: 1, dur: [6, 9] },
      { kind: 'spot', target: 'cafeteira', weight: 1, dur: [5, 8] },
    ],
    barks: ['Já tentou desligar e ligar de novo?', 'Servidor 2 está quentinho hoje.', 'Atualização instalada com sucesso!', 'Esse servidor tá mais quente que a areia de Piedade ao meio-dia.'],
    speed: 1.4,
  },
  {
    id: 'juliana', color: '#2a7f78', name: 'Juliana', role: 'Ouvidoria Geral do Município',
    personality: 'Atenciosa e paciente, atende cidadãos o dia todo.',
    home: { kind: 'seat', target: 'balcao', anim: 'work' },
    schedule: [
      { kind: 'seat', target: 'balcao', weight: 7, dur: [20, 34], anim: 'work' },
      { kind: 'spot', target: 'bebedouro', weight: 1.5, dur: [5, 7] },
      { kind: 'spot', target: 'copa-papo-a', weight: 1.2, dur: [8, 12] },
      { kind: 'spot', target: 'corredor-papo-b', weight: 1, dur: [5, 8], anim: 'phone' },
    ],
    barks: ['Senha 43, por favor!', 'Ouvidoria Geral, bom dia!', 'Só um minutinho que já atendo.'],
    speed: 1.4,
  },
  {
    id: 'marcos', color: '#4a4038', name: 'Marcos', role: 'Gestor',
    personality: 'Decidido, mas costuma pedir mais informações do que precisa.',
    home: { kind: 'seat', target: 'mesa-marcos', anim: 'work' },
    schedule: [
      { kind: 'seat', target: 'mesa-marcos', weight: 5, dur: [16, 28], anim: 'work' },
      { kind: 'spot', target: 'adm-supervisao', weight: 2, dur: [6, 10] },
      { kind: 'spot', target: 'quadro-branco', weight: 1.5, dur: [8, 12], anim: 'point' },
      { kind: 'spot', target: 'corredor-papo-b', weight: 1.5, dur: [8, 12] },
      { kind: 'spot', target: 'adm-supervisao', weight: 1.2, dur: [6, 10], anim: 'phone' },
    ],
    barks: ['Preciso daquele relatório para ontem!', 'Vamos alinhar isso na reunião.', 'Quanto mais dados, melhor... certo?'],
    speed: 1.45,
  },
  {
    id: 'fernanda', color: '#8c3b4a', name: 'Fernanda', role: 'Servidora experiente',
    personality: 'Conhece a rotina como ninguém, mas mantém hábitos antigos.',
    home: { kind: 'seat', target: 'mesa-fernanda', anim: 'work' },
    schedule: [
      { kind: 'seat', target: 'mesa-fernanda', weight: 5, dur: [18, 30], anim: 'work' },
      { kind: 'spot', target: 'armario-adm', weight: 2, dur: [6, 9] },
      { kind: 'spot', target: 'copa-papo-b', weight: 2, dur: [9, 14] },
      { kind: 'spot', target: 'cafeteira', weight: 1.5, dur: [5, 8] },
    ],
    barks: ['No meu tempo era tudo no papel carbono, visse?', 'Esse processo eu conheço de cor.', 'Quem pegou meu grampeador?'],
    speed: 1.15,
  },
  {
    id: 'lucas', color: '#a08a68', name: 'Lucas', role: 'Estagiário',
    personality: 'Curioso e rápido para aprender.',
    home: { kind: 'seat', target: 'mesa-lucas', anim: 'work' },
    schedule: [
      { kind: 'seat', target: 'mesa-lucas', weight: 4, dur: [14, 24], anim: 'work' },
      { kind: 'spot', target: 'adm-visita-carlos', weight: 2, dur: [6, 10] },
      { kind: 'spot', target: 'copa-papo-a', weight: 2, dur: [8, 12] },
      { kind: 'spot', target: 'bebedouro', weight: 1.5, dur: [4, 6] },
      { kind: 'spot', target: 'impressora', weight: 1, dur: [4, 6] },
      { kind: 'spot', target: 'copa-papo-b', weight: 1.5, dur: [6, 10], anim: 'phone' },
    ],
    barks: ['Isso é dado pessoal? E isso? E isso?', 'Massa! Primeira semana e já aprendi um monte!', 'Posso ajudar em alguma coisa?'],
    speed: 1.6,
  },
  {
    id: 'helena', color: '#2c3e66', name: 'Carol', role: 'Encarregada de proteção de dados',
    personality: 'Serena e didática; orienta sem entregar as respostas.',
    home: { kind: 'seat', target: 'mesa-helena', anim: 'work' },
    schedule: [
      { kind: 'seat', target: 'mesa-helena', weight: 6, dur: [18, 30], anim: 'work' },
      { kind: 'spot', target: 'adm-supervisao', weight: 1, dur: [6, 9] },
      { kind: 'spot', target: 'bebedouro', weight: 1, dur: [5, 7] },
    ],
    barks: ['Proteger dados é cuidar de pessoas.', 'Dúvidas? Pode me procurar!', 'Privacidade se constrói no dia a dia.'],
    speed: 1.4,
    initial: { kind: 'spot', target: 'recepcao-boasvindas' },
  },
  {
    id: 'antonio', color: '#6b6f60', name: 'Seu Antônio', role: 'Cidadão',
    personality: 'Aposentado, educado e muito atento aos seus direitos.',
    home: { kind: 'seat', target: 'espera-2', anim: 'sit' },
    schedule: [{ kind: 'seat', target: 'espera-2', weight: 1, dur: [30, 60], anim: 'sit' }],
    barks: ['Essa fila não anda...', 'Bom dia! Tudo bem?', 'Vim lá de Candeias só pra corrigir meu endereço.'],
    speed: 1.0,
  },
  {
    id: 'cida', color: '#7a8c84', name: 'Dona Cida', role: 'Equipe de limpeza (terceirizada)',
    personality: 'Conhece todo mundo e cada canto do prédio.',
    home: { kind: 'spot', target: 'limpeza-1', anim: 'idle' },
    schedule: [
      { kind: 'spot', target: 'limpeza-1', weight: 1, dur: [6, 10] },
      { kind: 'spot', target: 'limpeza-2', weight: 1, dur: [6, 10] },
      { kind: 'spot', target: 'limpeza-3', weight: 1, dur: [6, 10] },
      { kind: 'spot', target: 'limpeza-4', weight: 1, dur: [6, 10] },
      { kind: 'spot', target: 'limpeza-5', weight: 1, dur: [6, 10] },
    ],
    barks: ['Cuidado, piso molhado!', 'Bom dia, meu bem!', 'Achei um crachá perdido no corredor ontem.', 'Que calor arretado hoje, hein?'],
    speed: 1.2,
  },
];

export const npcDef = (id: string) => NPCS.find((n) => n.id === id)!;

/** Aparências do protagonista (modelos p1–p4). */
export const PLAYER_PRESETS: { id: string; label: string; color: string }[] = [
  { id: 'p1', label: 'Estilo 1', color: '#7fa8d6' },
  { id: 'p2', label: 'Estilo 2', color: '#e7a5b0' },
  { id: 'p3', label: 'Estilo 3', color: '#6b4fa0' },
  { id: 'p4', label: 'Estilo 4', color: '#a64fa8' },
];
