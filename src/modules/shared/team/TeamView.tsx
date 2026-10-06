import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, DropdownMenu, EmptyState, Icon, ModuleHeader } from '@smartleader/ui';
import EmployeeCard from './components/EmployeeCard';
import type { FeedbackKey } from './components/EmployeeCard';
import type { Employee } from './data/mockEmployees';
import { EMPLOYEES, EMPLOYEE_TOTAL } from './data/mockEmployees';
import styles from './TeamView.module.css';

type SortId = 'az' | 'za' | 'score' | 'points';

interface SortOption {
  id: SortId;
  label: string;
  /** Rótulo curto repetido em cada card. */
  short: string;
}

const SORT_OPTIONS: readonly SortOption[] = [
  { id: 'az', label: 'Nome (A - Z)', short: 'A - Z' },
  { id: 'za', label: 'Nome (Z - A)', short: 'Z - A' },
  { id: 'score', label: 'Maior nota', short: 'Nota' },
  { id: 'points', label: 'Mais pontos', short: 'Pontos' },
];

const GROUP_OPTIONS = ['Sem agrupamento', 'Por área', 'Por cargo', 'Por líder'];

function sortEmployees(list: readonly Employee[], sort: SortId): Employee[] {
  const copy = [...list];
  switch (sort) {
    case 'za':
      return copy.sort((a, b) => b.name.localeCompare(a.name, 'pt-BR'));
    case 'score':
      return copy.sort((a, b) => b.score - a.score);
    case 'points':
      return copy.sort((a, b) => b.points - a.points);
    default:
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }
}

/**
 * Equipe · Colaboradores.
 *
 * Header e barra de busca são o `ModuleHeader` do DS, sem customização · o
 * pedido foi redesenhar o card, não o chrome da página. O que existe de local
 * aqui é a grade e o `EmployeeCard`.
 *
 * A contagem no título mostra o total da empresa, não o tamanho do mock: a
 * tela real pagina, e trocar o número por "12" faria o protótipo mentir sobre
 * a escala do problema (175 cards é o que torna a densidade do card um
 * assunto de design).
 */
export function TeamView() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortId>('az');
  const [group, setGroup] = useState(GROUP_OPTIONS[0]);

  const currentSort = SORT_OPTIONS.find((o) => o.id === sort) ?? SORT_OPTIONS[0];

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = term
      ? EMPLOYEES.filter((e) =>
          `${e.name} ${e.role} ${e.area}`.toLowerCase().includes(term),
        )
      : EMPLOYEES;
    return sortEmployees(filtered, sort);
  }, [search, sort]);

  /* Com busca ativa a contagem é a real; sem busca, é o total da empresa. */
  const count = search.trim() ? visible.length : EMPLOYEE_TOTAL;

  const handleOpen = useCallback(
    (employee: Employee) => navigate(`/profile/${employee.id}`),
    [navigate],
  );

  const handleImpersonate = useCallback((employee: Employee) => {
    /* Protótipo · impersonar de verdade troca a sessão inteira. */
    window.alert(`Impersonar ${employee.name} · ação simulada no protótipo.`);
  }, []);

  /* Os atalhos do card levam pras telas de PDI, Treinamento e Feedback, que
     ainda não existem no Nutshell · no protótipo eles só confirmam o destino. */
  const handleOpenTrack = useCallback((employee: Employee, track: 'pdi' | 'training') => {
    const label = track === 'pdi' ? 'PDI' : 'Treinamentos';
    window.alert(`${label} de ${employee.name} · tela ainda não está no protótipo.`);
  }, []);

  const handleOpenFeedback = useCallback((employee: Employee, key: FeedbackKey) => {
    const labels: Record<FeedbackKey, string> = {
      improvement: 'Feedback de Melhoria',
      favorable: 'Feedback Favorável',
      special: 'Feedback Especial',
      express: 'Avaliação Expressa',
    };
    window.alert(`${labels[key]} de ${employee.name} · tela ainda não está no protótipo.`);
  }, []);

  return (
    <div>
      <ModuleHeader
        title="Equipe"
        subtitle="Acompanhe seu time fazendo gestão contínua com registro de feedbacks, elogios e avaliações expressas."
        searchPlaceholder="Digite sua busca"
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <>
            <Button
              variant="tertiary"
              size="md"
              iconLeading={
                <Icon name="filter-funnel-01" variant="single" size={18} strokeWidth={1.75} />
              }
            >
              Filtro Smart
            </Button>

            <DropdownMenu
              placement="bottom-end"
              trigger={
                <Button
                  variant="tertiary"
                  size="md"
                  iconLeading={
                    <Icon name="layers-three-01" variant="single" size={18} strokeWidth={1.75} />
                  }
                  iconTrailing={
                    <Icon name="chevron-down" variant="single" size={16} strokeWidth={2} />
                  }
                >
                  Agrupar
                </Button>
              }
              items={GROUP_OPTIONS.map((label) => ({
                id: label,
                label,
                icon:
                  label === group ? (
                    <Icon name="check" variant="single" size={16} strokeWidth={2.5} />
                  ) : undefined,
                onSelect: () => setGroup(label),
              }))}
            />

            <DropdownMenu
              placement="bottom-end"
              trigger={
                <Button
                  variant="tertiary"
                  size="md"
                  iconLeading={
                    <Icon name="settings-01" variant="single" size={18} strokeWidth={1.75} />
                  }
                  iconTrailing={
                    <Icon name="chevron-down" variant="single" size={16} strokeWidth={2} />
                  }
                >
                  Ações
                </Button>
              }
              items={[
                ...SORT_OPTIONS.map((option) => ({
                  id: option.id,
                  label: `Ordenar por ${option.label}`,
                  icon:
                    option.id === sort ? (
                      <Icon name="check" variant="single" size={16} strokeWidth={2.5} />
                    ) : undefined,
                  onSelect: () => setSort(option.id),
                })),
                { type: 'separator' as const },
                {
                  id: 'export',
                  label: 'Exportar lista',
                  icon: <Icon name="download-01" variant="single" size={16} strokeWidth={1.75} />,
                },
                {
                  id: 'import',
                  label: 'Importar colaboradores',
                  icon: <Icon name="upload-01" variant="single" size={16} strokeWidth={1.75} />,
                },
              ]}
            />

            <Button
              variant="primary"
              size="md"
              iconLeading={<Icon name="plus" variant="single" size={18} strokeWidth={2} />}
            >
              Colaborador
            </Button>
          </>
        }
      />

      <div className={styles.body}>
        <h2 className={styles.sectionTitle}>Colaboradores ({count})</h2>

        {visible.length === 0 ? (
          <EmptyState
            icon={<Icon name="users-01" variant="single" size={24} strokeWidth={1.75} />}
            title="Nenhum colaborador encontrado"
            subtitle="Tente ajustar a busca ou os filtros para ver mais resultados."
          />
        ) : (
          <div className={styles.grid}>
            {visible.map((employee) => (
              <EmployeeCard
                key={employee.id}
                employee={employee}
                sortLabel={currentSort.short}
                onOpen={handleOpen}
                onOpenTrack={handleOpenTrack}
                onOpenFeedback={handleOpenFeedback}
                onImpersonate={handleImpersonate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TeamView;
