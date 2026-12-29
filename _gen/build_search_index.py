"""Write /search-index.json for site-search.js: every page in sitemap.xml plus every dish on /menu/ (no prices, no phone numbers).
Run after adding pages: python3 _gen/build_search_index.py"""
import html, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
read = lambda p: open(os.path.join(ROOT, p), encoding='utf8').read()
PHONE = re.compile(r'(\+?971[\d\s-]{8,}|\b0[45]\d?[\s-]?\d{3}[\s-]?\d{4})')
clean = lambda s: re.sub(r'\s+', ' ', PHONE.sub('', html.unescape(re.sub(r'<[^>]+>', ' ', s)))).strip()
out = []
for u in re.findall(r'<loc>https://shamiatrestaurant\.com(/[^<]*)', read('sitemap.xml')):
    if not u.endswith('/'): continue  # PDFs
    h = read(u[1:] + 'index.html')
    if re.search(r'http-equiv="refresh"', h, re.I): continue
    d = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', h, re.I)
    heads = ' '.join(clean(x) for x in re.findall(r'<h[12][^>]*>(.*?)</h[12]>', h, re.S))
    out.append({'u': u, 't': clean(re.search(r'<title>(.*?)</title>', h, re.S)[1]), 'd': clean(d[1])[:160] if d else '', 'h': heads[:300]})
pages = len(out)
for cat in re.split(r'<div class="menu-cat"', read('menu/index.html'))[1:]:
    name = clean(re.search(r'<h3>(.*?)</h3>', cat, re.S)[1])
    for a in re.findall(r'<article class="dish.*?</article>', cat, re.S):
        t = clean(re.sub(r'<span class="price">.*', '', re.search(r'<h4>(.*?)</h4>', a, re.S)[1], flags=re.S)); p = re.search(r'<p>(.*?)</p>', a, re.S)
        out.append({'u': '/menu/?q=' + t.replace('&', '%26').replace(' ', '+'), 't': t, 'd': 'Menu, ' + name + ('. ' + clean(p[1]) if p else '')})
raw = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
assert pages > 80 and len(out) - pages > 80 and 'AED' not in ' '.join(x['d'] for x in out[pages:]) and not PHONE.search(raw), (pages, len(out))
open(os.path.join(ROOT, 'search-index.json'), 'w', encoding='utf8').write(raw)
print(pages, 'pages,', len(out) - pages, 'dishes')
