import type { ReactNode } from 'react';
import { Link } from 'react-router';
import {
  Badge,
  FeaturedIcon,
  Icon,
  type BadgeColor,
  type FeaturedIconVariant,
  type IconName,
} from '@smartleader/ui';
import styles from './ReportList.module.css';

/** Uma tag do selo "Quem acessa" · perfil que enxerga o relatório. */
export interface ReportListAccess {
  label: string;
  color: BadgeColor;
}

export interface ReportListItem {
  id: string;
  title: string;
  icon: IconName;
  /** Rota do relatório · sem rota nem ação, a linha não é clicável (ver `inactive`). */
  to?: string;
  /** Ação no lugar da rota (ex.: gerar o arquivo direto, sem tela) · a linha vira botão. */
  onSelect?: () => void;
  /**
   * Como a linha sem `to` nem `onSelect` se apresenta.
   * `soon` (default) · badge "Em breve": o relatório ainda não existe.
   * `chevron` · mantém a seta: o destino existe na produção e só não foi ligado
   * aqui. Os dois casos pareciam o mesmo e não são.
   */
  inactive?: 'soon' | 'chevron';
  /** Só em `variant="card"` · uma linha sobre o que o relatório responde. */
  description?: string;
  /** Só em `variant="card"` · o que sai no arquivo, exibido como "Contém: ...". */
  contents?: string;
  /** Só em `variant="card"` · tom do ícone em destaque. Default `default`. */
  tone?: FeaturedIconVariant;
  /** Só em `variant="card"` · selo "Quem acessa". Ausente ou vazio = sem selo. */
  access?: readonly ReportListAccess[];
}

interface ReportListProps {
  items: ReportListItem[];
  /**
   * `row` (default) · uma linha por relatório, só título e seta.
   * `card` · ícone em destaque, descrição, "Contém:" e selo de acesso · o
   * catálogo da Avaliação Formal. A Massa usa `row` (os relatórios dela não têm tela).
   */
  variant?: 'row' | 'card';
  /**
   * Só em `variant="row"`. `sm` = linha de 40px com texto sm (lista de relatórios das
   * Pesquisas, print do e-NPS) · `md` = 12px × 16px de respiro com texto md (lista do
   * Feedback, `Reports.vue`).
   */
  size?: 'sm' | 'md';
  /** Rótulo do selo de acesso. */
  accessLabel?: string;
  className?: string;
}

function RowContent({ item, available }: { item: ReportListItem; available: boolean }): ReactNode {
  return (
    <>
      <span className={styles.icon} aria-hidden="true">
        <Icon name={item.icon} variant="duo" size={16} />
      </span>
      <span className={styles.label}>{item.title}</span>
      {available ? (
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="chevron-right" size={20} />
        </span>
      ) : (
        <Badge color="gray" type="pill-color" size="sm">
          Em breve
        </Badge>
      )}
    </>
  );
}

function CardContent({
  item,
  available,
  accessLabel,
}: {
  item: ReportListItem;
  available: boolean;
  accessLabel: string;
}): ReactNode {
  return (
    <>
      <FeaturedIcon shape="circle" variant={item.tone ?? 'default'}>
        <Icon name={item.icon} size={20} />
      </FeaturedIcon>
      <span className={styles.cardBody}>
        <span className={styles.cardTitle}>{item.title}</span>
        {item.description && <span className={styles.description}>{item.description}</span>}
        {item.contents && <span className={styles.contents}>Contém: {item.contents}</span>}
        {item.access && item.access.length > 0 && (
          <span className={styles.audience}>
            <span className={styles.audienceLabel}>
              <Icon name="shield-tick" size={16} />
              {accessLabel}
            </span>
            {item.access.map((entry) => (
              <Badge key={entry.label} size="sm" color={entry.color}>
                {entry.label}
              </Badge>
            ))}
          </span>
        )}
      </span>
      {available ? (
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="chevron-right" size={20} />
        </span>
      ) : (
        <Badge color="gray" type="pill-color" size="sm">
          Em breve
        </Badge>
      )}
    </>
  );
}

/**
 * Lista de relatórios de um módulo (linhas "Card list simple" do DS 4.0, ainda sem
 * componente no pacote). Usada pela aba Relatórios das Pesquisas, do Feedback, da
 * Avaliação em Massa e da Avaliação Formal.
 *
 * Relatório com tela abre pela rota; o que só gera arquivo dispara `onSelect`; o
 * que não tem nenhum dos dois se apresenta conforme `inactive`.
 */
export function ReportList({
  items,
  variant = 'row',
  size = 'sm',
  accessLabel = 'Quem acessa:',
  className,
}: ReportListProps) {
  return (
    <ul
      className={[styles.list, className].filter(Boolean).join(' ')}
      data-size={size}
      data-variant={variant}
    >
      {items.map((item) => {
        const linked = Boolean(item.to || item.onSelect);
        /* "Disponível" é o que desenha a seta · a linha inerte de catálogo
           também desenha, porque o destino existe fora do protótipo. */
        const available = linked || item.inactive === 'chevron';
        const content =
          variant === 'card' ? (
            <CardContent item={item} available={available} accessLabel={accessLabel} />
          ) : (
            <RowContent item={item} available={available} />
          );

        return (
          <li key={item.id}>
            {item.to ? (
              <Link to={item.to} className={styles.row}>
                {content}
              </Link>
            ) : item.onSelect ? (
              <button type="button" className={styles.row} onClick={item.onSelect}>
                {content}
              </button>
            ) : (
              <div
                className={[styles.row, available ? '' : styles.rowDisabled].filter(Boolean).join(' ')}
                aria-disabled={available ? undefined : 'true'}
              >
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
