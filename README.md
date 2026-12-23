# Fourth & Wild

A playable magazine about American football. No framework, no server, no account: just files any host can serve.

**The idea:** make kids care first, teach second. Every feature is a story or a game with one rule hidden inside. The reader earns helmet stickers, then finds out near the end how much they already know (`KNOW` in `mag.js`).

| File | What it does | Edit it when |
|---|---|---|
| `site/engine.js` | `Play` simulates one play, `Drive` holds the rule of downs, `Field` draws | you want plays to behave or look different |
| `site/stories.js` | the newsstand, for newcomers (`new`) and NFL watchers (`fan`) | **you want to add a story: copy a block, change the words** |
| `site/mag.js` | words at the top (teams, cards, traditions, numbers), behaviour below | you change a feature or a team |
| `site/games.js` | `GAMES` = the twelve playable moments | you change how a game plays |
| `src.html` | the page itself, before building | you change layout or colours |
| `guide.src.html` | the long illustrated guide, before building | you change the guide |
| `build.py` | writes `index.html`, `guide.html`, `robots.txt` (and `sitemap.xml`) into `site/` | you change the quick answers |
| `tune.js` | plays thousands of plays to check difficulty: `node tune.js` | after touching speeds |
| `test.py` | a robot reader that plays every game: `python3 test.py` | before every upload |

## Why it's built this way
- **Simulation is separate from drawing.** `Play` never touches the page, so difficulty can be measured in seconds. The cost is a little more code than one mixed file.
- **Plain JavaScript, not React.** One screen, one canvas, no shared state problem to solve. Reconsider if you add accounts or comments.
- **A build step only for text.** Most AI crawlers don't run JavaScript, so lessons are saved into the HTML ahead of time.
- **Progress is in the visitor's browser.** No personal data to protect, which matters because children may use this.

## Put it on Hostinger
1. `pip install playwright && playwright install chromium`, then `python3 build.py https://yourdomain.com`
2. In hPanel open File Manager, go to that domain's `public_html`, and upload everything **inside** `site/` (not the folder itself, and not `.git`).
3. Turn on the free SSL certificate and open the site on your phone.
4. Add the domain to Google Search Console and Bing Webmaster Tools and submit `sitemap.xml`.

## Next steps, one at a time
1. Five beginners finish it while you watch silently. Fix wherever they stop.
2. Embed the videos (they are links for now; check each owner allows embedding).
3. A weekly story in `stories.js`, for example what to watch on Sunday.
4. Only if people return: deeper features for fans (formations, coverages, predictions). Comments last, because they need moderating.

## Staying on the right side of the NFL
The look borrows the mood of a big sports league (navy, red, white, tall type). It uses no NFL or team logos, no official photos or video, and says it's independent. Keep it that way, and keep "NFL" out of the site name and domain.
