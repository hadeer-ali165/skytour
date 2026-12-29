"""Fetch stock photos for continent pages via image-search CLI, save locally."""
import subprocess, json, os, sys, urllib.parse
from PIL import Image, ImageDraw

ROOT = os.path.expanduser('~/workspace/skytour-next/public/images/stock')
os.makedirs(ROOT, exist_ok=True)

# (name, query, min_width, max_width)
JOBS = [
    # Europe extra cities + hero
    ('trip-amsterdam', 'Amsterdam canal houses Netherlands travel', 550, 1000),
    ('trip-barcelona', 'Barcelona Sagrada Familia blue sky photo', 700, 1000),
    ('trip-vienna', 'Vienna Austria historic palace photo', 700, 1000),
    ('trip-prague', 'Prague Charles Bridge old town photo', 700, 1000),
    ('trip-athens', 'Athens Acropolis Parthenon blue sky photo', 700, 1000),
    ('trip-madrid', 'Madrid Spain Gran Via photo', 700, 1000),
    ('trip-lisbon', 'Lisbon Portugal yellow tram street', 550, 1000),
    ('trip-venice', 'Venice Italy Grand Canal gondola photo', 700, 1000),
    ('hero-europe', 'Paris Seine river Eiffel Tower skyline wide', 950, 1600),
    # Asia
    ('trip-bali', 'Bali Indonesia temple gate photo', 700, 1000),
    ('trip-bangkok', 'Bangkok Thailand Grand Palace temple photo', 700, 1000),
    ('trip-tokyo', 'Tokyo Japan skyline Tokyo Tower photo', 700, 1000),
    ('trip-kualalumpur', 'Kuala Lumpur Petronas Towers photo', 700, 1000),
    ('hero-asia', 'Dubai skyline Burj Khalifa panoramic photo', 1100, 1600),
    # Africa
    ('trip-cairo', 'Cairo Egypt pyramids Giza photo', 700, 1000),
    ('trip-marrakech', 'Marrakech Morocco medina photo', 700, 1000),
    ('trip-capetown', 'Cape Town Table Mountain waterfront photo', 700, 1000),
    ('trip-zanzibar', 'Zanzibar island beach palm trees', 550, 1000),
    ('trip-nairobi', 'Kenya safari elephants savanna photo', 700, 1000),
    ('trip-tunis', 'Tunis Tunisia Sidi Bou Said photo', 700, 1000),
    ('hero-africa', 'Africa safari savanna acacia sunset panoramic photo', 1100, 1600),
    # North America
    ('trip-losangeles', 'Los Angeles downtown skyline sunset unsplash', 700, 1000),
    ('trip-miami', 'Miami Florida beach skyline photo', 700, 1000),
    ('trip-toronto', 'Toronto CN Tower skyline photo', 700, 1000),
    ('trip-cancun', 'Cancun Mexico beach resort turquoise photo', 700, 1000),
    ('trip-lasvegas', 'Las Vegas strip night photo', 700, 1000),
    ('hero-north-america', 'New York Manhattan skyline panoramic photo', 1100, 1600),
    # South America
    ('trip-rio', 'Rio de Janeiro Christ Redeemer Sugarloaf photo', 700, 1000),
    ('trip-machupicchu', 'Machu Picchu Peru mountains photo', 700, 1000),
    ('trip-buenosaires', 'Buenos Aires Argentina colorful La Boca photo', 700, 1000),
    ('trip-santiago', 'Santiago Chile Andes mountains skyline photo', 700, 1000),
    ('trip-cartagena', 'Cartagena Colombia old town colorful photo', 700, 1000),
    ('trip-lima', 'Lima Peru coast Miraflores photo', 700, 1000),
    ('hero-south-america', 'Rio de Janeiro panoramic bay mountains photo', 1100, 1600),
    # Australia / Oceania
    ('trip-sydney', 'Sydney Opera House harbour photo', 700, 1000),
    ('trip-melbourne', 'Melbourne Australia skyline Yarra river photo', 700, 1000),
    ('trip-goldcoast', 'Gold Coast Australia beach skyline photo', 700, 1000),
    ('trip-queenstown', 'Queenstown New Zealand lake mountains photo', 700, 1000),
    ('trip-fiji', 'Fiji island beach palm turquoise photo', 700, 1000),
    ('trip-perth', 'Perth Australia skyline Swan river photo', 700, 1000),
    ('hero-australia', 'Sydney harbour panoramic Opera House bridge photo', 1100, 1600),
]

only = set(sys.argv[1:])
sources_path = '/tmp/continent-stock-sources.json'
sources = json.load(open(sources_path)) if os.path.exists(sources_path) else {}


def score(r):
    u = (r.get('media_url') or '').lower()
    s = 0
    if 'unsplash' in u or 'pexels' in u:
        s += 3
    if 'wikimedia' in u:
        s += 2
    if any(x in u for x in ('vecteezy', 'shutterstock', 'dreamstime', 'alamy', '123rf')):
        s -= 6
    if '?' not in u:
        s += 1
    if u.split('?')[0].endswith(('.jpg', '.jpeg', '.png', '.webp')):
        s += 1
    return s


for name, q, min_w, max_w in JOBS:
    if only and name not in only:
        continue
    if os.path.exists(f'{ROOT}/{name}.jpg') and name in sources and not only:
        print(name, 'exists, skip')
        continue
    out = subprocess.run(['/opt/hatch/bin/image-search', q, '--max-results', '10'],
                         capture_output=True, text=True).stdout
    try:
        results = json.loads(out)['results']
    except Exception:
        print(name, 'parse fail')
        continue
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
        if im.width < min_w or im.height < 300:
            continue
        if im.width > max_w:
            im = im.resize((max_w, int(im.height * max_w / im.width)), Image.LANCZOS)
        im.save(f'{ROOT}/{name}.jpg', quality=88)
        sources[name] = {'url': url, 'page': r.get('page_url'), 'size': im.size}
        print(name, im.size, urllib.parse.urlparse(url).netloc)
        done = True
        break
    if not done:
        print(name, 'FAILED')

json.dump(sources, open(sources_path, 'w'), indent=1, ensure_ascii=False)

names = [n for n, *_ in JOBS]
cols = 5
rows = (len(names) + cols - 1) // cols
sheet = Image.new('RGB', (cols * 320, rows * 240), (240, 240, 240))
d = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    p = f'{ROOT}/{n}.jpg'
    if not os.path.exists(p):
        continue
    im = Image.open(p)
    im.thumbnail((308, 205))
    x, y = (i % cols) * 320, (i // cols) * 240
    sheet.paste(im, (x + 6, y + 26))
    d.text((x + 8, y + 7), n, fill=(0, 0, 0))
sheet.save('/tmp/continent-stock-sheet.png')
print('sheet ok', sheet.size)
