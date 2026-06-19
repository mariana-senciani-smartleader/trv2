import { Icon, RadioGroup, type IconName } from '@smartleader/ui';
import {
  PLATAFORMAS_DIVULGACAO,
  type PlataformaDivulgacao,
  type PublicacaoState,
  type TipoPublicacao,
} from '../data/publicacao';
import { ToggleField } from '../components/NovaVaga/fields/ToggleField';
import { Favicon } from '../components/common/Favicon/Favicon';
import styles from './PublicacaoStep.module.css';

export interface PublicacaoStepProps {
  publicacao: PublicacaoState;
  onSetTipo: (tipo: TipoPublicacao) => void;
  onTogglePlataforma: (id: string) => void;
  /** "Adicionar todos" · liga/desliga todas as plataformas. */
  onToggleAll: (enabled: boolean) => void;
}

/* Os 3 tipos de publicação (Figma 87-17716). */
const TIPO_OPTIONS: {
  value: TipoPublicacao;
  label: string;
  description: string;
  icon: IconName;
}[] = [
  {
    value: 'externa',
    label: 'Vaga externa',
    description:
      'Alcance candidatos de fora da organização e amplie suas possibilidades de encontrar o talento ideal',
    icon: 'globe-01',
  },
  {
    value: 'interna',
    label: 'Vaga interna',
    description:
      'Dê oportunidade de crescimento aos colaboradores atuais e aproveite talentos já conhecidos',
    icon: 'building-01',
  },
  {
    value: 'externa-interna',
    label: 'Vaga externa e interna',
    description:
      'Combine o melhor dos dois mundos: encontre novos talentos e incentive o desenvolvimento dos seus colaboradores',
    icon: 'share-04',
  },
];

/* Logo no card da lista · favicon dentro do box 40px. */
function PlatformLogo({ domain, name }: { domain: string; name: string }) {
  return (
    <span className={styles.logo}>
      <Favicon domain={domain} name={name} size={24} />
    </span>
  );
}

interface PlatformCardProps {
  plataforma: PlataformaDivulgacao;
  enabled: boolean;
  disabled: boolean;
  onToggle: () => void;
}

function PlatformCard({ plataforma, enabled, disabled, onToggle }: PlatformCardProps) {
  return (
    <div className={styles.card} data-enabled={enabled || undefined}>
      <div className={styles.cardInfo}>
        <PlatformLogo domain={plataforma.domain} name={plataforma.name} />
        <span className={styles.cardText}>
          <span className={styles.cardName}>{plataforma.name}</span>
          <span className={styles.cardDomain}>{plataforma.domain}</span>
        </span>
      </div>
      <div className={styles.cardActions}>
        <ToggleField
          checked={enabled}
          disabled={disabled}
          ariaLabel={`Divulgar em ${plataforma.name}`}
          onChange={onToggle}
        />
        <button
          type="button"
          className={styles.shareBtn}
          disabled={!enabled || disabled}
          aria-label={`Pré-visualizar em ${plataforma.name}`}
        >
          <Icon name="share-04" size={20} />
        </button>
      </div>
    </div>
  );
}

/* Step 5 · Publicação da vaga · escolhe o tipo (externa/interna/ambas) e, na
   divulgação externa, liga/desliga as plataformas de divulgação (conectores ·
   lista full-width). Vaga interna deixa a área de divulgação desabilitada. */
export function PublicacaoStep({
  publicacao,
  onSetTipo,
  onTogglePlataforma,
  onToggleAll,
}: PublicacaoStepProps) {
  const isInterna = publicacao.tipo === 'interna';
  const allEnabled =
    PLATAFORMAS_DIVULGACAO.length > 0 &&
    publicacao.plataformas.length === PLATAFORMAS_DIVULGACAO.length;

  return (
    <div className={styles.wrap}>
      <span className={styles.sectionLabel}>
        Escolha o tipo de publicação da vaga
      </span>

      <RadioGroup
        type="card"
        orientation="horizontal"
        value={publicacao.tipo}
        onChange={(v) => onSetTipo(v as TipoPublicacao)}
        options={TIPO_OPTIONS.map((o) => ({
          value: o.value,
          label: o.label,
          description: o.description,
          icon: <Icon name={o.icon} size={20} />,
        }))}
      />

      <div className={styles.columns} data-disabled={isInterna || undefined}>
        {/* Lista de conectores de divulgação · ocupa a largura toda. */}
        <div className={styles.list}>
          <div className={styles.listHeader}>
            <span className={styles.listHeaderLabel}>Adicionar todos</span>
            <div className={styles.cardActions}>
              <ToggleField
                checked={allEnabled}
                disabled={isInterna}
                ariaLabel="Adicionar todas as plataformas"
                onChange={onToggleAll}
              />
              <span className={styles.shareSpacer} aria-hidden="true" />
            </div>
          </div>
          {PLATAFORMAS_DIVULGACAO.map((p) => (
            <PlatformCard
              key={p.id}
              plataforma={p}
              enabled={publicacao.plataformas.includes(p.id)}
              disabled={isInterna}
              onToggle={() => onTogglePlataforma(p.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
