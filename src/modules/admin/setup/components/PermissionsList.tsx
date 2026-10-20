import { Alert, FeaturedIcon, Icon, SectionLabel, Select, Toggle } from '@smartleader/ui';
import { PERMISSION_LEVEL_OPTIONS } from '../data/permissionTabs';
import type { PermissionItem, PermissionLevel, PermissionSettings, PermissionTab } from '../types';
import styles from './PermissionsList.module.css';

interface PermissionsListProps {
  tab: PermissionTab;
  settings: PermissionSettings;
  onToggleChange: (key: string, checked: boolean) => void;
  onLevelChange: (key: string, level: PermissionLevel) => void;
}

function isLevel(value: string): value is PermissionLevel {
  return PERMISSION_LEVEL_OPTIONS.some((option) => option.value === value);
}

/**
 * Ressalva da aba + lista de permissões, uma por linha, separadas por divisor.
 *
 * Nada de componente próprio aqui · cada linha é montada com peças do DS.
 * Permissão de liga-desliga é só o `Toggle`, que já carrega rótulo e texto de
 * apoio e cujo switch ocupa a coluna da esquerda. Permissão de nível põe o
 * `Icon` nessa mesma coluna, o texto no `SectionLabel` e o `Select` alinhado na
 * borda direita.
 *
 * Existe pra que o modal Configurar Permissões e a aba Permissões da tela de
 * Administradores mostrem exatamente o mesmo conteúdo · duas superfícies, uma
 * definição só. Quem chama decide onde o estado mora (draft no modal, direto no
 * store na tela).
 */
export default function PermissionsList({
  tab,
  settings,
  onToggleChange,
  onLevelChange,
}: PermissionsListProps) {
  function renderRow(item: PermissionItem) {
    if (item.control === 'toggle') {
      return (
        /* Tamanho no padrão do DS · é o mesmo do `DashboardVisibilitySheet` do
           Desempenho, pra que as duas telas de configuração sejam o mesmo
           visual (revisão de DS, 2ª rodada). */
        <Toggle
          checked={settings.toggles[item.key] ?? false}
          onChange={(checked) => onToggleChange(item.key, checked)}
          label={item.title}
          supportingText={item.description}
        />
      );
    }

    return (
      <>
        <span className={styles.icon}>
          <FeaturedIcon size="md" variant="brand" tinted>
            <Icon name={item.icon} variant="single" size={20} strokeWidth={1.75} />
          </FeaturedIcon>
        </span>

        <SectionLabel
          className={styles.text}
          title={item.title}
          supportingText={item.description}
        />

        <div className={styles.select}>
          <Select
            id={`permission-${item.key}`}
            ariaLabel={item.title}
            options={PERMISSION_LEVEL_OPTIONS}
            value={settings.levels[item.key] ?? 'allowed'}
            onChange={(value) => {
              if (isLevel(value)) onLevelChange(item.key, value);
            }}
          />
        </div>
      </>
    );
  }

  return (
    <>
      {tab.notice && (
        /* `size` fica no default "floating" · o "full-width" zera radius e as
           bordas de cima/laterais de propósito (é banner de sangrar no container,
           só borda inferior), o que quebra dentro de container com padding.
           Sem `onClose` · é ressalva permanente, não notificação. */
        <Alert className={styles.notice} color="warning" title={tab.notice} />
      )}

      <div className={styles.list}>
        {tab.items.map((item) => (
          <div key={item.key} className={styles.row}>
            {renderRow(item)}
          </div>
        ))}
      </div>
    </>
  );
}
