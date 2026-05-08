export type BetSize = 'none' | 'small' | 'medium' | 'large' | 'all_in_like'

export function classifyBet(betAmount: number, potSize: number): BetSize {
  if (betAmount <= 0 || potSize <= 0) return 'none'
  const ratio = betAmount / potSize
  if (ratio < 0.25) return 'small'
  if (ratio < 0.75) return 'medium'
  if (ratio < 1.5)  return 'large'
  return 'all_in_like'
}
