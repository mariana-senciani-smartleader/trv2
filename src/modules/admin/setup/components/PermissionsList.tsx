import { Alert } from '@smartleader/ui';
import PermissionCard from './PermissionCard';
import type { PermissionLevel, PermissionSettings, PermissionTab } from '../types';
import styles from './PermissionsList.module.css';

interface PermissionsListProps {
  tab: PermissionTab;
  settings: PermissionSettings;
  onToggleChange: (key: string, checked: boolean) => void;
  onLevelChange: (key: string, level: PermissionLevel) => void;
}

/**
 * Ressalva da aba + lista de cards de permissão.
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
  return (
    <>
      {tab.notice && (
        /* `size` fica no default "floating" · o "full-width" zera radius e as
           bordas de cima/laterais de propósito (é banner de sangrar no container,
           só borda inferior), o que quebra dentro de container com padding.
           Sem `onClose` · é ressalva permanente, não notificação. */
        <Alert className={styles.notice} color="warning" title={tab.notice} />
      )}

      <div className={styles.cardList}>
        {tab.items.map((item) => (
          <PermissionCard
            key={item.key}
            item={item}
            checked={settings.toggles[item.key] ?? false}
            level={settings.levels[item.key] ?? 'allowed'}
            onToggleChange={(checked) => onToggleChange(item.key, checked)}
            onLevelChange={(level) => onLevelChange(item.key, level)}
          />
        ))}
      </div>
    </>
  );
}
