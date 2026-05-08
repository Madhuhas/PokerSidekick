# Poker Sidekick

A beginner poker companion that watches the table and tells you what to do. One word. Fold, call, raise, or check.

> Not a solver. Not a bot. Simple heuristics to help a beginner survive a hand without embarrassing themselves.

---

## Why I Built This

My roommates play poker almost every night. I just watched.

Eventually I wanted to join in, but I had zero idea how to play — what's a good hand, when to fold, what any of it means. Learning poker properly felt like a lot of work for a game that happens on a Tuesday night.

So instead, I built this.

Poker Sidekick reads the table — your cards, the board, what everyone else is doing — and just tells you what to do. No poker knowledge required.

Is it the most efficient way to learn poker? Absolutely not. Did it work? I'm still at the table. That's good enough for me.

---

## What it does

- Evaluates your hand at every street (preflop through river)
- Adjusts for your table position — button plays differently to early position
- Tracks what each opponent did (fold / check / call / raise + amount)
- Auto-derives the bet you need to call from opponent actions
- Adjusts hand strength for multi-way pots
- Gives one plain-English recommendation with a short reason

---

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Vitest

No backend. No accounts. No storage. Everything runs in the browser.

---

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

```bash
npm test        # run tests
npm run build   # production build
```

---

## Project structure

```
src/
├── engine/
│   ├── cards.ts           # card types and utilities
│   ├── evaluateHand.ts    # hand evaluator, preflop + postflop
│   ├── classifyBet.ts     # bet-to-pot ratio → size bucket
│   ├── getAdvice.ts       # strength × bet size → recommendation
│   ├── multiwayEquity.ts  # adjustments for 3+ player pots
│   └── __tests__/
│
├── components/
│   ├── Setup.tsx          # position + player count + stack
│   ├── HoleCards.tsx      # pick your 2 cards
│   ├── Table.tsx          # live table: board, opponents, advice
│   └── About.tsx          # about page + support links
│
├── App.tsx
├── main.tsx
└── index.css
```

---

## Hand strength buckets

| Bucket | Examples |
|--------|---------|
| `very_weak` | High card, junk hands |
| `weak` | Bottom pair, small pocket pairs out of position |
| `medium` | Top pair, flush draw, AKo |
| `strong` | Two pair, trips, straight, flush, combo draw |
| `monster` | Full house, quads, straight flush, pocket aces |

---

## Bet size classification

| Bet / Pot | Label |
|-----------|-------|
| < 25% | Small |
| 25–74% | Medium |
| 75–149% | Large |
| ≥ 150% | All-in like |

---

## Limitations

- Heuristics only — not GTO, not mathematically precise
- No hand history or session tracking
- No bluff detection or reads
- No push/fold charts for short stacks
- Multi-way adjustments are simplified (not equity simulation)

---

## Support

If this saved you some chips:

- [☕ Ko-fi](https://ko-fi.com/madhuhas)
- [♥ GitHub Sponsors](https://github.com/sponsors/Madhuhas)
