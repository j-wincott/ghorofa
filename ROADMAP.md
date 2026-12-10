# Roadmap

This is the plan for Ghorofa. Items are grouped by milestone, in rough priority order. Anything not marked as taken is open: comment on its issue, or open one, before starting.

Status key: **Done**, **Next** (wanted now), **Later**, **Idea** (not agreed yet).

## Where things stand

**Done**
- Core game: 10 × 18 board, 11 material shapes, collapse with chain reactions, cheap cement and rubble.
- Eight districts with eight tricks, plus an endless mode.
- Kitu kidogo bribes.
- Mobile-first interface, touch gestures and on-screen buttons, keyboard controls.
- Settings: sound, music, mute, landing guide, screen shake, vibration, button visibility.
- Installable as an app with offline play, once hosted over https.
- Progress and best score saved on the device.

## Milestone 1: Solid foundation (Next)

The game works but has no safety net.

- **Public hosting.** Publish the game at an https address so phones can install it.
- **Automated tests for the rules.** Move the grid rules (movement, locking, collapse, chains, each trick's effect) into a module that can run without a browser, and test it.
- **Split `game.js`.** One 1,500-line file is hard to contribute to. Split into rules, tricks, drawing, audio, input and screens, still with no build step.
- **Real-phone testing.** Check frame rate and touch feel on low-end Android and on iPhone, and record the results.
- **Pause on rotate and resize** without losing the falling piece's position.

## Milestone 2: Better game (Next)

These are the known design weaknesses.

- **Balance pass.** Every timing is a first guess. Collect playtest feedback per district and tune.
- **Give cheap cement an upside.** Right now it is only bad luck. One proposal: cheap pieces score double but risk rubble, so using them is a choice.
- **Bribes beyond kanjo.** Let kitu kidogo cancel or soften other tricks, at different prices, so bribes matter in every district.
- **Reward good play.** Bonuses for clearing the whole board, finishing fast, or completing a district with no demolitions. Star ratings per district.
- **First-time tutorial.** A short guided first game that teaches collapse and cheap cement.
- **Hold a piece.** Let the player set one piece aside.

## Milestone 3: More Nairobi, more Kenya (Later)

- **New tricks.** Ideas: a hawker who blocks a column until paid, a power surge that speeds the drop, a "nduthi" that carries your piece to a random column, a county notice that changes the floor target mid-district.
- **New districts.** Kilimani, Industrial Area, Karen, Kibera, Rongai.
- **Other cities.** Mombasa, Kisumu, Nakuru, Eldoret, each with its own skyline, building style and tricks.
- **Building variety.** Different building designs per district in the city scene.
- **Day, night and weather** per district as a visual setting.

## Milestone 4: Reasons to come back (Later)

- **Daily challenge.** The same piece order for everyone each day.
- **Achievements.**
- **Local high-score table,** and later an optional online leaderboard. An online leaderboard needs a server and a privacy review first.
- **Share a result** as an image or text.

## Milestone 5: Reach (Later)

- **Languages.** Move all player-facing text into one place, then add Kiswahili.
- **Accessibility.** Patterns as well as colours on blocks, remappable keys, a reduced-motion mode that removes shake and flashing, screen-reader labels for menus.
- **Left-handed and one-handed layouts** for the on-screen buttons.
- **Original music and sound** to replace the generated tones.
- **Hand-drawn art** for materials and buildings.

## Ideas, not agreed

- Two-player versus on one device.
- A level editor for custom districts.
- A "plan approval" meta-game between districts where you spend earnings on equipment.

## Not planned

- Adverts, tracking or pay-to-win purchases.
- A framework rewrite or a required build step.
- Real company names, logos or copyrighted media.

## How priorities are decided

The maintainers at Jwincott decide what is merged and in what order, guided by the [requirements](docs/REQUIREMENTS.md). Proposals are welcome through issues.
