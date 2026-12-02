// Guia LGPD — fichas educativas desbloqueadas ao longo do jogo.
// Textos escritos em linguagem simples, com a referência legal correspondente.

export interface CodexEntry {
  id: string;
  title: string;
  icon: string;
  ref: string;
  body: string[];
}

export const CODEX: CodexEntry[] = [
  {
    id: 'lgpd', title: 'O que é a LGPD', icon: '⚖️', ref: 'Lei nº 13.709/2018, arts. 1º e 3º',
    body: [
      'A Lei Geral de Proteção de Dados Pessoais define regras para o uso de informações sobre pessoas, no papel ou no computador.',
      'Ela vale para empresas e também para órgãos e entidades públicas, em todas as esferas.',
      'O objetivo é proteger a liberdade, a privacidade e o livre desenvolvimento de cada pessoa.',
    ],
  },
  {
    id: 'dado-pessoal', title: 'Dado pessoal', icon: '🪪', ref: 'Art. 5º, I e III',
    body: [
      'Dado pessoal é qualquer informação relacionada a uma pessoa identificada ou que possa ser identificada.',
      'Exemplos: nome, CPF, matrícula, endereço, telefone, e-mail, placa de veículo, foto.',
      'Dado anonimizado é aquele que não permite mais identificar a pessoa por meios razoáveis. Números agregados, como "total de atendimentos do mês", não são dados pessoais.',
    ],
  },
  {
    id: 'sensivel', title: 'Dado pessoal sensível', icon: '🛡️', ref: 'Arts. 5º, II, e 11',
    body: [
      'São dados que podem gerar discriminação: origem racial ou étnica, convicção religiosa, opinião política, filiação a sindicato ou a organização religiosa, filosófica ou política, dados de saúde ou vida sexual, dados genéticos ou biométricos.',
      'Eles seguem regras mais rígidas e exigem cuidado redobrado: acesso restrito, armazenamento seguro e uso apenas quando realmente necessário.',
      'No escritório: laudos e atestados médicos, biometria do ponto eletrônico e filiação sindical são exemplos comuns.',
    ],
  },
  {
    id: 'agentes', title: 'Quem é quem', icon: '👥', ref: 'Art. 5º, V a X',
    body: [
      'Titular: a pessoa a quem os dados se referem (o cidadão, o servidor).',
      'Controlador: quem decide sobre o tratamento dos dados. No setor público, é o órgão ou a entidade.',
      'Operador: quem trata dados em nome do controlador (por exemplo, uma empresa contratada).',
      'Tratamento: qualquer operação com dados — coletar, consultar, armazenar, compartilhar, imprimir, eliminar.',
    ],
  },
  {
    id: 'encarregado', title: 'Encarregado de dados', icon: '🧭', ref: 'Arts. 23, III, e 41',
    body: [
      'O encarregado é o canal de comunicação entre a instituição, os titulares e a ANPD (Autoridade Nacional de Proteção de Dados).',
      'Ele recebe reclamações e pedidos dos titulares, orienta servidores sobre boas práticas e atende às comunicações da ANPD.',
      'Os órgãos públicos devem indicar um encarregado e divulgar seu contato de forma clara.',
    ],
  },
  {
    id: 'jaboatao', title: 'LGPD na Prefeitura do Jaboatão', icon: '📍', ref: 'Decreto Municipal nº 79/2023, alterado pelo Decreto nº 129/2025',
    body: [
      'A Política Municipal de Proteção de Dados Pessoais foi instituída pelo Decreto nº 79, de 29 de maio de 2023, e alterada pelo Decreto nº 129, de 28 de maio de 2025.',
      'O tratamento de dados pela Prefeitura deve observar a boa-fé e atender à finalidade pública, na persecução do interesse público.',
      'Cada órgão ou entidade da Prefeitura indica um encarregado setorial, que funciona como canal entre o encarregado governamental e o operador.',
      'Pedidos e manifestações dos cidadãos chegam pela Ouvidoria Geral do Município (ouvidoria.jaboatao.pe.gov.br). Confira sempre os canais atualizados no site oficial.',
      'Incidentes com dados pessoais e dúvidas internas sobre a LGPD: encarregado.lgpd@jaboatao.pe.gov.br.',
    ],
  },
  {
    id: 'principios', title: 'Princípios da LGPD', icon: '📐', ref: 'Art. 6º',
    body: [
      'Finalidade: usar os dados para propósitos legítimos, específicos e informados.',
      'Adequação: o uso deve combinar com a finalidade informada.',
      'Necessidade: coletar e usar só o mínimo necessário.',
      'Livre acesso, qualidade dos dados e transparência: o titular pode consultar seus dados, que devem estar corretos, e saber como são usados.',
      'Segurança e prevenção: proteger os dados e evitar danos antes que aconteçam.',
      'Não discriminação e responsabilização: nunca usar dados para discriminar e conseguir demonstrar que as regras são cumpridas.',
    ],
  },
  {
    id: 'direitos', title: 'Direitos do titular', icon: '🙋', ref: 'Art. 18',
    body: [
      'Confirmar se a instituição trata seus dados e ter acesso a eles.',
      'Corrigir dados incompletos, inexatos ou desatualizados.',
      'Pedir anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos.',
      'Saber com quem seus dados foram compartilhados, entre outros direitos.',
      'Antes de atender, confirme a identidade de quem pede e registre o pedido no canal oficial.',
    ],
  },
  {
    id: 'poder-publico', title: 'LGPD no poder público', icon: '🏛️', ref: 'Art. 23',
    body: [
      'Órgãos públicos tratam dados para cumprir sua finalidade pública e executar suas competências legais.',
      'Devem informar, de forma clara e acessível (de preferência em seus sites), em que situações tratam dados pessoais.',
      'Os prazos e procedimentos para atender os titulares seguem a legislação específica, como a Lei de Acesso à Informação, a Lei do Habeas Data e a Lei do Processo Administrativo (art. 23, §3º).',
    ],
  },
  {
    id: 'lai', title: 'LGPD e Lei de Acesso à Informação', icon: '🔎', ref: 'Lei nº 12.527/2011, art. 31',
    body: [
      'A LGPD não acabou com a transparência: as duas leis convivem.',
      'Informações de interesse público continuam públicas. O STF reconheceu como legítima a divulgação do nome e da remuneração de servidores.',
      'Já informações pessoais como endereço, telefone e dados familiares têm acesso restrito.',
      'No Jaboatão, o acesso à informação é regulamentado pela Lei Municipal nº 853/2013 e pelo Decreto nº 63/2018, e as informações ficam no Portal da Transparência do município.',
    ],
  },
  {
    id: 'seguranca', title: 'Segurança da informação', icon: '🔒', ref: 'Art. 46',
    body: [
      'A instituição deve adotar medidas técnicas e administrativas para proteger os dados contra acessos não autorizados, perdas e vazamentos.',
      'Exemplos simples: bloquear a tela ao se ausentar, posicionar monitores longe do público, controlar quem acessa armários e sistemas.',
    ],
  },
  {
    id: 'mesa-limpa', title: 'Mesa limpa e tela limpa', icon: '🗂️', ref: 'Boa prática (art. 46)',
    body: [
      'Ao sair da mesa, guarde documentos com dados pessoais em gavetas ou armários fechados.',
      'Recolha logo suas impressões. Não deixe papéis esquecidos na impressora.',
      'Bloqueie o computador com Windows + L (ou Ctrl + Cmd + Q no Mac).',
    ],
  },
  {
    id: 'compartilhamento', title: 'Compartilhar com responsabilidade', icon: '📤', ref: 'Art. 6º, I e III',
    body: [
      'Antes de enviar um arquivo, pergunte: quem precisa receber? Para quê? Quais dados são realmente necessários?',
      'Prefira pastas com acesso restrito a anexos enviados para listas grandes.',
      'Retire colunas desnecessárias (CPF, conta bancária, endereço) quando elas não servem para a finalidade.',
    ],
  },
  {
    id: 'boas-praticas', title: 'Senhas e acessos', icon: '🔑', ref: 'Boa prática (art. 46)',
    body: [
      'Use senhas diferentes para cada sistema e guarde-as em um gerenciador de senhas.',
      'Ative a autenticação em dois fatores sempre que possível.',
      'Nunca anote senhas em post-its nem as compartilhe com colegas.',
    ],
  },
  {
    id: 'incidente', title: 'Incidentes de segurança', icon: '🚨', ref: 'Art. 48 e Resolução CD/ANPD nº 15/2024',
    body: [
      'Incidente é qualquer evento que comprometa a confidencialidade, a integridade ou a disponibilidade de dados pessoais — não só vazamentos.',
      'Ao suspeitar de um incidente: avise imediatamente a TI e o encarregado, preserve as evidências e registre o ocorrido. Na Prefeitura do Jaboatão, o canal é encarregado.lgpd@jaboatao.pe.gov.br.',
      'E-mail enviado à pessoa errada, pen drive perdido, papel esquecido e senha vazada também são incidentes. Comunique o que aconteceu, quando, quais dados, quantas pessoas e o que já foi feito, sem anexar os dados de novo.',
      'Se houver risco ou dano relevante aos titulares, o controlador deve comunicar a ANPD e os titulares em até 3 dias úteis.',
      'Desconfie de mensagens urgentes que pedem senha ou trazem links estranhos (phishing).',
    ],
  },
  {
    id: 'descarte', title: 'Guarda e descarte de documentos', icon: '🗑️', ref: 'Arts. 15 e 16; Lei nº 8.159/1991',
    body: [
      'Dados devem ser eliminados quando a finalidade termina, exceto quando a lei exige que sejam guardados.',
      'No setor público, a eliminação de documentos segue a tabela de temporalidade e depende de autorização formal (Lei de Arquivos).',
      'Na Prefeitura do Jaboatão, a avaliação de documentos é feita pela Comissão Permanente de Avaliação de Documentos (CPAD).',
      'Papel com dados pessoais nunca vai para o lixo comum nem vira rascunho: use a fragmentadora.',
    ],
  },
];

export const codexById = (id: string) => CODEX.find((c) => c.id === id);
