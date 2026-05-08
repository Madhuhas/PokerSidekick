import { GameState } from '../App'
import { Position } from '../engine/evaluateHand'

interface Props {
  game: GameState
  onPatch: (u: Partial<GameState>) => void
  onSetNumPlayers: (n: number) => void
  onNext: () => void
}

// ---------------------------------------------------------------------------
// Seat ↔ Position mapping
// ---------------------------------------------------------------------------

function seatToPosition(seat: number, total: number): Position {
  if (seat === total) return 'button'
  if (seat <= 2)      return 'blind'
  if (seat === 3)     return 'early'
  if (seat >= total - 1) return 'late'
  return 'middle'
}


const POSITION_INFO: Record<Position, { title: string; desc: string }> = {
  blind:  { title: 'Blind (SB / BB)',       desc: 'You already paid to play. Act first after the flop — trickiest seat.' },
  early:  { title: 'Early (UTG)',            desc: 'First to speak. Play only your strongest hands here.' },
  middle: { title: 'Middle',                desc: 'Some information before you act. A balanced range works.' },
  late:   { title: 'Late (Cutoff)',          desc: 'Near last to act. You can open up and play more hands.' },
  button: { title: 'Button ★ — best seat', desc: 'Last to act every round. Maximum information. Play wide.' },
}

// ---------------------------------------------------------------------------
// SVG Table diagram
// ---------------------------------------------------------------------------

function getSeatCoords(seatIndex: number, total: number): { x: number; y: number } {
  // Seat 1 starts at bottom-left (135°) and goes clockwise
  const cx = 150, cy = 92, rx = 120, ry = 66
  const angle = (3 * Math.PI) / 4 + (2 * Math.PI * seatIndex) / total
  return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) }
}

function TableDiagram({
  numPlayers,
  heroSeat,
  onSelect,
}: {
  numPlayers: number
  heroSeat: number
  onSelect: (seat: number) => void
}) {
  return (
    <svg
      viewBox="0 0 300 190"
      className="w-full select-none"
      style={{ touchAction: 'manipulation' }}
    >
      {/* Felt */}
      <ellipse cx="150" cy="92" rx="108" ry="63" fill="#1a5c38" />
      <ellipse cx="150" cy="92" rx="108" ry="63" fill="none" stroke="#256b44" strokeWidth="5" />
      <ellipse cx="150" cy="92" rx="98"  ry="53" fill="none" stroke="#256b44" strokeWidth="1.5" opacity="0.4" />

      {/* Center text */}
      <text x="150" y="88"  textAnchor="middle" fontSize="8" fill="#256b44" fontWeight="700" letterSpacing="2.5">POKER</text>
      <text x="150" y="100" textAnchor="middle" fontSize="7" fill="#256b44" letterSpacing="1.5">SIDEKICK</text>

      {/* Seats */}
      {Array.from({ length: numPlayers }, (_, i) => {
        const seat    = i + 1
        const { x, y } = getSeatCoords(i, numPlayers)
        const isHero  = seat === heroSeat
        const isBtn   = seat === numPlayers   // dealer button on last seat
        const r       = isHero ? 21 : 17

        return (
          <g key={seat} onClick={() => onSelect(seat)} style={{ cursor: 'pointer' }}>
            {/* Invisible larger hit area */}
            <circle cx={x} cy={y} r={28} fill="transparent" />

            {/* Seat circle */}
            <circle
              cx={x} cy={y} r={r}
              fill={isHero ? '#facc15' : '#1f2937'}
              stroke={isHero ? '#fbbf24' : '#4b5563'}
              strokeWidth={isHero ? 3 : 1.5}
            />

            {/* Label */}
            {isHero ? (
              <text x={x} y={y} textAnchor="middle" dominantBaseline="middle"
                fontSize="7" fontWeight="800" fill="#000" letterSpacing="0.5">YOU</text>
            ) : (
              <text x={x} y={y} textAnchor="middle" dominantBaseline="middle"
                fontSize="9" fill="#6b7280" fontWeight="500">{seat}</text>
            )}

            {/* Dealer chip */}
            {isBtn && (
              <>
                <circle
                  cx={x + (x > 150 ? 15 : -15)}
                  cy={y + (y > 92  ? -15 : 15)}
                  r="9"
                  fill="white" stroke="#d1d5db" strokeWidth="1"
                />
                <text
                  x={x + (x > 150 ? 15 : -15)}
                  y={y + (y > 92  ? -15 : 15)}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize="7" fontWeight="800" fill="#111"
                >D</text>
              </>
            )}
          </g>
        )
      })}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

export default function Setup({ game, onPatch, onSetNumPlayers, onNext }: Props) {
  const heroSeat = game.heroSeat
  const posInfo  = POSITION_INFO[game.position]

  const handleSelect = (seat: number) => {
    onPatch({ heroSeat: seat, position: seatToPosition(seat, game.numPlayers) })
  }

  return (
    <div className="step-card animate-slide-up space-y-6">

      {/* ── Table diagram ── */}
      <div>
        <p className="text-sm font-bold text-white mb-0.5">Tap your seat at the table</p>
        <p className="text-xs text-gray-500 mb-3">
          You are the yellow circle. The <strong className="text-gray-400">D</strong> chip shows the dealer.
        </p>

        <div className="bg-felt-dark rounded-2xl overflow-hidden">
          <TableDiagram
            numPlayers={game.numPlayers}
            heroSeat={heroSeat}
            onSelect={handleSelect}
          />
        </div>

        {/* Position info banner */}
        <div className="mt-3 flex items-start gap-2.5 bg-yellow-400/10 border border-yellow-400/20 rounded-xl px-3 py-2.5">
          <span className="text-yellow-400 font-bold text-sm shrink-0 mt-0.5">★</span>
          <div>
            <p className="text-yellow-300 text-xs font-bold">{posInfo.title}</p>
            <p className="text-gray-400 text-xs mt-0.5">{posInfo.desc}</p>
          </div>
        </div>
      </div>

      {/* ── Player count ── */}
      <div>
        <p className="text-sm font-bold text-white mb-0.5">How many players total?</p>
        <p className="text-xs text-gray-500 mb-3">Count everyone at the table, including yourself.</p>
        <div className="flex gap-2 flex-wrap">
          {[2, 3, 4, 5, 6, 7, 8, 9].map(n => (
            <button
              key={n}
              onClick={() => onSetNumPlayers(n)}
              className={`w-11 h-11 rounded-xl text-sm font-bold transition-all touch-manipulation border-2 ${
                game.numPlayers === n
                  ? 'bg-yellow-400 text-black border-yellow-400'
                  : 'bg-gray-800 text-gray-300 border-gray-700 hover:border-gray-500'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* ── Chips ── */}
      <div>
        <p className="text-sm font-bold text-white mb-3">Your chips</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-gray-500 mb-1.5">Your stack</p>
            <input type="number" min={1} className="field-input"
              value={game.heroStack}
              onChange={e => onPatch({ heroStack: Number(e.target.value) })} />
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1.5">Big blind size</p>
            <input type="number" min={1} className="field-input"
              value={game.bigBlind}
              onChange={e => onPatch({ bigBlind: Number(e.target.value) })} />
          </div>
        </div>
      </div>

      <button onClick={onNext} className="btn-primary w-full py-3.5 text-base">
        Pick My Cards →
      </button>
    </div>
  )
}
