# Adds the contact-gate script to every index.html (idempotent). Run after any page generator.
import pathlib
TAG = '<script src="https://shamiatrestaurant.com/contact-gate.js" defer></script>'
n = 0
for p in pathlib.Path(__file__).resolve().parent.parent.rglob('*.html'):
    if '.git' in p.parts or '_gen' in p.parts: continue
    s = p.read_text(encoding='utf-8')
    if 'contact-gate.js' in s or '</head>' not in s: continue
    p.write_text(s.replace('</head>', TAG + '\n</head>', 1), encoding='utf-8'); n += 1
print('injected', n)
