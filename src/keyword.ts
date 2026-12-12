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
