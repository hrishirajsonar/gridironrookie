# Learn American football

A ten-level browser course. No framework, no server, no account: just files any host can serve.

| File | What it does | Edit it when |
|---|---|---|
| `site/engine.js` | `Play` simulates one play, `Drive` holds the rule of downs, `Field` draws | you want plays to behave or look different |
| `site/course.js` | `LEVELS` = all words and quiz questions, `GAMES` = how each level plays | you want to change a lesson or add a level |
| `src.html` | the page itself, before building | you change layout or colours |
| `guide.src.html` | the long illustrated guide, before building | you change the guide |
| `build.py` | writes `index.html`, `guide.html`, `robots.txt` (and `sitemap.xml`) into `site/` | you change the quick answers |
| `tune.js` | plays thousands of plays to check difficulty: `node tune.js` | after touching speeds |
| `test.py` | a robot visitor that finishes every level: `python3 test.py` | before every upload |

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
3. Advanced levels: formations, coverages, play design.
4. Only if people return: weekly "what to watch this Sunday" posts. Comments last, because they need moderating.
