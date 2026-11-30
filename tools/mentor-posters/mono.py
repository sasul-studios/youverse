"""Youverse mentor posters: Bu Sa'ad's icons kept in black and white, with the light only behind them.
The icon's open areas (face, cloth, fold lines) are filled white inside the figure, its lines stay black;
a soft halo in the mentor's Light colour sits in the background and never crosses the icon."""
import numpy as np, sys, os
from PIL import Image
from scipy.ndimage import binary_closing, binary_fill_holes, gaussian_filter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
pass
from compose import background, hexc, sst, COL
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = {'m': 'icons/man-icon.png', 'w': 'icons/woman-icon.png'}
PLACE = {'m': (650, 205, 0), 'w': (690, 200, 0)}      # target height, top, x shift (poster px at 900 wide)
WHITE, BLACK = np.array([.955, .962, .972]), np.array([.035, .043, .062])

def disk(r):
    y, x = np.mgrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r

def icon_rgba(kind):
    a = np.asarray(Image.open(os.path.join(HERE, SRC[kind])).convert('RGBA')).astype(np.float64)[..., 3] / 255.0
    ink = a > 0.5; ys, xs = np.where(ink); y1 = ys.max()
    closed = binary_closing(ink, structure=disk(9), iterations=1)
    # the man icon is line art: close its open bottom (from the outermost shoulder tips straight down, then across)
    if kind == 'm':
        lo = int(ys.min() + (y1 - ys.min()) * 0.6); sub = ink[lo:y1 + 1]
        cols = np.where(sub.any(axis=0))[0]; xl, xr = cols.min(), cols.max()
        yl = lo + np.where(sub[:, xl])[0].max(); yr = lo + np.where(sub[:, xr])[0].max()
        closed[yl:y1 + 1, xl:xl + 3] = True; closed[yr:y1 + 1, xr - 2:xr + 1] = True
        closed[y1 - 2:y1 + 1, xl:xr + 1] = True
    sil = gaussian_filter(binary_fill_holes(closed).astype(np.float64), 1.0)
    alpha = np.maximum(sil, a)
    rgb = WHITE[None, None] * (1 - a[..., None]) + BLACK[None, None] * a[..., None]
    # a quiet shading on the white so it reads as cloth, not paper
    yy = np.linspace(0, 1, a.shape[0])[:, None]
    rgb = rgb * (1 - 0.10 * yy[..., None] * (1 - a[..., None]))
    y0, y1b = ys.min(), ys.max() + 1; x0, x1 = xs.min(), xs.max() + 1
    out = np.dstack([rgb, alpha])[y0:y1b, x0:x1]
    # the figure melts into the dark at the very bottom
    hgt = out.shape[0]; t = np.linspace(0, 1, hgt)[:, None]
    out[..., 3] *= 1 - (sst(0.70, 1.0, t) if kind == 'm' else 0.35 * sst(0.9, 1.0, t))
    return Image.fromarray((out * 255).astype(np.uint8), 'RGBA')

def poster(kind, light, W=900, seed=31):
    H = int(W * 4 / 3); rng = np.random.default_rng(seed); c = hexc(COL[light]); k = W / 900.0
    col, u, v = background(c, W, H, rng, 0.0, 0.36, specks=90, discs=2)
    col = hexc('#070B16')[None, None] * 0.0 + col * 0.82                  # a lighter, calmer halo
    ic = icon_rgba(kind)
    th, top, dx = PLACE[kind]; h = int(th * k); w = int(ic.width * h / ic.height)
    ic = ic.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
    layer = np.zeros((H, W, 4)); ox = int(W / 2 - w / 2 + dx * k); oy = int(top * k)
    arr = np.asarray(ic).astype(np.float64) / 255.0
    layer[oy:oy + h, ox:ox + w] = arr[:H - oy, :W - ox]
    al = layer[..., 3]
    # light behind the figure only: a soft bloom from its outline, hidden wherever the figure is
    back = gaussian_filter(al, 22 * k) * 0.34 + gaussian_filter(al, 60 * k) * 0.18
    col = col + c[None, None] * (back * (1 - al) * (1 - sst(0.66, 0.98, v)))[..., None]
    col = col * (1 - al[..., None]) + layer[..., :3] * al[..., None]
    r = np.sqrt((u / 0.42) ** 2 + ((v - 0.45) / 0.62) ** 2)
    col *= (1 - 0.42 * sst(0.55, 1.2, r))[..., None]
    col = np.clip(col, 0, 1)
    return Image.fromarray((col * 255 + rng.random(col.shape) * 0.9).astype(np.uint8))

if __name__ == '__main__':
    kinds = sys.argv[1].split(','); lights = sys.argv[2].split(',') if len(sys.argv) > 2 else list(COL)
    W = int(sys.argv[3]) if len(sys.argv) > 3 else 900
    for kd in kinds:
        for l in lights:
            poster(kd, l, W).save(os.path.join(HERE, f'mono-{kd}-{l}.png')); print('ok', kd, l, flush=True)
