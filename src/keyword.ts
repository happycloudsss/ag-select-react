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
