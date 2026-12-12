import { describe, expect, it } from 'vitest'
import { containsKeyword } from '../src/keyword'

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
