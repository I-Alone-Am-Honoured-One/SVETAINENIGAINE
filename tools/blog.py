"""Builds blog/*.html from the POSTS list below. Run: python3 tools/blog.py
To add a post: append a dict to POSTS (slug, title, desc, date, read, num, tone, body, sources)."""
import html, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

POSTS = [
 dict(slug="how-much-protein-per-day", title="How much protein do you need in a day?",
  desc="The EU reference numbers for daily protein, worked out for real body weights, and where a snack fits in.",
  date="2026-12-07", read="3 min", num="0.83g", cap="per kg of body weight", tone="dark",
  body="""
<p class="lede">Short answer: for most adults, about 0.83g of protein per kilogram of body weight per day. Here is where that number comes from and what it looks like on a plate.</p>
<h2>The number Europe uses</h2>
<p>In 2012 the European Food Safety Authority (EFSA) set the population reference intake for adults at <b>0.83g of protein per kg of body weight per day</b>. It is the amount that covers the needs of almost everyone in the healthy adult population. [1]</p>
<div class="calc">
 <div><b>60 kg</b><span>about 50g a day</span></div>
 <div><b>70 kg</b><span>about 58g a day</span></div>
 <div><b>85 kg</b><span>about 71g a day</span></div>
</div>
<h2>Why labels say 50g</h2>
<p>Food labels in the EU need one number for everyone, so the law sets a <b>reference intake of 50g of protein a day</b> for an average adult. When a pack says "50% RI", it means half of that 50g. [2]</p>
<h2>If you train a lot</h2>
<p>EFSA's figure is for the general population. Sports nutrition groups often suggest more for people who train hard. The International Society of Sports Nutrition, for example, puts it at 1.4 to 2.0g per kg per day for most exercising people. [3]</p>
<h2>Spread it out</h2>
<p>Most people get their protein from meals. A snack is a simple way to add some between them. One 80g pouch of Bites &amp; Gains has 25.0g of protein, which is half of the 50g reference intake.</p>
""",
  sources=[("EFSA: Population reference intakes for protein (2012)","https://www.efsa.europa.eu/en/press/news/120209"),
           ("Regulation (EU) No 1169/2011, Annex XIII","https://eur-lex.europa.eu/eli/reg/2011/1169/oj"),
           ("Jäger et al. (2017), ISSN position stand: protein and exercise","https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8")]),

 dict(slug="what-low-sugar-means-eu", title="What “low sugar” really means on an EU label",
  desc="Low sugar, sugar-free, no added sugars: the exact EU rules behind each claim, in plain words.",
  date="2026-12-07", read="3 min", num="5g", cap="per 100g, the low sugar limit", tone="pink",
  body="""
<p class="lede">In the EU, words like "low sugar" are not marketing. Each one has a legal limit. Here they are, side by side.</p>
<h2>The claims and their limits</h2>
<div class="rules">
 <div><b>Low sugars</b><span>No more than 5g of sugars per 100g of food, or 2.5g per 100ml of drink.</span></div>
 <div><b>Sugars-free</b><span>No more than 0.5g of sugars per 100g or 100ml.</span></div>
 <div><b>No added sugars</b><span>No added mono- or disaccharides, or any other food used for its sweetness. If sugars are naturally there, the label must also say "contains naturally occurring sugars".</span></div>
 <div><b>Reduced sugars</b><span>At least 30% less sugar than similar products.</span></div>
</div>
<p>All four come from the annex of Regulation (EC) No 1924/2006, the EU law on nutrition claims. [1][2]</p>
<h2>What counts as "sugars"</h2>
<p>On an EU nutrition table, "sugars" means all mono- and disaccharides in the food, whether added or natural, like those from fruit or milk. [3]</p>
<h2>How to check a pack</h2>
<p>Look at the per 100g column, not the per portion one. That is the number the claims are based on, and it lets you compare two products fairly.</p>
<p>For example, a Bites &amp; Gains pouch has less than 1g of sugar in 80g. That is under 1.25g per 100g, well below the 5g low sugar limit.</p>
""",
  sources=[("Regulation (EC) No 1924/2006, Annex","https://eur-lex.europa.eu/eli/reg/2006/1924/oj"),
           ("European Commission: Nutrition claims","https://food.ec.europa.eu/food-safety/labelling-and-nutrition/nutrition-and-health-claims/nutrition-claims_en"),
           ("Regulation (EU) No 1169/2011, Annex I","https://eur-lex.europa.eu/eli/reg/2011/1169/oj")]),

 dict(slug="read-a-nutrition-label", title="Read a nutrition label in 60 seconds",
  desc="What every EU nutrition table must show, what %RI means, and a quick way to compare two snacks.",
  date="2026-12-07", read="4 min", num="7", cap="numbers every EU label must show", tone="cream",
  body="""
<p class="lede">Every pre-packed food in the EU carries the same nutrition table. Once you know the layout, you can read any pack in a minute.</p>
<h2>The seven numbers</h2>
<p>By law the table must show energy, fat, saturates, carbohydrate, sugars, protein and salt, always per 100g or 100ml. [1]</p>
<h2>What %RI means</h2>
<p>Some packs also show a percentage of the reference intake (RI) for an average adult. These are the reference values the law uses: [2]</p>
<table class="ri"><tbody>
<tr><th>Energy</th><td>8,400 kJ / 2,000 kcal</td></tr>
<tr><th>Fat</th><td>70g</td></tr>
<tr><th>Saturates</th><td>20g</td></tr>
<tr><th>Carbohydrate</th><td>260g</td></tr>
<tr><th>Sugars</th><td>90g</td></tr>
<tr><th>Protein</th><td>50g</td></tr>
<tr><th>Salt</th><td>6g</td></tr>
</tbody></table>
<h2>A 60-second routine</h2>
<ol class="steps">
 <li><b>Compare per 100g.</b> It is the only column that is the same on every pack.</li>
 <li><b>Check the portion.</b> Then look at what you will actually eat.</li>
 <li><b>Scan sugars and salt.</b> These are the two most people want to keep low.</li>
 <li><b>Find the protein.</b> Useful if you want a snack that keeps up with your day.</li>
 <li><b>Read the ingredients.</b> They are listed by weight, biggest first, and allergens like milk are highlighted. [3]</li>
</ol>
""",
  sources=[("Regulation (EU) No 1169/2011, Article 30","https://eur-lex.europa.eu/eli/reg/2011/1169/oj"),
           ("Regulation (EU) No 1169/2011, Annex XIII","https://eur-lex.europa.eu/eli/reg/2011/1169/oj"),
           ("Regulation (EU) No 1169/2011, Articles 18 and 21","https://eur-lex.europa.eu/eli/reg/2011/1169/oj")]),
]

def page(title, desc, main, depth, extra_head="", current="blog"):
    up = "../" * depth
    cur = lambda k: ' aria-current="page"' if k == current else ""
    return f"""<!doctype html>
<html lang="en" data-flavor="raspberry">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} | Bites &amp; Gains</title>
<meta name="description" content="{html.escape(desc)}">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:type" content="article">
<meta name="theme-color" content="#FFF8F2">
<link rel="icon" href="{up}assets/img/mascot.png">
<link rel="stylesheet" href="{up}assets/css/style.css?v=35">
{extra_head}</head>
<body>
<header class="header">
  <div class="wrap header-in">
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="drawer" data-i18n-attr="aria-label:nav.menu" aria-label="Menu"><span></span><span></span></button>
    <a class="logo" href="{up}index.html" aria-label="Bites &amp; Gains home"><img src="{up}assets/img/logo.png" alt="Bites &amp; Gains" width="760" height="188"></a>
    <nav class="nav" aria-label="Main">
      <a href="{up}index.html#shop" data-i18n="nav.shop">Shop</a>
      <a href="{up}science.html" data-i18n="nav.science"{cur("science")}>Science</a>
      <a href="{up}index.html#faq" data-i18n="nav.faq">FAQ</a>
      <a href="{up}blog/index.html" data-i18n="nav.blog"{cur("blog")}>Blog</a>
    </nav>
    <div class="head-right"><a class="btn btn-sm" href="{up}index.html#join" data-i18n="nav.join">Join the list</a></div>
  </div>
</header>
<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer-top">
    <a class="logo" href="{up}index.html" aria-label="Bites &amp; Gains home"><img src="{up}assets/img/logo.png" alt="Bites &amp; Gains" width="760" height="188"></a>
    <button class="drawer-x" type="button" data-i18n-attr="aria-label:nav.close" aria-label="Close"><span></span><span></span></button>
  </div>
  <nav class="drawer-nav" aria-label="Menu">
    <a href="{up}index.html#shop" data-i18n="nav.shop">Shop</a>
    <a href="{up}science.html" data-i18n="nav.science"{cur("science")}>Science</a>
    <a href="{up}index.html#faq" data-i18n="nav.faq">FAQ</a>
    <a href="{up}blog/index.html" data-i18n="nav.blog">Blog</a>
  </nav>
  <a class="drawer-sub" href="{up}index.html#join" data-i18n="nav.join">Join the list</a>
  <div class="drawer-foot"><span>🇱🇹 <span data-i18n="foot.country">Lithuania</span> (€ EUR)</span><div class="lang" role="group" aria-label="Language"></div></div>
</div>
<main class="wrap">
{main}
</main>
<footer class="footer">
  <div class="wrap footer-in">
    <img class="footer-logo" src="{up}assets/img/logo.png" alt="Bites &amp; Gains" width="760" height="188">
    <nav aria-label="Footer"><a href="{up}index.html#shop" data-i18n="nav.shop">Shop</a><a href="{up}science.html" data-i18n="nav.science">Science</a><a href="{up}blog/index.html" data-i18n="nav.blog">Blog</a><a href="{up}index.html#faq" data-i18n="nav.faq">FAQ</a><a href="{up}index.html#join" data-i18n="nav.join">Join the list</a></nav>
  </div>
  <div class="wrap footer-base">© 2026 Bites &amp; Gains · <span data-i18n="foot.country">Lithuania</span></div>
</footer>
<script src="{up}assets/js/i18n.js?v=35" defer></script>
<script src="{up}assets/js/menu.js?v=1" defer></script>
</body>
</html>
"""

def date_txt(d):
    y, m, dd = d.split("-")
    return f"{int(dd)} {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][int(m)-1]} {y}"

def card(p, href):
    return f"""<a class="card post-card" href="{href}">
  <div class="post-cover tone-{p['tone']}"><b class="dot-num">{p['num']}</b><span>{p['cap']}</span></div>
  <div class="post-meta"><span class="mono">{date_txt(p['date'])} · {p['read']}</span><h2>{html.escape(p['title'])}</h2><p>{html.escape(p['desc'])}</p></div>
</a>"""

def join_card(up="../"):
    return f"""<section class="card join join-sm">
  <div class="join-copy"><h2 class="h2" data-i18n="join.title">Get the first pouches</h2><p data-i18n="join.p">We will email you when we launch. Nothing else.</p></div>
  <div class="join-copy"><a class="btn btn-light" href="{up}index.html#join" data-i18n="nav.join">Join the list</a></div>
</section>"""

# index
cards = "\n".join(card(p, f"{p['slug']}.html") for p in POSTS)
main = f"""<section class="block blog-head">
  <h1 class="h1" data-i18n="blog.title">Notes on protein, sugar and labels</h1>
  <p class="lead" data-i18n="blog.sub">Short, sourced reads. No hype.</p>
</section>
<div class="posts">
{cards}
</div>
{join_card()}"""
open(os.path.join(ROOT, "blog/index.html"), "w").write(page("Blog", "Short, sourced reads on protein, sugar and EU food labels from Bites & Gains.", main, 1))

# posts
for i, p in enumerate(POSTS):
    srcs = "\n".join(f'<li><a href="{u}" target="_blank" rel="noopener">{html.escape(t)}</a></li>' for t, u in p["sources"])
    others = "\n".join(card(o, f"{o['slug']}.html") for o in POSTS if o is not p)
    ld = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": p["title"], "description": p["desc"],
                     "datePublished": p["date"], "author": {"@type": "Organization", "name": "Bites & Gains"},
                     "publisher": {"@type": "Organization", "name": "Bites & Gains"}}, ensure_ascii=False)
    main = f"""<article>
  <header class="card post-hero tone-{p['tone']}">
    <a class="mono back" href="index.html">← <span data-i18n="nav.blog">Blog</span></a>
    <h1 class="h1">{html.escape(p['title'])}</h1>
    <p class="mono">{date_txt(p['date'])} · {p['read']}</p>
    <div class="post-hero-num"><b class="dot-num">{p['num']}</b><span>{p['cap']}</span></div>
  </header>
  <div class="card post-body">
{p['body'].strip()}
    <h2>Sources</h2>
    <ol class="post-sources">
{srcs}
    </ol>
  </div>
</article>
<section class="block"><div class="block-head"><h2 class="h2">Keep reading</h2></div><div class="posts posts-2">
{others}
</div></section>
{join_card()}"""
    open(os.path.join(ROOT, f"blog/{p['slug']}.html"), "w").write(page(p["title"], p["desc"], main, 1, f'<script type="application/ld+json">{ld}</script>\n'))

EN = json.load(open(os.path.join(ROOT, "assets/i18n/en.json")))
# science page (Brite-style: one page, numbered sources, each fact expands)
SCI = [("25.0g","sp.1"),("0.83g","sp.2"),("&lt;1g","sp.3"),("EU","sp.4")]
items = "\n".join(f"""  <details class="sci-item"{' open' if i == 0 else ''}>
    <summary><b class="dot-num">{n}</b><span><strong data-i18n="{k}t">{EN[k+"t"]}</strong><em data-i18n="{k}s">{EN[k+"s"]}</em></span><i aria-hidden="true"></i></summary>
    <div class="sci-body" data-i18n-html="{k}b">{EN[k+"b"]}</div>
  </details>""" for i, (n, k) in enumerate(SCI))
srcs = [("Regulation (EU) No 1169/2011, Annex I and Annex XIII","https://eur-lex.europa.eu/eli/reg/2011/1169/oj"),
        ("EFSA (2012). Scientific Opinion on Dietary Reference Values for protein. EFSA Journal 10(2):2557","https://www.efsa.europa.eu/en/efsajournal/pub/2557"),
        ("Regulation (EC) No 1924/2006, Annex","https://eur-lex.europa.eu/eli/reg/2006/1924/oj"),
        ("Commission Regulation (EU) No 432/2012","https://eur-lex.europa.eu/eli/reg/2012/432/oj")]
src_li = "\n".join(f'    <li id="s{i}"><a href="{u}" target="_blank" rel="noopener">{html.escape(t)}</a></li>' for i, (t, u) in enumerate(srcs, 1))
main = f"""<section class="block blog-head">
  <h1 class="h1" data-i18n="sp.title">Science</h1>
  <p class="lead" data-i18n="sp.sub">Every number on our pouch, checked against EU food law and EFSA.</p>
</section>
<div class="card sci-list">
{items}
</div>
<section class="card sci-src">
  <h2 data-i18n="sp.src">Sources</h2>
  <ol class="post-sources">
{src_li}
  </ol>
</section>
{join_card("")}"""
open(os.path.join(ROOT, "science.html"), "w").write(page("Science", "The numbers behind Bites & Gains protein gummies, checked against EU food law and EFSA.", main, 0, current="science"))
print("built", len(POSTS), "posts + science.html")
