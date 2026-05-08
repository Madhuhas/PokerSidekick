interface Props {
  onClose: () => void
}

const FEATURES = [
  { icon: '♠', text: 'Reads every opponent action — fold, check, call, raise' },
  { icon: '♣', text: 'Auto-calculates the bet to call from table entries' },
  { icon: '♥', text: 'Position-aware hand strength from preflop to river' },
  { icon: '♦', text: 'Multi-way pot adjustments — weak hands get weaker, draws get stronger' },
]

export default function About({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-felt-dark overflow-y-auto animate-fade-in">
      <div className="min-h-full flex flex-col items-center px-5 py-8 max-w-sm mx-auto">

        {/* Close / Back */}
        <div className="w-full flex justify-start mb-6">
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-yellow-400 text-sm font-semibold transition-colors touch-manipulation flex items-center gap-1"
          >
            ← Back
          </button>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <p className="text-yellow-400 text-lg mb-1">✦</p>
          <h1 className="text-3xl font-black text-yellow-400 tracking-widest uppercase mb-2">
            Poker Sidekick
          </h1>
          <p className="text-gray-400 text-sm tracking-wide">
            I analyse. You execute.
          </p>
        </div>

        {/* Description */}
        <div className="text-center mb-8 space-y-3">
          <p className="text-gray-200 text-sm leading-relaxed">
            A beginner poker companion built for people who want to win
            but don't want to do mental math mid-hand.
          </p>
          <p className="text-gray-500 text-xs leading-relaxed">
            No accounts. No ads. No tracking.
            <br />
            Just you, the table, and one clear command.
          </p>
        </div>

        {/* Feature tiles */}
        <div className="w-full space-y-2 mb-8">
          {FEATURES.map(({ icon, text }) => (
            <div
              key={text}
              className="flex items-start gap-3 bg-gray-800/50 rounded-xl px-4 py-3"
            >
              <span className="text-yellow-400 text-base mt-0.5 shrink-0">{icon}</span>
              <span className="text-gray-300 text-sm leading-snug">{text}</span>
            </div>
          ))}
        </div>

        {/* Support */}
        <div className="w-full space-y-3 mb-8">
          <p className="text-center text-[10px] text-gray-600 uppercase tracking-widest">
            Support the project
          </p>

          <a
            href="https://ko-fi.com/madhuhas"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-[#FF5E5B] hover:bg-[#ff4a47] active:bg-[#e64340] text-white font-bold text-sm transition-colors touch-manipulation"
          >
            <span className="text-base">☕</span>
            Buy me a coffee on Ko-fi
          </a>

          <a
            href="https://github.com/sponsors/Madhuhas"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gray-800 hover:bg-gray-700 active:bg-gray-600 text-white font-bold text-sm transition-colors touch-manipulation border border-gray-700"
          >
            <svg viewBox="0 0 16 16" className="w-4 h-4 fill-pink-400 shrink-0" aria-hidden="true">
              <path d="M4.25 2.5c-1.336 0-2.75 1.164-2.75 3 0 2.15 1.58 4.144 3.365 5.682A20.565 20.565 0 008 13.393a20.561 20.561 0 003.135-2.211C12.92 9.644 14.5 7.65 14.5 5.5c0-1.836-1.414-3-2.75-3-1.373 0-2.609.986-3.029 2.456a.75.75 0 01-1.442 0C6.859 3.486 5.623 2.5 4.25 2.5z"/>
            </svg>
            Sponsor on GitHub
          </a>
        </div>

        {/* Creator credit */}
        <div className="text-center mt-auto">
          <p className="text-gray-600 text-xs">Built by</p>
          <a
            href="https://github.com/Madhuhas"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-yellow-400 text-sm font-semibold transition-colors"
          >
            Madhuhas
          </a>
          <p className="text-gray-700 text-[10px] mt-3">✦</p>
        </div>

      </div>
    </div>
  )
}
