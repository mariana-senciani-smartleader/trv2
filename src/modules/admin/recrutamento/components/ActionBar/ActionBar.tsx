import { forwardRef, type Ref } from 'react';
import { Button, Input, Icon } from '@smartleader/ui';
import styles from './ActionBar.module.css';

export interface ActionBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSmartfilterClick: () => void;
  onCreateClick: () => void;
  smartfilterActiveCount?: number;
  smartfilterOpen?: boolean;
}

export const ActionBar = forwardRef(function ActionBar(
  {
    searchValue,
    onSearchChange,
    onSmartfilterClick,
    onCreateClick,
    smartfilterActiveCount = 0,
    smartfilterOpen = false,
  }: ActionBarProps,
  smartfilterAnchorRef: Ref<HTMLDivElement>,
) {
  const smartfilterLabel = smartfilterActiveCount > 0
    ? `Smartfilter · ${smartfilterActiveCount}`
    : 'Smartfilter';

  return (
    <div className={styles.actionBar}>
      <div className={styles.searchGroup}>
        <div className={styles.search}>
          <Input
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Pesquisar vaga..."
            iconLeading={
              <span className={styles.searchIcon} aria-hidden="true">
                <Icon name="search-md" size={20} />
              </span>
            }
            aria-label="Pesquisar vaga"
          />
        </div>
        <div ref={smartfilterAnchorRef} className={styles.smartfilterAnchor}>
          <Button
            variant="secondary"
            onClick={onSmartfilterClick}
            iconLeading={<Icon name="filter-lines" size={20} />}
            aria-expanded={smartfilterOpen}
            aria-haspopup="dialog"
          >
            {smartfilterLabel}
          </Button>
        </div>
      </div>

      <Button
        variant="primary"
        onClick={onCreateClick}
        iconLeading={<Icon name="plus" size={20} />}
      >
        Criar nova vaga
      </Button>
    </div>
  );
});
