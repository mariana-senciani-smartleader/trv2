import { Avatar, Button, HelpIcon, Icon, ProgressBar } from '@smartleader/ui';
import type { IconName } from '@smartleader/ui';
import type { Employee, EmployeeProgress } from '../data/mockEmployees';
import { initialsOf } from '../data/mockEmployees';
import GaugeMeter from './GaugeMeter';
import StarRating from './StarRating';
import styles from './EmployeeCard.module.css';

export interface EmployeeCardProps {
  employee: Employee;
  /** Rótulo da ordenação vigente · o legado repete em todo card. */
  sortLabel: string;
  onOpen: (employee: Employee) => void;
  /** Atalho pra uma trilha do colaborador · `pdi` ou `training`. */
  onOpenTrack: (employee: Employee, track: 'pdi' | 'training') => void;
  /** Atalho pra um dos contadores de gestão contínua. */
  onOpenFeedback: (employee: Employee, key: FeedbackKey) => void;
  onImpersonate: (employee: Employee) => void;
}

export type FeedbackKey = keyof Employee['feedback'];

/** Contagem sempre com dois dígitos · "2" vira "02", como no legado. */
function formatCount(value: number): string {
  return String(value).padStart(2, '0');
}

/** Nota com 2 decimais e vírgula · "6.14" vira "6,14". */
function formatDecimal(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

/** "1 de 10". */
function formatProgress({ done, total }: EmployeeProgress): string {
  return `${done} de ${total}`;
}

interface FeedbackTile {
  key: FeedbackKey;
  /** Nome por extenso, como no produto legado. */
  label: string;
  icon: IconName;
  tone: string;
}

/* Os quatro contadores de gestão contínua · mesma ordem, mesmos nomes e
   mesmos ícones do produto legado, só que na paleta do DS em vez de PNGs
   coloridos. Os nomes vêm por extenso: encurtar pra "Melhoria" economizava
   uma linha, mas quem lê o card precisa saber que são feedbacks. */
const FEEDBACK_TILES: readonly FeedbackTile[] = [
  { key: 'improvement', label: 'Feedback de Melhoria', icon: 'rocket-01', tone: 'error' },
  { key: 'favorable', label: 'Feedback Favorável', icon: 'thumbs-up', tone: 'success' },
  { key: 'special', label: 'Feedback Especial', icon: 'gift-01', tone: 'blue' },
  { key: 'express', label: 'Avaliação Expressa', icon: 'lightning-01', tone: 'warning' },
];

interface Track {
  key: 'pdi' | 'training';
  label: string;
  /** Verbo do `aria-label` · "Abrir PDI de Fulano". */
  action: string;
  icon: IconName;
}

/* As duas trilhas do colaborador · cada uma é um módulo próprio do sistema. */
const TRACKS: readonly Track[] = [
  { key: 'pdi', label: 'PDI', action: 'Abrir PDI', icon: 'check-square' },
  {
    key: 'training',
    label: 'Treinamento',
    action: 'Abrir treinamentos',
    icon: 'graduation-hat-01',
  },
];

/**
 * Card do colaborador na tela de Equipe.
 *
 * Redesenho do card legado sobre o DS 4.0 · mesmas informações, mesmos
 * controles e os mesmos três medidores. O que mudou é como a informação se
 * organiza: a identidade domina o topo, os medidores ficam numa faixa cinza
 * que os separa do resto, e as trilhas e os contadores viram atalhos.
 *
 * **O card não é um botão só.** Ele tem sete destinos diferentes (perfil, PDI,
 * treinamento, quatro contadores e impersonar), e botão não aninha em botão ·
 * é HTML inválido e o navegador desmonta a árvore. Então quem abre o perfil é
 * o bloco de identidade, e cada atalho é o seu próprio botão.
 */
export function EmployeeCard({
  employee,
  sortLabel,
  onOpen,
  onOpenTrack,
  onOpenFeedback,
  onImpersonate,
}: EmployeeCardProps) {
  return (
    <article className={styles.card}>
      {/* Identidade · o alvo de "abrir o perfil". */}
      <button
        type="button"
        className={styles.identityAction}
        onClick={() => onOpen(employee)}
        aria-label={`Abrir perfil de ${employee.name}`}
      >
        <span className={styles.top}>
          <span className={styles.meta}>
            <span className={styles.metaLabel}>Ordenação</span>
            <span className={styles.metaValue}>{sortLabel}</span>
          </span>

          {/* Coluna do meio com largura própria · as duas laterais crescem
              igual, então a foto cai no centro exato do card, e não no
              centro do espaço que sobrou. */}
          <span className={styles.avatarSlot}>
            <Avatar
              size="2xl"
              src={employee.avatarUrl}
              initials={initialsOf(employee.name)}
              color={employee.avatarColor}
              alt={employee.name}
            />
          </span>

          <span className={`${styles.meta} ${styles.metaEnd}`}>
            <span className={styles.metaLabel}>Pontos</span>
            <span className={styles.metaValue}>{employee.points}</span>
          </span>
        </span>

        {/* Cargo e setor em linhas próprias, sempre duas · juntos numa linha só
            eles quebravam em lugares diferentes conforme o comprimento, e aí
            a faixa dos medidores começava numa altura em cada card. */}
        <span className={styles.identity}>
          <span className={styles.name}>{employee.name}</span>
          <span className={styles.role}>{employee.role}</span>
          <span className={styles.area}>{employee.area}</span>
        </span>

        <span className={styles.score}>
          <span className={styles.scoreValue}>{employee.score.toFixed(1).replace('.', ',')}</span>
          <StarRating value={employee.score} />
        </span>
      </button>

      <div className={styles.gauges}>
        <GaugeMeter value={employee.goals} label="Metas" />
        <GaugeMeter value={employee.competencies} label="Competências" />
        <GaugeMeter
          value={employee.average}
          label="Média"
          labelSlot={
            <HelpIcon
              text="Média geral"
              supportingText="Resultado combinado de metas e competências no ciclo atual."
              size={12}
            />
          }
        />
      </div>

      <div className={styles.actions}>
        {/* PDI e Treinamento são **outros módulos** do sistema, não números de
            gestão contínua como os quatro contadores abaixo. Por isso a forma
            é outra: linha de largura total com barra de progresso e chevron,
            que lê como "vai pra lá", contra os tiles quadrados, que leem como
            "isto é uma medida". */}
        <div className={styles.tracks}>
          {TRACKS.map((track) => {
            const progress = employee[track.key];
            return (
              <button
                key={track.key}
                type="button"
                className={styles.track}
                onClick={() => onOpenTrack(employee, track.key)}
                aria-label={`${track.action} de ${employee.name} · ${formatProgress(progress)}`}
              >
                <span className={styles.trackHead}>
                  <Icon name={track.icon} variant="single" size={16} strokeWidth={1.75} />
                  <span className={styles.trackLabel}>{track.label}</span>
                  <span className={styles.trackValue}>{formatProgress(progress)}</span>
                  <Icon
                    name="chevron-right"
                    variant="single"
                    size={14}
                    strokeWidth={2}
                    className={styles.trackChevron}
                  />
                </span>

                <ProgressBar
                  value={progress.done}
                  max={Math.max(progress.total, 1)}
                  size="sm"
                  label={`${track.label}: ${formatProgress(progress)}`}
                />
              </button>
            );
          })}
        </div>

        {/* 2x2 e não 1x4: com quatro colunas numa coluna de 265px cada tile
            ficava com ~52px, os rótulos encostavam um no outro e não sobrava
            margem pra eles serem alvos de clique. */}
        <ul className={styles.feedback}>
          {FEEDBACK_TILES.map((tile) => {
            const raw = employee.feedback[tile.key];
            const value = tile.key === 'express' ? formatDecimal(raw) : formatCount(raw);

            return (
              <li key={tile.key}>
                <button
                  type="button"
                  className={styles.tile}
                  onClick={() => onOpenFeedback(employee, tile.key)}
                  aria-label={`${tile.label} de ${employee.name}: ${value}`}
                >
                  {/* Ícone e número na primeira linha, nome por extenso na
                      segunda · na coluna do tile o nome só cabe usando a
                      largura inteira. */}
                  <span className={styles.tileTop}>
                    <span className={`${styles.tileIcon} ${styles[tile.tone]}`}>
                      <Icon name={tile.icon} variant="single" size={16} strokeWidth={1.75} />
                    </span>
                    <span className={styles.tileValue}>{value}</span>
                  </span>
                  <span className={styles.tileLabel} aria-hidden="true">
                    {tile.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <footer className={styles.footer}>
        <Button
          variant="tertiary"
          size="sm"
          iconLeading={<Icon name="log-in-01" variant="single" size={16} strokeWidth={1.75} />}
          onClick={() => onImpersonate(employee)}
        >
          Impersonar
        </Button>
      </footer>
    </article>
  );
}

export default EmployeeCard;
