"""Youverse mentor posters: placeholder silhouettes lit like a film poster.
Signed-distance silhouettes (ghutra, shayla, short hair) + rim light from the upper right
in the mentor's Light colour, a faint cyan kick light from the left, backlight halo and haze."""
import numpy as np, sys, os
from PIL import Image
OUT = '/home/claude/posters/out'
COL = {'H': '#7FB2FF', 'F': '#F2A93B', 'O': '#5CE1E6', 'S': '#F08BB4', 'C': '#A99BFF'}
CYAN = np.array([0x5C, 0xE1, 0xE6]) / 255.0
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.0

def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25

def ell(u, v, cx, cy, a, b):
    pu, pv = (u - cx), (v - cy)
    k0 = np.sqrt((pu / a) ** 2 + (pv / b) ** 2)
    k1 = np.sqrt((pu / a ** 2) ** 2 + (pv / b ** 2) ** 2) + 1e-9
    return k0 * (k0 - 1) / k1

def rbox(u, v, cx, cy, hx, hy, r):
    qx = np.abs(u - cx) - hx + r; qy = np.abs(v - cy) - hy + r
    return np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2) + np.minimum(np.maximum(qx, qy), 0) - r

def below(u, v, y0, amp, span, pw):
    """inside where v is below the curve y = y0 + amp*(|u|/span)^pw (shoulder line)"""
    au = np.abs(u); y = y0 + amp * (au / span) ** pw
    dy = amp * pw * (au / span) ** (pw - 1) / span
    return (y - v) / np.sqrt(1 + dy ** 2)

def sides(u, v, w, dw):
    return (np.abs(u) - w) / np.sqrt(1 + dw ** 2)

def silhouette(kind, u, v):
    if kind == 'c':   # short hair
        jaw = 1 - 0.19 * sstep(0.42, 0.565, v)
        head = ell(u / jaw, v, 0, 0.432, 0.104, 0.136)
        hair = ell(u, v, 0.004, 0.376, 0.112, 0.094)
        ears = np.minimum(ell(u, v, 0.101, 0.446, 0.015, 0.03), ell(u, v, -0.101, 0.446, 0.015, 0.03))
        neck = rbox(u, v, 0, 0.62, 0.058, 0.08, 0.025)
        torso = rbox(u, v, 0, 1.05, 0.29, 0.34, 0.17)
        s = smin(head, hair, 0.02); s = smin(s, ears, 0.008)
        s = smin(s, neck, 0.03); s = smin(s, torso, 0.13)
        return s
    if kind == 'a':   # ghutra and agal: domed crown, the agal band, cloth falling in an A-line to the shoulders
        crown = ell(u, v, 0, 0.362, 0.111, 0.092)
        agal = rbox(u, v, 0, 0.322, 0.116, 0.015, 0.015)
        k1 = np.clip((v - 0.335) / 0.29, 0, 1)
        t2 = sstep(0.58, 0.86, v)
        w = 0.121 + 0.082 * k1 + 0.10 * t2
        dw = np.where((v > 0.335) & (v < 0.625), 0.082 / 0.29, 0) + 0.10 * 6 * t2 * (1 - t2) / 0.28
        drape = np.maximum(sides(u, v, w, dw), 0.335 - v)
        torso = rbox(u, v, 0, 1.08, 0.295, 0.34, 0.16)
        s = smin(crown, agal, 0.045); s = smin(s, drape, 0.035); s = smin(s, torso, 0.08)
        return s
    if kind == 'b':   # shayla
        cap = ell(u, v, 0, 0.41, 0.114, 0.138)
        t = sstep(0.50, 0.78, v)
        w = 0.104 + 0.10 * t
        dw = 0.10 * 6 * t * (1 - t) / 0.28
        drape = np.maximum(sides(u, v, w, dw), 0.45 - v)
        tor = rbox(u, v, 0, 1.06, 0.268, 0.33, 0.17)
        s = smin(cap, drape, 0.06); s = smin(s, tor, 0.09)
        return s
    return None

def render(kind, light, W=900, seed=7):
    H = int(W * 4 / 3); px = 1.0 / H
    y, x = np.mgrid[0:H, 0:W].astype(np.float64)
    u = (x + .5 - W / 2) / H; v = (y + .5) / H
    c = hexc(COL[light]); rng = np.random.default_rng(seed)
    # background: night gradient + backlight halo in the Light colour
    top, bot = hexc('#0B1324'), hexc('#03060C')
    col = top[None, None] * (1 - v[..., None]) + bot[None, None] * v[..., None]
    hx, hy = (0.05, 0.31) if kind else (0.0, 0.40)
    d2 = (u - hx) ** 2 + (v - hy) ** 2
    halo = 0.62 * np.exp(-d2 / (2 * 0.19 ** 2)) + 0.38 * np.exp(-d2 / (2 * 0.065 ** 2))
    halo += 0.10 * np.exp(-((v - 0.95) ** 2) / (2 * 0.08 ** 2)) * np.exp(-(u ** 2) / (2 * 0.3 ** 2))  # floor bounce
    col = col + c[None, None] * halo[..., None] * 0.62
    # haze: small specks floating in the light
    n = 420; ps = rng.random((n, 2)); ps[:, 0] = (ps[:, 0] - .5) * 0.75; ps[:, 1] = ps[:, 1] * 0.9 + 0.05
    spk = np.zeros((H, W))
    for pu, pv in ps:
        cx, cy = int(pu * H + W / 2), int(pv * H)
        r = rng.choice([1, 1, 1, 2, 2, 3]) * W / 900
        a = rng.random() * 0.55 * float(np.exp(-((pu - hx) ** 2 + (pv - hy) ** 2) / (2 * 0.24 ** 2)))
        x0, x1, y0, y1 = max(cx - 8, 0), min(cx + 9, W), max(cy - 8, 0), min(cy + 9, H)
        if x0 >= x1 or y0 >= y1: continue
        gy, gx = np.mgrid[y0:y1, x0:x1]
        spk[y0:y1, x0:x1] += a * np.exp(-((gx - cx) ** 2 + (gy - cy) ** 2) / (2 * r * r))
    for _ in range(9):   # a few soft out-of-focus discs
        pu, pv = (rng.random() - .5) * 0.7, rng.random() * 0.75 + 0.08
        r = (0.02 + rng.random() * 0.03); a = 0.025 + rng.random() * 0.04
        dd = np.sqrt((u - pu) ** 2 + (v - pv) ** 2)
        spk += a * sstep(r, r * 0.82, dd) * float(np.exp(-((pu - hx) ** 2 + (pv - hy) ** 2) / (2 * 0.3 ** 2)))
    col = col + (0.55 * c + 0.45)[None, None] * spk[..., None]
    if kind:
        s = silhouette(kind, u, v)
        from scipy.ndimage import gaussian_filter
        gv, gu = np.gradient(gaussian_filter(s, 4.0 * W / 900), px, px)
        gl = np.sqrt(gu ** 2 + gv ** 2) + 1e-9; nu, nv = gu / gl, gv / gl
        m = np.clip(0.5 - s / px, 0, 1)
        di, do = np.maximum(-s, 0), np.maximum(s, 0)
        L1 = np.array([0.74, -0.67]); L1 /= np.linalg.norm(L1)
        L2 = np.array([-0.93, -0.18]); L2 /= np.linalg.norm(L2)
        f1 = np.clip(nu * L1[0] + nv * L1[1], 0, 1) ** 1.4
        f2 = np.clip(nu * L2[0] + nv * L2[1], 0, 1) ** 2.2
        # the silhouette blocks the halo: very dark, a breath lighter towards the key light
        sil = hexc('#05080E')[None, None] + (c * 0.035)[None, None] * (0.5 + 0.5 * np.clip(u / 0.2, -1, 1))[..., None]
        col = col * (1 - m[..., None]) + sil * m[..., None]
        rimc = 0.5 * c + 0.5
        mo = 1 - m
        rim = (np.exp(-di / 0.0032) * 1.05 + np.exp(-di / 0.013) * 0.30) * m
        col += rimc[None, None] * (rim * f1)[..., None]
        col += c[None, None] * (np.exp(-do / 0.018) * mo * f1 * 0.45)[..., None]
        col += CYAN[None, None] * ((np.exp(-di / 0.0035) * m * 0.42 + np.exp(-do / 0.014) * mo * 0.10) * f2)[..., None]
    # vignette and a gentle filmic shoulder
    r = np.sqrt((u / 0.42) ** 2 + ((v - 0.45) / 0.62) ** 2)
    col *= (1 - 0.55 * sstep(0.45, 1.15, r))[..., None]
    col = 1 - np.exp(-col * 1.15)
    col = np.clip(col / (1 - np.exp(-1.15)), 0, 1)
    return Image.fromarray((col * 255 + rng.random(col.shape) * 0.9).astype(np.uint8))

if __name__ == '__main__':
    kinds = [('' if k == 'stage' else k) for k in sys.argv[1].split(',')] if len(sys.argv) > 1 else ['a', 'b', 'c', '']
    lights = sys.argv[2].split(',') if len(sys.argv) > 2 else list(COL)
    W = int(sys.argv[3]) if len(sys.argv) > 3 else 900
    for k in kinds:
        for l in lights:
            im = render(k, l, W)
            name = f"{k or 'stage'}-{l}"
            im.save(f'{OUT}/{name}.png')
            print('ok', name, im.size, flush=True)
