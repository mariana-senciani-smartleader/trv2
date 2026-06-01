import { useState } from 'react';
import { Button, Modal, Toggle } from '@smartleader/ui';
import styles from '../../styles/columnVisibilityModal.module.css';

interface ColumnDef {
  key: string;
  label: string;
  description: string;
}

/** Colunas configuráveis do relatório · base pra ajustar por perfil depois. */
const COLUMNS: ColumnDef[] = [
  { key: 'nome', label: 'Nome (Colaborador)', description: 'Nome completo do colaborador' },
  { key: 'email', label: 'Email (Colaborador)', description: 'Email corporativo do colaborador' },
  { key: 'matricula', label: 'Matrícula (Colaborador)', description: 'Matrícula ou número de registro do colaborador' },
  { key: 'unidade', label: 'Unidade (Colaborador)', description: 'Unidade ou filial onde o colaborador está alocado' },
  { key: 'cargo', label: 'Cargo (Colaborador)', description: 'Cargo ou função ocupada pelo colaborador' },
  { key: 'nivel-cargo', label: 'Nível de Cargo (Colaborador)', description: 'Nível hierárquico do cargo do colaborador' },
  { key: 'area', label: 'Área (Colaborador)', description: 'Área ou departamento do colaborador' },
  { key: 'diretoria', label: 'Diretoria (Colaborador)', description: 'Diretoria à qual o colaborador está vinculado' },
  { key: 'regional', label: 'Regional (Colaborador)', description: 'Regional onde o colaborador está localizado' },
  { key: 'celula', label: 'Célula (Colaborador)', description: 'Célula organizacional do colaborador' },
  { key: 'turno', label: 'Turno (Colaborador)', description: 'Turno de trabalho do colaborador' },
  { key: 'data-admissao', label: 'Data de Admissão (Colaborador)', description: 'Data em que o colaborador foi admitido na empresa' },
  { key: 'status', label: 'Status (Colaborador)', description: 'Status atual do colaborador (Ativo ou Inativo)' },
  { key: 'lider-nome', label: 'Nome (Líder Direto)', description: 'Nome completo do líder direto do colaborador' },
];

function allVisible(): Record<string, boolean> {
  return Object.fromEntries(COLUMNS.map(c => [c.key, true]));
}

interface ColumnVisibilityModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Visibilidade das colunas do relatório · toggle por coluna + selecionar todos.
 * Estado local (ainda não plugado nas colunas reais da tabela do relatório).
 */
export default function ColumnVisibilityModal({ open, onClose }: ColumnVisibilityModalProps) {
  const [visible, setVisible] = useState<Record<string, boolean>>(allVisible);

  const allOn = COLUMNS.every(c => visible[c.key]);

  const handleToggleAll = (checked: boolean) => {
    setVisible(Object.fromEntries(COLUMNS.map(c => [c.key, checked])));
  };

  const handleToggleOne = (key: string, checked: boolean) => {
    setVisible(prev => ({ ...prev, [key]: checked }));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Visibilidade das colunas"
      size="xl"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" size="md" onClick={onClose}>
            OK
          </Button>
        </>
      }
    >
      <p className={styles.intro}>
        Configure quais colunas serão exibidas no relatório. Selecione ou desmarque as colunas
        desejadas e use a opção "Selecionar todos" para marcar ou desmarcar todas de uma vez. As
        configurações serão salvas automaticamente.
      </p>

      <div className={styles.selectAllRow}>
        <Toggle
          checked={allOn}
          onChange={handleToggleAll}
          supportingText="Selecionar todos"
          aria-label="Selecionar todas as colunas"
        />
      </div>

      <div className={styles.listHeader}>
        <span>Coluna</span>
        <span>Exibir</span>
      </div>
      <div className={styles.list}>
        {COLUMNS.map(col => (
          <div key={col.key} className={styles.row}>
            <div className={styles.rowText}>
              <span className={styles.colName}>{col.label}</span>
              <span className={styles.colDesc}>{col.description}</span>
            </div>
            <Toggle
              checked={visible[col.key]}
              onChange={checked => handleToggleOne(col.key, checked)}
              aria-label={`Exibir coluna ${col.label}`}
            />
          </div>
        ))}
      </div>
    </Modal>
  );
}
