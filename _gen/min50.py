"""Minimum catering order = 50 guests (Aziz, 24 Dec 2026). Idempotent: run after any generator. Exits 1 if an old number is left."""
import re, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
RULES = [
    (r'from small groups to 10 to 1,000 guests', 'for 50 to 1,000 guests'),
    (r'\b10( ?(?:to|-|–) ?)1,000', r'50\g<1>1,000'),
    (r'\b(20|10)( to 1,000 guests)', r'50\2'),
    (r'\bFrom about 10 guests up to 1,000\. Small gatherings get', 'From 50 guests up to 1,000. Smaller events get'),
    (r'\b([Ff])rom (?:about |around |~ ?)?(?:10|20) guests', r'\1rom 50 guests'),
    (r'\babout 20 guests', '50 guests'),
    (r'for 20 to 1,000 family', 'for 50 to 1,000 family'),
    (r'from (?:an intimate family |a )?nikah of 20', 'from a nikah of 50'),
    (r'From an intimate family nikah of 20', 'From a family nikah of 50'),
    (r'Do you cater small nikah ceremonies at home', 'Do you cater nikah ceremonies at home'),
    (r'at home for 20 to 60 family guests', 'at home, from 50 guests'),
    (r'minimum depends on your area and menu', 'minimum is 50 guests'),
    (r'scale from small office lunches to', 'scale from office lunches for 50 to'),
    (r'From an intimate majlis to', 'From a family majlis to'),
    (r"Whether it's an intimate majlis", "Whether it's a family majlis"),
    (r'من 10 ضيوف', 'من 50 ضيفاً'),
    (r'من 10 إلى', 'من 50 إلى'),
    (r'من التجمعات العائلية الصغيرة حتى 1,000 ضيف', 'من 50 حتى 1,000 ضيف'),
    (r'لذلك يعتمد الحد الأدنى وأي رسوم توصيل على منطقتك والقائمة، ونؤكدهما', 'والحد الأدنى 50 ضيفاً، وتعتمد رسوم التوصيل على منطقتك، ونؤكدها'),
    (r'لذلك يعتمد الحد الأدنى على منطقتك والقائمة', 'والحد الأدنى 50 ضيفاً'),
    (r'من غداء مكتب صغير إلى', 'من غداء مكتب لـ50 شخصاً إلى'),
]
def fix(s):
    for a, b in RULES: s = re.sub(a, b, s)
    return s
if __name__ == '__main__':
    n = 0
    for f in R.rglob('*'):
        if f.suffix not in ('.html', '.txt', '.py') or f.name == 'min50.py' or '.git' in f.parts or 'new-urls' in f.name: continue
        s = f.read_text(); t = fix(s)
        if t != s: f.write_text(t); n += 1
    left = [str(f) for f in R.rglob('*.html') if re.search(r'\b(10|20) (guests|to 1,000|to 60)|nikah of 20|من 10 |الصغيرة حتى', f.read_text())]
    print(n, 'files changed; old number left in', left)
    sys.exit(bool(left))
