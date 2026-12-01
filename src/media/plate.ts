interface Plated {
  name_en: string
  order: number | null
}

/** Rótulo da placa sem foto: o número no catálogo ou as iniciais do nome. */
export function plateLabel(item: Plated): string {
  if (item.order !== null) return `Nº ${String(item.order)}`
  return item.name_en
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}
