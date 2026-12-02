// Diálogos do jogo em uma pequena linguagem de roteiro.
// s = quem fala, t = texto, c = escolhas, q = id da pergunta (pontuação), a = ações, go = salto, end = fim.

export type Speaker = string; // id de NPC, 'player', 'narrador' ou 'dica'

export type Action =
  | { do: 'start'; m: string }
  | { do: 'step'; m: string; n: number }
  | { do: 'stepIf'; m: string; n: number; flags: string[] }
  | { do: 'complete'; m: string }
  | { do: 'flag'; k: string; v?: boolean }
  | { do: 'codex'; id: string }
  | { do: 'item'; id: string; remove?: boolean }
  | { do: 'minigame'; id: string }
  | { do: 'npc'; id: string; cmd: 'home' | 'leave' | 'gather' }
  | { do: 'final'; stage: number }
  | { do: 'door'; id: string };

/** ok = melhor resposta; partial = aceitável, mas incompleta (segue com menos pontos); sem marca = errada (tenta de novo). */
export interface Choice { t: string; ok?: boolean; partial?: boolean; fb?: string; go?: string; a?: Action[] }
export interface DNode { id?: string; s: Speaker; t: string; c?: Choice[]; q?: string; go?: string; a?: Action[]; end?: boolean }
export type Dialogue = DNode[];

export const DIALOGUES: Record<string, Dialogue> = {
  // ───────────── PRIMEIRO DIA ─────────────
  'helena-boasvindas': [
    { s: 'helena', t: 'Olá! Você deve ser {nome}. Que bom que chegou! Seja bem-vindo(a) à Prefeitura do Jaboatão dos Guararapes!' },
    { s: 'helena', t: 'Eu sou a Carol, encarregada de proteção de dados aqui do prédio. A partir de hoje, você vai me ajudar a cuidar da proteção de dados da nossa equipe.' },
    { s: 'player', t: 'Encarregada? E o que exatamente você faz?' },
    { s: 'helena', t: 'Sou o canal de comunicação entre a Prefeitura, os cidadãos e a ANPD, a Autoridade Nacional de Proteção de Dados. Também oriento a equipe sobre boas práticas.' },
    { s: 'helena', t: 'Tudo isso vem da LGPD, a Lei nº 13.709/2018. Ela vale para empresas e também para órgãos públicos como o nosso.' },
    { s: 'helena', t: 'Aqui no Jaboatão, a lei ganhou uma Política Municipal de Proteção de Dados Pessoais: o Decreto nº 79/2023, atualizado pelo Decreto nº 129/2025. Cada órgão indica um encarregado setorial, que faz a ponte com o encarregado governamental.' },
    {
      s: 'helena', q: 'bv-dado', t: 'Antes de começar, uma pergunta rápida: para você, o que é um dado pessoal?',
      c: [
        { t: 'Qualquer informação relacionada a uma pessoa identificada ou que possa ser identificada.', ok: true, fb: 'Exatamente! Nome, CPF, matrícula, endereço, foto, placa do carro... tudo o que se relaciona a uma pessoa identificada ou identificável (art. 5º, I).' },
        { t: 'Os números de documentos que identificam a pessoa, como CPF, RG e CNH.', fb: 'Eles são dados pessoais, mas a lista é bem maior: nome, e-mail, telefone, foto e até a placa de um carro também podem identificar alguém.' },
        { t: 'As informações que a pessoa considera íntimas, como saúde, religião e endereço.', fb: 'Você misturou dois conceitos. Saúde e religião são dados sensíveis, uma categoria especial. Mas dado pessoal é qualquer informação ligada a alguém identificável, íntima ou não.' },
      ],
    },
    { s: 'helena', t: 'Nosso escritório funciona bem, mas ainda tem muitos hábitos antigos: papéis esquecidos, telas à vista, planilhas circulando demais...' },
    { s: 'helena', t: 'Converse com a equipe, observe o ambiente e resolva as situações. Os sinais de exclamação mostram onde há algo a fazer, e a seta no alto da tela aponta o próximo objetivo.' },
    { s: 'helena', t: 'O medidor de Maturidade LGPD mostra o progresso do escritório. Quando tudo estiver pronto, faremos um grande treinamento na Sala de Reuniões.' },
    { s: 'helena', t: 'Sugiro começar pela recepção: a Juliana, da Ouvidoria, está logo ali no balcão. Eu vou para minha mesa, na Sala Administrativa. Qualquer dúvida, é só me procurar!', a: [{ do: 'complete', m: 'boas-vindas' }, { do: 'codex', id: 'lgpd' }, { do: 'codex', id: 'dado-pessoal' }, { do: 'codex', id: 'encarregado' }, { do: 'codex', id: 'jaboatao' }, { do: 'npc', id: 'helena', cmd: 'home' }] },
  ],

  // ───────────── RECEPÇÃO ─────────────
  'juliana-inicio': [
    { s: 'juliana', t: 'Oi! Desculpe a correria: fila desde cedo e o telefone não para de tocar!' },
    { s: 'juliana', t: 'Pode ficar à vontade por aqui. Se precisar de algo, é só falar.' },
    { s: 'dica', t: 'Observe o balcão de atendimento com atenção. Há duas situações que expõem dados dos cidadãos para quem está na sala de espera.', a: [{ do: 'start', m: 'balcao-recepcao' }, { do: 'step', m: 'balcao-recepcao', n: 1 }, { do: 'stepIf', m: 'balcao-recepcao', n: 2, flags: ['recepcao-tela', 'recepcao-papeis'] }] },
  ],
  'juliana-aguardando': [
    { s: 'juliana', t: 'Fique à vontade para olhar o balcão. Eu já volto para o atendimento!' },
  ],
  'obj-recepcao-tela': [
    { s: 'narrador', t: 'O segundo monitor do balcão está virado para a sala de espera. Dá para ler nomes, CPFs e telefones das pessoas atendidas hoje.', a: [{ do: 'start', m: 'balcao-recepcao' }] },
    {
      s: 'narrador', q: 'rec-tela', t: 'O que você faz?',
      c: [
        { t: 'Viro o monitor para o lado da atendente e ativo o bloqueio automático de tela.', ok: true, fb: 'Isso! Posicionar a tela longe do público e bloquear o computador são medidas simples de segurança (art. 46).' },
        { t: 'Peço que instalem uma película de privacidade no monitor.', partial: true, fb: 'A película ajuda bastante, mas leva dias para chegar e não resolve a tela aberta quando a atendente se ausenta. Reposicionar o monitor e ativar o bloqueio resolve hoje.' },
        { t: 'Peço para as pessoas da fila aguardarem mais afastadas do balcão.', fb: 'É uma boa intenção, mas depende do comportamento de cada pessoa e não protege a tela. A proteção precisa estar no próprio posto de trabalho.' },
      ],
    },
    { s: 'narrador', t: 'Monitor reposicionado. Agora ele bloqueia sozinho após um minuto sem uso.', a: [{ do: 'flag', k: 'recepcao-tela' }, { do: 'stepIf', m: 'balcao-recepcao', n: 2, flags: ['recepcao-tela', 'recepcao-papeis'] }] },
  ],
  'obj-recepcao-papeis': [
    { s: 'narrador', t: 'Uma pilha de fichas de cadastro preenchidas está solta no balcão, ao alcance de qualquer pessoa.', a: [{ do: 'start', m: 'balcao-recepcao' }] },
    {
      s: 'narrador', q: 'rec-papeis', t: 'O que você faz?',
      c: [
        { t: 'Guardo as fichas na gaveta com chave e deixo o balcão livre de documentos.', ok: true, fb: 'Perfeito. É a prática da "mesa limpa": documentos com dados pessoais ficam guardados, não expostos.' },
        { t: 'Viro as fichas para baixo e coloco um peso em cima até a Juliana voltar.', partial: true, fb: 'Já diminui a exposição, mas qualquer pessoa no balcão ainda pode pegá-las. O ideal é guardar em local fechado.' },
        { t: 'Escaneio as fichas agora e descarto os papéis na lixeira do balcão.', fb: 'Digitalizar pode ser útil, mas documento público não vai para o lixo comum, e a eliminação segue a tabela de temporalidade. Papel com dados na lixeira fica ainda mais exposto.' },
      ],
    },
    { s: 'narrador', t: 'Fichas guardadas na gaveta. O balcão ficou livre.', a: [{ do: 'flag', k: 'recepcao-papeis' }, { do: 'stepIf', m: 'balcao-recepcao', n: 2, flags: ['recepcao-tela', 'recepcao-papeis'] }] },
  ],
  'juliana-balcao-final': [
    { s: 'juliana', t: 'Ué, o balcão está diferente... Você guardou as fichas e virou o monitor?' },
    { s: 'player', t: 'As pessoas na sala de espera conseguiam ver dados de outros cidadãos.' },
    { s: 'juliana', t: 'Nossa, nunca tinha reparado! A gente se acostuma com a correria e nem percebe.' },
    {
      s: 'juliana', q: 'rec-bloqueio', t: 'E quando eu levantar para buscar um processo, o que faço com o computador?',
      c: [
        { t: 'Bloqueie a tela (Windows + L) sempre que sair, mesmo que por um minuto.', ok: true, fb: 'Isso mesmo. Leva um segundo e evita que alguém use o seu acesso.' },
        { t: 'Configure o bloqueio automático para 5 minutos sem uso; assim você nem precisa lembrar.', partial: true, fb: 'O bloqueio automático é uma ótima rede de proteção, mas em 5 minutos alguém pode ver ou copiar muita coisa. O hábito de bloquear ao levantar continua essencial.' },
        { t: 'Se for rápido e houver um colega do setor por perto, pode deixar aberto.', fb: 'O colega não está ali para vigiar a sua tela, e o seu acesso fica disponível para qualquer pessoa. Bloquear é sempre o mais seguro.' },
      ],
    },
    { s: 'juliana', t: 'Combinado! Vou colar um lembrete no monitor... sem senha nenhuma, claro!', a: [{ do: 'complete', m: 'balcao-recepcao' }, { do: 'codex', id: 'seguranca' }, { do: 'codex', id: 'mesa-limpa' }] },
  ],

  // ───────────── PEDIDO DO TITULAR ─────────────
  'antonio-inicio': [
    { s: 'antonio', t: 'Bom dia! Estou esperando faz um tempinho... Queria saber quais informações minhas vocês têm guardadas aqui.' },
    { s: 'antonio', t: 'Recebi uma carta no meu endereço antigo, em Cavaleiro, e já moro em Candeias faz dois anos! Quero corrigir isso e entender o que mais está registrado.' },
    { s: 'player', t: 'O senhor tem esse direito. Vou conversar com a Juliana para atendermos o seu pedido.', a: [{ do: 'start', m: 'pedido-titular' }, { do: 'step', m: 'pedido-titular', n: 1 }] },
  ],
  'antonio-espera': [{ s: 'antonio', t: 'Fico aguardando aqui, sem pressa. Obrigado pela atenção!' }],
  'antonio-bloqueado': [{ s: 'antonio', t: 'Bom dia! Estou esperando ser chamado. Essa fila está grande hoje, não é?' }],
  'juliana-titular': [
    { s: 'juliana', t: 'O Seu Antônio quer ver os dados dele? Ai, nunca sei direito como fazer isso...' },
    {
      s: 'juliana', q: 'tit-identidade', t: 'Antes de entregar qualquer informação, o que precisamos fazer?',
      c: [
        { t: 'Confirmar a identidade dele, por exemplo com um documento com foto.', ok: true, fb: 'Certo! Assim garantimos que os dados serão entregues ao próprio titular, e não a outra pessoa.' },
        { t: 'Pedir que ele explique por que quer os dados, para avaliar se o pedido é legítimo.', fb: 'O titular não precisa justificar. Ter acesso aos próprios dados é um direito (art. 18). O que precisamos confirmar é a identidade dele.' },
        { t: 'Como ele é conhecido na recepção e veio pessoalmente, já podemos imprimir tudo.', fb: 'Parecer conhecido não é confirmação de identidade. Sem documento, poderíamos entregar dados de alguém a outra pessoa.' },
      ],
    },
    {
      s: 'juliana', q: 'tit-registro', t: 'Certo. E como registramos o pedido?',
      c: [
        { t: 'Abrindo um protocolo no canal oficial da Ouvidoria e encaminhando para a encarregada, a Carol.', ok: true, fb: 'Isso. O registro formal garante controle de prazo, rastreabilidade e uma resposta adequada.' },
        { t: 'Atendo agora mesmo pelo sistema, já que é um pedido simples, e anoto no meu caderno.', partial: true, fb: 'Resolver rápido é bom, mas sem protocolo não há registro, controle de prazo nem acompanhamento da encarregada. Pedidos de titulares precisam ficar registrados.' },
        { t: 'Peço que ele mande o pedido para o meu e-mail pessoal, que é mais rápido.', fb: 'Canal pessoal não é oficial nem seguro. O pedido precisa ficar registrado no sistema do órgão.' },
      ],
    },
    {
      s: 'juliana', q: 'tit-correcao', t: 'Ele também quer corrigir o endereço. Pode?',
      c: [
        { t: 'Sim. Corrigir dados incompletos, inexatos ou desatualizados é direito do titular; basta confirmar a informação nova.', ok: true, fb: 'Exato! Art. 18, III. Dados corretos também evitam cartas e avisos no endereço errado.' },
        { t: 'Sim, mas só com comprovante de residência autenticado em cartório.', partial: true, fb: 'Confirmar a informação é razoável, mas exigir cartório cria uma barreira desnecessária. Um comprovante simples, conforme as regras do serviço, costuma bastar.' },
        { t: 'Não. Para mudar cadastro, ele precisa abrir outro processo no setor responsável.', fb: 'A correção é um direito do titular, e o pedido pode ser encaminhado internamente. Mandar o cidadão recomeçar em outro lugar dificulta o exercício do direito.' },
      ],
    },
    {
      s: 'juliana', q: 'tit-prazo', t: 'E o prazo para responder?',
      c: [
        { t: 'Seguimos os prazos da legislação aplicável ao poder público e informamos o número do protocolo ao cidadão.', ok: true, fb: 'Isso. No poder público, a LGPD manda observar a legislação específica, como a Lei de Acesso à Informação (art. 23, §3º).' },
        { t: 'Em até 15 dias, como diz o art. 19 da LGPD.', partial: true, fb: 'Esse prazo existe na LGPD, mas, para órgãos públicos, o art. 23, §3º remete à legislação específica, como a LAI. Na dúvida, siga o prazo do canal oficial e informe o protocolo.' },
        { t: 'Só depois do parecer da Procuradoria, que define o prazo caso a caso.', fb: 'A Procuradoria pode ser consultada, mas o pedido tem prazo legal desde o protocolo. Não dá para deixar o cidadão sem previsão.' },
      ],
    },
    { s: 'juliana', t: 'Pronto, Seu Antônio! Identidade confirmada, protocolo registrado e endereço em atualização.' },
    { s: 'antonio', t: 'Que beleza! Fui muito bem atendido. Muito obrigado, viu?', a: [{ do: 'complete', m: 'pedido-titular' }, { do: 'codex', id: 'direitos' }, { do: 'codex', id: 'poder-publico' }, { do: 'npc', id: 'antonio', cmd: 'leave' }] },
  ],

  // ───────────── INCIDENTE: E-MAIL PARA A PESSOA ERRADA ─────────────
  'juliana-incidente': [
    { s: 'juliana', t: '{nome}, preciso de ajuda... Respondi o pedido de uma cidadã com a cópia do cadastro dela: CPF, endereço, telefone.' },
    { s: 'juliana', t: 'Só que o e-mail completou sozinho o endereço e foi para OUTRO cidadão, com nome parecido. Acabei de perceber!' },
    { s: 'player', t: 'Calma. Isso é um incidente de segurança com dados pessoais, e o mais importante agora é avisar rápido e pelo canal certo. Vamos escrever o comunicado juntos.', a: [{ do: 'start', m: 'reportar-incidente' }, { do: 'step', m: 'reportar-incidente', n: 1 }, { do: 'minigame', id: 'reporte' }] },
  ],
  'juliana-incidente-retomar': [
    { s: 'juliana', t: 'Ainda não mandamos o comunicado... Vamos terminar? Cada minuto conta.', a: [{ do: 'minigame', id: 'reporte' }] },
  ],
  'juliana-incidente-fim': [
    { s: 'juliana', t: 'Enviado para encarregado.lgpd@jaboatao.pe.gov.br. Também pedi ao cidadão que recebeu por engano para apagar a mensagem e confirmar.' },
    { s: 'juliana', t: 'Achei que iam brigar comigo. Mas esconder seria muito pior, não é?' },
    { s: 'player', t: 'Muito pior. Avisar rápido foi a atitude certa. Vou conversar com a Carol sobre os próximos passos.', a: [{ do: 'step', m: 'reportar-incidente', n: 2 }, { do: 'codex', id: 'incidente' }] },
  ],
  'juliana-incidente-aguardando': [{ s: 'juliana', t: 'A Carol já recebeu nosso comunicado. Ela está na Sala Administrativa.' }],
  'helena-incidente': [
    { s: 'helena', t: 'Recebi o comunicado da Juliana. Veio rápido, completo e sem anexar os dados de novo. Assim dá para trabalhar!' },
    { s: 'helena', t: 'Agora eu avalio o risco: que dados foram expostos, quantas pessoas, se dá para conter o dano e o que pode acontecer com a cidadã.' },
    {
      s: 'helena', q: 'dil-risco', t: 'Pergunta para você: a cidadã precisa ser avisada?',
      c: [
        { t: 'Depende da avaliação de risco. Se houver risco ou dano relevante, a Prefeitura comunica a ANPD e a titular em até 3 dias úteis.', ok: true, fb: 'Isso. CPF, endereço e telefone juntos podem facilitar fraudes. Se a avaliação apontar risco relevante, a comunicação é obrigatória (art. 48 e Resolução CD/ANPD nº 15/2024). Tudo fica registrado, mesmo quando não há comunicação.' },
        { t: 'Sim, sempre. Qualquer erro, por menor que seja, tem de ser comunicado à ANPD e à titular.', partial: true, fb: 'Transparência é ótima, e na dúvida comunicar é prudente. Mas a regra é baseada em risco: a comunicação é obrigatória quando o incidente pode causar risco ou dano relevante. Todos os incidentes, porém, devem ser registrados.' },
        { t: 'Não: se o cidadão que recebeu apagar o e-mail, o incidente deixa de existir.', fb: 'Apagar ajuda a conter, mas o incidente aconteceu e precisa ser avaliado e registrado. Não há como ter certeza de que a cópia sumiu.' },
      ],
    },
    { s: 'helena', t: 'E um lembrete para a equipe toda: incidente se comunica pelo e-mail encarregado.lgpd@jaboatao.pe.gov.br, na hora, sem esconder e sem procurar culpados.', a: [{ do: 'complete', m: 'reportar-incidente' }, { do: 'codex', id: 'jaboatao' }] },
  ],

  // ───────────── LAI x LGPD ─────────────
  'juliana-lai': [
    { s: 'juliana', t: 'Chegou um pedido pela Lei de Acesso à Informação: um cidadão quer saber quanto ganha um servidor da Prefeitura.' },
    { s: 'juliana', t: 'Fiquei na dúvida... Com a LGPD, eu ainda posso informar isso?', a: [{ do: 'start', m: 'lai-transparencia' }] },
    {
      s: 'juliana', q: 'lai', t: 'O que você me orienta a fazer?',
      c: [
        { t: 'A remuneração de servidores é pública, mas dados como endereço e telefone não devem ser divulgados.', ok: true, fb: 'Isso! O STF reconheceu como legítima a divulgação do nome e da remuneração de servidores. Já endereço e outros dados pessoais têm acesso restrito (LAI, art. 31). LGPD e LAI convivem.' },
        { t: 'Indico o link do Portal da Transparência e encerro o pedido.', partial: true, fb: 'O portal é o caminho certo, mas o pedido feito pela LAI precisa de resposta formal no prazo, mesmo que seja indicando onde a informação está.' },
        { t: 'Nego o pedido: salário é dado pessoal, e a LGPD exige o consentimento do servidor.', fb: 'Parece prudente, mas a LGPD não acabou com a transparência. Remuneração de servidor é informação de interesse público e não depende de consentimento.' },
      ],
    },
    { s: 'juliana', t: 'Ótimo. Vou indicar o Portal da Transparência do Jaboatão e responder no prazo da LAI, que aqui é regulamentada pela Lei Municipal nº 853/2013 e pelo Decreto nº 63/2018.' },
    { s: 'juliana', t: 'Outra situação de hoje: um rapaz veio pedir o cadastro e os atendimentos da mãe dele na rede municipal. Ela está internada e não consegue vir. Ele estava muito aflito...' },
    {
      s: 'juliana', q: 'dil-representante', t: 'O que eu faço?',
      c: [
        { t: 'Explico com cuidado que ele pode pedir se for representante legal ou tiver procuração, e oriento sobre os documentos e o protocolo.', ok: true, fb: 'Acolher sem expor: os dados são da mãe. Quem pede em nome do titular precisa comprovar a representação (procuração, curatela ou documento equivalente). Se for urgência médica, a própria unidade de saúde trata disso pelos canais dela.' },
        { t: 'Entrego só o cadastro (endereço e telefone), mas os atendimentos de saúde não.', partial: true, fb: 'Separar o dado de saúde mostra cuidado, mas cadastro também é dado pessoal da mãe. Sem comprovar a representação, nada deve ser entregue. Oriente sobre a documentação.' },
        { t: 'Entrego, pois ele é filho e trouxe a certidão de nascimento comprovando o parentesco.', fb: 'Parentesco não é representação. A certidão prova que ele é filho, não que pode agir em nome da mãe. Saúde é dado sensível, então o cuidado precisa ser redobrado.' },
        { t: 'Digo que é impossível: só a própria titular pode pedir os dados dela.', fb: 'Não é impossível. O titular pode ser representado por procurador ou representante legal. Fechar a porta sem orientar deixa a família desamparada.' },
      ],
    },
    { s: 'juliana', t: 'Vou explicar com calma e entregar a lista de documentos. Transparência e privacidade andando juntas, e com empatia!', a: [{ do: 'complete', m: 'lai-transparencia' }, { do: 'codex', id: 'lai' }] },
  ],

  // ───────────── PLANILHA DO CARLOS ─────────────
  'carlos-planilha': [
    { s: 'carlos', t: 'Ei, oi! Rapidinho que eu tô atrasado: o Marcos pediu a lista de quem vai no curso de capacitação.' },
    { s: 'carlos', t: 'Vou mandar a planilha completa dos servidores para o "todos@jaboatao". Assim ninguém fica sem!' },
    { s: 'player', t: 'Espera aí... o que tem nessa planilha?' },
    { s: 'carlos', t: 'Ah, de tudo: nome, CPF, endereço, telefone, salário, conta bancária, dependentes... É a planilha mestre!', a: [{ do: 'start', m: 'planilha-carlos' }] },
    {
      s: 'carlos', q: 'planilha', t: 'Como você faria?',
      c: [
        { t: 'Enviaria só nome e setor dos inscritos, apenas para o Marcos, em uma pasta com acesso restrito.', ok: true, fb: 'Perfeito. Só os dados necessários para a finalidade, e só para quem precisa (princípios da finalidade e da necessidade).' },
        { t: 'Mandaria a planilha completa só para o Marcos, protegida com senha.', partial: true, fb: 'Bem melhor do que mandar para todos, mas o Marcos receberia CPF, salário e conta bancária de que não precisa. O ideal é tirar as colunas desnecessárias.' },
        { t: 'Mandaria para a lista geral, mas com um aviso de "CONFIDENCIAL" no assunto.', fb: 'O aviso não desfaz a exposição: dezenas de pessoas receberiam dados de colegas que não precisam ter.' },
      ],
    },
    { s: 'carlos', t: 'Faz sentido... O Marcos só queria saber quem vai, não a conta bancária de ninguém!' },
    { s: 'carlos', t: 'Vou fazer uma versão só com nome e setor. Valeu pela dica!' },
    { s: 'dica', t: 'Antes de compartilhar, pergunte: quem precisa receber? Para quê? Quais dados são realmente necessários?', a: [{ do: 'complete', m: 'planilha-carlos' }, { do: 'codex', id: 'compartilhamento' }] },
  ],

  // ───────────── FORMULÁRIO DO MARCOS ─────────────
  'marcos-formulario': [
    { s: 'marcos', t: 'Ah, você é quem está cuidando da LGPD! Ótimo. Estou montando a ficha de inscrição do curso de capacitação.' },
    { s: 'marcos', t: 'Coloquei bastante coisa, porque informação nunca é demais, não é mesmo?' },
    { s: 'player', t: 'Depende da finalidade. Posso dar uma olhada?' },
    { s: 'marcos', t: 'Claro. Revise e me diga o que fica e o que sai.', a: [{ do: 'start', m: 'formulario-marcos' }, { do: 'minigame', id: 'formulario' }] },
  ],
  'marcos-formulario-fim': [
    { s: 'marcos', t: 'Interessante... A ficha ficou bem mais curta, e ninguém vai estranhar uma pergunta sobre religião numa inscrição de curso.' },
    { s: 'marcos', t: 'Já que estamos falando nisso... O gabinete do secretário me pediu "a lista completa dos servidores, com tudo", para hoje. Sem explicar para quê.' },
    {
      s: 'marcos', q: 'dil-secretario', t: 'É o secretário. Como eu respondo?',
      c: [
        { t: 'Pergunto ao gabinete qual é a finalidade e envio só os dados necessários para ela, pelo canal oficial.', ok: true, fb: 'Perguntar a finalidade não é desobedecer: é cumprir o dever de tratar só o necessário. Hierarquia não dispensa os princípios da LGPD, e a resposta costuma ser mais simples do que "tudo".' },
        { t: 'Envio a lista completa, mas só para o chefe de gabinete, em pasta restrita, e registro o pedido.', partial: true, fb: 'Restringir o acesso e registrar ajuda bastante, mas sem saber a finalidade você pode estar entregando CPF, salário e conta bancária sem necessidade. Pergunte para quê antes.' },
        { t: 'Recuso: sem pedido formal assinado, não posso enviar nenhum dado pessoal.', fb: 'Dados funcionais circulam legitimamente dentro da Administração quando há finalidade pública. Negar tudo trava o serviço. O caminho é perguntar a finalidade e enviar só o necessário.' },
        { t: 'Envio tudo: o secretário é o gestor máximo da pasta e tem acesso a qualquer dado.', fb: 'O cargo não muda a regra: acesso a dados pessoais depende da finalidade, não da posição na hierarquia (princípio da necessidade, art. 6º, III).' },
      ],
    },
    { s: 'marcos', t: 'Finalidade, adequação e necessidade, até para o gabinete. Vou lembrar disso nas próximas fichas. Bom trabalho!', a: [{ do: 'complete', m: 'formulario-marcos' }, { do: 'codex', id: 'principios' }] },
  ],

  // ───────────── LUCAS ─────────────
  'lucas-classificacao': [
    { s: 'lucas', t: 'Oi! Eu sou o Lucas, o estagiário. Comecei semana passada!' },
    { s: 'lucas', t: 'Todo mundo fala "dado pessoal", "dado sensível"... mas eu confundo tudo. Você me ajuda a separar?', a: [{ do: 'start', m: 'dado-pessoal-lucas' }, { do: 'minigame', id: 'classificacao' }] },
  ],
  'lucas-classificacao-fim': [
    { s: 'lucas', t: 'Agora entendi! Dado sensível pede cuidado redobrado, porque pode levar a discriminação.' },
    { s: 'lucas', t: 'E número agregado, tipo "total de atendimentos", nem é dado pessoal. Anotado!', a: [{ do: 'complete', m: 'dado-pessoal-lucas' }, { do: 'codex', id: 'sensivel' }, { do: 'codex', id: 'agentes' }] },
  ],
  'lucas-phishing': [
    { s: 'lucas', t: 'Ai, ai... Acho que fiz besteira. Chegou um e-mail pedindo para atualizar meu cadastro e... eu cliquei no link.' },
    { s: 'lucas', t: 'Ele pediu meu usuário e minha senha, e eu digitei. Dizia que minha conta seria bloqueada!' },
    { s: 'player', t: 'Calma, Lucas. Vamos olhar esse e-mail juntos e agir rápido.', a: [{ do: 'start', m: 'phishing' }, { do: 'minigame', id: 'phishing' }] },
  ],
  'lucas-phishing-fim': [
    { s: 'lucas', t: 'Já troquei a senha, avisei o Roberto e a Carol e guardei o e-mail como evidência. Que susto!' },
    { s: 'lucas', t: 'Obrigado por não me julgar. Da próxima vez eu desconfio antes de clicar.' },
    { s: 'dica', t: 'Diante de um incidente: agir rápido, avisar, registrar e avaliar o risco. Sem esconder e sem procurar culpados.', a: [{ do: 'complete', m: 'phishing' }, { do: 'codex', id: 'incidente' }] },
  ],

  // ───────────── ROBERTO ─────────────
  'roberto-inicio': [
    { s: 'roberto', t: 'E aí! Roberto, da TI. Se quebrou, eu conserto. Se não quebrou... eu conserto também.' },
    { s: 'roberto', t: 'Quer ver meu sistema de segurança? Uso a mesma senha forte em tudo. Pra não esquecer, deixei anotada ali no monitor!', a: [{ do: 'start', m: 'senha-roberto' }, { do: 'step', m: 'senha-roberto', n: 1 }] },
  ],
  'roberto-aguardando': [{ s: 'roberto', t: 'Pode olhar à vontade. Segurança nível máximo, hein?' }],
  'obj-ti-postit': [
    { s: 'narrador', t: 'Um bilhete amarelo colado no monitor: "admin / Jaboatao@2024". A mesma senha vale para vários sistemas.', a: [{ do: 'start', m: 'senha-roberto' }] },
    {
      s: 'narrador', q: 'postit', t: 'O que você faz?',
      c: [
        { t: 'Retiro o bilhete e peço ao Roberto que troque a senha, já que ela ficou exposta.', ok: true, fb: 'Isso! Retirar o bilhete não basta: quem viu a senha ainda pode usá-la. Senha exposta é senha trocada.' },
        { t: 'Retiro o bilhete e o destruo na fragmentadora.', partial: true, fb: 'Ótimo tirar de vista, mas a senha já ficou exposta por tempo indeterminado. Ela precisa ser trocada.' },
        { t: 'Guardo o bilhete na gaveta da mesa do Roberto, longe da vista.', fb: 'A senha continua anotada e acessível a quem abrir a gaveta. Senha não deve ficar escrita em papel.' },
      ],
    },
    { s: 'narrador', t: 'Bilhete retirado.', a: [{ do: 'flag', k: 'ti-postit' }, { do: 'stepIf', m: 'senha-roberto', n: 2, flags: ['ti-postit'] }] },
  ],
  'roberto-senha-final': [
    { s: 'roberto', t: 'Ei, cadê meu bilhete?! ...Tá bom, tá bom. Entendi o recado.' },
    {
      s: 'roberto', q: 'senhas', t: 'Então me diz: qual é a melhor prática?',
      c: [
        { t: 'Senhas diferentes para cada sistema, num gerenciador de senhas, com autenticação em dois fatores.', ok: true, fb: 'Isso! Se uma senha vazar, as outras continuam protegidas. E o segundo fator barra quem só tem a senha.' },
        { t: 'Senhas diferentes e longas, anotadas num caderno guardado em gaveta trancada.', partial: true, fb: 'Senhas únicas e longas são o caminho, mas papel se perde e pode ser copiado. Um gerenciador de senhas é mais seguro e prático.' },
        { t: 'Uma frase longa e difícil, usada em todos os sistemas.', fb: 'Senha longa é bom, mas, se ela vazar em um sistema, todos caem de uma vez. Use senhas diferentes.' },
      ],
    },
    { s: 'roberto', t: 'Agora, um segredo: o servidor de arquivos anda instável. Toda sexta eu levo uma cópia do backup no meu pen drive pessoal, por garantia. Já salvei o setor duas vezes!' },
    {
      s: 'roberto', q: 'dil-pendrive', t: 'Isso é bom ou ruim?',
      c: [
        { t: 'A intenção é boa, mas o backup precisa ficar em mídia ou nuvem institucional, criptografada e com acesso controlado. Vamos formalizar isso com a chefia.', ok: true, fb: 'Backup é uma medida de segurança essencial, e você não deve simplesmente parar. Mas um pen drive pessoal pode se perder ou ser roubado com dados de todos. A solução é institucionalizar a cópia.' },
        { t: 'Continue, mas criptografe o pen drive e guarde-o num cofre em casa.', partial: true, fb: 'A criptografia reduz muito o risco, mas os dados continuam saindo da Prefeitura numa mídia pessoal, sem controle institucional. É um remendo, não uma solução.' },
        { t: 'Pare hoje mesmo e apague as cópias. Se o servidor cair, a culpa não será sua.', fb: 'Apagar o backup sem colocar outro no lugar deixa os dados vulneráveis à perda, o que também é um incidente de segurança. Disponibilidade também é proteção de dados.' },
        { t: 'Sem problema: o pen drive fica sempre com você, que é da TI.', fb: 'Confiança na pessoa não substitui controle. Pen drives somem em mochilas, carros e ônibus, e aí os dados de todos os servidores vão junto.' },
      ],
    },
    { s: 'roberto', t: 'Vou configurar o gerenciador e o segundo fator hoje mesmo, e levar a proposta de backup institucional para a chefia. E vou ajudar a equipe a fazer o mesmo!', a: [{ do: 'complete', m: 'senha-roberto' }, { do: 'codex', id: 'boas-praticas' }] },
  ],

  // ───────────── PATRÍCIA ─────────────
  'patricia-inicio': [
    { s: 'patricia', t: 'Olá! Patrícia, do RH. Desculpe a bagunça: temos documentos de mais de duzentos servidores aqui.' },
    { s: 'patricia', t: 'Fichas funcionais, atestados, laudos médicos, dados de dependentes... tudo naquele arquivo de aço. Fica aberto porque todo mundo vem pegar alguma coisa.', a: [{ do: 'start', m: 'armario-rh' }, { do: 'step', m: 'armario-rh', n: 1 }] },
  ],
  'patricia-aguardando': [{ s: 'patricia', t: 'O arquivo é aquele no fundo da sala. Fique à vontade.' }],
  'obj-rh-armario': [
    { s: 'narrador', t: 'A gaveta está aberta. Laudos médicos estão misturados às fichas funcionais, e a chave está pendurada na fechadura.', a: [{ do: 'start', m: 'armario-rh' }] },
    {
      s: 'narrador', q: 'armario', t: 'O que você faz?',
      c: [
        { t: 'Separo os laudos médicos em pasta restrita, tranco a gaveta e entrego a chave à Patrícia.', ok: true, fb: 'Laudos médicos são dados sensíveis (saúde). Exigem acesso restrito e controle de quem consulta.' },
        { t: 'Tranco a gaveta e entrego a chave à Patrícia; depois ela organiza os laudos.', partial: true, fb: 'Trancar já resolve a exposição imediata, mas laudos misturados às fichas comuns acabam sendo vistos por quem só precisava da ficha funcional.' },
        { t: 'Sugiro digitalizar tudo e liberar a pasta na rede do RH, para ninguém precisar abrir o arquivo.', fb: 'Digitalizar pode ajudar, mas liberar laudos para todo o setor amplia o acesso a dados sensíveis. O controle de acesso continua indispensável.' },
      ],
    },
    { s: 'narrador', t: 'Arquivo trancado, laudos em pasta restrita.', a: [{ do: 'flag', k: 'rh-armario' }, { do: 'stepIf', m: 'armario-rh', n: 2, flags: ['rh-armario'] }] },
  ],
  'patricia-final': [
    { s: 'patricia', t: 'Você trancou o arquivo e separou os laudos? Bem melhor, confesso.' },
    {
      s: 'patricia', q: 'endereco', t: 'Aproveitando: um colega pediu o endereço de outra servidora para mandar um convite de casamento. Posso passar?',
      c: [
        { t: 'Não. O colega pode pedir o endereço diretamente a ela.', ok: true, fb: 'Isso. O RH guarda o endereço para fins funcionais. Usá-lo para outra finalidade fere o princípio da finalidade, e quem decide compartilhar é a própria servidora.' },
        { t: 'Pergunto à servidora se ela autoriza e, se sim, repasso.', partial: true, fb: 'Respeita a vontade dela, mas coloca o RH como intermediário de um assunto pessoal. É mais simples o colega falar com ela diretamente.' },
        { t: 'Passo, porque o convite é de um colega de trabalho e o motivo é bom.', fb: 'Mesmo com boa intenção, o endereço foi coletado para fins funcionais. Usar para outra finalidade, sem relação com a original, fere o princípio da finalidade.' },
      ],
    },
    { s: 'patricia', t: 'Mais uma: um chefe de setor pediu cópia dos atestados da equipe dele, com o CID, "para entender por que tanta gente está faltando".' },
    {
      s: 'patricia', q: 'dil-cid', t: 'Ele é o chefe imediato. Mando?',
      c: [
        { t: 'Informo só o que ele precisa para gerir: quem esteve afastado e por quanto tempo. O CID fica no RH.', ok: true, fb: 'A chefia precisa saber do afastamento e do período para organizar o trabalho, não do diagnóstico. CID é dado de saúde, portanto sensível. Para entender o absenteísmo, o RH pode fornecer números agregados, sem identificar ninguém.' },
        { t: 'Mostro os atestados a ele aqui no RH, sem entregar cópia.', partial: true, fb: 'Não deixar cópia limita a circulação, mas ele vai ver diagnósticos de que não precisa. Mostrar também é compartilhar. Informe o afastamento e o período, e dados agregados se for preciso.' },
        { t: 'Mando por e-mail para ele, com a observação de que é confidencial.', fb: 'O aviso de confidencialidade não muda o fato: o diagnóstico de cada servidor chegaria a quem não precisa dele. Esse dado sensível fica restrito ao RH e à saúde ocupacional.' },
        { t: 'Mando só os atestados dos servidores que concordarem por escrito.', fb: 'O consentimento dado ao próprio chefe dificilmente é livre, por causa da relação de subordinação. E a gestão não precisa do diagnóstico. Informe afastamento e período.' },
      ],
    },
    { s: 'patricia', t: 'Vou criar um controle de quem acessa as pastas e organizar tudo pelo prazo de guarda. Obrigada!', a: [{ do: 'complete', m: 'armario-rh' }, { do: 'codex', id: 'sensivel' }] },
  ],

  // ───────────── FERNANDA ─────────────
  'fernanda-inicio': [
    { s: 'fernanda', t: 'Bom dia! Trinta e dois anos de Prefeitura, visse? Já vi máquina de escrever, fax, disquete...' },
    { s: 'fernanda', t: 'Mandei imprimir o relatório de frequência dos servidores agora há pouco, mas a impressora fica lá no fundo. Depois eu busco.', a: [{ do: 'start', m: 'impressora-fernanda' }, { do: 'step', m: 'impressora-fernanda', n: 1 }] },
  ],
  'fernanda-aguardando': [{ s: 'fernanda', t: 'A impressora? Fica no canto, perto da janela. Depois eu passo lá.' }],
  'obj-adm-impressora': [
    { s: 'narrador', t: 'Na bandeja há várias folhas esquecidas: o relatório de frequência, com nomes, matrículas e faltas justificadas por motivo de saúde.', a: [{ do: 'start', m: 'impressora-fernanda' }] },
    {
      s: 'narrador', q: 'impressora', t: 'O que você faz?',
      c: [
        { t: 'Recolho os papéis e entrego em mãos à Fernanda.', ok: true, fb: 'Boa! Impressões com dados pessoais não podem ficar esquecidas na bandeja.' },
        { t: 'Recolho os papéis e deixo sobre a mesa da Fernanda.', partial: true, fb: 'Tirou da bandeja, mas sobre a mesa vazia os papéis continuam à vista de quem passa. Melhor entregar em mãos ou guardar.' },
        { t: 'Deixo na impressora: ela disse que já vem buscar.', fb: 'Enquanto isso, qualquer pessoa que passar pode ler, e há informações de saúde ali.' },
      ],
    },
    { s: 'narrador', t: 'Você recolheu o relatório.', a: [{ do: 'flag', k: 'adm-impressora' }, { do: 'item', id: 'relatorio' }, { do: 'stepIf', m: 'impressora-fernanda', n: 2, flags: ['adm-impressora'] }] },
  ],
  'fernanda-final': [
    { s: 'fernanda', t: 'Ah, meu relatório! Obrigada. Sabe, eu reaproveito o verso das folhas velhas como rascunho. Economia!', a: [{ do: 'item', id: 'relatorio', remove: true }] },
    { s: 'narrador', t: 'No verso dos rascunhos há cópias antigas de fichas com CPF e endereço de cidadãos.' },
    {
      s: 'fernanda', q: 'rascunho', t: 'Você acha que tem algum problema nisso?',
      c: [
        { t: 'Rascunho só com papel sem dados pessoais. Documentos com dados vão para a fragmentadora, conforme as regras de descarte.', ok: true, fb: 'Sustentabilidade é ótima, mas não à custa da privacidade. Papel com dados pessoais precisa de descarte seguro.' },
        { t: 'Pode continuar, desde que risque os dados com caneta antes.', partial: true, fb: 'Riscar ajuda pouco: a caneta raramente cobre tudo, e o papel pode ser lido contra a luz. A fragmentadora é o caminho seguro.' },
        { t: 'Pode continuar, desde que os rascunhos não saiam do setor.', fb: 'Dentro do setor também circulam pessoas que não precisam ver esses dados, como colegas, visitantes e prestadores de serviço.' },
      ],
    },
    { s: 'fernanda', t: 'Você tem razão. Hábito antigo é difícil de largar...' },
    { s: 'fernanda', t: 'E o grupo de WhatsApp do setor? A gente manda foto das páginas dos processos lá para agilizar. Tem CPF, endereço, às vezes laudo... Mas é tão prático!' },
    {
      s: 'fernanda', q: 'dil-whatsapp', t: 'O que você me diz?',
      c: [
        { t: 'O grupo pode servir para avisos, mas documentos com dados pessoais devem circular só pelos sistemas e e-mails institucionais.', ok: true, fb: 'Ninguém precisa abandonar o grupo. Mas fotos de processos ficam nos celulares pessoais de todos, na galeria e em backups de nuvem particulares, fora do controle da Prefeitura. O caminho é o canal oficial.' },
        { t: 'Pode mandar, desde que cada um apague as fotos depois de usar.', partial: true, fb: 'Apagar depois reduz o tempo de exposição, mas não há como garantir que todos apaguem, nem das cópias automáticas da galeria e da nuvem. Melhor não enviar por ali.' },
        { t: 'Sem problema, porque o WhatsApp tem criptografia de ponta a ponta.', fb: 'A criptografia protege o caminho, não o destino: a foto fica salva em cada celular, e qualquer membro pode encaminhar. O problema não é o transporte, é o controle.' },
        { t: 'Tudo bem se o grupo tiver só servidores do setor.', fb: 'Mesmo entre colegas, os dados saem dos sistemas oficiais e vão para aparelhos pessoais, que podem ser perdidos, trocados ou invadidos.' },
      ],
    },
    { s: 'fernanda', t: 'Vou propor ao setor: grupo só para recados, processo só pelo sistema. Pronto!' },
    { s: 'fernanda', t: 'Escuta: eu guardo a chave do Arquivo, que está uma bagunça. Toma! Vê se consegue colocar ordem lá.', a: [{ do: 'complete', m: 'impressora-fernanda' }, { do: 'codex', id: 'descarte' }, { do: 'item', id: 'chave-arquivo' }, { do: 'door', id: 'porta-arquivo' }, { do: 'start', m: 'arquivo' }] },
  ],
  'obj-porta-trancada': [
    { s: 'narrador', t: 'A porta do Arquivo está trancada. Quem será que guarda a chave? Talvez alguém com muitos anos de casa.' },
  ],
  'obj-arquivo-caixas': [
    { s: 'narrador', t: 'Caixas abertas e documentos misturados: processos atuais, papéis antigos, até laudos médicos fora do lugar.' },
    { s: 'dica', t: 'No setor público, documentos só podem ser eliminados conforme a tabela de temporalidade e com autorização formal (Lei nº 8.159/1991). Na Prefeitura, essa avaliação passa pela CPAD, a Comissão Permanente de Avaliação de Documentos.', a: [{ do: 'start', m: 'arquivo' }, { do: 'minigame', id: 'arquivo' }] },
  ],
  'obj-arquivo-fim': [
    { s: 'narrador', t: 'Arquivo organizado! Cada documento no lugar certo, com acesso controlado.', a: [{ do: 'flag', k: 'arquivo-caixas' }, { do: 'complete', m: 'arquivo' }, { do: 'codex', id: 'descarte' }] },
  ],

  // ───────────── COPA ─────────────
  'obj-copa-mural': [
    { s: 'narrador', t: 'Mural dos aniversariantes do mês: nome completo, data de nascimento com ano, CPF, endereço e telefone pessoal de cada servidor.' },
    { s: 'player', t: 'Para dar parabéns, ninguém precisa do CPF de ninguém... Vou refazer esse mural.', a: [{ do: 'start', m: 'mural-copa' }, { do: 'minigame', id: 'mural' }] },
  ],
  'obj-copa-mural-fim': [
    { s: 'narrador', t: 'Novo mural afixado: só o nome, o dia e o mês do aniversário e o setor. Quem preferir pode pedir para ficar de fora.', a: [{ do: 'flag', k: 'copa-mural' }, { do: 'complete', m: 'mural-copa' }] },
  ],

  // ───────────── OBJETOS JÁ RESOLVIDOS ─────────────
  'obj-ok-recepcao-tela': [{ s: 'narrador', t: 'O monitor agora fica virado para a atendente e bloqueia sozinho.' }],
  'obj-ok-recepcao-papeis': [{ s: 'narrador', t: 'Balcão limpo. As fichas estão guardadas na gaveta com chave.' }],
  'obj-ok-ti-postit': [{ s: 'narrador', t: 'Nenhuma senha à vista. Ótimo.' }],
  'obj-ok-rh-armario': [{ s: 'narrador', t: 'Arquivo trancado. A chave fica com a Patrícia, e os acessos são registrados.' }],
  'obj-ok-adm-impressora': [{ s: 'narrador', t: 'Bandeja vazia. Nada esquecido por aqui.' }],
  'obj-ok-arquivo-caixas': [{ s: 'narrador', t: 'Caixas etiquetadas e organizadas por prazo de guarda.' }],
  'obj-ok-copa-mural': [{ s: 'narrador', t: '"Feliz aniversário!" Só nome, dia, mês e setor. Bem melhor.' }],
  'obj-cedo': [{ s: 'narrador', t: 'Talvez seja melhor conversar com a Carol primeiro. Ela está na recepção.' }],

  // ───────────── TREINAMENTO FINAL ─────────────
  'helena-final-convite': [
    { s: 'helena', t: '{nome}, olhe ao redor! O escritório mudou completamente.' },
    { s: 'helena', t: 'Telas protegidas, documentos guardados, arquivo organizado e uma equipe muito mais consciente. Que orgulho!' },
    { s: 'helena', t: 'Chegou a hora do nosso grande treinamento. Vou chamar todo mundo para a Sala de Reuniões. Encontro você lá!', a: [{ do: 'start', m: 'treinamento' }, { do: 'step', m: 'treinamento', n: 1 }, { do: 'final', stage: 1 }] },
  ],
  'helena-final-aguardando': [{ s: 'helena', t: 'Estamos reunindo a equipe na Sala de Reuniões. Vamos lá!' }],
  'final-reuniao': [
    { s: 'helena', t: 'Pessoal, obrigada por virem! Hoje é dia de celebrar e de revisar o que aprendemos.' },
    { s: 'carlos', t: 'Planilha mestre nunca mais vai para o "todos@"! Prometo!' },
    { s: 'fernanda', t: 'E rascunho agora só com papel sem dados pessoais. Até eu aprendi coisa nova!' },
    { s: 'roberto', t: 'Gerenciador de senhas e dois fatores ativados para a equipe toda.' },
    { s: 'juliana', t: 'E se der errado, a gente avisa na hora: encarregado.lgpd@jaboatao.pe.gov.br!' },
    { s: 'helena', t: 'Agora, um desafio final para {nome}: seis perguntas rápidas. A equipe toda está torcendo!', a: [{ do: 'minigame', id: 'quizFinal' }] },
  ],
  'final-celebracao': [
    { s: 'helena', t: 'Parabéns! Você ajudou a tornar a Prefeitura do Jaboatão dos Guararapes uma referência em proteção de dados.' },
    { s: 'helena', t: 'Lembrem-se: proteger dados pessoais é cuidar das pessoas por trás de cada informação.', a: [{ do: 'final', stage: 3 }] },
  ],
};

/** Dicas da Carol conforme o progresso. */
export const HELENA_HINTS: Record<string, string> = {
  'balcao-recepcao': 'Comece pela recepção. Observe o que o público da sala de espera consegue ver no balcão.',
  'pedido-titular': 'O Seu Antônio está na sala de espera desde cedo. Ouça o que ele precisa.',
  'lai-transparencia': 'A Juliana recebeu um pedido de acesso à informação. Lembre-se: a LGPD convive com a transparência.',
  'planilha-carlos': 'O Carlos anda muito apressado com uma planilha. Vale a pena conferir.',
  'formulario-marcos': 'O Marcos está criando uma ficha de inscrição. Pense na finalidade de cada campo.',
  'dado-pessoal-lucas': 'O Lucas está cheio de dúvidas sobre tipos de dados. Ele aprende rápido!',
  'senha-roberto': 'Passe na Sala de Tecnologia. O Roberto quer mostrar o "sistema de segurança" dele.',
  phishing: 'O Lucas parece preocupado com um e-mail que recebeu.',
  'reportar-incidente': 'A Juliana parece aflita no balcão. Algo deu errado com um e-mail.',
  'armario-rh': 'No RH há muitos documentos sensíveis. Veja como eles estão guardados.',
  'impressora-fernanda': 'A Fernanda esqueceu algo na impressora. Converse com ela.',
  arquivo: 'Com a chave do Arquivo em mãos, organize as caixas que estão lá.',
  'mural-copa': 'Já reparou no mural da copa?',
};
