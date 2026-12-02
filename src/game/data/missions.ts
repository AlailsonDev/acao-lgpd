// Missões do jogo. Cada etapa aponta um alvo (funcionário ou objeto) para o guia na tela.

export type Target = { type: 'npc'; id: string } | { type: 'object'; id: string } | { type: 'room'; id: string };

export interface MissionDef {
  id: string;
  title: string;
  giver: string;
  room: string;
  summary: string;
  steps: { text: string; target: Target }[];
  requires: string[];
  core: boolean; // conta para a maturidade
}

export const MISSIONS: MissionDef[] = [
  {
    id: 'boas-vindas', title: 'Primeiro dia', giver: 'helena', room: 'Recepção', core: false,
    summary: 'Conhecer a Carol, encarregada de dados, e entender sua nova missão.',
    steps: [{ text: 'Converse com a Carol na recepção', target: { type: 'npc', id: 'helena' } }],
    requires: [],
  },
  {
    id: 'balcao-recepcao', title: 'Balcão à vista', giver: 'juliana', room: 'Recepção', core: true,
    summary: 'Na recepção, dados de cidadãos estão expostos ao público da sala de espera.',
    steps: [
      { text: 'Converse com a Juliana no balcão', target: { type: 'npc', id: 'juliana' } },
      { text: 'Resolva o monitor e as fichas do balcão', target: { type: 'object', id: 'recepcao-tela' } },
      { text: 'Volte a falar com a Juliana', target: { type: 'npc', id: 'juliana' } },
    ],
    requires: ['boas-vindas'],
  },
  {
    id: 'pedido-titular', title: 'O pedido do Seu Antônio', giver: 'antonio', room: 'Recepção', core: true,
    summary: 'Um cidadão quer saber quais dados a Prefeitura tem sobre ele e corrigir o endereço.',
    steps: [
      { text: 'Converse com o Seu Antônio na sala de espera', target: { type: 'npc', id: 'antonio' } },
      { text: 'Oriente a Juliana sobre o pedido do titular', target: { type: 'npc', id: 'juliana' } },
    ],
    requires: ['balcao-recepcao'],
  },
  {
    id: 'lai-transparencia', title: 'Transparência e privacidade', giver: 'juliana', room: 'Recepção', core: true,
    summary: 'Um pedido pela Lei de Acesso à Informação deixou a ouvidoria em dúvida.',
    steps: [{ text: 'Ajude a Juliana com o pedido de acesso à informação', target: { type: 'npc', id: 'juliana' } }],
    requires: ['pedido-titular'],
  },
  {
    id: 'planilha-carlos', title: 'A planilha mestre', giver: 'carlos', room: 'Sala Administrativa', core: true,
    summary: 'Carlos está prestes a enviar uma planilha com dados de todos os servidores para a lista geral.',
    steps: [{ text: 'Converse com o Carlos na Sala Administrativa', target: { type: 'npc', id: 'carlos' } }],
    requires: ['boas-vindas'],
  },
  {
    id: 'formulario-marcos', title: 'Informação nunca é demais?', giver: 'marcos', room: 'Sala Administrativa', core: true,
    summary: 'O gestor criou uma ficha de inscrição que pede dados demais.',
    steps: [{ text: 'Revise a ficha de inscrição com o Marcos', target: { type: 'npc', id: 'marcos' } }],
    requires: ['planilha-carlos'],
  },
  {
    id: 'dado-pessoal-lucas', title: 'Pessoal ou sensível?', giver: 'lucas', room: 'Sala Administrativa', core: true,
    summary: 'O estagiário Lucas quer aprender a diferenciar tipos de dados.',
    steps: [{ text: 'Ajude o Lucas a classificar os dados', target: { type: 'npc', id: 'lucas' } }],
    requires: ['boas-vindas'],
  },
  {
    id: 'senha-roberto', title: 'Senha à vista', giver: 'roberto', room: 'Sala de Tecnologia', core: true,
    summary: 'Na sala de tecnologia, uma senha importante está à vista de todos.',
    steps: [
      { text: 'Converse com o Roberto na Sala de Tecnologia', target: { type: 'npc', id: 'roberto' } },
      { text: 'Resolva o bilhete no monitor', target: { type: 'object', id: 'ti-postit' } },
      { text: 'Converse de novo com o Roberto', target: { type: 'npc', id: 'roberto' } },
    ],
    requires: ['boas-vindas'],
  },
  {
    id: 'phishing', title: 'Um e-mail urgente', giver: 'lucas', room: 'Sala Administrativa', core: true,
    summary: 'Lucas clicou em um link suspeito e digitou sua senha.',
    steps: [{ text: 'Ajude o Lucas com o e-mail suspeito', target: { type: 'npc', id: 'lucas' } }],
    requires: ['senha-roberto', 'dado-pessoal-lucas'],
  },
  {
    id: 'reportar-incidente', title: 'Enviado para a pessoa errada', giver: 'juliana', room: 'Recepção', core: true,
    summary: 'Um e-mail com dados de uma cidadã foi para o destinatário errado. É hora de reportar pelo canal oficial.',
    steps: [
      { text: 'Converse com a Juliana no balcão', target: { type: 'npc', id: 'juliana' } },
      { text: 'Escreva o comunicado do incidente com a Juliana', target: { type: 'npc', id: 'juliana' } },
      { text: 'Converse com a Carol sobre a avaliação de risco', target: { type: 'npc', id: 'helena' } },
    ],
    requires: ['phishing'],
  },
  {
    id: 'armario-rh', title: 'O arquivo do RH', giver: 'patricia', room: 'Recursos Humanos', core: true,
    summary: 'Documentos funcionais e laudos médicos estão sem controle de acesso.',
    steps: [
      { text: 'Converse com a Patrícia no RH', target: { type: 'npc', id: 'patricia' } },
      { text: 'Examine o arquivo de aço do RH', target: { type: 'object', id: 'rh-armario' } },
      { text: 'Converse de novo com a Patrícia', target: { type: 'npc', id: 'patricia' } },
    ],
    requires: ['boas-vindas'],
  },
  {
    id: 'impressora-fernanda', title: 'Esquecido na impressora', giver: 'fernanda', room: 'Sala Administrativa', core: true,
    summary: 'Um relatório com dados de servidores está esquecido na impressora.',
    steps: [
      { text: 'Converse com a Fernanda', target: { type: 'npc', id: 'fernanda' } },
      { text: 'Recolha os papéis da impressora', target: { type: 'object', id: 'adm-impressora' } },
      { text: 'Entregue o relatório à Fernanda', target: { type: 'npc', id: 'fernanda' } },
    ],
    requires: ['boas-vindas'],
  },
  {
    id: 'arquivo', title: 'Ordem no Arquivo', giver: 'fernanda', room: 'Arquivo', core: true,
    summary: 'Caixas de documentos estão misturadas no Arquivo.',
    steps: [{ text: 'Organize as caixas no Arquivo', target: { type: 'object', id: 'arquivo-caixas' } }],
    requires: ['impressora-fernanda'],
  },
  {
    id: 'mural-copa', title: 'Parabéns a você... e ao seu CPF?', giver: 'mural', room: 'Copa', core: true,
    summary: 'O mural de aniversariantes da copa expõe dados demais.',
    steps: [{ text: 'Confira o mural da copa', target: { type: 'object', id: 'copa-mural' } }],
    requires: ['boas-vindas'],
  },
  {
    id: 'treinamento', title: 'O grande treinamento', giver: 'helena', room: 'Sala de Reuniões', core: false,
    summary: 'Reunir toda a equipe para o treinamento final sobre a LGPD.',
    steps: [
      { text: 'Converse com a Carol', target: { type: 'npc', id: 'helena' } },
      { text: 'Vá até a Sala de Reuniões', target: { type: 'room', id: 'reunioes' } },
    ],
    requires: [
      'balcao-recepcao', 'pedido-titular', 'lai-transparencia', 'planilha-carlos', 'formulario-marcos', 'dado-pessoal-lucas',
      'senha-roberto', 'phishing', 'reportar-incidente', 'armario-rh', 'impressora-fernanda', 'arquivo', 'mural-copa',
    ],
  },
];

export const missionById = (id: string) => MISSIONS.find((m) => m.id === id)!;
export const CORE_MISSIONS = MISSIONS.filter((m) => m.core);

/** Ordem sugerida para o rastreador de objetivos. */
export const SUGGESTED_ORDER = [
  'boas-vindas', 'balcao-recepcao', 'pedido-titular', 'lai-transparencia', 'planilha-carlos', 'formulario-marcos',
  'dado-pessoal-lucas', 'senha-roberto', 'phishing', 'reportar-incidente', 'armario-rh', 'impressora-fernanda', 'arquivo', 'mural-copa', 'treinamento',
];
