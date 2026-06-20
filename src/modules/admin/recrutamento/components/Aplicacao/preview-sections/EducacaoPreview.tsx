import { useEffect, useRef, useState } from 'react';
import { Button, DatePicker, Icon, Input, Select } from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import { ItemAccordion } from '../ItemAccordion';
import type {
  AplicacaoConfig,
  FieldRequirement,
} from '../../../data/aplicacao-fields';
import { TIPO_CURSO_OPTIONS } from '../../../data/aplicacao-extras';
import styles from './preview-sections.module.css';

/* ISO yyyy-mm-dd ↔ Date · sml-ui DatePicker usa Date | null. */
function isoToDate(s: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function dateToISO(d: Date | null): string {
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface EducacaoPreviewProps {
  config: AplicacaoConfig;
}

interface FormacaoItem {
  id: string;
  instituicao: string;
  tipoCurso: string;
  curso: string;
  dataInicio: string;
  dataFim: string;
  descricao: string;
}

function emptyItem(): FormacaoItem {
  return {
    id: `edu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    instituicao: '',
    tipoCurso: '',
    curso: '',
    dataInicio: '',
    dataFim: '',
    descricao: '',
  };
}

const isReq = (r: FieldRequirement) => r === 'required';

/* Pristine · todos os campos no default. Usado pra decidir auto-remove
   na transição required→optional. */
function isPristineItem(it: FormacaoItem): boolean {
  return (
    !it.instituicao &&
    !it.tipoCurso &&
    !it.curso &&
    !it.dataInicio &&
    !it.dataFim &&
    !it.descricao
  );
}

export function EducacaoPreview({ config }: EducacaoPreviewProps) {
  const [items, setItems] = useState<FormacaoItem[]>([]);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const requiredForcedIdRef = useRef<string | null>(null);

  /* required → auto-add empty form · optional → auto-remove se forçado e pristine. */
  useEffect(() => {
    if (config.formacao === 'required' && items.length === 0) {
      const newItem = emptyItem();
      requiredForcedIdRef.current = newItem.id;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza items ao mudar config.formacao (required/optional) · depende de estado anterior + ref + pristine check, não derivável em render
      setItems([newItem]);
      setOpenItemId(newItem.id);
    } else if (config.formacao === 'optional' && requiredForcedIdRef.current) {
      const forcedId = requiredForcedIdRef.current;
      if (items.length === 1 && items[0].id === forcedId && isPristineItem(items[0])) {
        setItems([]);
        setOpenItemId(null);
        requiredForcedIdRef.current = null;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reage só ao toggle required/optional do config; items/openItemId/ref são lidos mas não devem re-disparar o effect
  }, [config.formacao]);

  function addItem() {
    const newItem = emptyItem();
    setItems((prev) => [...prev, newItem]);
    setOpenItemId(newItem.id);
  }

  function updateItem<K extends keyof FormacaoItem>(
    id: string,
    key: K,
    value: FormacaoItem[K],
  ) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [key]: value } : it)),
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  return (
    <div className={styles.dynamicSection}>
      <FieldLabel required={isReq(config.formacao)}>Formação</FieldLabel>

      {items.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyStateIcon} aria-hidden="true">
            <Icon name="graduation-hat-02" size={20} />
          </span>
          <p className={styles.emptyStateText}>Nenhuma formação adicionada</p>
        </div>
      )}

      {items.length > 0 && (
        <div className={styles.itemList} role="list">
          {items.map((item, index) => (
            <ItemAccordion
              key={item.id}
              icon={<Icon name="graduation-hat-02" size={16} />}
              label={`Formação ${index + 1}`}
              onRemove={() => removeItem(item.id)}
              removeLabel={`Remover formação ${index + 1}`}
              open={openItemId === item.id}
              onToggle={(next) => setOpenItemId(next ? item.id : null)}
            >
              <div className={styles.formRow2}>
                <Input
                  label="Instituição"
                  required
                  type="text"
                  value={item.instituicao}
                  onChange={(e) => updateItem(item.id, 'instituicao', e.target.value)}
                  placeholder="Nome da instituição"
                />
                <Select
                  id={`edu-tipo-${item.id}`}
                  label="Tipo de curso"
                  required
                  value={item.tipoCurso}
                  options={TIPO_CURSO_OPTIONS}
                  onChange={(v) => updateItem(item.id, 'tipoCurso', v)}
                  placeholder="Selecione"
                />
              </div>

              <Input
                label="Curso"
                required
                type="text"
                value={item.curso}
                onChange={(e) => updateItem(item.id, 'curso', e.target.value)}
                placeholder="Ex: Ciência da Computação"
              />

              <div className={styles.formRow2}>
                <DatePicker
                  id={`edu-inicio-${item.id}`}
                  label="Início"
                  required
                  value={isoToDate(item.dataInicio)}
                  onChange={(d) => updateItem(item.id, 'dataInicio', dateToISO(d))}
                />
                <DatePicker
                  id={`edu-fim-${item.id}`}
                  label="Fim"
                  value={isoToDate(item.dataFim)}
                  onChange={(d) => updateItem(item.id, 'dataFim', dateToISO(d))}
                />
              </div>

              <div className={styles.field}>
                <FieldLabel>Descrição (opcional)</FieldLabel>
                <textarea
                  className={styles.textarea}
                  value={item.descricao}
                  onChange={(e) => updateItem(item.id, 'descricao', e.target.value)}
                  placeholder="Atividades, projetos, conquistas..."
                  rows={3}
                />
              </div>
            </ItemAccordion>
          ))}
        </div>
      )}

      <Button
        variant="secondary"
        iconLeading={<Icon name="plus" size={16} />}
        onClick={addItem}
        className={styles.addCta}
      >
        Adicionar formação
      </Button>
    </div>
  );
}
