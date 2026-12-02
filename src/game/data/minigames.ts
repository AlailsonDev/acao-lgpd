// Conteúdo dos minijogos educativos.

export const FORM_FIELDS = [
  { label: 'Nome completo', keep: true, why: 'Necessário para identificar o participante e emitir o certificado.' },
  { label: 'Matrícula funcional', keep: true, why: 'Vincula a inscrição ao servidor e evita duplicidade.' },
  { label: 'Setor / lotação', keep: true, why: 'Ajuda a organizar as turmas e combinar a participação com a chefia.' },
  { label: 'E-mail institucional', keep: true, why: 'Canal oficial para enviar os avisos do curso.' },
  { label: 'CPF', keep: false, why: 'A matrícula já identifica o servidor. Pedir CPF aqui é excessivo.' },
  { label: 'Religião', keep: false, why: 'Convicção religiosa é dado sensível e não tem relação com o curso.' },
  { label: 'Estado civil', keep: false, why: 'Não serve para nada na inscrição de um curso.' },
  { label: 'Renda familiar', keep: false, why: 'Irrelevante para a finalidade. Coletar sem necessidade fere o princípio da necessidade.' },
  { label: 'Endereço residencial', keep: false, why: 'O curso é interno: não há motivo para pedir o endereço.' },
  { label: 'Precisa de algum recurso de acessibilidade? (opcional)', keep: true, why: 'Campo opcional e com finalidade clara: garantir que todos possam participar.' },
];

export type DataClass = 'nao' | 'pessoal' | 'sensivel';
export const CLASS_ITEMS: { label: string; answer: DataClass; why: string }[] = [
  { label: 'CPF de um cidadão', answer: 'pessoal', why: 'Identifica diretamente uma pessoa.' },
  { label: 'Opinião política de um servidor', answer: 'sensivel', why: 'Opinião política está na lista de dados sensíveis (art. 5º, II).' },
  { label: 'Placa do carro de um visitante', answer: 'pessoal', why: 'Pode levar à identificação do dono do veículo.' },
  { label: 'Total de atendimentos realizados no mês', answer: 'nao', why: 'É um número agregado: não identifica ninguém.' },
  { label: 'Biometria facial do ponto eletrônico', answer: 'sensivel', why: 'Dado biométrico vinculado a uma pessoa é sensível.' },
  { label: 'E-mail nome.sobrenome@jaboatao.pe.gov.br', answer: 'pessoal', why: 'Contém o nome e identifica o servidor.' },
  { label: 'Filiação a sindicato', answer: 'sensivel', why: 'Filiação sindical é dado sensível.' },
  { label: 'Laudo médico de uma servidora', answer: 'sensivel', why: 'Dados de saúde são sensíveis.' },
  { label: 'Temperatura média da cidade', answer: 'nao', why: 'Não se refere a nenhuma pessoa.' },
  { label: 'Foto do crachá', answer: 'pessoal', why: 'A imagem identifica a pessoa. Se for usada para reconhecimento biométrico, passa a ser tratada como dado sensível.' },
];

export interface EmailPart { id: string; text: string; flag: boolean; why: string }
export const PHISHING_EMAIL: { from: EmailPart; date: EmailPart; subject: EmailPart; body: (EmailPart | string)[] } = {
  from: { id: 'from', text: '"Suporte TI" <suporte@jaboatao-atualizacao.com>', flag: true, why: 'O domínio oficial da Prefeitura termina em jaboatao.pe.gov.br. Golpistas imitam nomes conhecidos.' },
  date: { id: 'date', text: 'Hoje, 09:14', flag: false, why: 'A data e a hora parecem normais. Procure outros sinais.' },
  subject: { id: 'subject', text: 'URGENTE: sua conta será BLOQUEADA em 2 horas', flag: true, why: 'Urgência e ameaça são truques para fazer você agir sem pensar.' },
  body: [
    'Prezado usuário,\n\nDetectamos irregularidades no seu cadastro. Para evitar o bloqueio, ',
    { id: 'pedido', text: 'confirme seu usuário e sua senha', flag: true, why: 'A TI de verdade nunca pede sua senha por e-mail.' },
    ' acessando o link abaixo:\n\n',
    { id: 'link', text: 'bit.ly/atualiza-cadastro-pmjg', flag: true, why: 'Link encurtado esconde o endereço real. Na dúvida, não clique.' },
    '\n\nAtenciosamente,\nEquipe de Suporte',
  ],
};

export const INCIDENT_ACTIONS = [
  { text: 'Avisar imediatamente a TI e a encarregada (encarregado.lgpd@jaboatao.pe.gov.br)', ok: true },
  { text: 'Trocar a senha e encerrar as sessões abertas', ok: true },
  { text: 'Guardar o e-mail como evidência e registrar o ocorrido', ok: true },
  { text: 'Apagar o e-mail e não contar para ninguém', ok: false },
  { text: 'Esperar alguns dias para ver se acontece algo', ok: false },
  { text: 'Avaliar o risco e, se for relevante, comunicar a ANPD e os titulares em até 3 dias úteis', ok: true },
];

// ───────── Comunicado de incidente (e-mail para a pessoa errada) ─────────
export const REPORT_CHANNEL = 'encarregado.lgpd@jaboatao.pe.gov.br';
export const REPORT_TO = [
  { text: REPORT_CHANNEL, sub: 'Encarregado de proteção de dados da Prefeitura', ok: true, why: 'Canal interno oficial para incidentes com dados pessoais. Quem avalia o risco e decide sobre a comunicação à ANPD é o encarregado.' },
  { text: 'Ouvidoria Geral do Município', sub: 'Canal de manifestações dos cidadãos', ok: false, why: 'A Ouvidoria recebe pedidos e manifestações de cidadãos. O incidente interno vai direto para o encarregado.' },
  { text: 'O cidadão que recebeu por engano', sub: 'Pedindo para ele apagar a mensagem', ok: false, why: 'Pedir que ele apague é uma boa medida de contenção, mas não substitui o comunicado ao encarregado. Faça as duas coisas.' },
  { text: 'todos@jaboatao', sub: 'Para alertar todo mundo', ok: false, why: 'Espalhar o caso para a lista geral expõe a cidadã de novo e a colega. Incidente se comunica a quem precisa tratar.' },
];
export const REPORT_WHEN = [
  { text: 'Agora, assim que percebemos', ok: true, why: 'Quanto antes o encarregado souber, mais chances de conter o dano. E o prazo para comunicar a ANPD, quando necessário, é curto: 3 dias úteis.' },
  { text: 'No fim do expediente, depois de juntar todas as informações', ok: false, why: 'Juntar informações é importante, mas não precisa atrasar o aviso. Comunique já com o que se sabe e complemente depois.' },
  { text: 'Só se a cidadã reclamar', ok: false, why: 'Esperar a reclamação é esconder o incidente. A obrigação de avaliar e registrar existe desde o momento em que se toma conhecimento.' },
];
export const REPORT_ITEMS = [
  { text: 'O que aconteceu: resposta enviada ao destinatário errado pelo preenchimento automático', ok: true },
  { text: 'Quando: hoje, às 10h40, percebido logo em seguida', ok: true },
  { text: 'Quais dados: nome, CPF, endereço e telefone (sem dados de saúde)', ok: true },
  { text: 'Quantas pessoas: 1 titular afetada e 1 destinatário indevido', ok: true },
  { text: 'O que já foi feito: pedido de exclusão ao destinatário e aviso à TI', ok: true },
  { text: 'Anexar de novo a planilha com os dados completos da cidadã, para conferência', ok: false, why: 'Reenviar os dados multiplica a exposição. Descreva os tipos de dados, sem anexá-los.' },
  { text: 'Pedir punição para a colega que errou', ok: false, why: 'O comunicado serve para tratar o incidente, não para achar culpados. Ambiente punitivo faz as pessoas esconderem erros.' },
];

export type ArchiveBin = 'arquivar' | 'eliminar' | 'rh';
export const ARCHIVE_DOCS: { label: string; bin: ArchiveBin; why: string }[] = [
  { label: 'Processo administrativo em andamento (2025)', bin: 'arquivar', why: 'Ainda está em uso: fica guardado, com acesso controlado.' },
  { label: 'Fichas de cadastro de 2009 — prazo de guarda vencido e eliminação já autorizada', bin: 'eliminar', why: 'Prazo vencido e eliminação autorizada conforme a tabela de temporalidade: descarte seguro.' },
  { label: 'Laudo médico de servidor esquecido em caixa geral', bin: 'rh', why: 'Dado sensível: volta para a pasta funcional restrita no RH.' },
  { label: 'Cópias de rascunho com CPFs de cidadãos', bin: 'eliminar', why: 'Cópias sem valor documental com dados pessoais: fragmentar.' },
  { label: 'Lista de presença de reunião de 2024 — prazo de guarda vigente', bin: 'arquivar', why: 'O prazo de guarda ainda não terminou.' },
  { label: 'Atestados de servidores misturados com ofícios', bin: 'rh', why: 'Atestados são dados de saúde: pasta funcional, com acesso restrito.' },
  { label: 'Contrato vigente com fornecedor', bin: 'arquivar', why: 'Documento em vigor: arquivar com controle de acesso.' },
];

export const MURAL_COLUMNS = [
  { label: 'Nome (como a pessoa prefere ser chamada)', keep: true, why: 'Essencial para o mural.' },
  { label: 'Dia e mês do aniversário', keep: true, why: 'É o que importa para dar os parabéns.' },
  { label: 'Setor', keep: true, why: 'Ajuda os colegas a encontrar o aniversariante.' },
  { label: 'Ano de nascimento', keep: false, why: 'Revela a idade sem nenhuma necessidade.' },
  { label: 'CPF', keep: false, why: 'Nada a ver com aniversário, e facilita fraudes.' },
  { label: 'Endereço residencial', keep: false, why: 'Expõe a segurança da pessoa e não tem relação com a finalidade.' },
  { label: 'Telefone pessoal', keep: false, why: 'Dado de contato privado. Quem quiser pode compartilhar por conta própria.' },
];

export const FINAL_QUIZ = [
  {
    q: 'Qual destes é um dado pessoal sensível?',
    options: ['Número do CPF', 'Filiação a sindicato', 'Dados bancários do servidor'], answer: 1,
    why: 'Filiação sindical está na lista de dados sensíveis do art. 5º, II. CPF e dados bancários exigem muito cuidado, mas a lei não os classifica como sensíveis.',
  },
  {
    q: 'Um servidor vai almoçar. O que fazer com o computador?',
    options: ['Bloquear a tela (Windows + L)', 'Desligar o monitor', 'Confiar no bloqueio automático de 10 minutos'], answer: 0,
    why: 'Desligar o monitor não bloqueia nada, e 10 minutos é tempo demais. Bloqueie sempre ao sair.',
  },
  {
    q: 'Quem é o canal entre o órgão, os titulares e a ANPD?',
    options: ['A Ouvidoria', 'O encarregado pelo tratamento de dados', 'A Procuradoria'], answer: 1,
    why: 'Esse é o papel do encarregado (art. 41). A Ouvidoria recebe manifestações, e a Procuradoria dá suporte jurídico, mas o canal com a ANPD é o encarregado.',
  },
  {
    q: 'Um cidadão pede para corrigir o telefone cadastrado. O que fazer?',
    options: ['Pedir que ele abra um processo administrativo no setor dono do sistema', 'Só corrigir na próxima atualização cadastral anual', 'Atender: corrigir dados é direito do titular'], answer: 2,
    why: 'A correção de dados incompletos, inexatos ou desatualizados está no art. 18, III.',
  },
  {
    q: 'A ficha de inscrição de um curso interno deve pedir...',
    options: ['Só os dados necessários para a finalidade', 'O máximo de dados, desde que o servidor consinta', 'Os mesmos dados da ficha funcional, para padronizar'], answer: 0,
    why: 'Princípios da finalidade e da necessidade (art. 6º).',
  },
  {
    q: 'Você mandou por engano um e-mail com dados de um cidadão para outra pessoa. Qual a primeira atitude?',
    options: ['Pedir ao destinatário que apague e encerrar o assunto', 'Avisar já o encarregado (encarregado.lgpd@jaboatao.pe.gov.br) e a TI', 'Comunicar a ANPD diretamente, por conta própria'], answer: 1,
    why: 'Avise imediatamente o encarregado pelo canal oficial. Ele avalia o risco e, se for o caso, a Prefeitura comunica a ANPD e os titulares.',
  },
];
