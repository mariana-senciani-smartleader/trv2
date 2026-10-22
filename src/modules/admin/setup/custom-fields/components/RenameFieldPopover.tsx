import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, Icon, Input, Popover } from '@smartleader/ui';
import styles from './RenameFieldPopover.module.css';

interface RenameFieldPopoverProps {
  fieldId: string;
  name: string;
  /** Devolve `true` quando o nome foi aceito · aí o painel fecha. */
  onRename: (name: string) => boolean;
}

/**
 * Nome do campo · clique abre o painel de renomear, como o popover "Edite o
 * campo" do Smartleader atual. O rascunho nasce do nome atual a cada abertura.
 */
export function RenameFieldPopover({ fieldId, name, onRename }: RenameFieldPopoverProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(name);
  const inputRef = useRef<HTMLInputElement>(null);

  /* O Popover do DS abre o painel com `visibility: hidden` até posicionar, e o
     foco inicial dele cai no próprio painel, depois de qualquer `autoFocus`.
     Enquanto o painel abre, foco que pousa nele (e não no campo) volta pro
     campo. Sai quando o DS ganhar `initialFocus`
     (`.sml-ui-pending/2026-10-21-popover-initial-focus.md`). */
  useEffect(() => {
    if (!open) return;
    const focusInput = () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    const reclaim = (event: FocusEvent) => {
      const input = inputRef.current;
      if (input && event.target instanceof Node && event.target !== input && event.target.contains(input)) {
        focusInput();
      }
    };
    document.addEventListener('focusin', reclaim);
    const stop = window.setTimeout(() => document.removeEventListener('focusin', reclaim), 500);
    return () => {
      window.clearTimeout(stop);
      document.removeEventListener('focusin', reclaim);
    };
  }, [open]);

  const changeOpen = (next: boolean) => {
    if (next) setDraft(name);
    setOpen(next);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (onRename(draft)) setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={changeOpen}
      placement="bottom-start"
      trigger={
        <Button
          variant="link-gray"
          size="sm"
          underline="hover"
          iconTrailing={<Icon name="edit-02" size={16} />}
          aria-label={`Renomear o campo ${name}`}
        >
          {name}
        </Button>
      }
    >
      <form className={styles.panel} onSubmit={submit}>
        <span className={styles.title}>Renomear campo</span>
        <Input
          id={`custom-field-rename-${fieldId}`}
          aria-label="Nome do campo"
          size="sm"
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={255}
        />
        <div className={styles.actions}>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button type="submit" size="sm">
            Salvar
          </Button>
        </div>
      </form>
    </Popover>
  );
}
