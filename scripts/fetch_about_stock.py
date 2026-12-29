"""Fetch stock photos for About pages via image-search CLI, save locally."""
import subprocess, json, os, sys, urllib.parse
from PIL import Image

ROOT = os.path.expanduser('~/workspace/skytour-next/public/images')
os.makedirs(f'{ROOT}/stock', exist_ok=True)

JOBS = [
    ('about-hero', 'airplane flying over coastal city aerial view blue sky photo'),
    ('about-woman', 'woman straw hat looking at coastal town sea view travel photo'),
    ('team-dina', 'arab business woman suit smiling portrait headshot'),
    ('team-mohamed', 'arab businessman beard suit smiling portrait headshot'),
    ('team-sara', 'young business woman smiling professional portrait headshot'),
    ('team-ahmed', 'businessman suit glasses smiling portrait headshot'),
    ('partners-handshake', 'business handshake partnership close up photo'),
    ('testimonials-hero', 'happy tourists group London Big Ben travel photo'),
    ('faq-suitcase', 'blue suitcase travel sign palm tree beach photo'),
]

only = set(sys.argv[1:])
sources_path = '/tmp/about-stock-sources.json'
sources = json.load(open(sources_path)) if os.path.exists(sources_path) else {}

for name, q in JOBS:
    if only and name not in only:
        continue
    out = subprocess.run(['/opt/hatch/bin/image-search', q, '--max-results', '10'],
                         capture_output=True, text=True).stdout
    try:
        results = json.loads(out)['results']
    except Exception:
        print(name, 'parse fail'); continue

    def score(r):
        u = r.get('media_url') or ''
        s = 0
        if 'unsplash' in u or 'pexels' in u: s += 3
        if 'wikimedia' in u: s += 2
        if any(x in u for x in ('vecteezy', 'shutterstock', 'dreamstime', '123rf', 'alamy')): s -= 5
        if '?' not in u: s += 1
        if u.lower().split('?')[0].endswith(('.jpg', '.jpeg', '.png', '.webp')): s += 1
        return s

    results.sort(key=score, reverse=True)
    done = False
    for r in results:
        url = r.get('media_url')
        if not url:
            continue
        dest = f'/tmp/stock-{name}'
        p = subprocess.run(['curl', '-fsSL', '--connect-timeout', '10', '--max-time', '60',
                            '-A', 'Mozilla/5.0',
                            '-H', 'Accept: image/png,image/jpeg,image/webp,image/*;q=0.5',
                            '-o', dest, url], capture_output=True)
        if p.returncode != 0:
            continue
        try:
            im = Image.open(dest).convert('RGB')
        except Exception:
            continue
        if im.width < 500:
            continue
        if name.startswith('team-'):
            s = min(im.size)
            im = im.crop(((im.width - s) // 2, 0, (im.width + s) // 2, s)).resize((600, 600), Image.LANCZOS)
        elif im.width > 1200:
            im = im.resize((1200, int(im.height * 1200 / im.width)), Image.LANCZOS)
        im.save(f'{ROOT}/stock/{name}.jpg', quality=88)
        sources[name] = {'url': url, 'page': r.get('page_url'), 'size': im.size}
        print(name, im.size, urllib.parse.urlparse(url).netloc)
        done = True
        break
    if not done:
        print(name, 'FAILED')

json.dump(sources, open(sources_path, 'w'), indent=1, ensure_ascii=False)
