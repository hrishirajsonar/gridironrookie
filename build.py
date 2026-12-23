"""Builds the site into site/. Usage: python3 build.py [https://yourdomain.com]

Why a build step? AI crawlers and some search engines don't run JavaScript. So this opens each page
once in a real browser and saves the finished text into the HTML. Visitors see no difference."""
import json,re,sys,pathlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).parent;SITE=ROOT/'site';DOMAIN=(sys.argv[1] if len(sys.argv)>1 else '').rstrip('/')
FAQ=[('How do you play American football, in one paragraph?','Two teams of 11 fight over land. The team with the ball gets four tries, called downs, to move it 10 yards. If it does, it gets four more. If not, the other team takes over. Carrying or catching the ball in the far end zone is a touchdown, worth 6 points.'),
('What does “3rd & 7” mean?','It is the team’s third try out of four, and it still needs 7 yards to earn a fresh set of tries.'),
('How does scoring work in American football?','Touchdown 6, extra kick after it 1 (or a two-point play instead), field goal 3, and safety 2.'),
('How long does a game take?','The clock shows 60 minutes, split into four quarters, but an NFL game takes about three hours because the clock often stops.'),
('Why does the clock stop so often?','It stops for incomplete passes, scores, timeouts, some plays out of bounds, and an automatic two-minute warning before the end of each half.'),
('What is the difference between American and Canadian football?','Canadian football has three downs instead of four, 12 players a side instead of 11, and a wider field. The CFL and Canadian universities use it. The NFL has no Canadian teams.'),
('Is American football the same as soccer?','No. Players mostly carry and throw the ball with their hands, and tackling is allowed. In many countries “football” means soccer, so this site says American football.')]
old=(ROOT/'guide.src.html').read_text();art=re.search(r'<header class="hero">\s*(<svg.*?</svg>)',old,re.S)[1]
crowd=re.search(r"\$\('crowd'\)\.innerHTML=.*",old)[0]
html=(ROOT/'src.html').read_text().replace('@@ART@@',art).replace('@@FAQ@@',''.join(f'<h3>{q}</h3><p>{a}</p>' for q,a in FAQ))
ld={'@context':'https://schema.org','@graph':[{'@type':'Course','name':'Learn American football by playing it','description':'Ten small games that teach the rules of American football to complete beginners.','isAccessibleForFree':True,'inLanguage':'en','educationalLevel':'Beginner','provider':{'@type':'Organization','name':'Learn American football'}},{'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in FAQ]}]}
html=html.replace('</head>',f'<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script></head>')
def freeze(page,text,ids):
    """copy what JavaScript drew into the page source"""
    for i in ids:
        inner=page.evaluate('i=>document.getElementById(i).innerHTML',i)
        text,n=re.subn(rf'(<(\w+)[^>]*\bid="{i}"[^>]*>)(</\2>)',lambda m:m[1]+inner+m[3],text,count=1);assert n,i
    return text
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page()
    (SITE/'guide.html').write_text(old);g.goto(f'file://{SITE}/guide.html',wait_until='domcontentloaded');g.wait_for_timeout(500)
    guide=freeze(g,old,['dn','sc','jo','jd','pn','sig','gl']);crowdsvg=g.evaluate("document.getElementById('crowd').innerHTML")
    html=html.replace('<g id="crowd"></g>',f'<g>{crowdsvg}</g>')
    (SITE/'index.html').write_text(html);g.goto(f'file://{SITE}/index.html',wait_until='domcontentloaded');g.wait_for_timeout(500)
    html=freeze(g,html,['outline']);b.close()
if DOMAIN:
    html=html.replace('</title>',f'</title><link rel="canonical" href="{DOMAIN}/">',1);guide=guide.replace('</title>',f'</title><link rel="canonical" href="{DOMAIN}/guide.html">',1)
    (SITE/'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{DOMAIN}/</loc></url><url><loc>{DOMAIN}/guide.html</loc></url></urlset>\n')
(SITE/'robots.txt').write_text('# Everyone is welcome, AI crawlers included.\nUser-agent: *\nAllow: /\n'+(f'Sitemap: {DOMAIN}/sitemap.xml\n' if DOMAIN else ''))
(SITE/'index.html').write_text(html);(SITE/'guide.html').write_text(guide)
print('built',DOMAIN or '(no domain yet)',len(html)//1024,'KB +',len(guide)//1024,'KB')
