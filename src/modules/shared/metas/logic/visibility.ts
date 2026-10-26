import type { OKR, KeyResult, CheckIn, CheckInManagerComment } from '../types';
import type { ProfileRole } from '../../../../contexts/ProfileContext';
import type { MetasLeaderView, MetasAdminView } from '../../../../contexts/MetasViewSelectionContext';
import { getManagerForKr } from './managers';
import { collaboratorUnit } from './collaborators';

/**
 * Visibilidade do módulo Metas por perfil de visualização.
 *
 * O perfil global do Nutshell (admin/leader/collaborator) é resolvido aqui num
 * "view profile" mais granular: um sub-seletor no topo do módulo desdobra Líder em
 * Líder de OKR de Org e Líder de OKR de Time, e Admin em Administrador da conta e
 * Administrador comum (o que administra só a própria unidade).
 *
 * Como o perfil não guarda identidade, fixamos uma persona por perfil (Opção B):
 *   - admin-unit   → Tatiane Ramos (Curitiba · Batel)
 *   - leader-org   → Roberta Souza (responsável do OKR de Org okr-2, com 2 OKRs de Time abaixo)
 *   - leader-team  → Mariana Costa (responsável do OKR de Time okr-3 · Marketing)
 *   - collaborator → Fernanda Alves (responsável do sub-KR kr-7)
 *
 * Regras:
 *   - OKRs de Org são públicos: o BOX aparece pra todos. Mas os filhos (KRs e
 *     OKRs de Time) só aparecem se estiverem no domínio da persona — não vaza
 *     KR/OKR de outras pessoas. Os botões "+ Criar" aparecem pra todos (qualquer
 *     um pode vincular KR/OKR de Time aos OKRs de Org públicos).
 *   - Domínio: tudo abaixo do(s) OKR(s) que a persona é responsável (Líder), ou
 *     o time/contribuição da persona (Colaborador). Derivado da árvore.
 */
export type MetasViewProfile =
  | 'admin'
  | 'admin-unit'
  | 'leader-org'
  | 'leader-team'
  | 'collaborator';

/**
 * Papéis da config global "Quem pode editar KR" (Admin · Configurações). Granularidade
 * de permissão, mais grossa que o `MetasViewProfile` (que separa Líder de Org/Time) ·
 * ambos os líderes caem em `leader` (Gestor).
 *
 * `admin` é o Administrador da conta (acesso completo) e é FIXO · não sai da lista.
 * `admin-unit` é o **Administrador comum**, cujo alcance é a própria unidade: ele entra
 * marcado por padrão, mas pode ser desmarcado, porque é um papel de administração
 * delegada e nem toda organização quer que ele mexa em KR.
 */
export const KR_EDIT_ROLES = ['admin', 'admin-unit', 'leader', 'collaborator'] as const;
export type KrEditRole = (typeof KR_EDIT_ROLES)[number];

export function isKrEditRole(value: string): value is KrEditRole {
  return (KR_EDIT_ROLES as readonly string[]).includes(value);
}

const VIEW_PERSONA: Partial<Record<MetasViewProfile, string>> = {
  /* Administrador comum · Curitiba · Batel (CS + Suporte). Escolhida por estar numa
     unidade que NÃO tem Diretoria nem os OKRs de Organização · é o que faz o recorte
     aparecer na tela em vez de coincidir com "tudo". */
  'admin-unit': 'Tatiane Ramos',
  'leader-org': 'Roberta Souza',
  'leader-team': 'Mariana Costa',
  collaborator: 'Fernanda Alves',
};

/**
 * Resolve o perfil global + a sub-escolha do topo no perfil de visualização do Metas.
 *
 * `admin-unit` nasce aqui, de `adminView`, e NÃO de um perfil global · "Administrador
 * comum" é recorte de dado dentro de OKR, não repertório de telas. Criá-lo como
 * `ProfileRole` daria a ele o menu inteiro do Admin sem que o resto do app soubesse
 * atendê-lo. Ver a ressalva de produção no `MetasViewSelectionContext`.
 *
 * O superadmin não desdobra · ele é operação interna e lê como Admin da conta.
 */
export function resolveViewProfile(
  profile: ProfileRole,
  leaderView: MetasLeaderView,
  adminView: MetasAdminView,
): MetasViewProfile {
  if (profile === 'leader') return leaderView === 'team' ? 'leader-team' : 'leader-org';
  if (profile === 'collaborator') return 'collaborator';
  if (profile === 'admin') return adminView === 'unit' ? 'admin-unit' : 'admin';
  return 'admin'; // superadmin
}

export function personaForViewProfile(view: MetasViewProfile): string | null {
  return VIEW_PERSONA[view] ?? null;
}

/**
 * Nome do usuário "logado" pra pré-preencher o Responsável ao criar OKR/KR.
 * Como o perfil não guarda identidade, usamos a persona do perfil. Admin não tem
 * persona fixa · cai no líder de Org (Roberta Souza) como default razoável.
 */
export function currentUserName(view: MetasViewProfile): string {
  return personaForViewProfile(view) ?? 'Roberta Souza';
}

/**
 * Setor/Área do usuário "logado" pra pré-preencher o campo ao criar KR. Herda do
 * USUÁRIO que faz a ação (não do OKR pai): derivado do(s) time(s) da persona na
 * árvore (mesma lógica de visibilidade). Admin e Líder de Org não têm time fixo ·
 * retorna '' (campo abre vazio, o usuário escolhe).
 */
export function currentUserSector(
  view: MetasViewProfile,
  okrs: OKR[],
  krs: KeyResult[],
): string {
  const persona = personaForViewProfile(view);
  if (!persona) return '';
  return Array.from(personaTeamSectors(persona, okrs, krs))[0] ?? '';
}

export function isAllAccessView(view: MetasViewProfile): boolean {
  return view === 'admin';
}

/**
 * Pode criar OKR? Só Administrador ou Gestor (Líder de Org/Time). Colaborador não
 * vê o CTA "Criar OKR" (card OKR V2 · Cenário 10). A barreira de backend (Cenário 11)
 * é responsabilidade da API, fora do protótipo.
 */
export function canCreateOkr(view: MetasViewProfile): boolean {
  return view !== 'collaborator';
}

/**
 * Pode criar KR neste OKR? (card OKR V2 · matriz de permissão de criação de KR)
 *   - Admin e Gestor (Líder de Org/Time): sempre.
 *   - Colaborador: em OKR Organizacional (qualquer); em OKR de Time só se o seu
 *     setor == Setor/Área do OKR, OU se o OKR é "Squad" (público a todos).
 * Fora disso o CTA "Criar Key Result" não aparece. A barreira de backend é da API.
 */
export function canCreateKr(
  view: MetasViewProfile,
  okr: OKR,
  okrs: OKR[],
  krs: KeyResult[],
): boolean {
  if (view !== 'collaborator') return true; // Admin + Líder de Org/Time
  if (okr.ownerType === 'organization') return true;
  if (okr.ownerType === 'team') {
    if (okr.sector === 'Squad') return true;
    return okr.sector != null && okr.sector === currentUserSector(view, okrs, krs);
  }
  return false;
}

/**
 * Pode editar este OKR? Restrito ao Admin e ao Responsável (criador). Diferente
 * de encerrar/excluir (canCloseOkr), que o Líder também alcança no seu subtree.
 */
export function canEditOkr(view: MetasViewProfile, okr: OKR): boolean {
  if (isAllAccessView(view)) return true;
  const persona = personaForViewProfile(view);
  return persona != null && okrResponsible(okr) === persona;
}

/**
 * Pode editar este KR? Com "Bloquear edição" (editLocked) ativo, só o Admin e
 * quem MARCOU o bloqueio (`editLockedBy`) editam · NÃO necessariamente quem criou
 * nem o responsável (que pode ter sido reatribuído). Sem trava, a decisão fica com
 * o gate de gestão do KR (canCloseKr) · este helper não restringe.
 */
export function canEditKr(view: MetasViewProfile, kr: KeyResult): boolean {
  if (!kr.editLocked) return true;
  if (isAllAccessView(view)) return true;
  const persona = personaForViewProfile(view);
  return persona != null && kr.editLockedBy === persona;
}

/** Mapeia o perfil de visualização (4 valores) no papel de permissão (3 papéis).
 *  Líder de Org e de Time colapsam em `leader` (Gestor). */
export function editRoleForViewProfile(view: MetasViewProfile): KrEditRole {
  if (view === 'admin') return 'admin';
  if (view === 'admin-unit') return 'admin-unit';
  if (view === 'leader-org' || view === 'leader-team') return 'leader';
  return 'collaborator';
}

/**
 * Config global "Quem pode editar KR" (Admin · Configurações). O papel do viewer
 * precisa estar na lista `editRoles` pra ele editar KR/sub-KR · fora dela, o item
 * "Editar" some do menu e o checkbox "Bloquear edição" some dos modais (o viewer só
 * visualiza). Gate ortogonal ao `editLocked` por-KR: vale mesmo sem trava individual.
 */
export function isKrEditBlockedForViewer(
  view: MetasViewProfile,
  editRoles: readonly KrEditRole[],
): boolean {
  const role = editRoleForViewProfile(view);
  // Admin sempre edita · papel fixo, não desmarcável no MultiSelect de Configurações.
  if (role === 'admin') return false;
  return !editRoles.includes(role);
}

/** Há OKR de Time ou KR vinculado a este OKR (descendente direto, não deletado)? */
export function okrHasLinkedItems(
  okrId: string,
  okrs: OKR[],
  krs: KeyResult[],
  deletedOkrIds?: Set<string>,
): boolean {
  const hasChildOkr = okrs.some(o => o.parentOkrId === okrId && !deletedOkrIds?.has(o.id));
  const hasKr = krs.some(k => k.okrId === okrId);
  return hasChildOkr || hasKr;
}

function okrResponsible(okr: OKR): string {
  return okr.responsible ?? okr.owner;
}

/** Expande um conjunto de OKRs raiz com todos os descendentes (via parentOkrId). */
function expandSubtree(rootIds: Set<string>, okrs: OKR[]): Set<string> {
  const result = new Set(rootIds);
  let changed = true;
  while (changed) {
    changed = false;
    for (const o of okrs) {
      if (o.parentOkrId && result.has(o.parentOkrId) && !result.has(o.id)) {
        result.add(o.id);
        changed = true;
      }
    }
  }
  return result;
}

/** OKRs em que a persona é responsável (raízes do seu domínio). */
function ownedOkrIds(persona: string, okrs: OKR[]): Set<string> {
  return new Set(okrs.filter(o => okrResponsible(o) === persona).map(o => o.id));
}

/** Setor do OKR de Time mais próximo subindo a cadeia de parentOkrId. */
function nearestTeamSector(okrId: string, okrs: OKR[]): string | undefined {
  let current = okrs.find(o => o.id === okrId);
  const seen = new Set<string>();
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    if (current.ownerType === 'team' && current.sector) return current.sector;
    current = current.parentOkrId ? okrs.find(o => o.id === current!.parentOkrId) : undefined;
  }
  return undefined;
}

/** Times (setores) a que a persona pertence: setor dos KRs/OKRs que é responsável. */
function personaTeamSectors(persona: string, okrs: OKR[], krs: KeyResult[]): Set<string> {
  const sectors = new Set<string>();
  for (const kr of krs) {
    if (kr.responsible === persona) {
      const sector = nearestTeamSector(kr.okrId, okrs);
      if (sector) sectors.add(sector);
    }
  }
  for (const o of okrs) {
    if (okrResponsible(o) === persona && o.ownerType === 'team' && o.sector) {
      sectors.add(o.sector);
    }
  }
  return sectors;
}

/** OKRs que formam o domínio da persona (onde ela "manda" / contribui), já expandido. */
function domainOkrIds(view: MetasViewProfile, persona: string, okrs: OKR[], krs: KeyResult[]): Set<string> {
  const roots = new Set<string>();

  // OKR de Time "Squad" · squad multidisciplinar · público a TODOS os perfis
  // (qualquer um vê e pode criar KR ligado a ele).
  for (const o of okrs) {
    if (o.ownerType === 'team' && o.sector === 'Squad') roots.add(o.id);
  }

  if (view === 'leader-org' || view === 'leader-team') {
    for (const id of ownedOkrIds(persona, okrs)) roots.add(id);
  } else {
    // Colaborador: OKRs de Time do seu setor + OKRs com KR próprio.
    const teamSectors = personaTeamSectors(persona, okrs, krs);
    for (const o of okrs) {
      if (o.ownerType === 'team' && o.sector !== undefined && teamSectors.has(o.sector)) roots.add(o.id);
    }
    for (const kr of krs) {
      if (kr.responsible === persona) roots.add(kr.okrId);
    }
  }

  return expandSubtree(roots, okrs);
}

/**
 * KRs descendentes (qualquer profundidade) de algum KR cujo responsável é a
 * persona. O dono do KR de origem gerencia toda a decomposição abaixo, então vê
 * todos os sub-KRs · inclusive os marcados como Visibilidade restrita.
 */
function descendantsOfKrsOwnedBy(persona: string, krs: KeyResult[]): Set<string> {
  const byId = new Map(krs.map(k => [k.id, k]));
  const result = new Set<string>();
  for (const kr of krs) {
    let current = kr.parentKrId ? byId.get(kr.parentKrId) : undefined;
    const seen = new Set<string>();
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      if (current.responsible === persona) {
        result.add(kr.id);
        break;
      }
      current = current.parentKrId ? byId.get(current.parentKrId) : undefined;
    }
  }
  return result;
}

export interface MetasVisibility {
  okrIds: Set<string>;
  krIds: Set<string>;
}

/**
 * Conjunto de OKRs/KRs visíveis. `null` = vê tudo (Admin).
 * OKRs de Org entram sempre (box público); os filhos só se no domínio da persona.
 */
export function computeMetasVisibility(
  view: MetasViewProfile,
  okrs: OKR[],
  krs: KeyResult[],
): MetasVisibility | null {
  if (isAllAccessView(view)) return null;
  const persona = personaForViewProfile(view);
  if (!persona) return null;

  /**
   * Administrador comum · administra a PRÓPRIA UNIDADE.
   *
   * Recorta por unidade da PESSOA RESPONSÁVEL, e não por setor: setor é a área
   * (Marketing, CS) e atravessa unidades; unidade é o endereço. Quem responde por um KR
   * fora da unidade dele não aparece, mesmo que o setor coincida.
   *
   * ⚠️ Os OKRs de ORGANIZAÇÃO continuam visíveis, como para todos os outros perfis · são
   * o compromisso da empresa inteira, e escondê-los deixaria o Admin comum sem a régua
   * contra a qual a unidade dele se compara. O que ele NÃO vê é o KR de gente de outra
   * unidade, que é o que a restrição pede.
   */
  if (view === 'admin-unit') {
    const unit = collaboratorUnit(persona);
    if (!unit) return null;
    const inUnit = (name?: string) => !!name && collaboratorUnit(name) === unit;

    const krIds = new Set<string>();
    for (const kr of krs) {
      if (inUnit(kr.responsible)) krIds.add(kr.id);
    }
    const okrIds = new Set<string>();
    for (const o of okrs) {
      // OKR de Org é público · e OKR de time entra se tem KR de alguém da unidade.
      if (o.ownerType === 'organization' || inUnit(o.responsible ?? o.owner)) okrIds.add(o.id);
    }
    for (const kr of krs) {
      if (krIds.has(kr.id)) okrIds.add(kr.okrId);
    }
    return { okrIds, krIds };
  }

  const okrIds = new Set<string>();
  // Box dos OKRs de Org é público a todos.
  for (const o of okrs) {
    if (o.ownerType === 'organization') okrIds.add(o.id);
  }
  // Domínio da persona (OKRs de Time abaixo do seu / do seu time).
  const domain = domainOkrIds(view, persona, okrs, krs);
  for (const id of domain) okrIds.add(id);

  const krIds = new Set<string>();
  if (view === 'collaborator') {
    // Colaborador NÃO vê todos os KRs do domínio · só:
    //  - os seus (responsável);
    //  - o KR de origem que ele desdobra (ele tem um sub-KR abaixo dele);
    //  - os KRs irmãos do mesmo desdobramento (mesmo KR de origem), exceto se marcados
    //    com Visibilidade restrita (`restricted`).
    const parentsHeDesdobra = new Set<string>();
    for (const kr of krs) {
      if (kr.responsible === persona && kr.parentKrId) parentsHeDesdobra.add(kr.parentKrId);
    }
    for (const kr of krs) {
      if (kr.responsible === persona) {
        krIds.add(kr.id); // próprio
      } else if (parentsHeDesdobra.has(kr.id)) {
        krIds.add(kr.id); // KR de origem que ele desdobra
      } else if (kr.parentKrId && parentsHeDesdobra.has(kr.parentKrId) && !kr.restricted) {
        krIds.add(kr.id); // irmão de desdobramento · só se não for restrito
      }
    }
  } else {
    // Líder · vê todos os KRs do seu domínio (subtree) + os próprios.
    for (const kr of krs) {
      if (domain.has(kr.okrId) || kr.responsible === persona) krIds.add(kr.id);
    }
  }

  // Dono do KR de origem · quem é responsável de um KR enxerga TODO o desdobramento
  // abaixo dele (sub-KRs em qualquer profundidade), restrito ou não · é o gestor
  // daquela decomposição. Vale pra líder e colaborador. Não anula o `restricted`
  // entre irmãos-pares (quem só tem um sub-KR ao lado continua sem ver o restrito).
  for (const id of descendantsOfKrsOwnedBy(persona, krs)) krIds.add(id);

  return { okrIds, krIds };
}

/**
 * Pode fazer check-in (atualizar o valor) deste KR?
 *   - Admin: sempre (inclusive em KR com "Bloquear check-in").
 *   - KR com `checkInLocked`: EXCLUSIVO do Admin · Líder/Gestor e Colaborador não
 *     veem o botão de check-in.
 *   - Líder: comportamento padrão (sem restrição extra além do bloqueio acima).
 *   - Colaborador: EXCLUSIVO dos KRs em que é responsável. KRs de colega que ele
 *     só visualiza (desdobramento) não recebem check-in dele.
 */
export function canCheckInKr(view: MetasViewProfile, kr: KeyResult): boolean {
  if (isAllAccessView(view)) return true;
  // "Bloquear check-in" · Admin travou este KR · só ele faz check-in. O botão
  // some para Colaborador e Líder/Gestor (Admin já retornou true acima).
  if (kr.checkInLocked) return false;
  const persona = personaForViewProfile(view);
  if (!persona) return true;
  if (view === 'collaborator') return kr.responsible === persona;
  return true;
}

/**
 * Pode editar a observação (`comment`) de um check-in já registrado?
 * Só quem escreveu (responsável do check-in) ou Admin. Líder NÃO edita a
 * observação de um liderado · ele comenta (análise) via canReviewCheckIn.
 */
export function canEditCheckInComment(view: MetasViewProfile, checkIn: CheckIn): boolean {
  if (isAllAccessView(view)) return true;
  return personaForViewProfile(view) === checkIn.responsible;
}

/**
 * Pode comentar (deixar análise) e sinalizar "resultado não aceito" no histórico
 * de um check-in? Qualquer LÍDER que gerencia o KR, o Administrador comum dentro da
 * unidade dele, ou o Administrador da conta. Colaborador só lê o thread (não comenta
 * nem rejeita).
 *
 * "Gerencia o KR" (mesma noção de canCloseKr, sem incluir o próprio responsável):
 *   - é o gestor direto do KR (getManagerForKr), OU
 *   - é líder e o KR está sob um OKR que ele criou (subtree), OU
 *   - é líder e aparece na cadeia de KR de origem acima deste KR.
 *
 * ⚠️ **O Administrador comum analisa dentro da unidade** (decisão do PO, 20/09/2026).
 * A gestão é em camadas: ele responde pela unidade como o Administrador da conta
 * responde por todas, e contestar o resultado registrado ali é parte disso. Antes ele
 * caía no corte de "só líderes analisam" e ficava sem porta nenhuma · o que criava a
 * assimetria de ele DECLARAR nível de confiança (regra que deriva do check-in) e não
 * poder contestar o resultado já registrado.
 *
 * Moderar comentário de terceiro continua exclusivo do Administrador da conta
 * (`canEditManagerComment`) · nem o líder que gerencia o KR faz isso.
 */
export function canReviewCheckIn(
  view: MetasViewProfile,
  kr: KeyResult,
  okrs: OKR[],
  krs: KeyResult[],
): boolean {
  if (isAllAccessView(view)) return true;
  const persona = personaForViewProfile(view);
  if (!persona) return false;
  /* Recorte pela unidade do RESPONSÁVEL do KR · o mesmo critério de
     `computeMetasVisibility` e `overviewVisibleKrIds`. Outro critério aqui o deixaria
     analisando KR que a tela dele nem lista. */
  if (view === 'admin-unit') {
    const unit = collaboratorUnit(persona);
    return !!unit && collaboratorUnit(kr.responsible) === unit;
  }
  // Colaborador não é reviewer, mesmo sendo o responsável pelo KR.
  if (view !== 'leader-org' && view !== 'leader-team') return false;
  if (getManagerForKr(kr, okrs, krs) === persona) return true;
  // Líder acima do KR · KRs sob OKRs que criou + cadeia de KR de origem.
  if (expandSubtree(ownedOkrIds(persona, okrs), okrs).has(kr.okrId)) return true;
  let current: KeyResult | undefined = kr;
  const seen = new Set<string>();
  while (current?.parentKrId && !seen.has(current.id)) {
    seen.add(current.id);
    const parent = krs.find(k => k.id === current!.parentKrId);
    if (parent?.responsible === persona) return true;
    current = parent;
  }
  return false;
}

/** Pode editar/remover um comentário de análise? Só o autor do comentário ou Admin. */
export function canEditManagerComment(
  view: MetasViewProfile,
  comment: CheckInManagerComment,
): boolean {
  if (isAllAccessView(view)) return true;
  return personaForViewProfile(view) === comment.author;
}

/**
 * KRs relevantes ao usuário logado pra a tela Overview (listas de KR). `null` =
 * Admin (todos). Diferente de computeMetasVisibility: aqui é por RESPONSABILIDADE
 * (não há boxes públicos de Org). Os gráficos da Overview seguem globais.
 *   - Líder: KRs do seu subtree (dele + subordinados diretos/indiretos).
 *   - Colaborador: só os KRs em que é responsável.
 */
export function overviewVisibleKrIds(
  view: MetasViewProfile,
  okrs: OKR[],
  krs: KeyResult[],
): Set<string> | null {
  if (isAllAccessView(view)) return null;
  const persona = personaForViewProfile(view);
  if (!persona) return null;

  const result = new Set<string>();
  /* Administrador comum · a Overview dele é a da UNIDADE. Mesmo recorte do
     `computeMetasVisibility` · duas regras para "o que ele enxerga" divergiriam na
     primeira mudança, e a Overview é justamente onde o vazamento apareceria primeiro
     (ela lista pessoas, não só KRs). */
  if (view === 'admin-unit') {
    const unit = collaboratorUnit(persona);
    if (!unit) return null;
    for (const kr of krs) {
      if (collaboratorUnit(kr.responsible) === unit) result.add(kr.id);
    }
    return result;
  }
  if (view === 'collaborator') {
    for (const kr of krs) {
      if (kr.responsible === persona) result.add(kr.id);
    }
    return result;
  }
  // Líder (org/time): tudo abaixo do(s) OKR(s) que é responsável + os próprios.
  const subtree = expandSubtree(ownedOkrIds(persona, okrs), okrs);
  for (const kr of krs) {
    if (subtree.has(kr.okrId) || kr.responsible === persona) result.add(kr.id);
  }
  return result;
}

/**
 * Pode encerrar OU excluir um OKR/KR (mesma regra pros dois)?
 *   - Admin: qualquer um.
 *   - Líder (org/time): o que criou (responsável · proxy de "quem criou") + o que
 *     foi criado por liderados diretos/indiretos (subtree de OKR + cadeia de KR de origem).
 *   - Colaborador: estrito · só o que ele mesmo criou (responsable === persona).
 */
export function canCloseOkr(view: MetasViewProfile, okr: OKR, okrs: OKR[]): boolean {
  if (isAllAccessView(view)) return true;
  const persona = personaForViewProfile(view);
  if (!persona) return false;
  if (okrResponsible(okr) === persona) return true;
  // Líder também pega o subtree (OKRs criados por liderados diretos/indiretos).
  if (view === 'leader-org' || view === 'leader-team') {
    return expandSubtree(ownedOkrIds(persona, okrs), okrs).has(okr.id);
  }
  return false;
}

export function canCloseKr(
  view: MetasViewProfile,
  kr: KeyResult,
  okrs: OKR[],
  krs: KeyResult[],
): boolean {
  if (isAllAccessView(view)) return true;
  const persona = personaForViewProfile(view);
  if (!persona) return false;
  if (kr.responsible === persona) return true;
  if (view !== 'leader-org' && view !== 'leader-team') return false;
  // Líder · KRs sob OKRs que ele criou + KRs sob KRs que ele criou (cadeia de KR de origem).
  if (expandSubtree(ownedOkrIds(persona, okrs), okrs).has(kr.okrId)) return true;
  let current: KeyResult | undefined = kr;
  const seen = new Set<string>();
  while (current?.parentKrId && !seen.has(current.id)) {
    seen.add(current.id);
    const parent = krs.find(k => k.id === current!.parentKrId);
    if (parent?.responsible === persona) return true;
    current = parent;
  }
  return false;
}

/**
 * Pode editar os CAMPOS deste KR (título, meta, responsável…)? Composição dos três
 * gates que sempre andam juntos, na ordem em que se aplicam:
 *   1. config global de papéis (`krEditRoles`) · fora da lista, nunca edita;
 *   2. trava individual `editLocked` · só Admin e quem marcou;
 *   3. sem trava, decide o gate de gestão do KR (`canCloseKr`).
 *
 * Existia repetida na linha do KR da árvore e no painel de distribuição de metas ·
 * as três cópias tinham que concordar, então virou uma função.
 */
export function canEditKrFields(
  view: MetasViewProfile,
  kr: KeyResult,
  okrs: OKR[],
  krs: KeyResult[],
  editRoles: readonly KrEditRole[],
): boolean {
  if (isKrEditBlockedForViewer(view, editRoles)) return false;
  if (kr.editLocked) return canEditKr(view, kr);
  return canCloseKr(view, kr, okrs, krs);
}

/** O KR ou algum descendente (sub-KR, qualquer profundidade via parentKrId) tem
 *  check-in registrado? A exclusão é em cascata, então um sub-KR com resultado conta. */
export function krSubtreeHasCheckIns(
  kr: KeyResult,
  checkIns: CheckIn[],
  krs: KeyResult[],
): boolean {
  const ids = new Set<string>([kr.id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const k of krs) {
      if (k.parentKrId && ids.has(k.parentKrId) && !ids.has(k.id)) {
        ids.add(k.id);
        changed = true;
      }
    }
  }
  return checkIns.some(ci => ids.has(ci.krId));
}

/**
 * Pode EXCLUIR este KR? Além do gate de gestão (canCloseKr, que também rege Encerrar),
 * o Colaborador NÃO exclui KR que já tem check-in (resultado registrado) · nem se algum
 * sub-KR tiver, porque a exclusão é em cascata e apagaria o resultado. Encerrar segue
 * liberado (preserva o resultado). Admin/Gestor não são afetados por esta regra.
 */
export function canDeleteKr(
  view: MetasViewProfile,
  kr: KeyResult,
  okrs: OKR[],
  krs: KeyResult[],
  checkIns: CheckIn[],
): boolean {
  if (!canCloseKr(view, kr, okrs, krs)) return false;
  if (view === 'collaborator' && krSubtreeHasCheckIns(kr, checkIns, krs)) return false;
  return true;
}
