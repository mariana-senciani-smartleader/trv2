#!/usr/bin/env node
/**
 * Guardrail · cor vem do token, não do hex.
 *
 * Cor fixa no CSS **ignora o tema**: o dark mode troca o valor do token, não o
 * literal escrito no arquivo. Cada hardcode é um pedaço de tela que fica igual
 * nos dois temas · é o invariante 1 do CLAUDE.md.
 *
 * Por que este script existe agora: a FONTE tinha guardrail (`check:fonts` +
 * regra ESLint) e a COR não tinha nada. Resultado medido em 07/09/2026: zero
 * `font-family` hardcoded fora da allowlist, e **618 cores fixas em 30
 * arquivos**. A diferença não é disciplina do time, é ausência de trava.
 *
 * ## Teto por arquivo, não allowlist binária
 *
 * Uma allowlist comum congela o problema: o arquivo entra na lista e pode
 * piorar à vontade. Aqui cada arquivo herdado tem um NÚMERO · quantas cores
 * fixas ele tinha no dia da medição. Passar do número falha. Arquivo que não
 * está na lista tem teto zero.
 *
 * Então a dívida existente não trava ninguém, mas também não cresce. Quando
 * alguém limpar um arquivo, baixa o número (ou remove a linha) · o teto só anda
 * pra baixo. É o oposto de uma exceção que envelhece em silêncio.
 *
 * ## O que conta como cor fixa
 *
 * `#rrggbb` (e as formas de 3, 4 e 8 dígitos), `rgb(` e `hsl(`/`hsla(`.
 *
 * O que NÃO conta, e por quê:
 *
 * - **`src/styles/tokens.css`** · é a fonte dos tokens, feita de hex por definição.
 * - **Fallback dentro de `var()`** · `var(--sl-color-white, #fff)` respeita o
 *   token e só protege contra ele faltar.
 * - **`rgba(`** · 520 usos hoje, quase todos sombra e overlay com alpha, onde os
 *   tokens não cobrem. Incluir aqui seria pedir uma migração que não existe.
 *   Ponto cego conhecido, escrito de propósito.
 *
 * Cobre **CSS**. Cor inline em TSX (`style={{ color: '#fff' }}`) fica de fora
 * nesta versão: são 636 ocorrências em 41 arquivos, mas a maioria é `fill` de
 * SVG ilustrativo e dado de mock com cor de marca · separar exige trabalho que
 * ainda não foi feito.
 *
 * Roda em `predev` e `prebuild`.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SRC = 'src';
const RED = '\x1b[1;31m';
const YEL = '\x1b[1;33m';
const DIM = '\x1b[2m';
const RST = '\x1b[0m';

if (!existsSync(SRC)) process.exit(0);

/* --- Teto por arquivo · medido em 07/09/2026 --------------------------------
 * O número é quantas cores fixas o arquivo tinha. Só pode DIMINUIR.
 * Limpou o arquivo? baixe o número, ou apague a linha se zerou. */
const CEILING = {
  /* Chegaram no merge com a main de 17/09/2026 (redesign do login) · dívida
     herdada, não criada aqui. Entram com o número que tinham pra a catraca
     continuar valendo: eles não podem piorar, e quem mexer na tela baixa. */
  'modules/shared/auth/components/LoginInsightCarousel.module.css': 19,
  'modules/shared/auth/components/AuthAside.module.css': 6,
  /* Chegaram no merge com a main de 05/10/2026 (Studio da Universidade, PRs #73
     e #49, e PDI do colaborador, PR #54) · 557 cores em 16 arquivos. Dívida
     herdada, mesma regra do login: entram com o número que têm. */
  'modules/admin/treinamento/universidade/components/studio/create-wizard/steps/steps.module.css': 331,
  'modules/admin/treinamento/universidade/components/studio/publish/PublishModalView.module.css': 64,
  'modules/admin/treinamento/universidade/components/studio/admin/UniversityDiscovery.module.css': 49,
  'modules/admin/treinamento/universidade/components/compat/LibraryToolbar.module.css': 23,
  'modules/admin/treinamento/universidade/components/studio/create-wizard/UniversityCreateShell.module.css': 17,
  'modules/admin/treinamento/universidade/components/studio/create-wizard/CreateWizardPreview.module.css': 14,
  'modules/admin/treinamento/universidade/components/studio/create-wizard/WizardIntroSheet.module.css': 5,
  'modules/admin/treinamento/universidade/components/studio/admin/UniversityAdmin.module.css': 5,
  'modules/admin/treinamento/universidade/components/studio/academies/academy-detail.module.css': 2,
  'modules/collaborator/pdi/components/ProfilePanel/ProfilePanel.module.css': 5,
  'modules/collaborator/pdi/views/KanbanView.module.css': 4,
  'modules/collaborator/pdi/components/PdiComboCard/PdiComboCard.module.css': 3,
  'modules/collaborator/pdi/components/PdiActionForm/PdiActionForm.module.css': 3,
  'modules/collaborator/pdi/components/StepperBar/StepperBar.module.css': 2,
  'modules/collaborator/pdi/views/SelfEvaluationFormView.module.css': 1,
  /* Simulam superfícies de fora do app (PR #42, 06/10/2026) · o e-mail renderiza no
     cliente de e-mail, sempre claro, e o celular imita a barra e a notificação do iOS.
     Nenhum dos dois segue o tema do Nutshell, então a cor é a do destino, não token. */
  'components/email/EmailShell.module.css': 6,
  /* Mesma razão do EmailShell · é o CORPO do e-mail do Alerta para
     Aniversariantes, dentro daquela casca. Assunto, texto, links, divisor e o
     chip de variável acompanham o cliente de e-mail, não o tema do app. */
  'modules/admin/setup/birthday-alert/components/BirthdayEmailPreview.module.css': 10,
  'modules/admin/notification-central/EmailPreview.module.css': 5,
  'modules/admin/notification-central/NotificationPhonePreview.module.css': 11,
  /* Código de terceiro vendorizado (toolbar do editor do Studio) · não é tela
     nossa pra tokenizar; o teto só impede que alguém edite cor ali dentro. */
  'vendor/studio-editor-toolbar/style.css': 29,
  /* 295 na medição de 07/09 · subiu pra 335 no merge com a main de 01/10, quando
     o SmartBoarding e os planos de crédito da SIA entraram (eda1402b, c1ea7665,
     02c1963d). Dívida herdada, como a do login: entra com o número que tem. */
  'modules/admin/smartapps/styles/smartappDetail.module.css': 335,
  'modules/shared/onboarding/steps/_assessment.module.css': 55,
  'modules/shared/onboarding/steps/training.module.css': 38,
  'modules/admin/treinamento/universidade/styles/sml-ui-overrides.css': 27,
  'modules/shared/onboarding/SmartBoarding.module.css': 23,
  'modules/shared/onboarding/steps/checklist.module.css': 19,
  'modules/shared/onboarding/player/StepFrame.module.css': 15,
  'modules/shared/onboarding/steps/meet-the-ceo.module.css': 14,
  'modules/admin/smartapps/panels/endpointDetailModal.module.css': 13,
  'modules/shared/onboarding/steps/mission-vision-values.module.css': 12,
  'components/devmode/WhiteboardWelcomeModal.module.css': 11,
  'modules/admin/smartboarding/processes/ProcessCard.module.css': 10,
  'components/devmode/DevFloatingBar.module.css': 9,
  'modules/shared/onboarding/steps/terms-of-acceptance.module.css': 9,
  'components/layout/ProfileSwitchModal.module.css': 8,
  'modules/admin/recrutamento/components/Workflow/WorkflowConfigModal/EmailPreview.module.css': 8,
  'modules/admin/smartboarding/admittees/AdmitteeCard.module.css': 8,
  'modules/shared/onboarding/steps/digital-signature.module.css': 8,
  'modules/admin/smartboarding/items/ItemCard.module.css': 5,
  'modules/shared/onboarding/steps/documents.module.css': 5,
  'modules/admin/recrutamento/components/NovaVaga/SectionCard/SectionCard.module.css': 4,
  'modules/admin/smartboarding/processes/ProcessItemPicker.module.css': 4,
  'modules/shared/onboarding/steps/meet-the-team.module.css': 4,
  'modules/admin/smartboarding/items/configs/ConfigEditor.module.css': 3,
  'modules/admin/smartapps/panels/capContractModal.module.css': 2,
  'modules/admin/smartboarding/items/ItemEditorModal.module.css': 2,
  'modules/admin/smartboarding/processes/ProcessEditorModal.module.css': 2,
  'modules/shared/inicio/components/CalendarSyncModal.module.css': 2,
  'modules/shared/onboarding/player/OnboardingPlayer.module.css': 2,
  'modules/shared/inicio/views/SuperadminInicio.module.css': 1,
};

/* A fonte dos tokens é feita de hex · é o único arquivo que pode. */
const TOKEN_SOURCE = 'styles/tokens.css';

/* Fallback dentro de `var()` respeita o token · some antes da contagem. */
const VAR_CALL = /var\([^)]*\)/g;
const COLOR = /#[0-9a-fA-F]{3,8}\b|\brgb\(|\bhsla?\(/g;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (full.endsWith('.css')) out.push(full);
  }
  return out;
}

const over = [];
const shrunk = [];
let total = 0;

for (const file of walk(SRC)) {
  const rel = relative(SRC, file).split(sep).join('/');
  if (rel === TOKEN_SOURCE) continue;

  const source = readFileSync(file, 'utf8').replace(VAR_CALL, '');
  const found = (source.match(COLOR) ?? []).length;
  const ceiling = CEILING[rel] ?? 0;
  total += found;

  if (found > ceiling) over.push({ rel, found, ceiling });
  else if (found < ceiling) shrunk.push({ rel, found, ceiling });
}

if (over.length === 0) {
  const nota = shrunk.length
    ? ` ${DIM}(${shrunk.length} arquivo(s) abaixo do teto · dá pra baixar o número)${RST}`
    : '';
  console.log(`✓ cores · ${total} fixas herdadas, nenhuma nova${nota}`);
  process.exit(0);
}

console.error(`\n${RED}✗ cor fixa acima do teto${RST}\n`);
for (const o of over) {
  const novo = o.ceiling === 0;
  console.error(`  ${o.rel}`);
  console.error(
    novo
      ? `     ${o.found} cor(es) fixa(s) · este arquivo não tinha nenhuma`
      : `     ${o.found} cor(es) fixa(s) · o teto deste arquivo é ${o.ceiling}`,
  );
}
console.error(`
  Cor fixa ignora o tema · o dark mode troca o token, não o literal.
  Use ${YEL}var(--sl-*)${RST} de src/styles/tokens.css (invariante 1).

  Precisa mesmo do valor cru? ${DIM}sombra e overlay com alpha usam rgba(), que este
  check não cobre.${RST} Exceção real vira linha no CEILING de scripts/check-colors.mjs
  COM o número, e registro em .nutshell/design-system/tokens.md.

  Limpou um arquivo? baixe o número dele · o teto só anda pra baixo.
`);
process.exit(1);
