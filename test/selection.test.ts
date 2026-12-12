import { describe, expect, it } from 'vitest'
import {
  allowedSelectionKeys,
  getRowKey,
  getRowLabel,
  keysToValue,
  normalizeKeys,
  sameKeySet,
  toggleKey,
  toggleVisibleKeys,
  valueToKeys,
  type Row,
} from '../src/selection'

describe('getRowKey', () => {
  it('uses the rowKey field, falling back to id', () => {
    expect(getRowKey({ id: 'a', code: 'x' })).toBe('a')
    expect(getRowKey({ id: 'a', code: 'x' }, 'code')).toBe('x')
  })

  it('stringifies non-string keys and falls back to the row itself', () => {
    expect(getRowKey({ id: 7 })).toBe('7')
    expect(getRowKey({ name: 'x' })).toBe(JSON.stringify({ name: 'x' }))
  })

  it('supports composite keys via a key function, stable across field order', () => {
    const keyOf = (r: Row) => `${String(r.dept)}/${String(r.code)}`
    expect(getRowKey({ dept: 'A', code: 'x1' }, keyOf)).toBe('A/x1')
    expect(getRowKey({ code: 'x1', dept: 'A' }, keyOf)).toBe('A/x1')
    expect(getRowKey({ dept: 2, code: 7 }, (r) => String(r.dept) + String(r.code))).toBe('27')
  })
})

describe('getRowLabel', () => {
  it('uses labelField with sensible fallbacks', () => {
    expect(getRowLabel({ id: '1', label: 'Alpha' })).toBe('Alpha')
    expect(getRowLabel({ id: '1', title: 'Alpha' }, 'title')).toBe('Alpha')
    expect(getRowLabel({ id: '1', name: 'Alpha' })).toBe('Alpha')
    expect(getRowLabel({ id: '1' })).toBe('1')
    expect(getRowLabel({})).toBe('')
  })
})

describe('toggleKey', () => {
  it('replaces the selection in single mode', () => {
    expect(toggleKey(['a'], 'b', false)).toEqual(['b'])
    expect(toggleKey(['a'], 'a', false)).toEqual(['a'])
    expect(toggleKey([], 'b', false)).toEqual(['b'])
  })

  it('adds and removes keys in multiple mode', () => {
    expect(toggleKey(['a'], 'b', true)).toEqual(['a', 'b'])
    expect(toggleKey(['a', 'b'], 'a', true)).toEqual(['b'])
  })
})

describe('toggleVisibleKeys', () => {
  it('adds missing visible keys when not all are selected', () => {
    expect(toggleVisibleKeys(['a'], ['b', 'c'])).toEqual(['a', 'b', 'c'])
    expect(toggleVisibleKeys([], ['a'])).toEqual(['a'])
  })

  it('removes visible keys when all of them are selected', () => {
    expect(toggleVisibleKeys(['a', 'b', 'x'], ['a', 'b'])).toEqual(['x'])
  })

  it('selects everything when nothing is selected and visible is non-empty', () => {
    expect(toggleVisibleKeys([], ['a', 'b'])).toEqual(['a', 'b'])
  })

  it('is a no-op for empty visible sets', () => {
    expect(toggleVisibleKeys(['a'], [])).toEqual(['a'])
  })
})

describe('sameKeySet', () => {
  it('ignores order and compares set equality', () => {
    expect(sameKeySet(['a', 'b'], ['b', 'a'])).toBe(true)
    expect(sameKeySet([], [])).toBe(true)
    expect(sameKeySet(['a'], ['a', 'b'])).toBe(false)
    expect(sameKeySet(['a'], ['b'])).toBe(false)
  })
})

describe('allowedSelectionKeys', () => {
  const isDisabled = (k: string) => k === 'd'

  it('drops newly selected disabled keys', () => {
    expect(allowedSelectionKeys(['a', 'd'], ['a'], isDisabled)).toEqual(['a'])
    expect(allowedSelectionKeys(['d'], [], isDisabled)).toEqual([])
  })

  it('keeps already-selected disabled keys', () => {
    expect(allowedSelectionKeys(['a', 'd'], ['a', 'd'], isDisabled)).toEqual(['a', 'd'])
  })

  it('allows removing a selected disabled key', () => {
    expect(allowedSelectionKeys([], ['a', 'd'], isDisabled)).toEqual([])
  })
})

describe('normalizeKeys', () => {
  it('normalizes null, single values and arrays to string arrays', () => {
    expect(normalizeKeys(undefined)).toEqual([])
    expect(normalizeKeys(null)).toEqual([])
    expect(normalizeKeys('a')).toEqual(['a'])
    expect(normalizeKeys(5 as unknown as string)).toEqual(['5'])
    expect(normalizeKeys(['a', 2 as unknown as string])).toEqual(['a', '2'])
  })
})

describe('valueToKeys', () => {
  const rows: Row[] = [
    { id: '1', label: 'Alpha' },
    { id: 2, label: 'Beta' },
  ]

  it('key contract: normalizes strings and arrays', () => {
    expect(valueToKeys('a', 'key')).toEqual(['a'])
    expect(valueToKeys(['a', 'b'], 'key')).toEqual(['a', 'b'])
    expect(valueToKeys(null, 'key')).toEqual([])
  })

  it('row contract: extracts keys from single rows and arrays', () => {
    expect(valueToKeys(rows[0], 'row')).toEqual(['1'])
    expect(valueToKeys(rows, 'row')).toEqual(['1', '2'])
    expect(valueToKeys(null, 'row')).toEqual([])
  })

  it('row contract: honors a custom rowKey field', () => {
    expect(valueToKeys({ code: 'x' }, 'row', 'code')).toEqual(['x'])
  })

  it('row contract: honors a key function for composite keys', () => {
    const keyOf = (r: Row) => `${String(r.dept)}/${String(r.code)}`
    expect(valueToKeys({ dept: 'A', code: 'x1' }, 'row', keyOf)).toEqual(['A/x1'])
    expect(
      valueToKeys(
        [
          { dept: 'A', code: 'x1' },
          { dept: 'B', code: 'x1' },
        ],
        'row',
        keyOf,
      ),
    ).toEqual(['A/x1', 'B/x1'])
  })
})

describe('keysToValue', () => {
  const rows = new Map<string, Row>([
    ['1', { id: '1', label: 'Alpha' }],
    ['2', { id: '2', label: 'Beta' }],
  ])
  const resolveRow = (k: string) => rows.get(k)

  it('key contract: returns keys (array for multiple, single for single)', () => {
    expect(keysToValue(['1', '2'], resolveRow, 'key', true)).toEqual(['1', '2'])
    expect(keysToValue(['1'], resolveRow, 'key', false)).toBe('1')
    expect(keysToValue([], resolveRow, 'key', false)).toBeNull()
  })

  it('row contract: returns resolved row objects', () => {
    expect(keysToValue(['1', '2'], resolveRow, 'row', true)).toEqual([
      { id: '1', label: 'Alpha' },
      { id: '2', label: 'Beta' },
    ])
    expect(keysToValue(['1'], resolveRow, 'row', false)).toEqual({ id: '1', label: 'Alpha' })
    expect(keysToValue([], resolveRow, 'row', false)).toBeNull()
  })

  it('row contract: drops keys without a resolvable row', () => {
    expect(keysToValue(['1', 'missing'], resolveRow, 'row', true)).toEqual([
      { id: '1', label: 'Alpha' },
    ])
    expect(keysToValue(['missing'], resolveRow, 'row', false)).toBeNull()
  })
})
