import { useState } from 'react'
import { GameState, PlayerEntry } from '../App'
import { Card, RANKS, SUITS, SUIT_SYMBOL, SUIT_COLOR, sameCard, cardToString } from '../engine/cards'
import { evaluateHand, strengthColor } from '../engine/evaluateHand'
import { classifyBet } from '../engine/classifyBet'
import { getAdvice, Recommendation } from '../engine/getAdvice'
import { applyMultiwayAdjustment } from '../engine/multiwayEquity'

interface Props {
  game: GameState
  onPatch: (u: Partial<GameState>) => void
  onNewHand: () => void
  onChangeCards: () => void
}

// ---------------------------------------------------------------------------
// Decision styles
// ---------------------------------------------------------------------------

const REC_STYLE: Record<Recommendation, { bg: string; border: string }> = {
  fold:        { bg: 'bg-red-600',   border: 'border-red-500'   },
  call:        { bg: 'bg-blue-600',  border: 'border-blue-500'  },
  raise_small: { bg: 'bg-green-600', border: 'border-green-500' },
  check:       { bg: 'bg-gray-600',  border: 'border-gray-500'  },
}
const REC_LABEL: Record<Recommendation, string> = {
  fold: 'FOLD', call: 'CALL', raise_small: 'RAISE', check: 'CHECK',
}
const REC_ICON: Record<Recommendation, string> = {
  fold: '✕', call: '→', raise_small: '↑', check: '✓',
}

// ---------------------------------------------------------------------------
// Small reusable pieces
// ---------------------------------------------------------------------------

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
      {children}
    </p>
  )
}

function CardChip({ card, onRemove }: { card: Card; onRemove: () => void }) {
  return (
    <button
      onClick={onRemove}
      title="Tap to remove"
      className="animate-card-pop w-10 h-14 rounded-lg bg-white border-2 border-yellow-400 flex flex-col items-center justify-center shadow-md hover:opacity-70 touch-manipulation shrink-0"
    >
      <span className={`text-sm font-extrabold leading-none ${SUIT_COLOR[card.suit]}`}>
        {card.rank}
      </span>
      <span className={`text-base leading-none mt-0.5 ${SUIT_COLOR[card.suit]}`}>
        {SUIT_SYMBOL[card.suit]}
      </span>
    </button>
  )
}

function EmptySlot({ label }: { label: string }) {
  return (
    <div className="w-10 h-14 rounded-lg bg-gray-700/60 border border-dashed border-gray-600 flex items-center justify-center shrink-0">
      <span className="text-gray-600 text-[10px] font-mono">{label}</span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Opponent row
// ---------------------------------------------------------------------------

type OppAction = PlayerEntry['action']

const ACTIONS: { value: OppAction; label: string; active: string }[] = [
  { value: 'fold',  label: 'Fold',  active: 'bg-red-700  text-white border-red-500'   },
  { value: 'check', label: 'Check', active: 'bg-gray-500 text-white border-gray-400'  },
  { value: 'call',  label: 'Call',  active: 'bg-blue-700 text-white border-blue-500'  },
  { value: 'raise', label: 'Raise', active: 'bg-green-700 text-white border-green-500' },
]

function OpponentRow({
  player,
  index,
  onToggle,
  onAmount,
}: {
  player: PlayerEntry
  index: number
  onToggle: (action: OppAction) => void
  onAmount: (amount: number) => void
}) {
  const isFolded = player.action === 'fold'

  return (
    <div className={`rounded-xl border transition-colors ${
      isFolded
        ? 'bg-gray-900/40 border-gray-800'
        : 'bg-gray-800/60 border-gray-700'
    } p-3`}>

      {/* Label row */}
      <div className="flex items-center justify-between mb-2.5">
        <span className={`text-xs font-bold ${isFolded ? 'text-gray-600 line-through' : 'text-gray-300'}`}>
          Opponent {index + 1}
        </span>
        {player.action !== 'none' && (
          <button
            onClick={() => onToggle(player.action)}
            className="text-[10px] text-gray-600 hover:text-gray-400 transition-colors"
          >
            clear
          </button>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-1.5">
        {ACTIONS.map(({ value, label, active }) => (
          <button
            key={value}
            onClick={() => onToggle(value)}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all touch-manipulation border ${
              player.action === value
                ? active
                : 'bg-gray-700/80 text-gray-400 border-transparent hover:bg-gray-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Amount input — only for Call / Raise */}
      {(player.action === 'call' || player.action === 'raise') && (
        <div className="flex items-center gap-2 mt-2.5">
          <span className="text-[10px] text-gray-500">
            {player.action === 'raise' ? 'Raised to:' : 'Called:'}
          </span>
          <input
            type="number"
            min={0}
            value={player.amount || ''}
            placeholder="0"
            onChange={e => onAmount(Number(e.target.value))}
            className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-white text-right focus:outline-none focus:border-yellow-400"
          />
          <span className="text-[10px] text-gray-500">chips</span>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const BOARD_LABELS = ['Flop 1', 'Flop 2', 'Flop 3', 'Turn', 'River']

function setPlayerField(players: PlayerEntry[], seat: number, update: Partial<PlayerEntry>): PlayerEntry[] {
  return players.map(p => (p.seat === seat ? { ...p, ...update } : p))
}

export default function Table({ game, onPatch, onNewHand, onChangeCards }: Props) {
  const [showBoardPicker, setShowBoardPicker] = useState(false)
  const [decided, setDecided] = useState(false)

  const { heroCards, board, players, pot, position } = game

  // ── Derived values ───────────────────────────────────────────────────────
  const raiseAmts = players.filter(p => p.action === 'raise').map(p => p.amount)
  const callAmts  = players.filter(p => p.action === 'call').map(p => p.amount)
  const betToCall =
    raiseAmts.length > 0 ? Math.max(...raiseAmts) :
    callAmts.length  > 0 ? Math.max(...callAmts)  : 0

  const activePlayers = players.filter(p => p.action !== 'fold').length + 1

  const street =
    board.length === 0 ? 'Pre-flop'  :
    board.length <= 3  ? 'Flop'      :
    board.length === 4 ? 'Turn'      : 'River'

  // ── Board card picker ────────────────────────────────────────────────────
  const usedCards = [...heroCards, ...board]
  const isUsed    = (c: Card) => usedCards.some(u => sameCard(u, c))

  const addBoardCard = (card: Card) => {
    if (isUsed(card) || board.length >= 5) return
    const next = [...board, card]
    onPatch({ board: next })
    if (next.length === 5) setShowBoardPicker(false)
    setDecided(false)
  }

  // ── Engine ───────────────────────────────────────────────────────────────
  const hand     = evaluateHand(heroCards, board, position)
  const multiway = applyMultiwayAdjustment(hand.strength, hand.label, activePlayers)
  const betSize  = classifyBet(betToCall, pot)
  const advice   = getAdvice(multiway.strength, betSize)
  const rec      = advice.recommendation
  const style    = REC_STYLE[rec]

  // ── Handlers ─────────────────────────────────────────────────────────────
  const toggleAction = (seat: number, action: OppAction) => {
    const current = players.find(p => p.seat === seat)?.action ?? 'none'
    const next: OppAction = current === action ? 'none' : action
    onPatch({
      players: setPlayerField(players, seat, {
        action: next,
        amount: (next === 'fold' || next === 'check' || next === 'none') ? 0
              : players.find(p => p.seat === seat)?.amount ?? 0,
      }),
    })
    setDecided(false)
  }

  const resetStreet = () => {
    onPatch({
      players: players.map(p =>
        p.action === 'fold' ? p : { ...p, action: 'none', amount: 0 }
      ),
    })
    setDecided(false)
    setShowBoardPicker(false)
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="animate-slide-up pb-8 space-y-5">

      {/* ══ YOUR CARDS ══════════════════════════════════════════════════════ */}
      <div className="step-card">
        <div className="flex items-center justify-between mb-3">
          <SectionHeader>Your cards</SectionHeader>
          <span className={`text-xs font-semibold ${strengthColor(hand.strength)}`}>
            {hand.label}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {heroCards.map((c, i) => (
            <div
              key={i}
              className="w-12 h-16 rounded-xl bg-white border border-gray-200 flex flex-col items-center justify-center shadow"
            >
              <span className={`text-lg font-extrabold leading-none ${SUIT_COLOR[c.suit]}`}>
                {c.rank}
              </span>
              <span className={`text-xl leading-none mt-0.5 ${SUIT_COLOR[c.suit]}`}>
                {SUIT_SYMBOL[c.suit]}
              </span>
            </div>
          ))}
          <button
            onClick={onChangeCards}
            className="text-xs text-gray-500 hover:text-yellow-400 transition-colors underline underline-offset-2 ml-1"
          >
            Change cards
          </button>
        </div>
      </div>

      {/* ══ COMMUNITY CARDS ═════════════════════════════════════════════════ */}
      <div className="step-card">
        <div className="flex items-center justify-between mb-1">
          <SectionHeader>Community cards · {street}</SectionHeader>
          {board.length < 5 && (
            <button
              onClick={() => setShowBoardPicker(v => !v)}
              className="text-xs text-yellow-400 hover:text-yellow-300 font-semibold transition-colors"
            >
              {showBoardPicker ? 'Done ↑' : '+ Add card'}
            </button>
          )}
        </div>
        <p className="text-[11px] text-gray-600 mb-3">
          {board.length === 0
            ? 'No cards on the table yet. Add them as the dealer reveals each street.'
            : 'Tap a card to remove it.'}
        </p>

        <div className="flex gap-2 flex-wrap">
          {board.map(c => (
            <CardChip
              key={cardToString(c)}
              card={c}
              onRemove={() => {
                onPatch({ board: board.filter(x => !sameCard(x, c)) })
                setDecided(false)
              }}
            />
          ))}
          {Array.from({ length: 5 - board.length }, (_, i) => (
            <EmptySlot key={i} label={BOARD_LABELS[board.length + i]} />
          ))}
        </div>

        {showBoardPicker && (
          <div className="mt-4 overflow-x-auto -mx-1 px-1">
            <div className="min-w-max space-y-1.5">
              {SUITS.map(suit => (
                <div key={suit} className="flex gap-1">
                  {RANKS.map(rank => {
                    const card: Card = { rank, suit }
                    const used = isUsed(card)
                    return (
                      <button
                        key={rank}
                        onClick={() => addBoardCard(card)}
                        disabled={used}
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
        )}
      </div>

      {/* ══ POT ═════════════════════════════════════════════════════════════ */}
      <div className="step-card">
        <SectionHeader>Chips in the pot</SectionHeader>
        <p className="text-[11px] text-gray-600 mb-3">
          Total chips already bet by everyone this hand.
        </p>
        <input
          type="number"
          min={0}
          className="field-input"
          value={pot || ''}
          placeholder="e.g. 50"
          onChange={e => { onPatch({ pot: Number(e.target.value) }); setDecided(false) }}
        />
        {betToCall > 0 && (
          <div className="mt-3 flex items-center gap-2 bg-yellow-400/10 border border-yellow-400/30 rounded-lg px-3 py-2">
            <span className="text-yellow-400 text-sm font-bold">!</span>
            <p className="text-yellow-300 text-xs">
              Someone bet <strong>{betToCall} chips</strong> — you need to call this to stay in.
            </p>
          </div>
        )}
      </div>

      {/* ══ OPPONENT ACTIONS ════════════════════════════════════════════════ */}
      <div className="step-card">
        <div className="flex items-center justify-between mb-1">
          <SectionHeader>What did the other players do?</SectionHeader>
          <button
            onClick={resetStreet}
            className="text-[10px] text-gray-600 hover:text-gray-400 transition-colors"
          >
            Reset all
          </button>
        </div>
        <p className="text-[11px] text-gray-600 mb-4">
          Tap each player's action. Skip anyone who hasn't acted yet.
        </p>
        <div className="space-y-2.5">
          {players.map((player, i) => (
            <OpponentRow
              key={player.seat}
              player={player}
              index={i}
              onToggle={action => toggleAction(player.seat, action)}
              onAmount={amount => {
                onPatch({ players: setPlayerField(players, player.seat, { amount }) })
                setDecided(false)
              }}
            />
          ))}
        </div>
      </div>

      {/* ══ ANALYZE BUTTON ══════════════════════════════════════════════════ */}
      {!decided && (
        <button
          onClick={() => setDecided(true)}
          className="w-full py-5 rounded-2xl bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-black font-black text-2xl tracking-widest uppercase shadow-2xl transition-all touch-manipulation"
        >
          Tell Me What To Do
        </button>
      )}

      {/* ══ DECISION RESULT ═════════════════════════════════════════════════ */}
      {decided && (
        <div className="animate-slide-up space-y-4">

          {/* The command */}
          <div className={`rounded-3xl border-4 ${style.border} ${style.bg} flex flex-col items-center justify-center py-10 px-4 shadow-2xl`}>
            <span className="text-7xl font-black text-white leading-none mb-2">
              {REC_ICON[rec]}
            </span>
            <span className="text-5xl font-black tracking-widest text-white">
              {REC_LABEL[rec]}
            </span>
          </div>

          {/* Why */}
          <div className="step-card">
            <p className={`text-sm font-bold mb-1 ${strengthColor(multiway.strength)}`}>
              {hand.label}
            </p>
            <p className="text-gray-300 text-sm leading-relaxed">
              {advice.explanation}
            </p>
          </div>

          {/* Actions */}
          <button
            onClick={() => setDecided(false)}
            className="w-full py-3 rounded-xl bg-gray-800 border border-gray-700 text-gray-300 text-sm font-semibold hover:bg-gray-700 transition-colors touch-manipulation"
          >
            ← Table changed — update and re-analyse
          </button>

          <button
            onClick={onNewHand}
            className="btn-primary w-full py-3.5 text-base"
          >
            Start New Hand →
          </button>
        </div>
      )}
    </div>
  )
}
