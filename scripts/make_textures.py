"""LOCKED LIBRARY — generates the channel paper, cork, blueprint, grain and stamp textures (fixed seed).
Re-run ONLY when the channel owner changes a texture; every episode must use the same files.

Run:  python3 tools/make_textures.py   (writes into public/tex/)
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'tex')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(20261207)


def noise(h, w, sigma):
    n = gaussian_filter(rng.standard_normal((h, w)), sigma, mode='wrap')
    return (n - n.mean()) / (n.std() + 1e-9)


def fibers(h, w, count, lmin, lmax, seed):
    r = np.random.default_rng(seed)
    img = Image.new('L', (w, h), 128)
    d = ImageDraw.Draw(img)
    for _ in range(count):
        x, y = r.uniform(0, w), r.uniform(0, h)
        a = r.uniform(0, np.pi)
        L = r.uniform(lmin, lmax)
        bend = r.uniform(-0.4, 0.4)
        v = int(128 + r.choice([-1, 1]) * r.uniform(10, 34))
        pts = []
        for k in range(6):
            u = k / 5
            aa = a + bend * (u - 0.5)
            pts.append((x + np.cos(aa) * L * u, y + np.sin(aa) * L * u))
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                d.line([(px + ox, py + oy) for px, py in pts], fill=v, width=1)
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    return (np.asarray(img, dtype=np.float32) - 128) / 128.0


def save_rgb(arr, name, q=90):
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    path = os.path.join(OUT, name)
    if name.endswith('.jpg'):
        Image.fromarray(arr).save(path, quality=q, subsampling=0)
    else:
        Image.fromarray(arr).save(path, optimize=True)
    print('wrote', name, arr.shape)


def paper(h, w, base, blotch=0.016, mid=0.018, speck=0.018, fib=0.06, seed=1):
    lum = (1 + blotch * noise(h, w, 90) + 0.6 * blotch * noise(h, w, 30)
           + mid * noise(h, w, 4) + speck * noise(h, w, 0.8)
           + fib * fibers(h, w, int(h * w / 900), 8, 55, seed))
    return np.stack([lum * c for c in base], -1)


H, W = 1350, 2400  # backgrounds are larger than the frame so the camera can move

# 1) cream paper, 2) charcoal paper, 3) kraft cardboard, 4) pale sky paper
save_rgb(paper(H, W, (241, 232, 214), seed=1), 'paper_cream.jpg')
save_rgb(paper(H, W, (38, 40, 47), blotch=0.03, mid=0.04, speck=0.05, fib=0.10, seed=2), 'paper_dark.jpg')
save_rgb(paper(H, W, (196, 152, 101), blotch=0.025, mid=0.03, speck=0.03, fib=0.09, seed=3), 'paper_kraft.jpg')
save_rgb(paper(H, W, (196, 223, 233), blotch=0.03, mid=0.015, speck=0.015, fib=0.05, seed=4), 'paper_sky.jpg')

# 5) wide charcoal desk for the panning collage (2 frames wide)
save_rgb(paper(1350, 4400, (44, 46, 54), blotch=0.03, mid=0.04, speck=0.05, fib=0.10, seed=5), 'paper_dark_wide.jpg')

# 6) cork board
g1 = noise(H, W, 1.1)
g2 = noise(H, W, 3.0)
cork = np.zeros((H, W, 3), np.float32)
base = np.array([182, 134, 86], np.float32)
dark = np.array([128, 86, 50], np.float32)
light = np.array([214, 170, 118], np.float32)
m_dark = np.clip((g1 - 0.6) * 1.8, 0, 1)[..., None]
m_light = np.clip((-g1 - 0.7) * 1.6, 0, 1)[..., None]
cork[:] = base * (1 + 0.06 * g2[..., None])
cork = cork * (1 - m_dark) + dark * m_dark
cork = cork * (1 - m_light) + light * m_light
pores = (noise(H, W, 0.7) > 2.6)[..., None]
cork = np.where(pores, cork * 0.55, cork)
save_rgb(cork, 'cork.jpg')

# 7) blueprint with grid
bp = paper(H, W, (34, 82, 128), blotch=0.05, mid=0.02, speck=0.02, fib=0.05, seed=6)
yy, xx = np.mgrid[0:H, 0:W]
minor = ((xx % 40) < 1.5) | ((yy % 40) < 1.5)
major = ((xx % 200) < 2.5) | ((yy % 200) < 2.5)
line_col = np.array([150, 196, 232], np.float32)
bp = np.where(minor[..., None], bp * 0.78 + line_col * 0.22, bp)
bp = np.where(major[..., None], bp * 0.6 + line_col * 0.4, bp)
save_rgb(bp, 'blueprint.jpg')

# 8) full-frame paper overlay (soft-light, gray centred) so every cut-out carries fibre texture
ov = 128 + 128 * (0.035 * noise(1080, 1920, 60) + 0.06 * noise(1080, 1920, 3)
                  + 0.05 * noise(1080, 1920, 0.7) + 0.22 * fibers(1080, 1920, 2600, 8, 60, 7))
save_rgb(np.stack([ov] * 3, -1), 'paper_overlay.jpg', q=88)

# 9) film grain frames (overlay blend, gray centred), half resolution
for i in range(6):
    gr = 128 + 30 * gaussian_filter(rng.standard_normal((540, 960)), 0.55)
    Image.fromarray(np.clip(gr, 0, 255).astype(np.uint8)).save(os.path.join(OUT, f'grain{i}.png'), optimize=True)
print('wrote grain0-5.png')

# 10) rubber-stamp ink mask (white = ink)
sh, sw = 600, 1400
ink = 0.78 + 0.25 * noise(sh, sw, 2.5) + 0.18 * noise(sh, sw, 0.8) + 0.25 * noise(sh, sw, 18)
holes = noise(sh, sw, 1.4) > 1.9
ink[holes] *= 0.15
ink = np.clip((ink - 0.35) * 2.6, 0, 1)
Image.fromarray((ink * 255).astype(np.uint8)).save(os.path.join(OUT, 'stamp_mask.png'), optimize=True)
print('wrote stamp_mask.png')
