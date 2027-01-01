# 폭발·연기 연속 그림 만들기: 작은 3D 유체 계산으로 직접 굽는다(외부 그림을 쓰지 않는다).
#   python3 tools/fx.py <fire|smoke> <낼 폴더>      (필요: numpy, scipy, Pillow)
# 결과는 칸 128, 연기 8×8(64장)·불덩이 4×4(16장). fx-smoke.webp: R 오른쪽 빛, G 위쪽 빛, B 앞쪽 빛, A 짙기 / fx-fire.webp: R 열, G 위쪽 빛, B 앞쪽 빛, A 짙기
import sys, os
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, zoom
from PIL import Image
kind, out = sys.argv[1], sys.argv[2]
n, F = 72, (64 if kind == 'smoke' else 21)
GR = 8 if kind == 'smoke' else 4   # 한 줄에 놓는 장수
rng = np.random.default_rng(7 if kind == 'fire' else 21)
I = np.stack(np.meshgrid(*[np.arange(n)] * 3, indexing='ij')).astype(np.float32)   # x, y(위), z
k = np.fft.fftfreq(n).astype(np.float32); kz = np.fft.rfftfreq(n).astype(np.float32)
K = np.stack(np.meshgrid(k, k, kz, indexing='ij')); K2 = (K ** 2).sum(0); K2[0, 0, 0] = 1
def project(u):
    h = [np.fft.rfftn(q) for q in u]; d = sum(a * b for a, b in zip(K, h)) / K2
    return np.stack([np.fft.irfftn(a - b * d, s=(n,) * 3, axes=(0, 1, 2)) for a, b in zip(h, K)]).astype(np.float32)
adv = lambda q, u, dt: map_coordinates(q, I - u * dt, order=1, mode='constant')
def turb(s, a):   # 소용돌이 잡음(발산 없음)
    return project(np.stack([gaussian_filter(rng.standard_normal((n,) * 3).astype(np.float32), s) for _ in range(3)])) * a * s ** 1.5
c = (n - 1) / 2; cy = n * (.5 if kind == 'smoke' else .34)
r = np.sqrt((I[0] - c) ** 2 + (I[1] - cy) ** 2 + (I[2] - c) ** 2)
nz = sum(gaussian_filter(rng.standard_normal((n,) * 3).astype(np.float32), s) * s ** 1.5 * w for s, w in ((1.2, .9), (2.5, 1.), (5, 1.)))
R0 = n * (.17 if kind == 'smoke' else .1)
den = np.clip((R0 * (1 + .55 * nz) - r) / 2.5, 0, 1).astype(np.float32); T = den.copy()
dirv = np.stack([I[0] - c, I[1] - cy, I[2] - c]) / (r + 1)
u = turb(2.2, 2.2) + turb(5, 3.2)
if kind == 'fire': u += dirv * np.exp(-(r / (n * .2)) ** 2) * (7.5 + 4 * nz)
frames = []
for f in range(F):
    sub = 2
    for _ in range(sub):
        dt = .5
        if kind == 'fire':   # 뜨거운 곳은 부풀고(압력) 떠오른다
            ex = np.exp(-f / 5) * 3.6
            u += dirv * (T * ex * .5)[None]; u[1] += T * .3 + den * .02
        else:
            u += dirv * (den * .16 * np.exp(-f / 25))[None]; u[1] += den * .012
        # 소용돌이 살리기
        w = np.stack([np.gradient(u[2], axis=1) - np.gradient(u[1], axis=2), np.gradient(u[0], axis=2) - np.gradient(u[2], axis=0), np.gradient(u[1], axis=0) - np.gradient(u[0], axis=1)])
        m = np.sqrt((w ** 2).sum(0)); g = np.stack(np.gradient(m)); g /= np.sqrt((g ** 2).sum(0)) + 1e-4
        u += np.cross(g, w, axis=0) * .22
        div_free = project(u); u = div_free if kind == 'smoke' else div_free * .55 + u * .45 * np.exp(-f / 6) + div_free * .45 * (1 - np.exp(-f / 6))
        u = np.stack([adv(q, u, dt) for q in u]) * (.985 if kind == 'fire' else .992)
        den = adv(den, u, dt) * (.997 if kind == 'fire' else .996); T = adv(T, u, dt) * (.962 if kind == 'fire' else 1)
    frames.append((den.copy(), T.copy()))
if kind == 'fire': frames = [frames[round(i * 20 / 15)] for i in range(16)]
S = 128; A = np.zeros((S * GR, S * GR, 4), np.uint8); ab = .16
edge = np.clip(1.04 - np.maximum(np.abs(np.linspace(-1, 1, S)[:, None]), np.abs(np.linspace(-1, 1, S)[None])) , 0, .12) / .12
for f, (d, t) in enumerate(frames):
    d = zoom(d, 128 / n, order=3).clip(0) * (n / 128); t = zoom(t, 128 / n, order=1).clip(0)
    sh = lambda ax, rev: np.exp(-ab * (np.flip(np.cumsum(np.flip(d, ax), ax), ax) if not rev else np.cumsum(d, ax)))
    Lx, Ly, Lz = sh(0, 0), sh(1, 0), sh(2, 0)
    a = 1 - np.exp(-d * ab * 2.2); tr = np.cumprod(1 - a[:, :, ::-1], 2); tr = np.concatenate([np.ones_like(tr[:, :, :1]), tr[:, :, :-1]], 2)[:, :, ::-1]; W = a * tr; al = W.sum(2); nrm = lambda q: (W * q).sum(2) / np.maximum(al, 1e-3)
    ch = [nrm(Lx) if kind == 'smoke' else nrm(np.clip(t * 1.25, 0, 1)), nrm(Ly), nrm(Lz), al]
    o = np.stack([np.clip(q, 0, 1) for q in ch], -1).transpose(1, 0, 2)[::-1]; o[..., 3] *= edge
    y, x = divmod(f, GR); A[y * S:y * S + S, x * S:x * S + S] = (o * 255 + .5).astype(np.uint8)
Image.fromarray(A).save(os.path.join(out, f'fx-{kind}.webp'), quality=78, alpha_quality=85, method=6, exact=True)
