import { useEffect, useState } from 'react';
import { Button, Icon } from '@smartleader/ui';
import { DEFAULT_RANGE_TAB_STATE, type RangeTabState } from '../../logic/rangeConfig';
import CycleConfigRangeTab from './CycleConfigRangeTab';
import styles from './cycleConfig.module.css';

type ConfigTab = 'cycle' | 'range';

interface CycleConfigDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Salva a configuração · no protótipo só devolve o estado. */
  onSave?: (range: RangeTabState) => void;
}

/* Drawer lateral "Configuração do Ciclo de Metas" (overlay direito sobre backdrop).
   Abas: Ciclo de Metas (stub nesta rodada) + Range (card 86agk3ba8).
   Sem Drawer nativo no @smartleader/ui · overlay próprio, sem override de DS. */
export default function CycleConfigDrawer({ open, onClose, onSave }: CycleConfigDrawerProps) {
  // Fecha no Escape enquanto aberto.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={styles.overlay}>
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Fechar configuração"
        onClick={onClose}
      />

      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label="Configuração do Ciclo de Metas"
      >
        <header className={styles.drawerHeader}>
          <h2 className={styles.drawerTitle}>Configuração do Ciclo de Metas</h2>
          <button type="button" className={styles.drawerClose} aria-label="Fechar" onClick={onClose}>
            <Icon name="x-close" variant="single" size={20} strokeWidth={1.67} />
          </button>
        </header>

        {/* Corpo montado a cada abertura · estado (aba + range) inicializa fresco,
            sem reset via effect. */}
        <CycleConfigBody onClose={onClose} onSave={onSave} />
      </aside>
    </div>
  );
}

function CycleConfigBody({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave?: (range: RangeTabState) => void;
}) {
  const [tab, setTab] = useState<ConfigTab>('range');
  const [range, setRange] = useState<RangeTabState>(DEFAULT_RANGE_TAB_STATE);

  const handleSave = () => {
    onSave?.(range);
    onClose();
  };

  const tabs: { id: ConfigTab; label: string }[] = [
    { id: 'cycle', label: 'Ciclo de Metas' },
    { id: 'range', label: 'Range' },
  ];

  return (
    <>
      <div className={styles.drawerTabs} role="tablist" aria-label="Seções da configuração">
        {tabs.map(t => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`${styles.drawerTab} ${tab === t.id ? styles.drawerTabActive : ''}`.trim()}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className={styles.drawerContent}>
        {tab === 'cycle' ? (
          <div className={styles.stub}>
            <Icon name="settings-01" variant="single" size={32} strokeWidth={1.4} />
            <p className={styles.stubText}>
              Permissões de líder do ciclo de metas entram em fase futura.
            </p>
          </div>
        ) : (
          <CycleConfigRangeTab state={range} onChange={setRange} />
        )}
      </div>

      <footer className={styles.drawerFooter}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="primary" size="md" onClick={handleSave}>
          Salvar
        </Button>
      </footer>
    </>
  );
}
