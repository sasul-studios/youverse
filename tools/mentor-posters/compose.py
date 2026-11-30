"""Youverse mentor posters from the avatar illustrations (woman.svg / man.svg rendered to PNG).
Night background with a backlight halo in the mentor's Light colour, a calm haze,
the illustration graded for the scene, and a rim light from the upper right."""
import numpy as np, sys
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
COL = {'H': '#7FB2FF', 'F': '#F2A93B', 'O': '#5CE1E6', 'S': '#F08BB4', 'C': '#A99BFF'}
CYAN = np.array([0x5C, 0xE1, 0xE6]) / 255.0
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.0
def sst(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def background(c, W, H, rng, hx=0.05, hy=0.31, specks=150, discs=3):
    y, x = np.mgrid[0:H, 0:W].astype(np.float64); u = (x + .5 - W / 2) / H; v = (y + .5) / H
    top, bot = hexc('#0B1324'), hexc('#03060C')
    col = top[None, None] * (1 - v[..., None]) + bot[None, None] * v[..., None]
    d2 = (u - hx) ** 2 + (v - hy) ** 2
    halo = 0.62 * np.exp(-d2 / (2 * 0.2 ** 2)) + 0.34 * np.exp(-d2 / (2 * 0.07 ** 2))
    halo += 0.08 * np.exp(-((v - 0.95) ** 2) / (2 * 0.08 ** 2)) * np.exp(-(u ** 2) / (2 * 0.3 ** 2))
    col = col + c[None, None] * halo[..., None] * 0.6
    spk = np.zeros((H, W))
    for _ in range(specks):   # a calm haze: few, soft specks inside the light
        pu, pv = (rng.random() - .5) * 0.75, rng.random() * 0.8 + 0.05
        cx, cy = int(pu * H + W / 2), int(pv * H)
        r = rng.choice([1, 1, 2, 2, 3]) * W / 900
        a = rng.random() * 0.4 * float(np.exp(-((pu - hx) ** 2 + (pv - hy) ** 2) / (2 * 0.22 ** 2)))
        x0, x1, y0, y1 = max(cx - 8, 0), min(cx + 9, W), max(cy - 8, 0), min(cy + 9, H)
        if x0 >= x1 or y0 >= y1: continue
        gy, gx = np.mgrid[y0:y1, x0:x1]
        spk[y0:y1, x0:x1] += a * np.exp(-((gx - cx) ** 2 + (gy - cy) ** 2) / (2 * r * r))
    for _ in range(discs):
        pu, pv = (rng.random() - .5) * 0.7, rng.random() * 0.6 + 0.1
        r = 0.02 + rng.random() * 0.03; a = 0.02 + rng.random() * 0.03
        dd = np.sqrt((u - pu) ** 2 + (v - pv) ** 2)
        spk += a * sst(r, r * 0.82, dd) * float(np.exp(-((pu - hx) ** 2 + (pv - hy) ** 2) / (2 * 0.3 ** 2)))
    col = col + (0.55 * c + 0.45)[None, None] * spk[..., None]
    return col, u, v

def poster(kind, light, W=900, seed=11):
    H = int(W * 4 / 3); rng = np.random.default_rng(seed); c = hexc(COL[light])
    col, u, v = background(c, W, H, rng, *(((0.05, 0.31) if kind else (0.0, 0.40))))
    if kind:
        av = Image.open(f'/home/claude/avatars/{kind}.png').convert('RGBA').resize((W, H), Image.LANCZOS)
        a = np.asarray(av).astype(np.float64) / 255.0; rgb, al = a[..., :3], a[..., 3]
        # grade the illustration for a night scene: key light from the upper right, shoulders fall into shadow
        key = 0.70 + 0.30 * sst(-0.25, 0.25, (u * 0.9 - (v - 0.45) * 0.6))
        fall = 1 - 0.58 * sst(0.60, 1.0, v)
        lum = (rgb @ np.array([.3, .59, .11]))[..., None]
        g = rgb * 0.88 + lum * 0.12                                        # a touch less saturated
        g = g * (key * fall)[..., None]
        g = g + c[None, None] * (0.10 * sst(-0.1, 0.3, u) * (1 - sst(0.55, 0.9, v)))[..., None]   # light colour spill
        # rim light from the avatar's outline
        inside = al > 0.5
        sdf = distance_transform_edt(~inside) - distance_transform_edt(inside)   # pixels, + outside
        sdf_s = gaussian_filter(sdf, 6.0 * W / 900)
        gy, gx = np.gradient(sdf_s); gl = np.sqrt(gx ** 2 + gy ** 2) + 1e-9; nx, ny = gx / gl, gy / gl
        L1 = np.array([0.74, -0.67]); L1 /= np.linalg.norm(L1); L2 = np.array([-0.93, -0.2]); L2 /= np.linalg.norm(L2)
        f1 = np.clip(nx * L1[0] + ny * L1[1], 0, 1) ** 1.4; f2 = np.clip(nx * L2[0] + ny * L2[1], 0, 1) ** 2.2
        px = W / 900.0; di, do = np.maximum(-sdf, 0) / px, np.maximum(sdf, 0) / px
        topw = 1 - sst(0.62, 0.95, v)                                       # no rim on the cropped bottom
        rim_in = (np.exp(-di / 2.6) * 0.85 + np.exp(-di / 11) * 0.22) * f1 * topw
        bloom = np.exp(-do / 16) * f1 * 0.42 * topw
        kick = (np.exp(-di / 3.0) * 0.32) * f2 * topw
        rimc = 0.55 * c + 0.45
        g = g + rimc[None, None] * rim_in[..., None] + CYAN[None, None] * kick[..., None]
        col = col * (1 - al[..., None]) + g * al[..., None]
        col = col + c[None, None] * (bloom * (1 - al))[..., None]
    r = np.sqrt((u / 0.42) ** 2 + ((v - 0.45) / 0.62) ** 2)
    col *= (1 - 0.5 * sst(0.5, 1.2, r))[..., None]
    col = 1 - np.exp(-col * 1.15); col = np.clip(col / (1 - np.exp(-1.15)), 0, 1)
    return Image.fromarray((col * 255 + rng.random(col.shape) * 0.9).astype(np.uint8))

if __name__ == '__main__':
    kinds = [('' if k == 'stage' else k) for k in sys.argv[1].split(',')]
    lights = sys.argv[2].split(',') if len(sys.argv) > 2 else list(COL)
    W = int(sys.argv[3]) if len(sys.argv) > 3 else 900
    for k in kinds:
        for l in lights:
            poster(k, l, W).save(f'/home/claude/avatars/out-{k or "stage"}-{l}.png'); print('ok', k or 'stage', l, flush=True)
