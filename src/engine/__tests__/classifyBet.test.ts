import { describe, it, expect } from 'vitest'
import { classifyBet } from '../classifyBet'

describe('classifyBet', () => {
  it('returns none for zero bet', () => {
    expect(classifyBet(0, 100)).toBe('none')
  })

  it('returns none for zero pot', () => {
    expect(classifyBet(20, 0)).toBe('none')
  })

  it('10% pot → small', () => {
    expect(classifyBet(10, 100)).toBe('small')
  })

  it('exactly 25% threshold is medium', () => {
    // 25/100 = 0.25 — not < 0.25, so medium
    expect(classifyBet(25, 100)).toBe('medium')
  })

  it('50% pot → medium', () => {
    expect(classifyBet(50, 100)).toBe('medium')
  })

  it('exactly 75% threshold is large', () => {
    // 75/100 = 0.75 — not < 0.75, so large
    expect(classifyBet(75, 100)).toBe('large')
  })

  it('100% pot → large', () => {
    expect(classifyBet(100, 100)).toBe('large')
  })

  it('200% pot → all_in_like', () => {
    expect(classifyBet(200, 100)).toBe('all_in_like')
  })

  it('150% threshold is all_in_like', () => {
    // 150/100 = 1.5 — not < 1.5, so all_in_like
    expect(classifyBet(150, 100)).toBe('all_in_like')
  })
})
