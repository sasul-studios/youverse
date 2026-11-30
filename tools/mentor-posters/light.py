"""Youverse mentor posters from Bu Sa'ad's two icons (man in ghutra, woman in hijab):
the icon is drawn in light (bright edges, soft glow) in the mentor's Light colour on the night background."""
import numpy as np, sys
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
sys.path.insert(0, __import__('os').path.dirname(__file__))
from compose import background, hexc, sst, COL
SRC = {'m': __import__('os').path.join(__import__('os').path.dirname(__file__), 'icons', 'man-icon.png'), 'w': __import__('os').path.join(__import__('os').path.dirname(__file__), 'icons', 'woman-icon.png')}
# placement in the 900x1200 poster: (target height, top, x shift)
PLACE = {'m': (650, 205, 0), 'w': (700, 196, -18)}
# how strongly large filled areas glow: the woman icon is a filled silhouette, the man icon is line art
FILL = {'m': (0.30, 0.42, 0.28), 'w': (0.20, 0.30, 0.17)}

def icon_alpha(kind, W, H):
    a = np.asarray(Image.open(SRC[kind]).convert('RGBA')).astype(np.float64)[..., 3] / 255.0
    ys, xs = np.where(a > 0.02); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    crop = Image.fromarray((a[y0:y1, x0:x1] * 255).astype(np.uint8))
    th, top, dx = PLACE[kind]; k = W / 900.0
    h = int(th * k); w = int(crop.width * h / crop.height)
    crop = crop.resize((w, h), Image.LANCZOS)
    out = np.zeros((H, W)); ox = int(W / 2 - w / 2 + dx * k); oy = int(top * k)
    out[oy:oy + h, ox:ox + w] = np.asarray(crop).astype(np.float64)[:H - oy, :W - ox] / 255.0
    return out

def poster(kind, light, W=900, seed=21):
    H = int(W * 4 / 3); rng = np.random.default_rng(seed); c = hexc(COL[light]); k = W / 900.0
    col, u, v = background(c, W, H, rng, 0.04, 0.33, specks=120, discs=3)
    A = icon_alpha(kind, W, H)
    din = distance_transform_edt(A > 0.5)
    base, g1, g2 = FILL[kind]
    core = A * (base + (1 - base) * np.exp(-din / (14 * k)))
    key = 0.62 + 0.38 * sst(-0.3, 0.3, u * 0.9 - (v - 0.45) * 0.7)
    fall = 1 - 0.7 * sst(0.62, 0.98, v)
    line = (c * 0.5 + 0.5)
    glow = gaussian_filter(A, 6 * k) * g1 + gaussian_filter(A, 26 * k) * g2
    col = col * (1 - 0.85 * A[..., None])                                  # the shape sits in front of the haze
    col = col + line[None, None] * (core * key * fall)[..., None] * 1.05
    col = col + c[None, None] * (glow * fall)[..., None]
    r = np.sqrt((u / 0.42) ** 2 + ((v - 0.45) / 0.62) ** 2)
    col *= (1 - 0.5 * sst(0.5, 1.2, r))[..., None]
    col = 1 - np.exp(-col * 1.15); col = np.clip(col / (1 - np.exp(-1.15)), 0, 1)
    return Image.fromarray((col * 255 + rng.random(col.shape) * 0.9).astype(np.uint8))

if __name__ == '__main__':
    kinds = sys.argv[1].split(','); lights = sys.argv[2].split(',') if len(sys.argv) > 2 else list(COL)
    W = int(sys.argv[3]) if len(sys.argv) > 3 else 900
    for kd in kinds:
        for l in lights:
            poster(kd, l, W).save(f'/home/claude/icons/out-{kd}-{l}.png'); print('ok', kd, l, flush=True)
