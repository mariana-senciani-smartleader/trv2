export function isTextHidden(
  hiddenKeys: string[] | undefined,
  key: string,
): boolean {
  return hiddenKeys?.includes(key) === true
}

export function setTextHidden(
  hiddenKeys: string[] | undefined,
  key: string,
  hidden: boolean,
): string[] {
  const next = new Set(hiddenKeys ?? [])
  if (hidden) next.add(key)
  else next.delete(key)
  return [...next]
}

export function resolveCopy(
  overrides: Record<string, string> | undefined,
  key: string,
  fallback: string,
): string {
  const value = overrides?.[key]
  return typeof value === "string" ? value : fallback
}
