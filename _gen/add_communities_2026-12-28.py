# Daily add-on: new Sharjah/Ajman community pages cloned via gen_shj_ajm.py helpers (never overwrites).
import re, os, sys, json, html, xml.dom.minidom
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gen_shj_ajm.py')).read()
head = src[:src.index("for key in ('shj', 'ajm'):\n    E = EM[key]\n    assert len")]
exec(compile(head, 'gen', 'exec'))
LASTMOD = '2026-12-28'
NEW = {'shj': [
 ('dasman','Dasman','suburbs','villa',['Dasman residential area','Al Khan (nearby)'],"Dasman is a residential district of Sharjah city, and family gatherings, majlis evenings and birthdays are the main orders.",'دسمان'),
 ('nahwa','Nahwa','east','villa',['Nahwa village','Dibba Al Hisn (nearby)'],"Nahwa is a Sharjah village in the east coast mountains, and family gatherings and weddings are the main orders.",'نحوة')],
 'ajm': []}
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
FAQS = {
 'ajman-catering/al-rawda/index.html': ("Which Shamiat menu suits a villa gathering in Al Rawda?", "For a villa gathering in Al Rawda, most hosts pick the Mezze Table with the Charcoal Grill Feast, and larger groups add the Full Shami Buffet. Tell us your guest count and we confirm the menu and quote.", '<a href="../al-nuaimiya/">Al Nuaimiya</a>, <a href="../al-rashidiya/">Al Rashidiya</a> and <a href="../../home-party-catering-ajman/">home party catering in Ajman</a>'),
 'ajman-catering/al-jurf/index.html': ("Which Shamiat menu suits a team lunch in Al Jurf?", "For a team lunch in Al Jurf, most companies pick the Mezze Table with the Charcoal Grill Feast, and larger teams add the Full Shami Buffet. Tell us your guest count and we confirm the menu and quote.", '<a href="../al-jerf-industrial/">Al Jerf Industrial</a>, <a href="../ajman-free-zone/">Ajman Free Zone</a> and <a href="../../corporate-event-catering-ajman/">corporate event catering in Ajman</a>'),
 'ajman-catering/al-zahra/index.html': ("Which Shamiat menu suits a family majlis in Al Zahra?", "For a family majlis in Al Zahra, most hosts pick the Mezze Table with the Charcoal Grill Feast, and larger groups add the Mansaf & Oze Banquet. Tell us your guest count and we confirm the menu and quote.", '<a href="../al-hamidiya/">Al Hamidiya</a>, <a href="../al-rawda/">Al Rawda</a> and <a href="../../birthday-party-catering-ajman/">birthday party catering in Ajman</a>'),
}
for p,(q,a_,links) in FAQS.items():
    t=open(p).read(); assert q not in t
    ld = '    {\n     "@type": "Question",\n     "name": "%s",\n     "acceptedAnswer": {\n      "@type": "Answer",\n      "text": "%s"\n     }\n    },\n' % (q,a_)
    m='    {\n     "@type": "Question",\n     "name": "Is Shamiat catering in'
    assert t.count(m)==1,p
    t=t.replace(m, ld+m)
    row='      <details><summary>Is Shamiat catering in'
    assert t.count(row)==1,p
    t=t.replace(row,'      <details><summary>%s</summary><div class="a">%s See also %s.</div></details>\n' % (q,a_,links)+row)
    for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S): json.loads(blk); assert '&amp;' not in blk
    for h in re.findall(r'href="([^"#:][^"]*)"', t):
        if h.startswith(('http','mailto','tel','//')) or not re.fullmatch(r'[\w./%-]+', h): continue
        q2=os.path.normpath(os.path.join(os.path.dirname(p),h)); q2=q2 if '.' in os.path.basename(q2) else q2+'/index.html'
        assert os.path.exists(q2),(p,h)
    open(p,'w').write(t)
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

sm = open('sitemap.xml').read()
for u in (SITE+'sharjah-catering/',SITE+'ar/sharjah-catering/'):
    sm = re.sub(r'(<loc>%s</loc>\s*<lastmod>)[^<]*' % re.escape(u), r'\g<1>'+LASTMOD, sm)
sm = sm.replace('</urlset>', ''.join(f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n' for u in new_urls) + '</urlset>')
xml.dom.minidom.parseString(sm.encode()); open('sitemap.xml','w').write(sm)
ll = open('llms.txt').read()
for k, label in (('shj','Sharjah'),('ajm','Ajman')):
    E = EM[k]; line = [l for l in ll.split('\n') if l.startswith(f'- {label} community pages:')][0]
    add = ''.join(f", [{c[1]}]({SITE}{E['dir']}/{c[0]}/)" for c in NEW[k]); ll = ll.replace(line, line + add)
open('llms.txt','w').write(ll)
open('_gen/new-urls-2026-12-28.txt','w').write('\n'.join(new_urls + [SITE+'sharjah-catering/',SITE+'ar/sharjah-catering/',SITE+'ajman-catering/al-rawda/',SITE+'ajman-catering/al-jurf/',SITE+'ajman-catering/al-zahra/'])+'\n')
print('OK', len(new_urls), sm.count('<loc>'))
