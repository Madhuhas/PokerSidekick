import { Card, RANKS, SUITS, SUIT_SYMBOL, SUIT_COLOR, sameCard, cardToString } from '../engine/cards'

interface Props {
  heroCards: Card[]
  usedCards: Card[]
  onHeroCards: (cards: Card[]) => void
  onBack: () => void
  onNext: () => void
}

function MiniCard({ card, onRemove }: { card: Card; onRemove: () => void }) {
  return (
    <button
      onClick={onRemove}
      title="Tap to remove"
      className="animate-card-pop w-16 h-22 rounded-xl bg-white border-2 border-yellow-400 flex flex-col items-center justify-center shadow-lg hover:opacity-75 active:opacity-60 transition-opacity touch-manipulation px-3 py-4"
    >
      <span className={`text-2xl font-extrabold leading-none ${SUIT_COLOR[card.suit]}`}>
        {card.rank}
      </span>
      <span className={`text-2xl leading-none mt-1 ${SUIT_COLOR[card.suit]}`}>
        {SUIT_SYMBOL[card.suit]}
      </span>
    </button>
  )
}

function EmptySlot({ n }: { n: number }) {
  return (
    <div className="w-16 h-22 rounded-xl bg-gray-800 border-2 border-dashed border-gray-600 flex flex-col items-center justify-center px-3 py-4 gap-1">
      <span className="text-gray-600 text-3xl leading-none">?</span>
      <span className="text-gray-600 text-[10px]">Card {n}</span>
    </div>
  )
}

export default function HoleCards({ heroCards, usedCards, onHeroCards, onBack, onNext }: Props) {
  const allUsed = [...heroCards, ...usedCards]
  const isUsed  = (c: Card) => allUsed.some(u => sameCard(u, c))
  const full    = heroCards.length >= 2

  const handleCardClick = (card: Card) => {
    if (isUsed(card) || full) return
    onHeroCards([...heroCards, card])
  }

  return (
    <div className="step-card animate-slide-up">

      <p className="text-sm font-bold text-white mb-0.5">Your secret cards</p>
      <p className="text-xs text-gray-500 mb-5">Tap your 2 hole cards from the grid below.</p>

      {/* Selected cards — big and prominent */}
      <div className="flex gap-4 justify-center mb-2">
        {heroCards.map(c => (
          <MiniCard
            key={cardToString(c)}
            card={c}
            onRemove={() => onHeroCards(heroCards.filter(x => !sameCard(x, c)))}
          />
        ))}
        {Array.from({ length: 2 - heroCards.length }, (_, i) => (
          <EmptySlot key={i} n={heroCards.length + i + 1} />
        ))}
      </div>

      {full && (
        <p className="text-center text-yellow-400 text-xs mb-4">
          Tap a card above to remove it
        </p>
      )}

      {/* 52-card grid */}
      <div className="bg-felt-dark rounded-xl p-3 mb-5">
        <div className="overflow-x-auto -mx-1 px-1">
          <div className="min-w-max space-y-1.5">
            {SUITS.map(suit => (
              <div key={suit} className="flex gap-1">
                {RANKS.map(rank => {
                  const card: Card = { rank, suit }
                  const used = isUsed(card)
                  return (
                    <button
                      key={rank}
                      onClick={() => handleCardClick(card)}
                      disabled={used || full}
                      className={`card-btn bg-white ${used ? 'disabled-card' : ''}`}
                    >
                      <span className={`text-[10px] font-extrabold leading-none ${SUIT_COLOR[suit]}`}>
                        {rank}
                      </span>
                      <span className={`text-xs leading-none mt-0.5 ${SUIT_COLOR[suit]}`}>
                        {SUIT_SYMBOL[suit]}
                      </span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="btn-secondary flex-1">← Back</button>
        <button onClick={onNext} disabled={!full} className="btn-primary flex-1 py-3">
          Go to Table →
        </button>
      </div>
    </div>
  )
}
