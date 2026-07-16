import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, Button, Icon } from '@smartleader/ui';
import styles from './HierarchyToolbar.module.css';

export interface SearchItem {
  id: string;
  name: string;
  role: string;
  area: string;
  level: string;
  avatarUrl?: string;
}

interface HierarchyToolbarProps {
  items: SearchItem[];
  onSelect: (id: string) => void;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function HierarchyToolbar({ items, onSelect }: HierarchyToolbarProps) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [areaFilters, setAreaFilters] = useState<Set<string>>(new Set());
  const rootRef = useRef<HTMLDivElement>(null);

  const areas = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) if (item.area) set.add(item.area);
    return [...set].sort();
  }, [items]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => (areaFilters.size === 0 ? true : areaFilters.has(item.area)))
      .filter((item) =>
        q === ''
          ? true
          : item.name.toLowerCase().includes(q) || item.role.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [items, query, areaFilters]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setSearchOpen(false);
        setFilterOpen(false);
        setExportOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  function handleSelect(id: string) {
    onSelect(id);
    setSearchOpen(false);
    setQuery('');
  }

  function toggleArea(area: string) {
    setAreaFilters((prev) => {
      const next = new Set(prev);
      if (next.has(area)) next.delete(area);
      else next.add(area);
      return next;
    });
  }

  return (
    <div className={styles.root} ref={rootRef}>
      <div className={styles.searchWrap}>
        <span className={styles.searchIcon}>
          <Icon name="search-md" variant="single" size={18} strokeWidth={1.75} />
        </span>
        <input
          className={styles.search}
          type="text"
          placeholder="Pesquisar por nome ou cargo"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSearchOpen(true);
          }}
          onFocus={() => setSearchOpen(true)}
          aria-label="Pesquisar pessoa na hierarquia"
        />
        {searchOpen && results.length > 0 && (
          <ul className={styles.suggestions}>
            {results.map((item) => (
              <li key={item.id}>
                <button type="button" className={styles.suggestion} onClick={() => handleSelect(item.id)}>
                  <Avatar size="sm" src={item.avatarUrl} initials={initialsOf(item.name)} alt={item.name} />
                  <span className={styles.suggestionText}>
                    <span className={styles.suggestionName}>{item.name}</span>
                    <span className={styles.suggestionRole}>{item.role}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {searchOpen && query.trim() !== '' && results.length === 0 && (
          <div className={styles.suggestionsEmpty}>Nenhuma pessoa encontrada</div>
        )}
      </div>

      <div className={styles.actions}>
        <div className={styles.popoverHost}>
          <Button
            variant="secondary"
            size="md"
            iconLeading={<Icon name="filter-lines" variant="single" size={18} strokeWidth={1.75} />}
            onClick={() => {
              setFilterOpen((v) => !v);
              setExportOpen(false);
            }}
          >
            Filtro Smart
            {areaFilters.size > 0 && <span className={styles.badge}>{areaFilters.size}</span>}
          </Button>
          {filterOpen && (
            <div className={styles.popover}>
              <p className={styles.popoverTitle}>Filtrar por área</p>
              <div className={styles.chips}>
                {areas.map((area) => (
                  <button
                    key={area}
                    type="button"
                    className={`${styles.chip} ${areaFilters.has(area) ? styles.chipOn : ''}`}
                    onClick={() => toggleArea(area)}
                  >
                    {area}
                  </button>
                ))}
              </div>
              {areaFilters.size > 0 && (
                <button type="button" className={styles.clearBtn} onClick={() => setAreaFilters(new Set())}>
                  Limpar filtros
                </button>
              )}
            </div>
          )}
        </div>

        <div className={styles.popoverHost}>
          <Button
            variant="secondary"
            size="md"
            iconLeading={<Icon name="download-01" variant="single" size={18} strokeWidth={1.75} />}
            onClick={() => {
              setExportOpen((v) => !v);
              setFilterOpen(false);
            }}
          >
            Exportar
          </Button>
          {exportOpen && (
            <div className={styles.popover}>
              <p className={styles.popoverTitle}>Exportar organograma</p>
              <button type="button" className={styles.exportItem} onClick={() => setExportOpen(false)}>
                <Icon name="file-04" variant="single" size={16} strokeWidth={1.75} /> PDF
              </button>
              <button type="button" className={styles.exportItem} onClick={() => setExportOpen(false)}>
                <Icon name="image-01" variant="single" size={16} strokeWidth={1.75} /> Imagem (PNG)
              </button>
              <button type="button" className={styles.exportItem} onClick={() => setExportOpen(false)}>
                <Icon name="table" variant="single" size={16} strokeWidth={1.75} /> Planilha (CSV)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
