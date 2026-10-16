import { useCallback, useId, useRef } from 'react'

/** Theme only this dialog's portal, never unrelated dialogs or the document body. */
export function useStudioDialogTheme(theme: 'dark' | 'light' | undefined = 'dark') {
  const titleId = useId()
  const observer = useRef<MutationObserver | null>(null)
  return useCallback((node: HTMLDivElement | null) => {
    observer.current?.disconnect()
    observer.current = null
    if (!node || !theme) return
    node.dataset.theme = theme
    if (node.parentElement) node.parentElement.dataset.theme = theme

    // The installed Modal uses a shared title id. Keep stacked dialogs distinct
    // through its public ref until the design system exposes unique title ids.
    const previousTitleId = node.getAttribute('aria-labelledby')
    const title = [...node.querySelectorAll<HTMLElement>('[id]')].find((element) => element.id === previousTitleId)
    if (title) {
      title.id = titleId
      node.setAttribute('aria-labelledby', titleId)
    }

    // Select/MultiSelect render their listbox directly into body, outside the
    // dialog theme. Only theme newly mounted popups opened by this dialog's
    // focused control, never existing menus, other dialogs, or body itself.
    observer.current = new MutationObserver((records) => {
      if (!node.contains(node.ownerDocument.activeElement)) return
      for (const record of records) {
        for (const added of record.addedNodes) {
          if (!(added instanceof HTMLElement)) continue
          const popups = added.matches('[role="listbox"], [role="menu"]')
            ? [added]
            : [...added.querySelectorAll<HTMLElement>('[role="listbox"], [role="menu"]')]
          for (const popup of popups) popup.dataset.theme = theme
        }
      }
    })
    observer.current.observe(node.ownerDocument.body, { childList: true, subtree: true })
  }, [theme, titleId])
}
