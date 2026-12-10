# Requirements

What Ghorofa must do, and the limits it must stay within. Changes are measured against this document. If a contribution needs one of these to change, raise that in an issue first.

## 1. Product requirements

### 1.1 The game

| ID | Requirement |
|---|---|
| G1 | The game is a falling-block puzzle on a grid 10 columns wide and 18 rows tall. |
| G2 | A completely filled row is a finished floor. It is removed, and every block above falls independently, straight down, until it rests. |
| G3 | Falls that complete further rows trigger further collapses (chains) until the board is stable. |
| G4 | The player can move, rotate, lower and drop the falling piece, and can see the next piece and where the current piece will land. |
| G4a | A landed piece can still be moved or turned for a short time before it sets. |
| G5 | Some pieces are cheap cement, visibly different, and leave rubble when their floor completes. |
| G6 | The game is divided into districts. Each has a floor target, a fall speed and a set of tricks. Completing a district unlocks the next. |
| G7 | An endless mode exists and gets faster as the player builds. |
| G8 | The player loses when a new piece cannot enter, a piece locks above the top, or the stack is pushed over the top. Losing restarts the current district, not the whole game. |

### 1.2 Fairness

| ID | Requirement |
|---|---|
| F1 | Every trick has a warning the player can both see and hear before it takes effect. |
| F2 | Only one trick may be in its warning phase at a time. |
| F3 | A trick never makes the game impossible to continue on its own, except by pushing an already full board over the top. |
| F4 | A new trick is introduced in its own district before it is combined with others. |
| F5 | Randomness never gives the same piece three times in a row. |

### 1.3 Setting and tone

| ID | Requirement |
|---|---|
| T1 | The setting is Nairobi and, later, other Kenyan towns. Places are named; real businesses and real people are not. |
| T2 | Humour is affectionate and about everyday situations. It never targets an ethnic group. |
| T3 | The player is a contractor building for the developer, Jwincott. |

### 1.4 Interface

| ID | Requirement |
|---|---|
| U1 | Mobile first: the base layout is a phone in portrait, operated with thumbs. |
| U2 | Works in phone portrait, phone landscape, tablet and desktop without horizontal scrolling. |
| U3 | Fully playable by keyboard, by touch gestures, and by on-screen buttons. |
| U4 | The play area is never covered by interface elements during play. |
| U5 | The player can pause at any time. The game pauses itself when the tab is hidden. |
| U3a | Touch gestures work anywhere on the screen, and a drag is locked to the direction it starts in. |
| U6 | Settings include: pace, sound-effect volume, music volume, mute, landing guide, screen shake, vibration, on-screen buttons, and reset progress. |
| U7 | Touch targets are at least 40 × 40 CSS pixels. |

### 1.5 Saving

| ID | Requirement |
|---|---|
| S1 | Settings, best score and unlocked districts persist on the device between sessions. |
| S2 | The player can reset saved progress, with a confirmation. |
| S3 | The game works when storage is unavailable (for example private browsing); it simply does not save. |

## 2. Technical requirements

### 2.1 Platform

| ID | Requirement |
|---|---|
| P1 | Runs in current versions of Chrome, Safari, Firefox and Edge, on Android, iOS and desktop. |
| P2 | Plain HTML, CSS and JavaScript. No framework, no runtime dependencies, no required build step. |
| P3 | Can be served by any static file host. |
| P4 | Installable as a progressive web app when served over https, and playable offline after the first visit. |

### 2.2 Performance

| ID | Requirement |
|---|---|
| N1 | Target 60 frames per second on a low-end Android phone. |
| N2 | The city scene is drawn once and redrawn only when a floor is finished, the district changes, or the window resizes. |
| N3 | Block images are pre-rendered; nothing is rebuilt per frame that can be built once. |
| N4 | Total download under 500 KB. |
| N5 | The canvas pixel ratio is capped at 2 to protect weak devices. |

### 2.3 Privacy and safety

| ID | Requirement |
|---|---|
| V1 | No accounts, no tracking, no adverts, no analytics. |
| V2 | No network requests other than loading the game's own files. |
| V3 | Nothing leaves the device. |

### 2.4 Code

| ID | Requirement |
|---|---|
| C1 | All tunable numbers for tricks and districts live in the `TRICKS` and `DISTRICTS` lists. |
| C2 | No errors or warnings in the browser console during normal play. |
| C3 | Code and contributions are MIT licensed. Third-party material must be compatible and credited. |

## 3. Known gaps against these requirements

Honest status, so nobody is surprised:

- **N1** has not been measured on a real low-end phone.
- **P1** has only been checked in a Chromium-based browser.
- **C2** holds in testing, but there are no automated tests to keep it that way.
- **U7** has not been audited element by element.
- Accessibility requirements (colour-independent blocks, reduced motion, screen-reader support) are not written yet; they are on the [roadmap](../ROADMAP.md).

## 4. Requirements to run and develop

- A modern browser.
- Python 3, Node.js or any other tool that can serve a folder over http. That is all.
