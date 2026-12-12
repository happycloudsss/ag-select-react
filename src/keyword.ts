/**
 * Case-insensitive keyword match against a list of texts.
 * Empty/whitespace keywords match everything.
 */
export function containsKeyword(
  keyword: string,
  texts: ReadonlyArray<string | null | undefined>,
): boolean {
  const kw = keyword.trim().toLowerCase()
  if (!kw) return true
  return texts.some((t) => typeof t === 'string' && t.toLowerCase().includes(kw))
}

/**
 * Filter rows by a case-insensitive keyword.
 * Matches against the given fields, or every own value of the row when omitted.
 * Empty/whitespace keywords return all rows.
 */
export function filterRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  keyword: string,
  fields?: readonly string[],
): T[] {
  const kw = keyword.trim().toLowerCase()
  if (!kw) return [...rows]
  return rows.filter((row) => {
    const texts = fields ? fields.map((f) => row[f]) : Object.values(row)
    return containsKeyword(kw, texts as ReadonlyArray<string | null | undefined>)
  })
}

/**
 * Apply local search to rows: a custom matcher when provided, generic
 * case-insensitive matching otherwise. Empty/whitespace keywords return all
 * rows without invoking the custom matcher.
 */
export function applySearch<T extends Record<string, unknown>>(
  rows: readonly T[],
  keyword: string,
  searchFilter?: (row: T, keyword: string) => boolean,
): T[] {
  if (!keyword.trim()) return [...rows]
  return searchFilter ? rows.filter((r) => searchFilter(r, keyword)) : filterRows(rows, keyword)
}
