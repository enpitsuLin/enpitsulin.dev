export function normalizePage(page: string | undefined) {
  const parsed = page
    ? Number.parseInt(page, 10)
    : 1
  return Number.isNaN(parsed)
    ? 1
    : Math.max(1, parsed)
}
