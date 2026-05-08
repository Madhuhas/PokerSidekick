import { StrengthBucket } from './evaluateHand'
import { BetSize } from './classifyBet'

/** The recommended action for the hero. */
export type Recommendation = 'fold' | 'call' | 'raise_small' | 'check'

/** Advice output returned to the UI. */
export interface Advice {
  recommendation: Recommendation
  explanation: string
}

// very_weak → fold any bet / check if free
// weak      → call small only
// medium    → call small or medium
// strong    → raise vs small / call vs big
// monster   → always raise
export function getAdvice(strength: StrengthBucket, betSize: BetSize): Advice {
  if (betSize === 'none') {
    if (strength === 'very_weak' || strength === 'weak') {
      return {
        recommendation: 'check',
        explanation: 'You have a weak hand and nobody has bet — checking is safe. Don\'t risk chips you don\'t have to.',
      }
    }
    if (strength === 'medium') {
      return {
        recommendation: 'check',
        explanation: 'Your hand is decent, but checking lets you see more cards for free and hides your strength.',
      }
    }
    if (strength === 'strong') {
      return {
        recommendation: 'raise_small',
        explanation: 'You have a strong hand and nobody has bet yet — make a small bet to build the pot and charge drawing hands.',
      }
    }
    return {
      recommendation: 'raise_small',
      explanation: 'You have a monster hand! Bet to build the pot — you want as many chips in the middle as possible.',
    }
  }

  switch (strength) {
    case 'very_weak':
      return {
        recommendation: 'fold',
        explanation: 'Your hand is very weak. Calling here would be throwing chips away — save them for a better spot.',
      }

    case 'weak':
      if (betSize === 'small') {
        return {
          recommendation: 'call',
          explanation: 'The bet is small relative to the pot, so it\'s cheap to see the next card. Call, but be ready to fold if the pressure increases.',
        }
      }
      return {
        recommendation: 'fold',
        explanation: 'Your hand is weak and the bet is significant. The risk isn\'t worth the reward — folding keeps your stack safe.',
      }

    case 'medium':
      if (betSize === 'small' || betSize === 'medium') {
        return {
          recommendation: 'call',
          explanation: 'You have a decent hand and the bet is reasonable. Calling makes sense — just don\'t put your whole stack in without improving.',
        }
      }
      return {
        recommendation: 'fold',
        explanation: 'Your hand is only medium-strength, but you\'re facing a big bet. Unless you have a strong read, folding is the safer play.',
      }

    case 'strong':
      if (betSize === 'small') {
        return {
          recommendation: 'raise_small',
          explanation: 'You have a strong hand and the opponent is betting small. Raise to get more value and charge their draws.',
        }
      }
      return {
        recommendation: 'call',
        explanation: 'Strong hand, big bet — calling is fine here. You don\'t need to re-raise; let them keep betting into you.',
      }

    case 'monster':
      return {
        recommendation: 'raise_small',
        explanation: 'You have an extremely strong hand. Raise to maximise the pot — don\'t let your opponent get a free card.',
      }
  }
}
