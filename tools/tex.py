# 사진 재질 묶음 만들기: Poly Haven(CC0)에서 받아 tex/surf-c.webp(색)·surf-n.webp(R,G=노멀 B=거칠기)로 합친다.
#   python3 tools/tex.py <내려받을 폴더>      (필요: Pillow)
# 색에는 구석 그늘(AO)을 미리 곱한다. 층 순서는 src/js/07zzq-tex.js의 TXR.L과 같아야 한다.
import sys, os, json, urllib.request
from PIL import Image, ImageChops
LAYERS = ['asphalt_02', 'dirty_concrete', 'leafy_grass', 'brown_mud_dry', 'concrete_debris', 'grey_plaster_02', 'concrete_wall_007', 'green_metal_rust']
S = 512
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex')
tmp = sys.argv[1]; os.makedirs(tmp, exist_ok=True)
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
def load(n, m):
    p = os.path.join(tmp, f'{n}_{m}.jpg')
    if not os.path.exists(p):
        d = json.loads(get(f'https://api.polyhaven.com/files/{n}'))
        open(p, 'wb').write(get(d[{'d': 'Diffuse', 'n': 'nor_gl', 'a': 'arm'}[m]]['1k']['jpg']['url']))
    return Image.open(p).convert('RGB').resize((S, S), Image.LANCZOS)
C, N = Image.new('RGB', (S, S * len(LAYERS))), Image.new('RGB', (S, S * len(LAYERS)))
for i, n in enumerate(LAYERS):
    ao, ro, _ = load(n, 'a').split()
    C.paste(ImageChops.multiply(load(n, 'd'), Image.merge('RGB', [ao.point(lambda v: 90 + v * 165 // 255)] * 3)), (0, i * S))
    nx, ny, _ = load(n, 'n').split()
    N.paste(Image.merge('RGB', (nx, ny, ro)), (0, i * S))
C.save(os.path.join(out, 'surf-c.webp'), quality=80, method=6)
N.save(os.path.join(out, 'surf-n.webp'), quality=82, method=6)
