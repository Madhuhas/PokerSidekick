export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'] as const
export type Rank = (typeof RANKS)[number]

export const SUITS = ['c', 'd', 'h', 's'] as const
export type Suit = (typeof SUITS)[number]

export interface Card {
  rank: Rank
  suit: Suit
}

export const SUIT_SYMBOL: Record<Suit, string> = {
  c: '♣', d: '♦', h: '♥', s: '♠',
}

export const SUIT_COLOR: Record<Suit, string> = {
  c: 'text-gray-900',
  d: 'text-red-600',
  h: 'text-red-600',
  s: 'text-gray-900',
}

export function rankIndex(r: Rank): number {
  return RANKS.indexOf(r)
}

export function cardToString(c: Card): string {
  return `${c.rank}${c.suit}`
}

export function sameCard(a: Card, b: Card): boolean {
  return a.rank === b.rank && a.suit === b.suit
}
