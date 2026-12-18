# Daily add-on: new Sharjah/Ajman community pages cloned via gen_shj_ajm.py helpers (never overwrites).
import re, os, sys, json, html, xml.dom.minidom
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gen_shj_ajm.py')).read()
head = src[:src.index("for key in ('shj', 'ajm'):\n    E = EM[key]\n    assert len")]
exec(compile(head, 'gen', 'exec'))
LASTMOD = '2026-12-18'
NEW = {'shj': [
 ('al-mareija','Al Mareija','centre','beach',['Al Mareija waterfront','Al Mareija residential blocks','Khalid Lagoon (nearby)'],"Al Mareija's waterfront apartments order party platters, birthday spreads and family dinners.",'المريجة'),
 ('al-sharq','Al Sharq','centre','apartment',['Al Sharq residential blocks','Al Sharq shops and offices','Sharjah city centre'],"Al Sharq's apartment blocks, shops and offices order party platters, staff lunches and iftar trays.",'الشرق'),
 ('al-sabkha','Al Sabkha','centre','old',['Al Sabkha residential blocks','Al Sabkha shops','Sharjah city centre'],"Al Sabkha's older apartment blocks and shops order family platters and Ramadan iftar trays.",'السبخة'),
 ('al-ghubaiba','Al Ghubaiba','centre','old',['Al Ghubaiba residential blocks','Al Ghubaiba shops','Sharjah city centre'],"Al Ghubaiba's apartment blocks and shops in central Sharjah order family platters, staff meals and iftar trays.",'الغبيبة')],
 'ajm': [
 ('ajman-marina','Ajman Marina','city','beach',['Ajman Marina towers','Ajman Marina waterfront','Ajman Corniche (nearby)'],"Ajman Marina's waterfront towers host sea-view parties, birthday dinners and building events.",'مارينا عجمان'),
 ('ajman-pearl','Ajman Pearl','city','apartment',['Ajman Pearl towers','Ajman Corniche (nearby)','Ajman city centre'],"Ajman Pearl's apartment towers order party platters, iftar trays and building events.",'لؤلؤة عجمان')]}
for k in NEW: EM[k]['data'].extend(NEW[k])
pages, new_urls = {}, []
for k in NEW:
    E = EM[k]
    for c in NEW[k]:
        p = f"{E['dir']}/{c[0]}/index.html"; assert not os.path.exists(p), p
        pages[p] = community(E, c); new_urls.append(f"{SITE}{E['dir']}/{c[0]}/")
def _ok(p, h):
    q = os.path.normpath(os.path.join(os.path.dirname(p), h)); q = q if '.' in os.path.basename(q) else q + '/index.html'
    return os.path.exists(q) or q in pages
for p in list(pages):  # prune template chips with no Sharjah/Ajman twin
    pages[p] = re.sub(r'<a class="occ" href="(\.\.?/[^"]*)"[^>]*>.*?</a>\s*', lambda m: m.group(0) if _ok(p, m.group(1)) else '', pages[p], flags=re.S)
for p, s in pages.items():
    for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        json.loads(blk); assert '&amp;' not in blk, p
    assert 'contact-gate.js' in s and 'wa.me/971556492370' in s
    for h in re.findall(r'(?:href|src)="([^"#:][^"]*)"', s):
        if h.startswith(('http','mailto','tel','data:','//')) or not re.fullmatch(r'[\w./%-]+', h): continue
        q = os.path.normpath(os.path.join(os.path.dirname(p), h)); q = q if '.' in os.path.basename(q) else q + '/index.html'
        assert os.path.exists(q) or q in pages, (p, h)
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w').write(s)
# hubs
def hub(f, key, ar):
    s = open(f).read(); E = EM[key]
    for c in NEW[key]:
        if ar:
            ins = f'<a class="occ" href="../../{E["dir"]}/{c[0]}/">📍 {c[6]}</a> '
            last = re.findall(r'<a class="occ" href="\.\./\.\./%s/[a-z0-9-]+/">📍 [^<]*</a>\s*' % E['dir'], s)[-1]
        else:
            ins = f'<a class="occ" href="{c[0]}/">📍 {html.escape(c[1], quote=False)}</a> '
            last = re.findall(r'<a class="occ" href="[a-z0-9-]+/">📍 [^<]*</a>\s*', s)[-1]
        i = s.rindex(last) + len(last); s = s[:i] + ins + s[i:]
    names = [c[1] for c in E['data']]
    s = PLACE_RUN.sub(lambda m: places(names), s, count=1)
    open(f, 'w').write(s)
hub('sharjah-catering/index.html','shj',False); hub('ar/sharjah-catering/index.html','shj',True)
hub('ajman-catering/index.html','ajm',False); hub('ar/ajman-catering/index.html','ajm',True)
sm = open('sitemap.xml').read()
for u in (SITE+'sharjah-catering/',SITE+'ar/sharjah-catering/',SITE+'ajman-catering/',SITE+'ar/ajman-catering/'):
    sm = re.sub(r'(<loc>%s</loc>\s*<lastmod>)[^<]*' % re.escape(u), r'\g<1>'+LASTMOD, sm)
sm = sm.replace('</urlset>', ''.join(f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n' for u in new_urls) + '</urlset>')
xml.dom.minidom.parseString(sm.encode()); open('sitemap.xml','w').write(sm)
ll = open('llms.txt').read()
for k, label in (('shj','Sharjah'),('ajm','Ajman')):
    E = EM[k]; line = [l for l in ll.split('\n') if l.startswith(f'- {label} community pages:')][0]
    add = ''.join(f", [{c[1]}]({SITE}{E['dir']}/{c[0]}/)" for c in NEW[k]); ll = ll.replace(line, line + add)
open('llms.txt','w').write(ll)
open('_gen/new-urls-2026-12-18.txt','w').write('\n'.join(new_urls + [SITE+'sharjah-catering/',SITE+'ar/sharjah-catering/',SITE+'ajman-catering/',SITE+'ar/ajman-catering/'])+'\n')
print('OK', len(new_urls), sm.count('<loc>'))
