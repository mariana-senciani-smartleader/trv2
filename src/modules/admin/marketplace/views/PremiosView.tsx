import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, Search } from 'lucide-react';
import { Input, Select, Button, Badge, Modal } from '@smartleader/ui';
import { ADMIN_PRODUCTS } from '../data/adminProducts';
import type { AdminProduct, AdminProductStatus } from '../data/types';
import styles from './PremiosView.module.css';

type StatusFilter = 'all' | 'active' | 'inactive';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativo' },
  { value: 'inactive', label: 'Inativo' },
];

let seq = 0;
function nextId(): string {
  seq += 1;
  return `ap-${Date.now().toString(36)}-${seq}`;
}

function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function deliveryLabel(mode: string): string {
  return mode === 'frete' ? 'Frete' : 'Empresa / Interno';
}

interface FormFields {
  name: string;
  description: string;
  priceCoins: string;
  stock: string;
  deliveryMode: string;
  category: string;
  imageUrl: string;
}

const EMPTY_FORM: FormFields = {
  name: '',
  description: '',
  priceCoins: '',
  stock: '',
  deliveryMode: 'frete',
  category: '',
  imageUrl: '',
};

function productToForm(p: AdminProduct): FormFields {
  return {
    name: p.name,
    description: p.description,
    priceCoins: String(p.priceCoins),
    stock: String(p.stock),
    deliveryMode: p.deliveryMode,
    category: p.category,
    imageUrl: p.imageUrl,
  };
}

export default function PremiosView() {
  const [products, setProducts] = useState<AdminProduct[]>(() => [...ADMIN_PRODUCTS]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormFields>({ ...EMPTY_FORM });
  const [submitted, setSubmitted] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [viewTarget, setViewTarget] = useState<AdminProduct | null>(null);

  const filtered = useMemo(() => {
    let list = products;
    if (statusFilter !== 'all') list = list.filter((p) => p.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    return list;
  }, [products, statusFilter, search]);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setSubmitted(false);
    setFormOpen(true);
  }

  function openEdit(p: AdminProduct) {
    setEditingId(p.id);
    setForm(productToForm(p));
    setSubmitted(false);
    setFormOpen(true);
  }

  function handleSave() {
    setSubmitted(true);
    if (!form.name.trim() || !form.priceCoins.trim() || !form.stock.trim()) return;

    const base = {
      name: form.name.trim(),
      description: form.description.trim(),
      priceCoins: Number(form.priceCoins),
      stock: Number(form.stock),
      deliveryMode: form.deliveryMode as 'frete' | 'retirada',
      category: form.category.trim() || 'Outros',
      imageUrl: form.imageUrl.trim() || `https://picsum.photos/seed/${Date.now()}/480/360`,
      updatedAt: Date.now(),
    };

    if (editingId) {
      setProducts((prev) => prev.map((p) => (p.id === editingId ? { ...p, ...base } : p)));
    } else {
      const newProduct: AdminProduct = {
        ...base,
        id: nextId(),
        featured: false,
        status: 'active',
        variations: 0,
      };
      setProducts((prev) => [newProduct, ...prev]);
    }
    setFormOpen(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  function toggleStatus(id: string) {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: (p.status === 'active' ? 'inactive' : 'active') as AdminProductStatus, updatedAt: Date.now() }
          : p,
      ),
    );
  }

  function setField(key: keyof FormFields, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className={styles.view}>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <div className={styles.searchBox}>
            <Input
              size="md"
              placeholder="Pesquisar prêmio"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              iconLeading={<Search size={18} />}
              aria-label="Pesquisar prêmio"
            />
          </div>
          <div className={styles.statusFilter}>
            <Select
              id="admin-status-filter"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as StatusFilter)}
            />
          </div>
        </div>
        <div className={styles.toolbarRight}>
          <Button variant="primary" iconLeading={<Plus size={18} />} onClick={openNew}>
            Novo prêmio
          </Button>
        </div>
      </div>

      <div className={styles.table}>
        <div className={`${styles.row} ${styles.headRow}`}>
          <span />
          <span>Nome</span>
          <span>Descrição</span>
          <span>Qtd em estoque</span>
          <span>Valor (EsquiCoin)</span>
          <span>Variações</span>
          <span>Frete</span>
          <span>Status</span>
          <span>Atualizado em</span>
          <span>Ações</span>
        </div>
        {filtered.map((p) => (
          <div key={p.id} className={styles.row}>
            <img className={styles.thumb} src={p.imageUrl} alt="" loading="lazy" />
            <span className={styles.cellName}>{p.name}</span>
            <span className={styles.cellDesc}>{p.description}</span>
            <span className={styles.cellCenter}>{p.stock}</span>
            <span className={styles.cellCenter}>{p.priceCoins.toFixed(2).replace('.', ',')}</span>
            <span className={styles.cellCenter}>
              {p.variations > 0 ? (
                <button type="button" className={styles.varLink}>{p.variations} variações</button>
              ) : 'Não'}
            </span>
            <span className={styles.cellCenter}>{deliveryLabel(p.deliveryMode)}</span>
            <span className={styles.cellCenter}>
              <button type="button" className={styles.statusBtn} onClick={() => toggleStatus(p.id)}>
                <Badge type="pill-color" color={p.status === 'active' ? 'success' : 'gray'}>
                  {p.status === 'active' ? 'Ativo' : 'Inativo'}
                </Badge>
              </button>
            </span>
            <span className={styles.cellDate}>{formatDateTime(p.updatedAt)}</span>
            <div className={styles.actions}>
              <button type="button" className={styles.iconBtn} onClick={() => openEdit(p)} aria-label="Editar">
                <Pencil size={16} />
              </button>
              <button type="button" className={styles.iconBtn} onClick={() => setDeleteTarget(p)} aria-label="Excluir">
                <Trash2 size={16} />
              </button>
              <button type="button" className={styles.iconBtn} onClick={() => setViewTarget(p)} aria-label="Visualizar">
                <Eye size={16} />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className={styles.emptyRow}>Nenhum prêmio encontrado.</div>
        )}
      </div>

      {/* Form modal (add/edit) */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Editar prêmio' : 'Novo prêmio'}
        size="lg"
        maxHeight="viewport"
        actions={
          <>
            <Button variant="secondary" onClick={() => setFormOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleSave}>{editingId ? 'Salvar' : 'Criar'}</Button>
          </>
        }
      >
        <div className={styles.formGrid}>
          <Input label="Nome" required value={form.name} onChange={(e) => setField('name', e.target.value)} error={submitted && !form.name.trim() ? 'Obrigatório' : undefined} />
          <Input label="Categoria" value={form.category} onChange={(e) => setField('category', e.target.value)} />
          <Input label="Valor (EsquiCoin)" required value={form.priceCoins} onChange={(e) => setField('priceCoins', e.target.value)} error={submitted && !form.priceCoins.trim() ? 'Obrigatório' : undefined} inputMode="numeric" />
          <Input label="Qtd em estoque" required value={form.stock} onChange={(e) => setField('stock', e.target.value)} error={submitted && !form.stock.trim() ? 'Obrigatório' : undefined} inputMode="numeric" />
          <Select id="form-delivery" label="Modalidade de entrega" options={[{ value: 'frete', label: 'Frete' }, { value: 'retirada', label: 'Empresa / Interno' }]} value={form.deliveryMode} onChange={(v) => setField('deliveryMode', v)} />
          <Input label="URL da imagem" value={form.imageUrl} onChange={(e) => setField('imageUrl', e.target.value)} placeholder="https://..." />
          <div className={styles.descField}>
            <Input label="Descrição" value={form.description} onChange={(e) => setField('description', e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        featuredIcon={<Trash2 size={24} />}
        featuredIconVariant="error"
        title="Excluir prêmio"
        subtitle={deleteTarget ? `Tem certeza que deseja excluir "${deleteTarget.name}"?` : undefined}
        size="sm"
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button variant="destructive-primary" onClick={confirmDelete}>Excluir</Button>
          </>
        }
      />

      {/* View detail */}
      <Modal
        open={viewTarget !== null}
        onClose={() => setViewTarget(null)}
        title={viewTarget?.name ?? ''}
        subtitle={viewTarget?.category}
        size="md"
      >
        {viewTarget && (
          <div className={styles.detailBody}>
            <img className={styles.detailImage} src={viewTarget.imageUrl} alt={viewTarget.name} />
            <p className={styles.detailDesc}>{viewTarget.description}</p>
            <div className={styles.detailMeta}>
              <span>EsquiCoin {viewTarget.priceCoins}</span>
              <span>{viewTarget.stock} em estoque</span>
              <span>{deliveryLabel(viewTarget.deliveryMode)}</span>
              <Badge type="pill-color" color={viewTarget.status === 'active' ? 'success' : 'gray'}>
                {viewTarget.status === 'active' ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
