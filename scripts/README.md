# How this profile is drawn

Every picture on the profile is an SVG written by the scripts in this folder.
There are no dependencies: Node 18 or newer is all they need.

| Command | What it draws |
|---|---|
| `node scripts/static.mjs` | the hero, the About card, the services, the patches, the project cards, the tech stack, the buttons and the footer, into `assets/` |
| `GITHUB_TOKEN=$(gh auth token) node scripts/live.mjs` | the telemetry and the sky, into `dist/` |

Both take `--freeze <seconds>` to hold every animation at one moment (handy
for screenshots) and `--out <folder>` to write somewhere else.

## What updates by itself

`.github/workflows/sky.yml` runs `live.mjs` every morning at 08:00 Philippine
time and force-pushes the result to the `output` branch, which the README
links to, so no daily commits pile up on `main`.

- **Telemetry** counts what is on the portfolio at <https://kim-deguzman.vercel.app>
  (projects, hackathon podiums, honours, internships, certificates, the
  Dean's List year). Add something there and the profile follows the next
  morning. If the page cannot be read, the last known numbers in
  `lib/portfolio.mjs` are used.
- **GitHub numbers** (contributions, commits, busiest month, public repos,
  languages, the star chart) come from the GitHub API, seen the way a
  visitor sees them. Private work counts only if "Include private
  contributions on my profile" is on in your GitHub settings.

## Where to change things

- Words, the About card, the services, projects, honours, the tech stack: `lib/content.mjs`
- Pictures: `art/` (one file per picture)
- The building on each project card: `art/street.mjs` (walls, roof, the people on the
  pavement), with the people and props in `art/cast.mjs` and the drawing kit in
  `lib/scene.mjs`. The screens in its window are `data/screens/<project>-<n>.jpg`,
  800 x 500, shown in order
- Colours: `lib/theme.mjs` for the cards, the top of `art/hero.mjs` for the scene
- The hero's story (when the plane reaches the mailbox, when the bug gets out):
  the `AT` timeline at the top of `art/hero.mjs`

After editing, run `node scripts/static.mjs` and commit `assets/`.

## Only the buttons are links

A README can link nothing smaller than a whole picture. So a card with a button
is cut into pieces that sit flush: the card (no link), then a row of blank
edge, linked button and tail, all drawn by `art/foot.mjs`. In the README each of
those paragraphs stays on one line, because a space or line break between two
pictures opens a gap. Pictures inside `<picture>` with no link around them are
not clickable on GitHub.

## Credits

- Kuro's sprite sheet is the one on the portfolio, in the layout of
  [oneko.js](https://github.com/adryd325/oneko.js) by adryd (MIT, see
  `data/ONEKO-LICENSE.txt`). The cells are stored as text in `data/kuro.json`.
- [Departure Mono](https://departuremono.com) by Helena Zhang and
  [Space Grotesk](https://github.com/floriankarsten/space-grotesk) by Florian
  Karsten, both under the SIL Open Font License 1.1 (licenses in `fonts/`).
  The files here are subsets.
- Tool logos: mostly [Simple Icons](https://simpleicons.org) (CC0),
  stored in `data/icons.json`.
- Project screenshots in `data/screens/` are from the portfolio, 800 pixels wide.
