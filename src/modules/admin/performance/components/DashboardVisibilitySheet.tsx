import { useState } from 'react';
import { Alert, Button, Select, Sheet, Toggle } from '@smartleader/ui';
import {
  ALL_CAPABILITIES,
  DASHBOARD_PROFILES,
  DASHBOARD_PROFILE_LABELS,
  blocksForProfile,
  changedProfiles,
  isToggledOn,
  parseDashboardProfile,
  sameVisibility,
  setBlockVisibility,
  type DashboardCapabilities,
  type DashboardProfile,
  type DashboardVisibilityConfig,
} from '../rules/dashboard-visibility';
import styles from './DashboardVisibilitySheet.module.css';

/**
 * `global`: o padrão do módulo, no Configurações da lista de avaliações.
 * `evaluation`: a exceção da avaliação aberta, que nasce do padrão.
 */
type SheetScope =
  | { kind: 'global'; exceptionCount: number }
  | { kind: 'evaluation'; globalConfig: DashboardVisibilityConfig };

export interface DashboardVisibilitySheetProps {
  open: boolean;
  scope: SheetScope;
  /** Perfil selecionado ao montar · o que está em "Visualizar como" na dashboard. */
  defaultProfile?: DashboardProfile;
  /** Perfis que veem a dashboard neste módulo · na Massa o colaborador não vê. */
  profiles?: readonly DashboardProfile[];
  /** Dado que o módulo tem · bloco sem o dado não entra na lista. */
  capabilities?: DashboardCapabilities;
  /** Configuração salva · referência pra saber se o rascunho mudou algo. */
  saved: DashboardVisibilityConfig;
  /** Rascunho dos três perfis · o pai o recria a partir do salvo a cada abertura. */
  draft: DashboardVisibilityConfig;
  onDraftChange: (draft: DashboardVisibilityConfig) => void;
  onSave: () => void;
  onClose: () => void;
}

const DESCRIPTIONS: Record<SheetScope['kind'], string> = {
  global:
    'Escolha quais blocos cada perfil vê na dashboard das avaliações. É o padrão de todas; uma avaliação pode ter uma exceção.',
  evaluation:
    'Escolha quais blocos cada perfil vê na dashboard desta avaliação. Começa com o padrão das avaliações; salvar diferente cria uma exceção.',
};

/** Aviso do topo · no global, quantas avaliações não seguem o padrão; na avaliação, se ela segue ou é exceção. */
function ScopeNotice({ scope, draft, onRestore }: { scope: SheetScope; draft: DashboardVisibilityConfig; onRestore: () => void }) {
  if (scope.kind === 'global') {
    if (scope.exceptionCount === 0) return null;
    const many = scope.exceptionCount > 1;
    return (
      <Alert
        color="gray"
        size="full-width"
        title={`${scope.exceptionCount} ${many ? 'avaliações têm exceção' : 'avaliação tem exceção'}`}
        description={`${many ? 'Elas mantêm a configuração própria' : 'Ela mantém a configuração própria'}. As demais seguem este padrão.`}
      />
    );
  }
  if (sameVisibility(draft, scope.globalConfig)) {
    return (
      <Alert
        color="gray"
        size="full-width"
        title="Segue o padrão das avaliações"
        description="Mudanças no Configurações da lista de avaliações valem aqui também."
      />
    );
  }
  return (
    <Alert
      color="brand"
      size="full-width"
      title="Exceção desta avaliação"
      description="Esta avaliação não segue o padrão das avaliações, e mudanças no padrão não chegam aqui."
      actions={
        <Button size="sm" variant="secondary" onClick={onRestore}>
          Restaurar padrão
        </Button>
      }
    />
  );
}

/**
 * Controle de visualização da dashboard (task 86ac49jh7) · estrutura do painel
 * "Configurações" dos relatórios do Smartleader atual (seletor de perfil + blocos
 * com sub-itens) sobre o `Sheet` do DS. Serve ao padrão global do módulo e à
 * exceção de uma avaliação (`scope`). O rascunho vale para os três perfis e só
 * vira configuração no Salvar; fechar descarta.
 */
export function DashboardVisibilitySheet({
  open,
  scope,
  defaultProfile = 'admin',
  profiles = DASHBOARD_PROFILES,
  capabilities = ALL_CAPABILITIES,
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
      description={DESCRIPTIONS[scope.kind]}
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
        <ScopeNotice
          scope={scope}
          draft={draft}
          onRestore={() => scope.kind === 'evaluation' && onDraftChange(scope.globalConfig)}
        />
        <Select
          id="dashboard-visibility-profile"
          label="Selecione o perfil"
          searchable={false}
          options={profiles.map((value) => ({ value, label: DASHBOARD_PROFILE_LABELS[value] }))}
          value={profile}
          onChange={handleProfileChange}
        />

        <ul className={styles.blocks} aria-label={`Blocos da dashboard para ${DASHBOARD_PROFILE_LABELS[profile]}`}>
          {blocksForProfile(profile, capabilities).map((block) => {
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
                    size="sm"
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
                          size="sm"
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
