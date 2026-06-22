/* Templates de email de notificação (mocados · Figma 129-15721 / 130-16367) ·
   escolhidos + previsualizados no modal "Selecionar template". O `email` é o
   conteúdo do preview (header da marca e footer são compartilhados no
   EmailPreview). Phase futura pluga templates + emails reais. */

export interface NotificationTemplate {
  id: string;
  name: string;
  /** Conteúdo do preview · assunto + parágrafos do corpo (linhas com URL
     renderizam como link). Header (marca) + footer são compartilhados. */
  email: { subject: string; body: string[] };
}

export const NOTIFICATION_TEMPLATES: NotificationTemplate[] = [
  {
    id: 'proxima-etapa',
    name: 'Email de próxima etapa',
    email: {
      subject: 'Convite para entrevista para a vaga de {Nome da Vaga}',
      body: [
        'Olá {Nome do candidato},',
        'Ficamos felizes em informar que você foi selecionado(a) para uma entrevista referente à vaga de {Nome da Vaga}.',
        'A entrevista será uma ótima oportunidade para conhecermos mais sobre você e para que você saiba mais sobre nossa empresa e cultura.',
        'Clique no link abaixo para acessar',
        'https://meet.google.com/kss-dsa-asd',
        'Caso precise reagendar ou tenha alguma dúvida, por favor, entre em contato conosco.',
        'Atenciosamente,',
        'Nome Admin',
        'Smartleader',
      ],
    },
  },
  {
    id: 'aprovado',
    name: 'Email de aprovado',
    email: {
      subject: 'Você foi aprovado(a) na vaga de {Nome da Vaga}!',
      body: [
        'Olá {Nome do candidato},',
        'É com grande alegria que informamos que você foi aprovado(a) no processo seletivo para a vaga de {Nome da Vaga}.',
        'Em breve nossa equipe entrará em contato com os próximos passos para a sua contratação.',
        'Estamos muito felizes em ter você no time!',
        'Atenciosamente,',
        'Nome Admin',
        'Smartleader',
      ],
    },
  },
  {
    id: 'reprovado',
    name: 'Email de reprovado',
    email: {
      subject: 'Atualização sobre o processo seletivo da vaga de {Nome da Vaga}',
      body: [
        'Olá {Nome do candidato},',
        'Agradecemos a sua participação no processo seletivo para a vaga de {Nome da Vaga}.',
        'Após uma análise cuidadosa, decidimos seguir com outros candidatos neste momento. Seu perfil ficará em nosso banco de talentos para futuras oportunidades.',
        'Desejamos muito sucesso na sua jornada profissional.',
        'Atenciosamente,',
        'Nome Admin',
        'Smartleader',
      ],
    },
  },
  {
    id: 'boas-vindas',
    name: 'Email de boas vindas',
    email: {
      subject: 'Recebemos a sua candidatura para a vaga de {Nome da Vaga}',
      body: [
        'Olá {Nome do candidato},',
        'Recebemos a sua candidatura para a vaga de {Nome da Vaga} e ficamos felizes com o seu interesse.',
        'Em breve avaliaremos o seu perfil e retornaremos com os próximos passos do processo seletivo.',
        'Fique de olho no seu email!',
        'Atenciosamente,',
        'Nome Admin',
        'Smartleader',
      ],
    },
  },
  {
    id: 'oferta',
    name: 'Email de oferta',
    email: {
      subject: 'Proposta para a vaga de {Nome da Vaga}',
      body: [
        'Olá {Nome do candidato},',
        'Temos o prazer de apresentar a nossa proposta para que você faça parte do nosso time na vaga de {Nome da Vaga}.',
        'Clique no link abaixo para visualizar os detalhes da oferta',
        'https://smartleader.com/oferta/exemplo',
        'Qualquer dúvida, estamos à disposição para conversar.',
        'Atenciosamente,',
        'Nome Admin',
        'Smartleader',
      ],
    },
  },
  {
    id: 'aprovado-2',
    name: 'Email de aprovado 2',
    email: {
      subject: 'Próximos passos da sua contratação · {Nome da Vaga}',
      body: [
        'Olá {Nome do candidato},',
        'Que ótima notícia! Seguimos com a sua contratação para a vaga de {Nome da Vaga}.',
        'Para darmos andamento, precisamos de alguns documentos. Clique no link abaixo para enviá-los',
        'https://smartleader.com/documentos/exemplo',
        'Seja muito bem-vindo(a) ao time!',
        'Atenciosamente,',
        'Nome Admin',
        'Smartleader',
      ],
    },
  },
];

export function getNotificationTemplateName(
  id: string | null | undefined,
): string | undefined {
  if (!id) return undefined;
  return NOTIFICATION_TEMPLATES.find((t) => t.id === id)?.name;
}
