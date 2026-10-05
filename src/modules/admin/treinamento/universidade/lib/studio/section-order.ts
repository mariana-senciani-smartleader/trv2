interface OrderableSection {
  id: string
  pinned?: boolean
}

/** Fixed sections always lead; stale IDs and duplicates never enter the outline. */
export function normalizeSectionOrder(sections: OrderableSection[], savedOrder?: string[]): string[] {
  const ids = sections.map(({ id }) => id)
  const pinned = sections.filter(({ pinned }) => pinned).map(({ id }) => id)
  return [...new Set([...pinned, ...(savedOrder ?? []), ...ids])].filter((id) => ids.includes(id))
}

/** Reorders visible slots only, preserving hidden sections and fixed positions. */
export function moveVisibleSection(
  order: string[],
  movableIds: string[],
  activeId: string,
  targetId: string,
): string[] {
  const visible = order.filter((id) => movableIds.includes(id))
  const from = visible.indexOf(activeId)
  const to = visible.indexOf(targetId)
  if (from < 0 || to < 0 || from === to) return order
  visible.splice(from, 1)
  visible.splice(to, 0, activeId)
  let slot = 0
  return order.map((id) => movableIds.includes(id) ? visible[slot++] : id)
}
