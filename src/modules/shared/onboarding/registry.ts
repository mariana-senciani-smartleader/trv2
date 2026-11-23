import type { OnboardingStepDef } from './types';
import WelcomeStep from './steps/welcome';
import YourPhotoStep from './steps/your-photo';
import MissionVisionValuesStep from './steps/mission-vision-values';
import MeetTheCeoStep from './steps/meet-the-ceo';
import MeetTheTeamStep from './steps/meet-the-team';
import DocumentsStep from './steps/documents';
import DigitalSignatureStep from './steps/digital-signature';
import TermsOfAcceptanceStep from './steps/terms-of-acceptance';
import PersonalFieldsStep from './steps/personal-fields';
import ProfileComplementStep from './steps/profile-complement';
import PersonalitySnapshotStep from './steps/personality-snapshot';
import CommunicationStyleStep from './steps/communication-style';
import PsychosocialPulseStep from './steps/psychosocial-pulse';
import AccessInstructionsStep from './steps/access-instructions';
import WrapUpStep from './steps/wrap-up';

export const CANONICAL_STEPS: OnboardingStepDef[] = [
  {
    id: 'welcome',
    kind: 'data-form',
    category: 'canonical-required',
    defaultContent: {
      title: 'Boas-vindas à *Smartleader*',
      body:
        'Oi, {{name}} · que bom ter você aqui. Os próximos minutos são pra te apresentar a empresa, conhecer um pouco de você e deixar tudo pronto pro seu primeiro dia oficial. A ideia é que ao fim você se sinta em casa, sabendo onde encontrar o que precisar e com quem contar.\n\nA gente desenhou esse fluxo com calma · ele mistura papelada necessária com momentos pra você ir absorvendo nossa cultura, conhecendo o time e refletindo sobre o que te traz aqui. Não tem cronômetro, não tem pegadinha · é só um caminho pra começar bem.\n\nFique à vontade · pode pausar a qualquer momento, retomamos de onde parou.',
    },
    Component: WelcomeStep,
    canSkip: false,
  },
  {
    id: 'your-photo',
    kind: 'document-upload',
    category: 'canonical-required',
    defaultContent: {
      title: 'Vamos começar com a *sua foto*',
      body:
        'Uma foto sua deixa o time mais perto desde o primeiro dia. Quando alguém te procurar no app, vai encontrar você · com nome, cara e cargo · e essa pequena coisa muda muito a sensação de pertencer.\n\nPode tirar agora pela câmera do dispositivo ou enviar uma que você já tenha guardada. Você atualiza quando quiser pelo seu perfil.\n\nDica · luz natural, fundo tranquilo e um sorriso fácil.',
    },
    Component: YourPhotoStep as OnboardingStepDef['Component'],
    canSkip: false,
  },
  {
    id: 'mission-vision-values',
    kind: 'media-acknowledge',
    category: 'canonical-required',
    defaultContent: {
      title: 'O que *nos move*',
      body:
        'Antes de qualquer entrega, qualquer reunião ou qualquer decisão, tem uma base que sustenta o jeito Smartleader de trabalhar. É missão, visão e valores · mas mais do que isso, é o filtro que a gente usa pra dizer sim e não.\n\nLeia com calma. Você vai voltar nessas palavras várias vezes ao longo da jornada, e elas só fazem sentido se forem suas também.\n\nQuando algo te parecer fora do lugar, lembra que esses pontos existem pra você lembrar a gente.',
    },
    Component: MissionVisionValuesStep,
    canSkip: false,
  },
  {
    id: 'meet-the-ceo',
    kind: 'media-acknowledge',
    category: 'canonical-optional',
    defaultContent: {
      title: 'Uma palavra de *quem lidera*',
      body:
        'Em algumas empresas você só conhece o CEO em foto no site institucional. Aqui a gente faz questão de começar diferente · uma mensagem curta, direta, com o tom que você vai sentir no dia a dia.\n\nNão é roteiro corporativo, é o jeito que a liderança fala com o time. Leia como conversa, não como discurso.\n\nDepois você ainda vai conversar com sua liderança direta nos primeiros dias.',
    },
    Component: MeetTheCeoStep,
    canSkip: true,
  },
  {
    id: 'meet-the-team',
    kind: 'team-roster',
    category: 'canonical-optional',
    defaultContent: {
      title: '*Conheça* o time',
      body:
        'Algumas pessoas que vão estar perto de você nas primeiras semanas. Cada uma com um papel claro · você vai cruzar com elas em reuniões, no Slack, talvez no café.\n\nNão precisa decorar nomes agora · você vai saber quem é cada uma naturalmente. A ideia é começar com algumas caras conhecidas pra que o primeiro dia tenha menos estranheza.\n\nDá uma olhada · a gente fez questão de mostrar o time real.',
    },
    Component: MeetTheTeamStep,
    canSkip: true,
  },
  {
    id: 'documents',
    kind: 'document-upload',
    category: 'canonical-required',
    defaultContent: {
      title: 'Seus *documentos*',
      body:
        'Pra deixar a admissão pronta e legal, precisamos de três documentos básicos. É a parte burocrática que ninguém ama, mas a gente tenta deixar o mais leve possível · upload simples, sem formulários intermináveis.\n\nTudo fica guardado com criptografia e o acesso é restrito ao RH · ninguém do seu time vai ver. Você também pode revisar e atualizar a qualquer momento pelo seu perfil.\n\nAceitamos PDF, JPG ou PNG · até 10 MB cada arquivo.',
    },
    Component: DocumentsStep as OnboardingStepDef['Component'],
    canSkip: false,
  },
  {
    id: 'digital-signature',
    kind: 'digital-signature',
    category: 'canonical-required',
    defaultContent: {
      title: 'Sua *assinatura*',
      body:
        'Sua marca pessoal vai estar nos documentos internos da admissão. Pode ser exatamente como você assina no papel · ou uma versão simplificada, se for mais confortável no toque ou no mouse.\n\nNão precisa ficar perfeito de primeira · tem botão de limpar pra você refazer quantas vezes precisar. O importante é que seja você de verdade ali.\n\nEsta é uma assinatura pra fins internos · contrato formal vem por canal próprio.',
    },
    Component: DigitalSignatureStep as OnboardingStepDef['Component'],
    canSkip: false,
  },
  {
    id: 'terms-of-acceptance',
    kind: 'terms-acknowledge',
    category: 'canonical-required',
    defaultContent: {
      title: 'Termos de *aceite*',
      body:
        'Antes de seguir, três pontos importantes pra deixar tudo transparente entre você e a empresa. São políticas que protegem todo mundo · LGPD pra seus dados, código de conduta pra convivência e a lei antiassédio.\n\nLeia o resumo de cada uma · escrevemos do jeito mais direto possível, sem juridiquês. Depois você concorda em três cliques se estiver de acordo.\n\nO texto completo de cada política fica disponível no seu perfil.',
    },
    Component: TermsOfAcceptanceStep as OnboardingStepDef['Component'],
    canSkip: false,
  },
  {
    id: 'personal-fields',
    kind: 'personal-fields',
    category: 'canonical-optional',
    defaultContent: {
      title: 'Conta um pouco *sobre você*',
      body:
        'Esta etapa coleta dados pessoais e profissionais pra o time te conhecer melhor · estado civil, escolaridade, data de nascimento, formação, experiências, idiomas, certificações, projetos, voluntariado e artigos publicados.\n\nVocê pode pular se preferir e voltar depois · os campos ficam no seu perfil e podem ser editados a qualquer momento.',
    },
    Component: PersonalFieldsStep as OnboardingStepDef['Component'],
    canSkip: true,
  },
  {
    /* Campos personalizados da empresa (Setup > Campos Personalizados) que o
       colaborador pode editar · para ele, é a continuação de "Sobre você". Sem
       campo editável, a etapa sai do fluxo (buildFlowFromProcess). */
    id: 'profile-complement',
    kind: 'custom-fields',
    category: 'canonical-required',
    defaultContent: {
      title: 'Mais um pouco *sobre você*',
      body:
        'Algumas informações que a empresa pede para completar o seu cadastro. Os campos marcados com asterisco são obrigatórios para seguir.\n\nTudo fica no seu perfil e pode ser revisado depois.',
    },
    Component: ProfileComplementStep as OnboardingStepDef['Component'],
    canSkip: false,
  },
  {
    id: 'personality-snapshot',
    kind: 'likert-assessment',
    category: 'canonical-optional',
    defaultContent: {
      title: 'Uma *fotografia* de você',
      body:
        'Dez frases curtas pra você se descrever do jeito que se enxerga hoje. É baseado no Big Five, um dos modelos de personalidade mais estudados pela psicologia · não é teste pra rotular, é ponto de partida pra conversas com sua liderança.\n\nResponda o quanto cada frase combina com você agora · sem pensar muito. Não tem resposta certa, não tem nota, não tem perfil bom ou ruim · só você.\n\nO resultado aparece no final · só pra você e sua liderança verem.',
    },
    Component: PersonalitySnapshotStep as OnboardingStepDef['Component'],
    canSkip: true,
  },
  {
    id: 'communication-style',
    kind: 'scenario-quiz',
    category: 'canonical-optional',
    defaultContent: {
      title: 'Como você costuma *se comunicar*',
      body:
        'Estilo de comunicação não é destino · é hábito. Mas saber o seu ajuda você a se comunicar melhor com gente que tem estilo diferente, e ajuda sua liderança a calibrar como passa feedback e pede coisas pra você.\n\nSeis situações cotidianas · escolha a alternativa mais próxima do que você faz hoje, não do que você acha que deveria fazer. Honestidade aqui vale mais do que estilo "certo".\n\nO resultado vai aparecer no final · curto e prático.',
    },
    Component: CommunicationStyleStep as OnboardingStepDef['Component'],
    canSkip: true,
  },
  {
    id: 'psychosocial-pulse',
    kind: 'psychosocial-survey',
    category: 'canonical-optional',
    defaultContent: {
      title: 'Como você *está agora*',
      body:
        'A NR-1 (norma regulamentadora do Ministério do Trabalho) pede que empresas cuidem do bem-estar psicossocial · carga de trabalho, autonomia, suporte da liderança, reconhecimento, segurança pra falar. Esse pulso é o ponto de partida pra agir antes que algo aperte demais.\n\nCinco perguntas curtas, baseadas em experiências do seu emprego atual ou anterior. Suas respostas ficam confidenciais · só o RH vê resultados individuais, e sempre de forma anônima pra análises de equipe.\n\nSeja honesto · esse sinal é o que move melhorias reais.',
    },
    Component: PsychosocialPulseStep as OnboardingStepDef['Component'],
    canSkip: true,
    dataVisibility: 'rh-only',
  },
  {
    id: 'access-instructions',
    kind: 'access-info',
    category: 'canonical-optional',
    defaultContent: {
      title: 'Tudo pronto · seus *acessos*',
      body:
        'Estes são os principais caminhos que você vai usar no dia a dia · e-mail, comunicação interna, app da Smartleader, wiki e canal de suporte. A maior parte usa o mesmo login do seu e-mail corporativo, então a curva de aprendizado é zero.\n\nSalve tudo nos favoritos do navegador agora · vai economizar muitos cliques nos próximos dias. Se algum acesso ainda não estiver ativo, a TI já foi notificada e libera nas próximas horas.\n\nNão travou? Carolina Lima no Slack ou pessoas@smartleader.com.br.',
    },
    Component: AccessInstructionsStep,
    canSkip: true,
  },
  {
    id: 'wrap-up',
    kind: 'media-acknowledge',
    category: 'canonical-required',
    defaultContent: {
      title: '',
      body: '',
    },
    Component: WrapUpStep,
    canSkip: false,
  },
];
