import { useState } from 'react'
import { Card } from './engine/cards'
import { Position } from './engine/evaluateHand'
import Setup from './components/Setup'
import HoleCards from './components/HoleCards'
import Table from './components/Table'
import About from './components/About'

export interface PlayerEntry {
  seat: number
  action: 'none' | 'fold' | 'check' | 'call' | 'raise'
  amount: number
}

export interface GameState {
  numPlayers: number
  position: Position
  heroSeat: number
  heroStack: number
  bigBlind: number
  heroCards: Card[]
  board: Card[]
  pot: number
  players: PlayerEntry[]
}

type Step = 'setup' | 'cards' | 'table'

function makePlayers(n: number): PlayerEntry[] {
  return Array.from({ length: n }, (_, i) => ({ seat: i + 1, action: 'none' as const, amount: 0 }))
}

const DEFAULT: GameState = {
  numPlayers: 6,
  position: 'middle',
  heroSeat: 4,
  heroStack: 200,
  bigBlind: 2,
  heroCards: [],
  board: [],
  pot: 0,
  players: makePlayers(5),   // 6 players total - 1 hero = 5 opponents
}


const LABELS: Record<Step, string> = {
  setup: 'Setup',
  cards: 'My Cards',
  table: 'Live Table',
}
const ORDER: Step[] = ['setup', 'cards', 'table']

function Dots({ current }: { current: Step }) {
  const idx = ORDER.indexOf(current)
  return (
    <div className="flex items-center gap-4 justify-center mb-5">
      {ORDER.map((s, i) => (
        <div key={s} className="flex flex-col items-center gap-1">
          <div className={`w-2.5 h-2.5 rounded-full transition-all ${
            i < idx  ? 'bg-yellow-500'
            : i === idx ? 'bg-yellow-400 scale-125 ring-2 ring-yellow-400/30'
            : 'bg-gray-700'
          }`} />
          {i === idx && (
            <span className="text-[9px] uppercase tracking-widest text-yellow-400 font-bold">
              {LABELS[s]}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

export default function App() {
  const [step, setStep]       = useState<Step>('setup')
  const [game, setGame]       = useState<GameState>(DEFAULT)
  const [showAbout, setAbout] = useState(false)

  const patch = (u: Partial<GameState>) => setGame(p => ({ ...p, ...u }))

  const newHand = () => {
    setGame(p => ({
      ...p,
      heroCards: [],
      board: [],
      pot: 0,
      players: makePlayers(p.numPlayers - 1),
    }))
    setStep('cards')
  }

  const setNumPlayers = (n: number) =>
    setGame(p => {
      const newSeat = Math.min(p.heroSeat, n)
      const newPos: Position =
        newSeat === n     ? 'button' :
        newSeat <= 2      ? 'blind'  :
        newSeat === 3     ? 'early'  :
        newSeat >= n - 1  ? 'late'   : 'middle'
      return { ...p, numPlayers: n, players: makePlayers(n - 1), heroSeat: newSeat, position: newPos }
    })

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6">
      <header className="text-center mb-5">
        <h1 className="text-2xl font-black text-yellow-400 tracking-widest uppercase">
          Poker Sidekick
        </h1>
        <p className="text-gray-600 text-[11px] tracking-wide mt-0.5">
          I analyse. You execute.
        </p>
      </header>

      {showAbout && <About onClose={() => setAbout(false)} />}

      <Dots current={step} />

      <div className="w-full max-w-sm">
        {step === 'setup' && (
          <Setup
            game={game}
            onPatch={patch}
            onSetNumPlayers={setNumPlayers}
            onNext={() => setStep('cards')}
          />
        )}

        {step === 'cards' && (
          <HoleCards
            heroCards={game.heroCards}
            usedCards={game.board}
            onHeroCards={c => patch({ heroCards: c })}
            onBack={() => setStep('setup')}
            onNext={() => setStep('table')}
          />
        )}

        {step === 'table' && (
          <Table
            game={game}
            onPatch={patch}
            onNewHand={newHand}
            onChangeCards={() => setStep('cards')}
          />
        )}

        {/* About button — fixed at bottom */}
        <div className="mt-8 mb-2">
          <button
            onClick={() => setAbout(true)}
            className="w-full py-3 rounded-2xl bg-gray-800 hover:bg-gray-700 active:bg-gray-600 text-gray-400 hover:text-yellow-400 font-semibold text-sm transition-colors touch-manipulation border border-gray-700"
          >
            ✦ About Poker Sidekick
          </button>
        </div>
      </div>
    </div>
  )
}
