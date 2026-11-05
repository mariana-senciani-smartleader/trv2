import { useState } from 'react';
import { Button, Select, Sheet, Toggle } from '@smartleader/ui';
import {
  DASHBOARD_PROFILES,
  DASHBOARD_PROFILE_LABELS,
  blocksForProfile,
  changedProfiles,
  isToggledOn,
  parseDashboardProfile,
  setBlockVisibility,
  type DashboardProfile,
  type DashboardVisibilityConfig,
} from '../rules/dashboard-visibility';
import styles from './DashboardVisibilitySheet.module.css';

const PROFILE_OPTIONS = DASHBOARD_PROFILES.map((profile) => ({
  value: profile,
  label: DASHBOARD_PROFILE_LABELS[profile],
}));

export interface DashboardVisibilitySheetProps {
  open: boolean;
  /** Perfil selecionado ao montar · o que está em "Visualizar como" na dashboard. */
  defaultProfile?: DashboardProfile;
  /** Configuração salva · referência pra saber se o rascunho mudou algo. */
  saved: DashboardVisibilityConfig;
  /** Rascunho dos três perfis · o pai o recria a partir do salvo a cada abertura. */
  draft: DashboardVisibilityConfig;
  onDraftChange: (draft: DashboardVisibilityConfig) => void;
  onSave: () => void;
  onClose: () => void;
}

/**
 * Controle de visualização da dashboard (task 86ac49jh7) · estrutura do painel
 * "Configurações" dos relatórios do Smartleader atual (seletor de perfil + blocos
 * com sub-itens) sobre o `Sheet` do DS. A configuração é da avaliação aberta. O
 * rascunho vale para os três perfis e só vira configuração no Salvar; fechar descarta.
 */
export function DashboardVisibilitySheet({
  open,
  defaultProfile = 'admin',
  saved,
  draft,
  onDraftChange,
  onSave,
  onClose,
}: DashboardVisibilitySheetProps) {
  const [profile, setProfile] = useState<DashboardProfile>(defaultProfile);
  const visibility = draft[profile];
  const dirty = changedProfiles(saved, draft).length > 0;

  function handleProfileChange(value: string) {
    const next = parseDashboardProfile(value);
    if (next) setProfile(next);
  }

  function toggle(id: string, visible: boolean) {
    onDraftChange(setBlockVisibility(draft, profile, id, visible));
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      size="lg"
      title="Controle de visualização da dashboard"
      description="Escolha quais blocos cada perfil vê na dashboard desta avaliação."
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" disabled={!dirty} onClick={onSave}>
            Salvar
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <Select
          id="dashboard-visibility-profile"
          label="Selecione o perfil"
          searchable={false}
          options={PROFILE_OPTIONS}
          value={profile}
          onChange={handleProfileChange}
        />

        <ul className={styles.blocks} aria-label={`Blocos da dashboard para ${DASHBOARD_PROFILE_LABELS[profile]}`}>
          {blocksForProfile(profile).map((block) => {
            const blockOn = isToggledOn(visibility, block.id);
            return (
              <li key={block.id} className={styles.block}>
                {block.itemsOnly ? (
                  /* Agrupador sem chave · cada item se escolhe sozinho. */
                  <div className={styles.groupHeading}>
                    <span className={styles.groupTitle}>{block.label}</span>
                    <span className={styles.groupDescription}>{block.description}</span>
                  </div>
                ) : (
                  <Toggle
                    checked={blockOn}
                    label={block.label}
                    supportingText={block.description}
                    onChange={(next) => toggle(block.id, next)}
                  />
                )}
                {/* Sub-itens só aparecem com o bloco visível, como no legado · no
                    agrupador sem chave, sempre. */}
                {(block.itemsOnly || blockOn) && block.items.length > 0 && (
                  <ul className={styles.items}>
                    {block.items.map((item) => (
                      <li key={item.id}>
                        <Toggle
                          checked={isToggledOn(visibility, item.id)}
                          label={item.label}
                          supportingText={item.description}
                          onChange={(next) => toggle(item.id, next)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Sheet>
  );
}
