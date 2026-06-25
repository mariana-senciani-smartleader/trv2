import { useMemo, useState } from 'react';
import { Plus, Pencil, Store, MapPin, Search } from 'lucide-react';
import { Input, Select, Button, Badge, Toggle, EmptyState } from '@smartleader/ui';
import { useMarketplaceStore } from '../../../shared/marketplace/hooks/useMarketplaceStore';
import { formatUnitLocation } from '../../../shared/marketplace/format';
import UnitFormModal from '../components/UnitFormModal/UnitFormModal';
import DeactivateUnitModal from '../components/DeactivateUnitModal/DeactivateUnitModal';
import type { NewUnitDraft, PickupUnit, UnitStatus } from '../../../shared/marketplace/types';
import styles from './UnitsManagementView.module.css';

type StatusFilter = 'all' | 'active' | 'inactive';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativa' },
  { value: 'inactive', label: 'Inativa' },
];

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function UnitsManagementView() {
  const {
    units,
    createUnit,
    updateUnit,
    deactivateUnit,
    redirectOrdersUnit,
    pendingPickupOrders,
    activeUnits,
  } = useMarketplaceStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PickupUnit | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<PickupUnit | null>(null);

  const filtered = useMemo(() => {
    let list = units;
    if (statusFilter !== 'all') list = list.filter((u) => u.status === (statusFilter as UnitStatus));
    const q = search.trim().toLowerCase();
    if (q) list = list.filter((u) => u.name.toLowerCase().includes(q));
    return [...list].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
      return b.createdAt - a.createdAt;
    });
  }, [units, search, statusFilter]);

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(unit: PickupUnit) {
    setEditing(unit);
    setFormOpen(true);
  }

  function handleSave(draft: NewUnitDraft) {
    if (editing) {
      updateUnit(editing.id, draft);
    } else {
      createUnit(draft);
    }
    setFormOpen(false);
    setEditing(null);
  }

  function handleToggle(unit: PickupUnit, next: boolean) {
    if (next) return;
    const pending = pendingPickupOrders(unit.id);
    if (pending.length > 0) {
      setDeactivateTarget(unit);
    } else {
      deactivateUnit(unit.id);
    }
  }

  function handleConfirmDeactivate(destinationId: string) {
    if (!deactivateTarget) return;
    const ids = pendingPickupOrders(deactivateTarget.id).map((o) => o.id);
    redirectOrdersUnit(ids, destinationId);
    deactivateUnit(deactivateTarget.id);
    setDeactivateTarget(null);
  }

  const pendingForTarget = deactivateTarget ? pendingPickupOrders(deactivateTarget.id) : [];
  const destinations = deactivateTarget
    ? activeUnits().filter((u) => u.id !== deactivateTarget.id)
    : [];

  return (
    <div className={styles.module}>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <div className={styles.searchBox}>
            <Input
              size="md"
              placeholder="Buscar unidade"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              iconLeading={<Search size={18} />}
              aria-label="Buscar unidade"
            />
          </div>
          <div className={styles.statusFilter}>
            <Select
              id="units-status-filter"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as StatusFilter)}
            />
          </div>
        </div>
        <div className={styles.toolbarRight}>
          <Button variant="primary" iconLeading={<Plus size={18} />} onClick={openNew}>
            Nova unidade
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={styles.emptyWrap}>
          <EmptyState
            icon={<Store />}
            title="Nenhuma unidade encontrada"
            subtitle="Cadastre a primeira unidade de retirada."
            action={{ label: 'Nova unidade', icon: <Plus size={18} />, onClick: openNew }}
          />
        </div>
      ) : (
        <div className={styles.list}>
          <div className={`${styles.row} ${styles.headRow}`}>
            <span>Unidade</span>
            <span>Endereço</span>
            <span>Criação</span>
            <span className={styles.statusCol}>Status</span>
            <span className={styles.actionsCol}>Ações</span>
          </div>
          {filtered.map((unit) => {
            const isActive = unit.status === 'active';
            const pending = isActive ? pendingPickupOrders(unit.id).length : 0;
            return (
              <div key={unit.id} className={styles.row}>
                <div className={styles.unitCell}>
                  <span className={styles.unitName}>{unit.name}</span>
                  {pending > 0 && (
                    <span className={styles.pending}>{pending} pendente(s) de retirada</span>
                  )}
                </div>
                <div className={styles.addressCell}>
                  <MapPin size={14} aria-hidden="true" />
                  {formatUnitLocation(unit)}
                </div>
                <span className={styles.dateCell}>{formatDate(unit.createdAt)}</span>
                <div className={styles.statusCol}>
                  <Toggle
                    checked={isActive}
                    disabled={!isActive}
                    onChange={(next) => handleToggle(unit, next)}
                    aria-label={isActive ? `Desativar ${unit.name}` : `${unit.name} inativa`}
                  />
                  <Badge type="pill-color" color={isActive ? 'success' : 'gray'}>
                    {isActive ? 'Ativa' : 'Inativa'}
                  </Badge>
                </div>
                <div className={styles.actionsCol}>
                  <Button
                    variant="secondary"
                    size="sm"
                    iconLeading={<Pencil size={16} />}
                    onClick={() => openEdit(unit)}
                  >
                    Editar
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <UnitFormModal
        key={editing?.id ?? 'new'}
        open={formOpen}
        initialValue={editing}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSave={handleSave}
      />

      <DeactivateUnitModal
        open={deactivateTarget !== null}
        unit={deactivateTarget}
        pendingOrders={pendingForTarget}
        destinations={destinations}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleConfirmDeactivate}
      />
    </div>
  );
}
