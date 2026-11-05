import { useState } from 'react';
import { MapPin, Plus, Pencil, Trash2, Star, AlertTriangle } from 'lucide-react';
import { Button, Badge, EmptyState, Modal } from '@smartleader/ui';
import { useMarketplaceStore } from '../../../shared/marketplace/hooks/useMarketplaceStore';
import { formatAddressLine } from '../../../shared/marketplace/format';
import AddressFormModal from '../components/AddressFormModal/AddressFormModal';
import type { Address, NewAddressDraft } from '../data/types';
import styles from './AddressManagementView.module.css';

export default function AddressManagementView() {
  const {
    addresses,
    addAddress,
    updateAddress,
    setDefaultAddress,
    removeAddress,
    ordersUsingAddress,
  } = useMarketplaceStore();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [removeTarget, setRemoveTarget] = useState<Address | null>(null);

  const savedAddresses = addresses.filter((a) => a.saved);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(address: Address) {
    setEditing(address);
    setFormOpen(true);
  }

  function handleSave(draft: NewAddressDraft) {
    if (editing) {
      updateAddress(editing.id, draft);
    } else {
      addAddress(draft);
    }
    setFormOpen(false);
    setEditing(null);
  }

  function handleRemoveClick(address: Address) {
    const linked = ordersUsingAddress(address.id);
    if (linked.length > 0) {
      setRemoveTarget(address);
    } else {
      removeAddress(address.id);
    }
  }

  function confirmRemove() {
    if (removeTarget) removeAddress(removeTarget.id);
    setRemoveTarget(null);
  }

  const linkedOrders = removeTarget ? ordersUsingAddress(removeTarget.id) : [];

  return (
    <div className={styles.view}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Meus endereços</h2>
          <p className={styles.subtitle}>
            Gerencie seus endereços de entrega. Eles ficam disponíveis no carrinho.
          </p>
        </div>
        <Button variant="primary" iconLeading={<Plus size={18} />} onClick={openAdd}>
          Adicionar endereço
        </Button>
      </div>

      {savedAddresses.length === 0 ? (
        <div className={styles.emptyWrap}>
          <EmptyState
            icon={<MapPin />}
            title="Nenhum endereço salvo"
            subtitle="Adicione um endereço para agilizar suas próximas compras."
            action={{ label: 'Adicionar endereço', icon: <Plus size={18} />, onClick: openAdd }}
          />
        </div>
      ) : (
        <div className={styles.list}>
          {savedAddresses.map((address) => (
            <div key={address.id} className={styles.card}>
              <div className={styles.cardIcon}>
                <MapPin size={18} aria-hidden="true" />
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardTitleRow}>
                  <span className={styles.cardLabel}>{address.label}</span>
                  {address.isDefault && (
                    <Badge type="pill-color" color="success" icon="icon-leading" iconLeading={<Star size={12} />}>
                      Padrão
                    </Badge>
                  )}
                </div>
                <p className={styles.cardLine}>{formatAddressLine(address)}</p>
                {address.complement && <p className={styles.cardLine}>{address.complement}</p>}
                <p className={styles.cardCep}>CEP {address.cep}</p>
              </div>
              <div className={styles.cardActions}>
                {!address.isDefault && (
                  <Button
                    variant="secondary"
                    size="sm"
                    iconLeading={<Star size={16} />}
                    onClick={() => setDefaultAddress(address.id)}
                  >
                    Definir como padrão
                  </Button>
                )}
                <Button variant="secondary" size="sm" iconLeading={<Pencil size={16} />} onClick={() => openEdit(address)}>
                  Editar
                </Button>
                <Button
                  variant="destructive-secondary"
                  size="sm"
                  iconLeading={<Trash2 size={16} />}
                  onClick={() => handleRemoveClick(address)}
                >
                  Remover
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddressFormModal
        key={editing?.id ?? 'new'}
        open={formOpen}
        mode="profile"
        initialValue={editing}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSave={handleSave}
      />

      <Modal
        open={removeTarget !== null}
        onClose={() => setRemoveTarget(null)}
        featuredIcon={<AlertTriangle size={24} />}
        featuredIconVariant="warning"
        title="Endereço em uso"
        subtitle="Este endereço está vinculado a pedido(s) em andamento. A remoção não afeta os pedidos já gerados."
        size="md"
        actions={
          <>
            <Button variant="secondary" onClick={() => setRemoveTarget(null)}>Cancelar</Button>
            <Button variant="destructive-primary" onClick={confirmRemove}>Remover mesmo assim</Button>
          </>
        }
      >
        <ul className={styles.orderList}>
          {linkedOrders.map((order) => (
            <li key={order.id}>Pedido {order.id}</li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}
