import { describe, expect, it } from 'vitest'
import { applySearch, containsKeyword, filterRows } from '../src/keyword'

describe('containsKeyword', () => {
  it('matches case-insensitively', () => {
    expect(containsKeyword('alp', ['Alpha'])).toBe(true)
    expect(containsKeyword('ALP', ['alpha'])).toBe(true)
  })

  it('returns true for empty or whitespace keywords', () => {
    expect(containsKeyword('', ['Alpha'])).toBe(true)
    expect(containsKeyword('   ', ['Alpha'])).toBe(true)
    expect(containsKeyword('', [])).toBe(true)
  })

  it('tolerates null/undefined texts and rejects non-matches', () => {
    expect(containsKeyword('zz', [null, undefined, 'Alpha'])).toBe(false)
    expect(containsKeyword('a', [null, undefined, 'Alpha'])).toBe(true)
    expect(containsKeyword('a', [])).toBe(false)
  })
})

describe('filterRows', () => {
  const rows = [
    { id: '1', label: 'Alpha', group: 'A' },
    { id: '2', label: 'Beta', group: 'B' },
    { id: '3', label: 'Gamma', group: 'A' },
  ]

  it('returns all rows for empty keywords', () => {
    expect(filterRows(rows, '')).toHaveLength(3)
    expect(filterRows(rows, '   ')).toHaveLength(3)
  })

  it('matches any own value when no fields are given', () => {
    expect(filterRows(rows, 'a')).toHaveLength(3) // Alpha, Beta, Gamma all contain "a"
    expect(filterRows(rows, 'group: b')).toHaveLength(0)
    expect(filterRows(rows, 'B')).toEqual([rows[1]]) // Beta (label) + group B
  })

  it('restricts matching to the given fields', () => {
    expect(filterRows(rows, 'a', ['group'])).toHaveLength(2) // both group-A rows
    expect(filterRows(rows, 'beta', ['group'])).toHaveLength(0)
    expect(filterRows(rows, 'beta', ['label'])).toEqual([rows[1]])
  })

  it('keeps the original row objects', () => {
    expect(filterRows(rows, 'gam')[0]).toBe(rows[2])
  })
})

describe('applySearch', () => {
  const rows = [
    { id: '1', label: 'Alpha', role: 'Admin' },
    { id: '2', label: 'Beta', role: 'Viewer' },
  ]

  it('returns all rows for empty keywords without calling the custom filter', () => {
    let called = 0
    const result = applySearch(rows, '   ', () => {
      called++
      return true
    })
    expect(result).toHaveLength(2)
    expect(called).toBe(0)
  })

  it('uses the custom matcher with the raw keyword when provided', () => {
    const seen: string[] = []
    const result = applySearch(rows, 'Alpha', (row, kw) => {
      seen.push(kw)
      return String(row.label) === kw // case-sensitive exact match
    })
    expect(result).toEqual([rows[0]])
    expect(seen).toEqual(['Alpha', 'Alpha'])
  })

  it('falls back to generic case-insensitive matching without a custom filter', () => {
    expect(applySearch(rows, 'admin')).toEqual([rows[0]])
    expect(applySearch(rows, 'beta')).toEqual([rows[1]])
  })
})
