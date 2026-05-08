import { describe, it, expect } from 'vitest'
import { evaluateHand } from '../evaluateHand'
import type { Card } from '../cards'

// --------------- helpers ---------------
const c = (rank: string, suit: string): Card => ({ rank, suit } as Card)

// --------------- preflop ---------------
describe('evaluateHand — preflop', () => {
  it('pocket aces → monster', () => {
    const r = evaluateHand([c('A','h'), c('A','d')], [])
    expect(r.strength).toBe('monster')
    expect(r.label).toContain('Pocket A')
  })

  it('pocket kings → monster', () => {
    const r = evaluateHand([c('K','h'), c('K','s')], [])
    expect(r.strength).toBe('monster')
  })

  it('pocket queens → strong', () => {
    const r = evaluateHand([c('Q','c'), c('Q','d')], [])
    expect(r.strength).toBe('strong')
  })

  it('AKs → strong', () => {
    const r = evaluateHand([c('A','h'), c('K','h')], [])
    expect(r.strength).toBe('strong')
    expect(r.label).toBe('AKs')
  })

  it('AKo → medium', () => {
    const r = evaluateHand([c('A','h'), c('K','d')], [])
    expect(r.strength).toBe('medium')
    expect(r.label).toBe('AKo')
  })

  it('72 offsuit → very_weak', () => {
    const r = evaluateHand([c('7','h'), c('2','d')], [])
    expect(r.strength).toBe('very_weak')
  })

  it('position: suited connector improves with button', () => {
    const middle = evaluateHand([c('8','h'), c('7','h')], [], 'middle')
    const button = evaluateHand([c('8','h'), c('7','h')], [], 'button')
    const buckets = ['very_weak','weak','medium','strong','monster']
    expect(buckets.indexOf(button.strength)).toBeGreaterThanOrEqual(
      buckets.indexOf(middle.strength),
    )
  })

  it('position: small pair weaker from early position', () => {
    const early  = evaluateHand([c('3','h'), c('3','d')], [], 'early')
    const button = evaluateHand([c('3','h'), c('3','d')], [], 'button')
    const buckets = ['very_weak','weak','medium','strong','monster']
    expect(buckets.indexOf(early.strength)).toBeLessThanOrEqual(
      buckets.indexOf(button.strength),
    )
  })
})

// --------------- postflop ---------------
describe('evaluateHand — postflop', () => {
  it('top pair → medium', () => {
    const r = evaluateHand(
      [c('A','h'), c('K','d')],
      [c('A','c'), c('7','h'), c('2','d')],
    )
    expect(r.label).toBe('Top pair')
    expect(r.strength).toBe('medium')
  })

  it('two pair → strong', () => {
    const r = evaluateHand(
      [c('A','h'), c('K','d')],
      [c('A','c'), c('K','h'), c('2','d')],
    )
    expect(r.label).toBe('Two pair')
    expect(r.strength).toBe('strong')
  })

  it('flush → strong', () => {
    const r = evaluateHand(
      [c('A','h'), c('K','h')],
      [c('2','h'), c('7','h'), c('J','h')],
    )
    expect(r.label).toBe('Flush')
    expect(r.strength).toBe('strong')
  })

  it('straight → strong', () => {
    const r = evaluateHand(
      [c('5','h'), c('6','d')],
      [c('7','c'), c('8','s'), c('9','h')],
    )
    expect(r.label).toBe('Straight')
    expect(r.strength).toBe('strong')
  })

  it('wheel straight (A-2-3-4-5) → strong', () => {
    const r = evaluateHand(
      [c('A','h'), c('2','d')],
      [c('3','c'), c('4','s'), c('5','h')],
    )
    expect(r.strength).toBe('strong')
  })

  it('full house → monster', () => {
    const r = evaluateHand(
      [c('A','h'), c('A','d')],
      [c('A','c'), c('K','h'), c('K','d')],
    )
    expect(r.label).toBe('Full house!')
    expect(r.strength).toBe('monster')
  })

  it('four of a kind → monster', () => {
    const r = evaluateHand(
      [c('K','h'), c('K','d')],
      [c('K','c'), c('K','s'), c('2','h')],
    )
    expect(r.label).toBe('Four of a kind!')
    expect(r.strength).toBe('monster')
  })

  it('straight flush → monster', () => {
    const r = evaluateHand(
      [c('7','h'), c('8','h')],
      [c('9','h'), c('T','h'), c('J','h')],
    )
    expect(r.label).toBe('Straight flush!')
    expect(r.strength).toBe('monster')
  })

  it('high card → very_weak', () => {
    const r = evaluateHand(
      [c('A','h'), c('K','d')],
      [c('2','c'), c('7','s'), c('J','h')],
    )
    expect(r.strength).toBe('very_weak')
  })

  it('flush draw → medium', () => {
    const r = evaluateHand(
      [c('A','h'), c('K','h')],
      [c('2','h'), c('7','h'), c('J','d')],
    )
    expect(r.label).toBe('Flush draw')
    expect(r.strength).toBe('medium')
  })
})
