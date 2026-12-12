export type Row = Record<string, unknown>

/** How a row's identity is derived: a field name, or a custom key function
 *  (e.g. for composite keys like `${tenantId}:${orderNo}`). */
export type RowKeySelector = string | ((row: Row) => string)

/**
 * Stable identity of a row: the `rowKey` field (or the custom key function),
 * falling back to `id`, then to a JSON snapshot of the row. The snapshot is a
 * last resort — it is field-order sensitive and changes when row data changes;
 * prefer an explicit key.
 */
export function getRowKey(row: Row, rowKey: RowKeySelector = 'id'): string {
  if (typeof rowKey === 'function') return String(rowKey(row))
  const v = row[rowKey] ?? row.id
  return v == null ? JSON.stringify(row) : String(v)
}

/** Human-readable label for a row: `labelField` (default `label`), then name/id fallbacks. */
export function getRowLabel(row: Row, labelField?: string): string {
  const v = row[labelField ?? 'label'] ?? row.label ?? row.name ?? row.id
  return v == null ? '' : String(v)
}

/** Toggle one key in the selection. Single mode replaces the selection with `[key]`. */
export function toggleKey(keys: readonly string[], key: string, multiple: boolean): string[] {
  if (!multiple) return [key]
  return keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]
}

/**
 * Select-all over the visible keys: if every visible key is already selected,
 * remove them; otherwise add any missing ones.
 */
export function toggleVisibleKeys(
  keys: readonly string[],
  visibleKeys: readonly string[],
): string[] {
  const visible = new Set(visibleKeys)
  const allSelected = visibleKeys.length > 0 && visibleKeys.every((k) => keys.includes(k))
  if (allSelected) return keys.filter((k) => !visible.has(k))
  const merged = new Set(keys)
  for (const k of visibleKeys) merged.add(k)
  return [...merged]
}

/** Order-insensitive key-set equality. */
export function sameKeySet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false
  const set = new Set(a)
  return b.every((k) => set.has(k))
}

/**
 * Keys a user interaction may set: enabled rows, plus rows that are already
 * selected (disabled rows may stay selected and be deselected, but never re-selected).
 */
export function allowedSelectionKeys(
  keys: readonly string[],
  selectedKeys: readonly string[],
  isDisabled: (key: string) => boolean,
): string[] {
  return keys.filter((k) => !isDisabled(k) || selectedKeys.includes(k))
}

/** Normalize a controlled/uncontrolled value prop into an internal key array. */
export function normalizeKeys(value: string | string[] | null | undefined): string[] {
  if (value == null) return []
  return Array.isArray(value) ? value.map(String) : [String(value)]
}

/** The value prop under either contract: row keys ('key') or full rows ('row'). */
export type SelectValue = string | string[] | Row | Row[] | null

/** Convert an incoming value prop into internal keys under either contract. */
export function valueToKeys(
  value: SelectValue | undefined,
  valueType: 'key' | 'row',
  rowKey: RowKeySelector = 'id',
): string[] {
  if (value == null) return []
  if (valueType === 'row') {
    const rows = Array.isArray(value) ? value : [value]
    return rows.map((r) => getRowKey(r as Row, rowKey))
  }
  return normalizeKeys(value as string | string[])
}

/** Convert internal keys back into the value prop shape under either contract. */
export function keysToValue(
  keys: readonly string[],
  resolveRow: (key: string) => Row | undefined,
  valueType: 'key' | 'row',
  multiple: boolean,
): SelectValue {
  if (valueType === 'key') return multiple ? [...keys] : (keys[0] ?? null)
  const rows = keys.map(resolveRow).filter((r): r is Row => r != null)
  return multiple ? rows : (rows[0] ?? null)
}
