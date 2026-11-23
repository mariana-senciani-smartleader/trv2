import { Checkbox, Sheet } from '@smartleader/ui';

import styles from '../../styles/tracking.module.css';

export interface ColumnOption {
  key: string;
  label: string;
}

interface ColumnsSheetProps {
  sections: { title: string; columns: ColumnOption[]; visible: string[]; onChange: (visible: string[]) => void }[];
  onClose: () => void;
}

/* "Configurar Tabela" · a produção ainda tem o switch "Habilitado" (o que
   não-admin pode ver), persistido em `reports/config`; aqui só a visibilidade. */
export function ColumnsSheet({ sections, onClose }: ColumnsSheetProps) {
  return (
    <Sheet open onClose={onClose} size="sm" title="Configurar Tabela">
      <div className={styles.sheetStack}>
        {sections.map((section) => (
          <div key={section.title} className={styles.columnsSection}>
            <span className={styles.columnsTitle}>{section.title}</span>
            {section.columns.map((c) => (
              <Checkbox
                key={c.key}
                size="sm"
                checked={section.visible.includes(c.key)}
                onChange={(checked) =>
                  section.onChange(checked ? [...section.visible, c.key] : section.visible.filter((k) => k !== c.key))
                }
              >
                {c.label}
              </Checkbox>
            ))}
          </div>
        ))}
      </div>
    </Sheet>
  );
}
