# Gridiron Rookie

A playable magazine about American football. No framework, no server, no account: just files any host can serve.

**The idea:** the reader is the rookie. The page starts with one thing to do. Finishing it opens the next feature and adds a piece to their rookie card, always as a surprise. The order, prizes and wording are the `STEPS` list in `mag.js`; in `src.html`, `data-ch="3"` means "show after step 3".

| File | What it does | Edit it when |
|---|---|---|
| `docs/engine.js` | `Play` simulates one play, `Drive` holds the rule of downs, `Field` draws | you want plays to behave or look different |
| `docs/stories.js` | the newsstand, for newcomers (`new`) and NFL watchers (`fan`) | **you want to add a story: copy a block, change the words** |
| `docs/mag.js` | words at the top (teams, cards, traditions, numbers), behaviour below | you change a feature or a team |
| `docs/dance.js` | the touchdown dance: twelve moves (one photo + one small motion each), generated music, timing score, team replay | you add or change a move: edit `MOVES` |
| `docs/games.js` | `GAMES` = the twelve playable moments | you change how a game plays |
| `src.html` | the page itself, before building | you change layout or colours |
| `guide.src.html` | the long illustrated guide, before building | you change the guide |
| `build.py` | writes `index.html`, `guide.html`, `robots.txt` (and `sitemap.xml`) into `docs/` | you change the quick answers |
| `photos.py` + `photos/` | shrinks the raw shots for the web without touching their edges: `python3 photos.py` | you add a photo |
| `tune.js` | plays thousands of plays to check difficulty: `node tune.js` | after touching speeds |
| `test.py` | a robot reader that plays every game: `python3 test.py` | before every upload |

## Why it's built this way
- **Simulation is separate from drawing.** `Play` never touches the page, so difficulty can be measured in seconds. The cost is a little more code than one mixed file.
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
