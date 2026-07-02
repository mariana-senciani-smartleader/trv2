import { useEffect, useRef, useState } from 'react';
import { Button, DatePicker, Icon, Input, Select } from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import { ToggleField } from '../../NovaVaga/fields/ToggleField';
import { AnimatedReveal } from '../AnimatedReveal';
import { ItemAccordion } from '../ItemAccordion';
import type {
  AplicacaoConfig,
  FieldRequirement,
} from '../../../data/aplicacao-fields';
import { MODALIDADE_OPTIONS } from '../../../data/nova-vaga-options';
import { TIPO_VINCULO_OPTIONS } from '../../../data/aplicacao-extras';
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

export interface ExperienciaPreviewProps {
  config: AplicacaoConfig;
}

interface ExperienciaItem {
  id: string;
  empresa: string;
  cargo: string;
  modalidade: string;
  tipoVinculo: string;
  atual: boolean;
  dataInicio: string;
  dataFim: string;
  descricao: string;
  salario: string;
}

function emptyItem(): ExperienciaItem {
  return {
    id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    empresa: '',
    cargo: '',
    modalidade: '',
    tipoVinculo: '',
    atual: false,
    dataInicio: '',
    dataFim: '',
    descricao: '',
    salario: '',
  };
}

const MOD_SELECT_OPTIONS = MODALIDADE_OPTIONS.map((m) => ({
  value: m.value,
  label: m.label,
}));

const isReq = (r: FieldRequirement) => r === 'required';
const show = (r: FieldRequirement) => r !== 'hidden';

/* Item pristine · todos os campos no estado default. Usado pra decidir se
   a transição required→optional pode auto-remover o item forçado. */
function isPristineItem(it: ExperienciaItem): boolean {
  return (
    !it.empresa &&
    !it.cargo &&
    !it.modalidade &&
    !it.tipoVinculo &&
    !it.atual &&
    !it.dataInicio &&
    !it.dataFim &&
    !it.descricao &&
    !it.salario
  );
}

export function ExperienciaPreview({ config }: ExperienciaPreviewProps) {
  const [items, setItems] = useState<ExperienciaItem[]>([]);
  /* Coordena "um aberto por vez" · ao adicionar novo item, abre só ele e
     fecha qualquer outro previamente aberto. Quando o user clica num
     header, a abertura migra pra esse item. */
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  /* Id do item auto-adicionado pelo modo "required" · usado pra remover
     ele quando o config volta pra 'optional' (e o user não editou). */
  const requiredForcedIdRef = useRef<string | null>(null);

  /* Required ↔ Optional behavior:
     · `required` E items vazio → cria item pristine + abre (force form view)
     · `optional` E o único item é o forçado pristine → remove (volta pro empty state)
     · `hidden` → não mexe (seção colapsa via AnimatedReveal externo)

     Watch só no config.experiencia · não depende de items pra evitar loop. */
  useEffect(() => {
    if (config.experiencia === 'required' && items.length === 0) {
      const newItem = emptyItem();
      requiredForcedIdRef.current = newItem.id;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza items ao mudar config.experiencia (required/optional) · depende de estado anterior + ref + pristine check, não derivável em render
      setItems([newItem]);
      setOpenItemId(newItem.id);
    } else if (config.experiencia === 'optional' && requiredForcedIdRef.current) {
      const forcedId = requiredForcedIdRef.current;
      if (items.length === 1 && items[0].id === forcedId && isPristineItem(items[0])) {
        setItems([]);
        setOpenItemId(null);
        requiredForcedIdRef.current = null;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reage só ao toggle required/optional do config; items/openItemId/ref são lidos mas não devem re-disparar o effect
  }, [config.experiencia]);

  function addItem() {
    const newItem = emptyItem();
    setItems((prev) => [...prev, newItem]);
    setOpenItemId(newItem.id);
  }

  function updateItem<K extends keyof ExperienciaItem>(
    id: string,
    key: K,
    value: ExperienciaItem[K],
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
      <FieldLabel required={isReq(config.experiencia)}>Experiência</FieldLabel>

      {items.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyStateIcon} aria-hidden="true">
            <Icon name="briefcase-01" size={20} />
          </span>
          <p className={styles.emptyStateText}>
            Nenhuma experiência adicionada
          </p>
        </div>
      )}

      {items.length > 0 && (
        <div className={styles.itemList} role="list">
          {items.map((item, index) => (
            <ItemAccordion
              key={item.id}
              icon={<Icon name="briefcase-01" size={16} />}
              label={`Experiência ${index + 1}`}
              onRemove={() => removeItem(item.id)}
              removeLabel={`Remover experiência ${index + 1}`}
              headerActions={
                <ToggleField
                  label="Emprego atual"
                  checked={item.atual}
                  onChange={(c) => updateItem(item.id, 'atual', c)}
                />
              }
              open={openItemId === item.id}
              onToggle={(next) => setOpenItemId(next ? item.id : null)}
            >
              <Input
                label="Empresa"
                required
                type="text"
                value={item.empresa}
                onChange={(e) => updateItem(item.id, 'empresa', e.target.value)}
                placeholder="Digite o nome da empresa..."
              />

              <Input
                label="Cargo"
                required
                type="text"
                value={item.cargo}
                onChange={(e) => updateItem(item.id, 'cargo', e.target.value)}
                placeholder="Digite o nome do cargo..."
              />

              <div className={styles.formRow3}>
                <Select
                  id={`exp-vinculo-${item.id}`}
                  label="Tipo de contrato"
                  required
                  value={item.tipoVinculo}
                  options={TIPO_VINCULO_OPTIONS}
                  onChange={(v) => updateItem(item.id, 'tipoVinculo', v)}
                  placeholder="Selecione"
                />
                <DatePicker
                  id={`exp-inicio-${item.id}`}
                  label="Início"
                  required
                  value={isoToDate(item.dataInicio)}
                  onChange={(d) => updateItem(item.id, 'dataInicio', dateToISO(d))}
                />
                {!item.atual && (
                  <DatePicker
                    id={`exp-fim-${item.id}`}
                    label="Fim"
                    value={isoToDate(item.dataFim)}
                    onChange={(d) => updateItem(item.id, 'dataFim', dateToISO(d))}
                  />
                )}
              </div>

              <div className={styles.formRow2}>
                <Select
                  id={`exp-modalidade-${item.id}`}
                  label="Modalidade"
                  required
                  value={item.modalidade}
                  options={MOD_SELECT_OPTIONS}
                  onChange={(v) => updateItem(item.id, 'modalidade', v)}
                  placeholder="Selecione"
                />
                <AnimatedReveal show={show(config.salarioExperiencia)}>
                  <Input
                    id={`exp-salario-${item.id}`}
                    label="Salário (opcional)"
                    type="text"
                    inputMode="decimal"
                    value={item.salario}
                    onChange={(e) => updateItem(item.id, 'salario', e.target.value)}
                    placeholder="0,00"
                    prefix="R$"
                  />
                </AnimatedReveal>
              </div>

              <div className={styles.field}>
                <FieldLabel>Descrição da função (opcional)</FieldLabel>
                <textarea
                  className={styles.textarea}
                  value={item.descricao}
                  onChange={(e) => updateItem(item.id, 'descricao', e.target.value)}
                  placeholder="Nos conte um pouco sobre o que fazia nesta empresa..."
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
        Adicionar experiência
      </Button>
    </div>
  );
}
