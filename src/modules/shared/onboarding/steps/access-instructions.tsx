import { Mail, MessageCircle, KeyRound, BookOpen, LifeBuoy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import styles from './access-instructions.module.css';

interface AccessItem {
  icon: LucideIcon;
  title: string;
  desc: string;
  link?: string;
  linkLabel?: string;
}

const ACCESSES: AccessItem[] = [
  {
    icon: Mail,
    title: 'E-mail corporativo',
    desc: 'Cadastrado no formato seunome@smartleader.com.br · login pelo Google Workspace.',
    link: 'https://mail.google.com',
    linkLabel: 'Abrir Gmail',
  },
  {
    icon: MessageCircle,
    title: 'Slack',
    desc: 'Nosso canal principal de comunicação · use #boas-vindas pra se apresentar.',
    link: 'https://smartleader.slack.com',
    linkLabel: 'Acessar',
  },
  {
    icon: KeyRound,
    title: 'Smartleader App',
    desc: 'Use o mesmo login do e-mail · acesso a metas, feedback, PDI e Jornada.',
    link: 'https://app.smartleader.com.br',
    linkLabel: 'Entrar',
  },
  {
    icon: BookOpen,
    title: 'Wiki interna',
    desc: 'Tudo que você precisa saber sobre processos, benefícios e cultura · Notion.',
    link: 'https://smartleader.notion.site',
    linkLabel: 'Abrir',
  },
  {
    icon: LifeBuoy,
    title: 'Suporte e dúvidas',
    desc: 'Travou em algum passo? Chama pessoas@smartleader.com.br ou Carolina Lima no Slack.',
  },
];

export default function AccessInstructionsStep(props: OnboardingStepProps) {
  return (
    <StepFrame
      stepNumber={12}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={() => props.onComplete()}
      onSkip={props.onSkip}
      canSkip={Boolean(props.onSkip)}
      continueLabel="Continuar"
    >
      <ul className={styles.list}>
        {ACCESSES.map((a) => (
          <li key={a.title} className={styles.item}>
            <div className={styles.itemIcon}>
              <a.icon size={20} strokeWidth={2} />
            </div>
            <div className={styles.itemLabel}>
              <span className={styles.itemTitle}>{a.title}</span>
              <span className={styles.itemDesc}>{a.desc}</span>
            </div>
            {a.link && (
              <a className={styles.itemLink} href={a.link} target="_blank" rel="noreferrer">
                {a.linkLabel ?? 'Acessar'}
              </a>
            )}
          </li>
        ))}
      </ul>
    </StepFrame>
  );
}
