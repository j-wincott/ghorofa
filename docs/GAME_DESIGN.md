# Game design

The rules of Ghorofa as currently implemented. Numbers here mirror the `TRICKS` and `DISTRICTS` lists at the top of `game.js`; if they disagree, the code is right and this page needs updating.

## Goal

You are a contractor building for Jwincott. Each district is a plot with a target number of floors. Finish them and the building is handed over, unlocking the next district.

## The board

10 columns by 18 rows. Materials fall one at a time. You move, rotate and drop them.

A piece that lands stays movable for 0.5 seconds before it sets. Sliding or turning it restarts that timer, up to 12 times per piece. A hard drop sets it at once.

## Pace

| Pace | Fall speed | Time between tricks | Default on |
|---|---|---|---|
| Relaxed | 45% slower | 35% longer | Phones and tablets |
| Standard | As listed below | As listed below | Desktop |

## Materials

| Shape | Cells | Material | How often |
|---|---|---|---|
| Beam | 3 in a line | Timber | Common |
| Corner | 3 in an L | Stone | Common |
| Container | 2 × 2 | Shipping container | Common |
| Girder | 4 in a line | Steel | Common |
| Tee | 4 | Brick | Common |
| Ell | 4 | Blue mabati | Common |
| Jay | 4 | Green mabati | Common |
| Ess | 4 | Glass | Common |
| Zed | 4 | Tinted glass | Common |
| Balcony | 5 in a U | Stone | Rare |
| Boda boda | 1 | A motorbike | Occasional |

The same shape never arrives three times in a row. The boda boda is the hole-filler.

## Finishing a floor

1. A completely filled row flashes and is removed.
2. Every block above it becomes loose and falls on its own, straight down, until it lands. Blocks drop into gaps rather than the stack moving down as one.
3. If those falls complete another row, that is a chain collapse, and steps 1 to 3 repeat.

This is the heart of the game. Leaving a deliberate overhang above a gap sets up a chain.

## Cheap cement

Between 10% and 20% of pieces, rising by district, arrive pale and cracked. When their floor completes, the cheap blocks turn into rubble and stay behind instead of disappearing. Rubble behaves like any other block afterwards.

## Kitu kidogo

You start with 1 and can hold 3. Each chain collapse earns one. Spending one sends the kanjo away and clears every illegal mark.

## Scoring

| Event | Points |
|---|---|
| Floors finished at once | 100 × (number of floors)² × chain step |
| Soft drop | 1 per row |
| Hard drop | 2 per row |
| Handing over a district | 500 × district number |

Example: two floors at once is 400. If that causes a second collapse of one floor, that step is worth 100 × 1 × 2 = 200.

## Losing

- A new piece has no room to appear.
- A piece locks with part of it above the top.
- A flood pushes the stack over the top.

You retry the same district with the score reset.

## Tricks

Each trick cycles through idle, warning and active. Only one warning runs at a time.

| Trick | Warning | Active | What it does |
|---|---|---|---|
| Kanjo | 1.6 s, the column flashes | 12 s | The column is illegal. Blocks you lock there are marked, and demolished when time runs out unless their floor is finished first or you pay a bribe. |
| Matatu | 1.2 s, an arrow on one side | instant | Shoves the falling piece one column. |
| Wrong material | The Next box wobbles | — | About 1 time in 4, the piece shown is not the one you get. |
| Blackout | 1.5 s of flicker | 7 s | You only see a circle around your piece. |
| Flood | 2.2 s of rain | instant | A row of debris with one gap pushes everything up by one. |
| Roundabout | 1.3 s | 8 s | Left, right and rotation are reversed. |
| Marabou stork | 1.5 s, the target is outlined | instant | Steals one block, preferring one with a block on top of it so that it leaves a hole. |
| Sinkhole | 1.8 s, the column cracks | instant | That column drops one row and loses its bottom block. |

## Districts

| # | District | Floors | Tricks | Seconds per row |
|---|---|---|---|---|
| 1 | CBD | 6 | Kanjo | 0.80 |
| 2 | Thika Road | 7 | Matatu | 0.70 |
| 3 | Eastleigh | 8 | Wrong material, kanjo | 0.62 |
| 4 | Upper Hill | 8 | Blackout, matatu | 0.58 |
| 5 | Mombasa Road | 9 | Flood, kanjo | 0.56 |
| 6 | Globe Roundabout | 9 | Roundabout, wrong material | 0.54 |
| 7 | Gikomba | 10 | Stork, matatu | 0.52 |
| 8 | Westlands | 10 | Sinkhole, blackout, kanjo | 0.50 |
| ∞ | Nairobi Nzima | endless | All eight, spaced further apart | 0.62, faster with every floor |

## Design principles

- **Fair, then funny.** A trick should make the player laugh or groan, never feel cheated. That is why everything warns first.
- **One new idea per district.** Learn it alone, then meet it in combination.
- **The collapse is the reward.** Features should create more interesting collapses, not distract from them.
- **Nairobi is the character.** A new trick should be something a Nairobian recognises immediately.

## Known weaknesses

- Cheap cement has no upside; it is only bad luck.
- Bribes only work on kanjo.
- Nothing rewards style: no bonus for a cleared board, speed, or a clean district.
- Difficulty and timings are first guesses with little playtesting.

Proposals for these are on the [roadmap](../ROADMAP.md).
