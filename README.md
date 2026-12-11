# Ghorofa

**Build Nairobi, one floor at a time.** A falling-block building game where the city fights back.

**Play it now: <https://ghorofa.vercel.app>** — on a phone, use your browser's "Add to Home Screen" or "Install" to keep it as an app that works offline.

You are a contractor putting up buildings across Nairobi. Stack materials, finish floors, and watch them collapse into place, while kanjo, matatus, blackouts, floods and a marabou stork do their best to ruin your site.

Ghorofa (Swahili for a storey of a building) is a Jwincott game, open source under the MIT License. It is plain JavaScript on a canvas: no framework, no build step, no dependencies.

## Play it locally

You need Python 3 or any other static file server. Nothing to install.

```bash
git clone https://github.com/j-wincott/ghorofa.git
cd ghorofa
python3 -m http.server 5183
```

Then open <http://localhost:5183>.

Opening `index.html` directly from disk also works, but the offline mode and "install as app" only work when the game is served over `http://localhost` or `https`.

## How to play

| Action | Keyboard | Touch (anywhere on screen) |
|---|---|---|
| Move | ← → or A D | Drag sideways; the piece follows your finger |
| Rotate | ↑ or W | Tap, or swipe up |
| Lower | ↓ or S | Drag down slowly |
| Drop | Space | Flick down, or the gold button |
| Bribe kanjo | B | KK |
| Pause | P or Esc | Pause icon |
| Mute | M | Settings |

A piece that lands does not set straight away: you have about half a second to slide or turn it into place. On phones the game starts at a **Relaxed** pace (slower fall, tricks further apart); switch to Standard in Settings.

**The short version of the rules**

- Fill a whole row and that floor is finished.
- A finished floor is removed and every block above it falls on its own, straight down, into whatever gaps are below. If that completes another floor, you get a chain collapse.
- Pale, cracked blocks are cheap cement. They leave rubble behind when their floor completes.
- Each district has a target number of floors and its own trick. Every trick warns you before it hits.
- Chain collapses earn kitu kidogo, which you can spend to send the kanjo away.

The full rules, numbers and scoring are in [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md).

## The districts

| # | District | Floors | New trick |
|---|---|---|---|
| 1 | CBD | 6 | Kanjo marks a column and demolishes it |
| 2 | Thika Road | 7 | A matatu shoves your piece |
| 3 | Eastleigh | 8 | The Next box lies |
| 4 | Upper Hill | 8 | Blackout |
| 5 | Mombasa Road | 9 | Flood |
| 6 | Globe Roundabout | 9 | Controls reverse |
| 7 | Gikomba | 10 | Marabou stork steals a block |
| 8 | Westlands | 10 | Sinkhole |
| ∞ | Nairobi Nzima | endless | Everything |

## Project layout

| File | What it is |
|---|---|
| `index.html` | Page structure: HUD, board, controls, menus, settings |
| `style.css` | All styling, mobile first |
| `game.js` | The whole game: rules, tricks, drawing, audio, input |
| `sw.js` | Service worker for offline play |
| `manifest.webmanifest` | Lets phones install the game as an app |
| `assets/` | App icons and Jwincott brand files |
| `docs/` | Game design and requirements |

Most tuning needs no code knowledge. The `TRICKS` and `DISTRICTS` lists at the top of `game.js` hold every timing, target and speed.

## Join the conversation

- **[What would make Ghorofa a game you love?](https://github.com/j-wincott/ghorofa/discussions/1)** Tell us what to fix, add or throw out. No coding needed.
- **[Wiki](https://github.com/j-wincott/ghorofa/wiki)**: how to play, tips, a Nairobi glossary and the thinking behind the tricks.

## Privacy and terms

Ghorofa collects no personal data. Read the [privacy policy](https://ghorofa.vercel.app/privacy) and the [terms of use](https://ghorofa.vercel.app/terms). They cover both this web game and the [Android app](https://github.com/j-wincott/ghorofa-android).

## Android app

Ghorofa is also a native Android app, built from [j-wincott/ghorofa-android](https://github.com/j-wincott/ghorofa-android), with a crane, three languages and a share card. On Google Play its package name is `com.jwincott.games.ghorofa`: [https://play.google.com/store/apps/details?id=com.jwincott.games.ghorofa](https://play.google.com/store/apps/details?id=com.jwincott.games.ghorofa). The menu's Google Play button appears once `PLAY_LIVE` in `game.js` is set to `true`, after the listing is public.

## Project documents

- [ROADMAP.md](ROADMAP.md): the plan, and what is open for contributors
- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md): what the game must do and the limits it must stay within
- [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md): the rules in full
- [CONTRIBUTING.md](CONTRIBUTING.md): how to contribute
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): how we treat each other
- [TRADEMARKS.md](TRADEMARKS.md): what the licence does not cover
- [SECURITY.md](SECURITY.md): reporting a security problem

## Status

Playable from start to finish, but young. Difficulty and trick timings have had very little playtesting, there are no automated tests yet, and it has not been tried on many real phones. Bug reports and balance feedback are as useful as code. See the [roadmap](ROADMAP.md).

## Licence

Code is released under the [MIT License](LICENSE). The Jwincott name and logo are not part of that licence; see [TRADEMARKS.md](TRADEMARKS.md) before distributing a fork.
