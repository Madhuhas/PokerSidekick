import { Card, Rank, RANKS, rankIndex } from './cards'

export type StrengthBucket = 'very_weak' | 'weak' | 'medium' | 'strong' | 'monster'

export type Position = 'early' | 'middle' | 'late' | 'button' | 'blind'

export interface HandResult {
  label: string
  strength: StrengthBucket
  handRank: number
  positionNote?: string
}

const BUCKET_ORDER: StrengthBucket[] = ['very_weak', 'weak', 'medium', 'strong', 'monster']

function clampBucket(s: StrengthBucket, delta: number): StrengthBucket {
  return BUCKET_ORDER[Math.max(0, Math.min(4, BUCKET_ORDER.indexOf(s) + delta))]
}

function rankCounts(cards: Card[]): Map<Rank, number> {
  const m = new Map<Rank, number>()
  for (const c of cards) m.set(c.rank, (m.get(c.rank) ?? 0) + 1)
  return m
}

function suitGroups(cards: Card[]): Map<string, Card[]> {
  const m = new Map<string, Card[]>()
  for (const c of cards) {
    if (!m.has(c.suit)) m.set(c.suit, [])
    m.get(c.suit)!.push(c)
  }
  return m
}

function hasStraight(indices: number[]): boolean {
  const u = [...new Set(indices)].sort((a, b) => a - b)
  for (let i = 0; i <= u.length - 5; i++) {
    if (u[i + 4] - u[i] === 4 && new Set(u.slice(i, i + 5)).size === 5) return true
  }
  // Wheel: A-2-3-4-5
  return u.includes(12) && u.includes(0) && u.includes(1) && u.includes(2) && u.includes(3)
}

// Position deltas: early → -1 bucket, button → +1, everything else → 0
function evaluatePreflop(hole: Card[], position: Position): HandResult {
  if (hole.length < 2) return { label: 'No cards', strength: 'very_weak', handRank: 0 }

  const [a, b] = hole
  const riA = rankIndex(a.rank)
  const riB = rankIndex(b.rank)
  const hi  = Math.max(riA, riB)
  const lo  = Math.min(riA, riB)
  const isPair   = a.rank === b.rank
  const isSuited = a.suit === b.suit
  const gap      = hi - lo

  // Premium hands — not position-sensitive
  if (isPair && hi >= 11) return { label: `Pocket ${a.rank}s`, strength: 'monster', handRank: 3 }
  if (isPair && hi >= 9)  return { label: `Pocket ${a.rank}s`, strength: 'strong',  handRank: 3 }
  if (hi === 12 && lo === 11 && isSuited) return { label: 'AKs', strength: 'strong', handRank: 0 }
  if (hi === 12 && lo === 11)             return { label: 'AKo', strength: 'medium', handRank: 0 }

  const posDelta = position === 'early' ? -1 : position === 'button' ? 1 : 0

  if (isPair && hi >= 5) {
    const base: StrengthBucket = hi >= 7 ? 'medium' : 'weak'
    const note = posDelta < 0 ? 'Small pairs are risky from early position.' : undefined
    return { label: `Pocket ${a.rank}s`, strength: clampBucket(base, posDelta), handRank: 3, positionNote: note }
  }

  if (isPair) {
    const note = posDelta < 0 ? 'Small pairs are very risky from early position.' : undefined
    return { label: `Pocket ${a.rank}s`, strength: clampBucket('weak', posDelta), handRank: 3, positionNote: note }
  }

  if (hi >= 10 && lo >= 9 && isSuited && gap <= 2) {
    return { label: 'Broadway suited', strength: clampBucket('medium', posDelta), handRank: 0 }
  }

  if (hi === 12 && isSuited && lo >= 9) {
    return { label: `A${b.rank}s`, strength: clampBucket('medium', posDelta), handRank: 0 }
  }

  if (hi === 12 && isSuited) {
    const note = posDelta < 0 ? 'Weak suited aces lose value from early position.' : undefined
    return { label: `A${b.rank}s`, strength: clampBucket('weak', posDelta), handRank: 0, positionNote: note }
  }

  if (hi === 11 && lo === 10) {
    const label = isSuited ? 'KQs' : 'KQo'
    const base: StrengthBucket = isSuited ? 'medium' : 'weak'
    return { label, strength: clampBucket(base, posDelta), handRank: 0 }
  }

  if (isSuited && gap <= 1 && hi >= 6) {
    const note = posDelta < 0 ? 'Suited connectors need position to be profitable.' : undefined
    return { label: 'Suited connector', strength: clampBucket('very_weak', posDelta), handRank: 0, positionNote: note }
  }

  if (hi === 12) {
    const note = posDelta < 0 ? 'Weak aces are trap hands from early position.' : undefined
    return { label: `A${b.rank}o`, strength: 'very_weak', handRank: 0, positionNote: note }
  }

  return { label: 'Junk hand', strength: 'very_weak', handRank: 0 }
}

function evaluatePostflop(hole: Card[], board: Card[]): HandResult {
  const all = [...hole, ...board]
  const rc  = rankCounts(all)
  const sg  = suitGroups(all)
  const indices = all.map((c) => rankIndex(c.rank))

  const counts = [...rc.values()]
  const quads  = counts.filter((n) => n === 4).length
  const trips  = counts.filter((n) => n === 3).length
  const pairs  = counts.filter((n) => n === 2).length

  const flushEntry     = [...sg.entries()].find(([, cards]) => cards.length >= 5)
  const flushDrawEntry = [...sg.entries()].find(([, cards]) => cards.length === 4)
  const hasFlush       = !!flushEntry

  const straight = hasStraight(indices)
  const straightDraw = (() => {
    const u = [...new Set(indices)].sort((a, b) => a - b)
    for (let i = 0; i <= u.length - 4; i++) {
      if (u[i + 3] - u[i] <= 4) return true
    }
    return false
  })()

  if (hasFlush && flushEntry) {
    const fi = flushEntry[1].map((c) => rankIndex(c.rank))
    if (hasStraight(fi)) return { label: 'Straight flush!', strength: 'monster', handRank: 8 }
  }

  if (quads > 0)             return { label: 'Four of a kind!', strength: 'monster', handRank: 7 }
  if (trips > 0 && pairs > 0) return { label: 'Full house!',    strength: 'monster', handRank: 6 }
  if (hasFlush)              return { label: 'Flush',           strength: 'strong',  handRank: 5 }
  if (straight)              return { label: 'Straight',        strength: 'strong',  handRank: 4 }
  if (trips > 0)             return { label: 'Three of a kind', strength: 'strong',  handRank: 3 }
  if (pairs >= 2)            return { label: 'Two pair',        strength: 'strong',  handRank: 2 }

  if (pairs === 1) {
    const pairedRank        = [...rc.entries()].find(([, n]) => n === 2)![0]
    const boardIdxDesc      = board.map((c) => rankIndex(c.rank)).sort((a, b) => b - a)
    const pairedIdx         = rankIndex(pairedRank)
    const madeWithHoleCard  = hole.some((c) => c.rank === pairedRank)

    if (madeWithHoleCard && boardIdxDesc.length > 0 && pairedIdx >= boardIdxDesc[0])
      return { label: 'Top pair',       strength: 'medium',    handRank: 1 }
    if (madeWithHoleCard && pairedIdx > (boardIdxDesc[1] ?? -1))
      return { label: 'Middle pair',    strength: 'weak',      handRank: 1 }
    if (!madeWithHoleCard)
      return { label: 'Pair on board',  strength: 'very_weak', handRank: 1 }
    return   { label: 'Bottom pair',    strength: 'weak',      handRank: 1 }
  }

  if (flushDrawEntry && straightDraw) return { label: 'Combo draw',    strength: 'strong', handRank: 0 }
  if (flushDrawEntry)                 return { label: 'Flush draw',    strength: 'medium', handRank: 0 }
  if (straightDraw)                   return { label: 'Straight draw', strength: 'weak',   handRank: 0 }

  const hiRank = RANKS[Math.max(...hole.map((c) => rankIndex(c.rank)))]
  return { label: `High card (${hiRank})`, strength: 'very_weak', handRank: 0 }
}

export function evaluateHand(
  hole: Card[],
  board: Card[],
  position: Position = 'middle',
): HandResult {
  if (hole.length < 2) return { label: 'Waiting for cards…', strength: 'very_weak', handRank: 0 }
  if (board.length === 0) return evaluatePreflop(hole, position)
  return evaluatePostflop(hole, board)
}

export function strengthColor(s: StrengthBucket): string {
  const m: Record<StrengthBucket, string> = {
    very_weak: 'text-red-500',
    weak:      'text-orange-400',
    medium:    'text-yellow-400',
    strong:    'text-green-400',
    monster:   'text-emerald-300',
  }
  return m[s]
}
