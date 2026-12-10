# Contributing to Ghorofa

Thank you for wanting to help. You do not need to be a programmer: playtesting, balance feedback, new trick ideas, Swahili and Sheng wording, artwork and sound are all welcome.

By taking part you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

| You want to… | Do this |
|---|---|
| Report a bug | Open a **Bug report** issue |
| Say a district is too hard, too easy or unfair | Open a **Balance feedback** issue |
| Suggest a trick, district or city | Open a **Trick or district idea** issue |
| Fix or build something | Pick an item from the [roadmap](ROADMAP.md) or an issue labelled `good first issue`, comment that you are taking it, then send a pull request |

For anything larger than a small fix, please open an issue first so we can agree on the approach before you spend time on it.

## Getting set up

```bash
git clone https://github.com/j-wincott/ghorofa.git
cd ghorofa
python3 -m http.server 5183
```

Open <http://localhost:5183>. There is no build step and nothing to install. Edit a file and reload.

If your changes do not show up, the service worker may be serving an old copy. In your browser's developer tools, open Application → Service Workers and tick "Update on reload", or unregister it.

## Making a change

1. Fork the repository and create a branch from `main` with a short descriptive name, for example `fix-flood-game-over` or `add-kisumu-district`.
2. Make your change. Keep each pull request to one thing.
3. Test it by playing. See the checklist below.
4. Open a pull request and fill in the template.

### Testing checklist

There are no automated tests yet, so please check by hand:

- The game starts, a district can be completed, and game over works.
- No errors in the browser console.
- It still works at phone size (about 375 × 812) and on a desktop window.
- It works with keyboard and with touch or mouse gestures.
- If you touched a trick, you saw it warn, trigger and end.

For testing from the browser console, `window.__ghorofa` exposes the game state and a few helpers such as `setLevel(n)`.

## Rules for code

These keep the game fast and easy to work on. A pull request that breaks one needs a good reason.

- **No dependencies and no build step.** Plain HTML, CSS and JavaScript that runs as it is.
- **Performance first.** The game must hold 60 frames per second on a low-end Android phone. Do not create objects, canvases or gradients every frame when they can be built once. The city scene is drawn once and only redrawn when a floor is finished.
- **Every trick must be fair.** It needs a visible and audible warning before it takes effect, and the player must be able to respond.
- **Tunable numbers live in the `TRICKS` and `DISTRICTS` lists**, not scattered through the code.
- **Match the existing style:** two-space indent, single quotes, semicolons, `const` and `let`, short comments that explain why.
- **Mobile first.** Design for a phone screen and thumbs, then check desktop.
- **Do not add tracking, adverts or network calls.**

## Rules for content

- Keep the humour affectionate and about situations. No jokes aimed at an ethnic group, a named real person or a real business.
- Do not use real company names, logos or copyrighted artwork, music or sound. Everything you add must be your own work or clearly free to use, and you must say where it came from.
- Text shown to players should be plain and short. Swahili and Sheng are welcome where a Nairobi player would naturally use them.

## Licence of your contribution

Ghorofa is MIT licensed. By submitting a contribution you confirm that:

- you wrote it, or you have the right to submit it, and
- you agree to license it under the same [MIT License](LICENSE) as the rest of the project.

You keep the copyright to your own work. The Jwincott name and logo are separate; see [TRADEMARKS.md](TRADEMARKS.md).

## Review

A maintainer will review your pull request. Once it is merged into `main`, it goes live at <https://ghorofa.vercel.app> automatically within a minute or two. They may ask for changes, or decline something that does not fit the roadmap or the rules above. That is normal and not personal. Small, focused pull requests get reviewed fastest.
