"""The space behind the door, drawn to match the night sky around the door (client, Dec 2026).
Deep navy like the door's sky, sparse stars with a few blue ones that glow, and a soft Milky Way arc.
One star list per set (phone / laptop) is drawn sharp at every size, so 1x / 2x / 3x match exactly."""
import sys, math, json
import numpy as np, cv2, cairocffi as cairo

rng_master = np.random.default_rng

def fbm(h, w, seed, octaves=6, base=3):
    """smooth value-noise in [0,1] (sum of upscaled random grids)"""
    r = rng_master(seed)
    acc = np.zeros((h, w), np.float32); amp = 1.0; tot = 0.0
    for o in range(octaves):
        gh, gw = max(2, int(base * 2 ** o * h / max(h, w)) + 2), max(2, int(base * 2 ** o * w / max(h, w)) + 2)
        g = r.random((gh, gw)).astype(np.float32)
        acc += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); tot += amp; amp *= 0.55
    acc /= tot
    acc -= acc.min(); acc /= max(1e-6, acc.max())
    return acc

def bez(p0, p1, p2, n=600):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1) + t ** 2 * np.array(p2)

def base_field(W, H, arc, seed):
    """the smooth part (gradient, faint glows, the Milky Way haze) at a working size; returns float32 RGB 0..255 and the band mask"""
    # vertical gradient sampled from the door's sky: very dark at the top, a little lighter towards the bottom
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    top = np.array([0, 6, 21], np.float32); mid = np.array([1, 14, 33], np.float32); bot = np.array([3, 24, 44], np.float32)
    k = np.clip(y / 0.6, 0, 1)[..., None]; k2 = np.clip((y - 0.6) / 0.4, 0, 1)[..., None]
    img = (top * (1 - k) + mid * k) * (1 - k2) + bot * k2
    img = np.broadcast_to(img, (H, W, 3)).copy()
    # large faint glows (blue, a touch of violet) so the sky is not flat
    n = fbm(H, W, seed + 1, octaves=4, base=2)
    img += (n[..., None] - 0.5) * np.array([2, 6, 12], np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    for (cx, cy, rx, ry, col, a) in [(0.78, 0.30, 0.45, 0.40, (40, 70, 140), 0.10), (0.20, 0.75, 0.40, 0.35, (60, 50, 120), 0.07)]:
        d = ((xx / W - cx) / rx) ** 2 + ((yy / H - cy) / ry) ** 2
        img += np.exp(-d * 2.2)[..., None] * np.array(col, np.float32) * a
    # the Milky Way: a soft arc of haze with grain and dark dust lanes
    pts = bez(*[(p[0] * W, p[1] * H) for p in arc['pts']])
    mask = np.zeros((H, W), np.uint8)
    cv2.polylines(mask, [pts.astype(np.int32)], False, 255, 1, cv2.LINE_8)
    dist = cv2.distanceTransform(255 - mask, cv2.DIST_L2, 5).astype(np.float32)
    sig = arc['w'] * min(W, H) * (0.7 + 0.6 * fbm(H, W, seed + 2, octaves=3, base=2))
    band = np.exp(-(dist / sig) ** 2)
    grain = fbm(H, W, seed + 3, octaves=8, base=26)            # fine mottling, like unresolved stars
    clumps = fbm(H, W, seed + 6, octaves=6, base=9)
    lanes = fbm(H, W, seed + 4, octaves=6, base=6)
    ridge = 1 - np.abs(2 * lanes - 1)                           # thin filaments
    core = np.exp(-(dist / (sig * 0.55)) ** 2)
    dust = np.clip((ridge - 0.72) / 0.2, 0, 1) * core           # dark rifts along the middle of the band
    along = np.clip(0.35 + 0.9 * fbm(H, W, seed + 5, octaves=2, base=1.2) ** 1.2, 0, 1)   # brighter and fainter stretches
    haze = band * along * (0.2 + 0.8 * clumps ** 1.8) * (0.4 + 0.6 * grain ** 2.2) * (1 - 0.85 * dust)
    wide = np.exp(-(dist / (sig * 2.4)) ** 2) * along
    img += wide[..., None] * np.array([10, 18, 34], np.float32) * arc['a']   # a soft glow around the band
    img += haze[..., None] * np.array([70, 92, 132], np.float32) * arc['a']
    img += (core * along * (1 - dust) * grain ** 3)[..., None] * np.array([46, 52, 66], np.float32) * arc['a']
    band = band * along * (1 - 0.85 * dust)
    return img, band

def stars_list(W1, H1, band1, seed, arc=None):
    """stars in 1x pixels: (x, y, r, alpha, kind); kind 0 white, 1 bluish, 2 glowing blue"""
    r = rng_master(seed)
    area = W1 * H1 / 1e6
    S = []
    n_tiny, n_small, n_mid, n_big = int(1450 * area), int(230 * area), int(24 * area), int(6 * area)
    for (n, rr, aa) in [(n_tiny, (0.32, 0.55), (0.4, 0.95)), (n_small, (0.5, 0.8), (0.55, 0.95)), (n_mid, (0.8, 1.1), (0.8, 1.0)), (n_big, (1.1, 1.5), (0.95, 1.0))]:
        for _ in range(n):
            x, y = r.random() * W1, r.random() * H1
            kind = 2 if rr[0] >= 0.8 and r.random() < 0.7 else (1 if r.random() < 0.3 else 0)
            S.append((x, y, r.uniform(*rr), r.uniform(*aa), kind))
    if arc:
        pts = bez(*[(p[0] * W1, p[1] * H1) for p in arc['pts']])
        for t, rr in [(0.42, 1.55), (0.68, 1.3)]:
            x, y = pts[int(t * (len(pts) - 1))]
            if 0 < x < W1 and 0 < y < H1: S.append((float(x) + 6, float(y) - 4, rr, 1.0, 2))
    # a dusting of faint stars that crowd into the Milky Way
    bh, bw = band1.shape
    tries = int(42000 * area)
    for _ in range(tries):
        x, y = r.random() * W1, r.random() * H1
        b = band1[min(bh - 1, int(y * bh / H1)), min(bw - 1, int(x * bw / W1))]
        if r.random() < b * b * 0.9:
            S.append((x, y, r.uniform(0.18, 0.36), r.uniform(0.12, 0.45), 1 if r.random() < 0.55 else 0))
    return S

def draw_stars(W, H, S, s):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(surf); c.set_operator(cairo.OPERATOR_ADD)
    for (x, y, r, a, kind) in S:
        X, Y, R = x * s, y * s, max(0.35, r * s)
        col = (1, 1, 1) if kind == 0 else ((0.80, 0.88, 1.0) if kind == 1 else (0.62, 0.80, 1.0))
        if kind == 2 or r >= 0.8:
            G = R * (6.5 if kind == 2 else 3.6)
            g = cairo.RadialGradient(X, Y, 0, X, Y, G)
            gc = (0.42, 0.66, 1.0) if kind == 2 else col
            g.add_color_stop_rgba(0, gc[0], gc[1], gc[2], 0.42 * a)
            g.add_color_stop_rgba(0.35, gc[0], gc[1], gc[2], 0.12 * a)
            g.add_color_stop_rgba(1, gc[0], gc[1], gc[2], 0)
            c.set_source(g); c.arc(X, Y, G, 0, 2 * math.pi); c.fill()
        c.set_source_rgba(col[0], col[1], col[2], a)
        c.arc(X, Y, R, 0, 2 * math.pi); c.fill()
    buf = np.frombuffer(surf.get_data(), np.uint8).reshape(H, W, 4)
    return buf[..., [2, 1, 0]].copy()   # BGRA -> RGB (premultiplied, drawn on black)

def build(W1, H1, scales, arc, seed, out_prefix, q=84):
    work_w, work_h = W1, H1                  # the haze is made at 1x and enlarged (its grain is soft)
    base, band = base_field(work_w, work_h, arc, seed)
    S = stars_list(W1, H1, band, seed + 9, arc)
    sizes = {}
    for s in scales:
        W, H = W1 * s, H1 * s
        b = cv2.resize(base, (W, H), interpolation=cv2.INTER_CUBIC)
        b += rng_master(seed + 20 + s).random((H, W, 1), dtype=np.float32) - 0.5     # dither: no banding in the dark gradient
        b = np.clip(b, 0, 255).astype(np.uint8)
        st = draw_stars(W, H, S, s)
        img = cv2.add(b, st)
        path = f'{out_prefix}-{s}x.webp'
        ok = cv2.imwrite(path, cv2.cvtColor(img, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, q])
        import os; sizes[f'cosmos-{s}x'] = os.path.getsize(path)
        print(path, (W, H), sizes[f'cosmos-{s}x'], flush=True)
    return sizes

if __name__ == '__main__':
    which = sys.argv[1]; out = sys.argv[2]
    if which == 'desk':   # laptop set: 1672 x 941 at 1x; the arc rises over the top like the one above the door
        print(json.dumps(build(1672, 941, [1, 2, 3], {'pts': [(0.10, -0.10), (0.52, 0.10), (1.08, 0.60)], 'w': 0.05, 'a': 1.1}, 7, out + '/cosmos')))
    else:                 # phone set: 941 x 1672 at 1x; the arc crosses the upper part, clear of the title
        print(json.dumps(build(941, 1672, [1, 2], {'pts': [(0.02, -0.05), (0.55, 0.06), (1.14, 0.32)], 'w': 0.05, 'a': 1.1}, 11, out + '/cosmos')))
