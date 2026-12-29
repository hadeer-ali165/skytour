"""Fetch stock photos for cards/avatars via image-search CLI, save locally."""
import subprocess, json, os, sys, urllib.parse
from PIL import Image, ImageDraw

ROOT = os.path.expanduser('~/workspace/skytour-next/public/images')
os.makedirs(f'{ROOT}/stock', exist_ok=True)

JOBS = [
    ('dest-newyork', 'New York Empire State Building skyline sunset photo'),
    ('dest-dubai', 'Dubai Burj Khalifa skyline photo'),
    ('dest-istanbul', 'Istanbul Blue Mosque Hagia Sophia photo'),
    ('dest-paris', 'Paris Eiffel Tower blue sky photo'),
    ('dest-london', 'London Big Ben Westminster bridge pexels'),
    ('dest-santorini', 'Santorini Greece blue domes sunset photo'),
    ('offer-france', 'Paris Eiffel Tower Seine river sunset photo'),
    ('offer-turkey', 'Istanbul mosque skyline Bosphorus photo'),
    ('offer-maldives', 'Maldives overwater bungalows turquoise sea photo'),
    ('avatar-mohamed', 'arab man smiling portrait headshot'),
    ('avatar-sara', 'arab woman smiling portrait headshot'),
    ('avatar-ahmed', 'arab man sunglasses smiling portrait'),
]

only = set(sys.argv[1:])
sources_path = '/tmp/stock-sources.json'
sources = json.load(open(sources_path)) if os.path.exists(sources_path) else {}

for name, q in JOBS:
    if only and name not in only:
        continue
    out = subprocess.run(['/opt/hatch/bin/image-search', q, '--max-results', '8'],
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
        if 'vecteezy' in u or 'shutterstock' in u or 'dreamstime' in u: s -= 5
        if '?' not in u: s += 1
        if u.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')): s += 1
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
        if im.width < 600:
            continue
        if name.startswith('avatar'):
            s = min(im.size)
            im = im.crop(((im.width - s) // 2, 0, (im.width + s) // 2, s)).resize((400, 400), Image.LANCZOS)
        elif im.width > 1000:
            im = im.resize((1000, int(im.height * 1000 / im.width)), Image.LANCZOS)
        im.save(f'{ROOT}/stock/{name}.jpg', quality=88)
        sources[name] = {'url': url, 'page': r.get('page_url'), 'size': im.size}
        print(name, im.size, urllib.parse.urlparse(url).netloc)
        done = True
        break
    if not done:
        print(name, 'FAILED')

json.dump(sources, open(sources_path, 'w'), indent=1, ensure_ascii=False)

names = [n for n, _ in JOBS]
sheet = Image.new('RGB', (1120, 1200), (240, 240, 240))
d = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    p = f'{ROOT}/stock/{n}.jpg'
    if not os.path.exists(p):
        continue
    im = Image.open(p); im.thumbnail((360, 260))
    x, y = (i % 3) * 373, (i // 3) * 300
    sheet.paste(im, (x + 6, y + 24)); d.text((x + 8, y + 6), n, fill=(0, 0, 0))
sheet.save('/tmp/stock-sheet.png')
print('sheet ok')
