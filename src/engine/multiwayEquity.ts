import { StrengthBucket } from './evaluateHand'

interface MultiwayResult {
  strength: StrengthBucket
  note: string | null
  adjusted: boolean
}

// Duplicated locally to avoid a circular import with evaluateHand.ts
const BUCKET_ORDER: StrengthBucket[] = ['very_weak', 'weak', 'medium', 'strong', 'monster']

function shiftBucket(s: StrengthBucket, delta: number): StrengthBucket {
  return BUCKET_ORDER[Math.max(0, Math.min(4, BUCKET_ORDER.indexOf(s) + delta))]
}

function isDraw(label: string): boolean {
  return label.toLowerCase().includes('draw')
}

function isComboDraw(label: string): boolean {
  return label.toLowerCase().includes('combo')
}

// 3+ players: weak/medium made hands lose a bucket; draws gain a bucket; monsters unchanged.
export function applyMultiwayAdjustment(
  bucket: StrengthBucket,
  handLabel: string,
  numActivePlayers: number,
): MultiwayResult {
  if (numActivePlayers < 3) {
    return { strength: bucket, note: null, adjusted: false }
  }

  const draw  = isDraw(handLabel)
  const combo = isComboDraw(handLabel)

  if (bucket === 'monster') {
    return {
      strength: bucket,
      note: `Multi-way (${numActivePlayers} players) — your monster hand still dominates.`,
      adjusted: false,
    }
  }

  if ((draw && bucket === 'medium') || (draw && bucket === 'weak')) {
    return {
      strength: shiftBucket(bucket, 1),
      note: 'Multi-way pot — your draw is worth more because the pot is bigger when you hit.',
      adjusted: true,
    }
  }

  if (combo) {
    return {
      strength: bucket,
      note: `Multi-way (${numActivePlayers} players) — your combo draw is strong but someone else may be ahead.`,
      adjusted: false,
    }
  }

  if (bucket === 'weak' || bucket === 'medium') {
    return {
      strength: shiftBucket(bucket, -1),
      note: `Multi-way (${numActivePlayers} players) — weak/medium hands lose value because one of your opponents is likely ahead.`,
      adjusted: true,
    }
  }

  if (bucket === 'strong') {
    return {
      strength: bucket,
      note: `Multi-way (${numActivePlayers} players) — your strong hand is still good, but don't overcommit; someone may be drawing to a better hand.`,
      adjusted: false,
    }
  }

  return { strength: bucket, note: null, adjusted: false }
}
