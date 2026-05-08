import { describe, it, expect } from 'vitest'
import { getAdvice } from '../getAdvice'

describe('getAdvice', () => {
  // ---- No bet (check or lead) ----
  it('very_weak + no bet → check', () => {
    expect(getAdvice('very_weak', 'none').recommendation).toBe('check')
  })

  it('weak + no bet → check', () => {
    expect(getAdvice('weak', 'none').recommendation).toBe('check')
  })

  it('medium + no bet → check', () => {
    expect(getAdvice('medium', 'none').recommendation).toBe('check')
  })

  it('strong + no bet → raise_small', () => {
    expect(getAdvice('strong', 'none').recommendation).toBe('raise_small')
  })

  it('monster + no bet → raise_small', () => {
    expect(getAdvice('monster', 'none').recommendation).toBe('raise_small')
  })

  // ---- Facing a bet ----
  it('very_weak + small → fold', () => {
    expect(getAdvice('very_weak', 'small').recommendation).toBe('fold')
  })

  it('weak + small → call', () => {
    expect(getAdvice('weak', 'small').recommendation).toBe('call')
  })

  it('weak + medium → fold', () => {
    expect(getAdvice('weak', 'medium').recommendation).toBe('fold')
  })

  it('weak + large → fold', () => {
    expect(getAdvice('weak', 'large').recommendation).toBe('fold')
  })

  it('medium + small → call', () => {
    expect(getAdvice('medium', 'small').recommendation).toBe('call')
  })

  it('medium + medium → call', () => {
    expect(getAdvice('medium', 'medium').recommendation).toBe('call')
  })

  it('medium + large → fold', () => {
    expect(getAdvice('medium', 'large').recommendation).toBe('fold')
  })

  it('strong + small → raise_small', () => {
    expect(getAdvice('strong', 'small').recommendation).toBe('raise_small')
  })

  it('strong + medium → call', () => {
    expect(getAdvice('strong', 'medium').recommendation).toBe('call')
  })

  it('strong + large → call', () => {
    expect(getAdvice('strong', 'large').recommendation).toBe('call')
  })

  it('monster + small → raise_small', () => {
    expect(getAdvice('monster', 'small').recommendation).toBe('raise_small')
  })

  it('monster + all_in_like → raise_small', () => {
    expect(getAdvice('monster', 'all_in_like').recommendation).toBe('raise_small')
  })

  // ---- Explanations are non-empty strings ----
  it('every result has a non-empty explanation', () => {
    const strengths = ['very_weak', 'weak', 'medium', 'strong', 'monster'] as const
    const bets = ['none', 'small', 'medium', 'large', 'all_in_like'] as const
    for (const s of strengths) {
      for (const b of bets) {
        const { explanation } = getAdvice(s, b)
        expect(explanation.length).toBeGreaterThan(10)
      }
    }
  })
})
