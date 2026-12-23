# Na schau ma

A New Year's Eve tarot in the browser, in German with a Viennese accent: draw three cards with your left hand, say what
you see, then read what the oracle thinks. **[Try it](https://tho-ple.github.io/na-schau-ma/)**

![Start page, revealed cards and a reading](werkzeug/bilder.webp)

It is plain HTML, CSS and JavaScript. No framework, no build step, no account, no tracking. Readings stay on the device.

## How it was made

1. **A printed deck first.** It began as a home-made deck for one New Year's Eve: the 22 major arcana and a single
   spread, *let go / take along / try out*. The texts are written like a cheerful horoscope, not like therapy.
2. **One art style, kept strict.** The goal was a look that doesn't read as generic AI art. Papercut works, because it
   allows only flat black, cream and gold. The scenes follow the 1909 cards by Pamela Colman Smith. The images were
   generated with Gemini, checked card by card, and reduced to exactly those three colours.
3. **Gold that moves.** Each card image stores how much black, cream and metal every pixel has. A small WebGL shader
   turns the metal part into foil that shimmers and follows the tilt of the phone. One WebGL context draws all cards,
   because phones allow only a few.
4. **From deck to app.** The first version ran on a small server with an AI chat and a poll about paid extras. Both were
   cut: the prepared texts are enough, and without a server the page can live on GitHub Pages.
5. **The name.** Picked from 20 candidates. "Na schau ma" is what you say in Vienna before you turn over a card. It also
   set the tone for every button and hint.
6. **A small playtest.** People missed a way back and stumbled over a link that didn't work. The app was then reworked
   along Nielsen's usability heuristics:
   - a way back to the start on every page, and the phone's back button works
   - "Card 1 of 3" while drawing
   - reshuffling, and a question before anything is deleted
   - buttons that say what they do; filled means the one next step, outlined means an alternative
7. **Two fonts.** Four pairs were compared inside the real app. Federo for headings and card names, Alegreya Sans for
   the rest.
8. **A blank page, and what it taught.** After an update, a browser combined a cached old file with a new one, and
   nothing appeared. Now every release stamps its files with a version, and a failed start shows a reload button.

Code and texts were written with Claude Code. The direction, the choices and the playtest are mine.

## Working on it

| I want to | Do this |
|---|---|
| Run it locally | `npx serve` in this folder |
| Click through the whole app automatically | `node werkzeug/klicktest.mjs` (Node 22, Chrome; add a folder to keep the screenshots) |
| Publish | `sh werkzeug/veroeffentlichen.sh "What changed"` stamps, tests, pushes and waits until it is live |

Always publish with the script. Without a new version stamp, browsers can mix old and new files.

| File | What it does |
|---|---|
| `app.js` | all pages and the browser history |
| `glanz.js` | draws the cards and the gold |
| `karten.json` | names and texts of the 22 cards |
| `karten/` | card images: red = black, green = cream, blue = metal |
| `sw.js` | lets the app work offline |

**The year** changes by itself on 1 July: from then on the app talks about the coming year. In `karten.json`, "2027" is
the placeholder that gets replaced.

## Credits

Scenes after Pamela Colman Smith (1909). Fonts: Federo and Alegreya Sans,
[SIL Open Font License 1.1](https://openfontlicense.org).
