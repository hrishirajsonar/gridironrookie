# Gridiron Rookie

A playable magazine about American football. No framework, no server, no account: just files any host can serve.

**The idea:** the whole site is one drive down a football field. The reader sees one full-screen moment at a time, never the next one, and every moment moves the ball at the top closer to the end zone. At the end they rip the ROOKIE tape off their card and get the locker room, where everything can be replayed.

| File | What it does | Edit it when |
|---|---|---|
| `docs/script.js` | **every screen and every word of the journey, in order** (`SCREENS`), plus teams, players, facts | you want to add, cut, move or reword anything |
| `docs/journey.js` | shows the script one screen at a time; `DRAW` has one function per type of screen; the rookie card | you want a new *kind* of screen |
| `docs/room.js` | the locker room: a menu of doors, each showing one panel | you add a door |
| `docs/stories.js` | the locker-room stories, for newcomers (`new`) and NFL watchers (`fan`) | you want to add a story: copy a block, change the words |
| `docs/games.js` | `GAMES` = the playable moments | you change how a game goes |
| `docs/engine.js` | `Play` simulates one play, `Drive` holds the rule of downs | you want plays to behave differently |
| `docs/field.js` | draws the games; the pixel players are typed out letter by letter | you want a different look |
| `src.html` | the page and its styling, before building | you change layout or colours |
| `guide.src.html` | the long illustrated guide, before building | you change the guide |
| `build.py` | writes `index.html`, `guide.html`, `robots.txt` and `sitemap.xml` into `docs/` | you change the quick answers |
| `photos.py` + `photos/` | shrinks the raw shots without touching their edges: `python3 photos.py` | you add a photo |
| `referee/` | the 3D referee and how to give him a new signal | you want another referee picture |
| `clips.py` + `clips/` | turns films into small seamless loops: `python3 clips.py`, then add the name to `CLIPS` in `script.js` | you add a moving picture |
| `tune.js` | plays thousands of plays as a beginner and as a good player: `node tune.js` | after touching speeds |
| `test.py` | a robot that goes through the whole journey and plays every game: `python3 test.py` | before every upload |

## Why it's built this way
- **Simulation is separate from drawing.** `Play` never touches the page, so difficulty can be measured in seconds. The cost is a little more code than one mixed file.
- **The journey is data, not pages.** `script.js` is a list; the player in `journey.js` walks through it. Reordering the site is moving a line.
- **The games borrow ideas, not assets.** Breaking tackles by tapping fast (Tecmo Bowl), playing only the exciting half (Retro Bowl), weaving through tacklers (the Return Man browser games).
- **One rule for controls: a big button always says what to press.** `setBar()` in `games.js` draws the button bar from what is possible right now. The first time something new happens, the game freezes and points (`teach()` in `run`). Keys and pressing the field do the same things, for people who prefer them.
- **Nothing copied.** The code, names and pixel art are our own, the photos are AI-generated, and the referee's body is the MakeHuman model (CC0, free for any use).
- **Plain JavaScript, not React.** One screen, one canvas, no shared state problem to solve. Reconsider if you add accounts or comments.
- **A build step only for text.** Most AI crawlers don't run JavaScript, so lessons are saved into the HTML ahead of time.
- **Progress is in the visitor's browser.** No personal data to protect, which matters because children may use this.

## Put it online

**GitHub Pages (free).** Repo Settings > Pages > "Deploy from a branch" > `main` and `/docs` > Save. The site appears at https://hrishirajsonar.github.io/gridironrookie/ and updates itself a minute or two after every push.

**Change something:**
1. Edit a file (for a new story, `docs/stories.js`).
2. `python3 build.py https://hrishirajsonar.github.io/gridironrookie` (once only, first: `pip install playwright && playwright install chromium`)
3. `python3 test.py`
4. `git add -A && git commit -m "Say what changed" && git push`

**Your own domain later.** Buy it, then Settings > Pages > Custom domain, add the DNS records GitHub shows you, and rebuild with the new address. Or upload everything inside `docs/` to `public_html` on Hostinger. Search engines only read `robots.txt` at the root of a domain, so that file starts working then.

## Next steps, one at a time
1. Five beginners finish it while you watch silently. Fix wherever they stop.
2. Embed the videos (they are links for now; check each owner allows embedding).
3. A weekly story in `stories.js`, for example what to watch on Sunday.
4. Only if people return: deeper features for fans (formations, coverages, predictions). Comments last, because they need moderating.

## Staying on the right side of the NFL
The look borrows the mood of a big sports league (navy, red, white, tall type). It uses no NFL or team logos, no official photos or video, and says it's independent. Keep it that way, and keep "NFL" out of the site name and domain.
