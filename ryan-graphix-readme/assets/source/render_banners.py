"""
Renders the animated header and footer used in README.md.

    pip install pillow numpy
    python render_banners.py

Outputs ../header.webp and ../footer.webp (seamless loops).
Fonts: Space Grotesk and JetBrains Mono (SIL Open Font License), in ./fonts.
"""
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
FONT_DIR = os.path.join(HERE, "fonts")

BG = (8, 8, 11)
ACCENT = (124, 108, 255)
WHITE = (242, 242, 246)
MUTED = (150, 150, 166)
DIM = (96, 96, 110)
FRAME_MS = 50


# ---------------------------------------------------------------- helpers
def font(name, size, weight):
    f = ImageFont.truetype(os.path.join(FONT_DIR, name), size)
    f.set_variation_by_axes([weight])
    return f


def spaced(draw, xy, text, fnt, fill, spacing=0.0):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + spacing
    return x


def spaced_width(draw, text, fnt, spacing=0.0):
    return sum(draw.textlength(c, font=fnt) + spacing for c in text) - spacing


def rounded_mask(W, H, r):
    k = 4
    m = Image.new("L", (W * k, H * k), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, W * k - 1, H * k - 1), r * k, fill=255)
    return m.resize((W, H), Image.LANCZOS)


def make_bg(W, H, glow, glow_rx=420, glow_ry=260, dots=True):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    bg = np.zeros((H, W, 3), np.float32) + np.array(BG, np.float32)
    cx, cy = glow
    d2 = ((xx - cx) / glow_rx) ** 2 + ((yy - cy) / glow_ry) ** 2
    bg += np.exp(-d2 * 1.5)[..., None] * np.array([34, 26, 92], np.float32) * 0.6
    if dots:
        pts = ((xx % 24) < 2) & ((yy % 24) < 2)
        fade = np.exp(-(((xx - cx) / 560) ** 2 + ((yy - cy) / 320) ** 2))
        bg += (pts * fade)[..., None] * 255.0 * 0.12
    vig = 1 - 0.35 * (((xx - W / 2) / (W / 2)) ** 2) ** 1.5
    bg *= vig[..., None]
    return Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), "RGB").convert("RGBA")


def draw_border(img, mask):
    W, H = img.size
    k = 4
    b = Image.new("L", (W * k, H * k), 0)
    d = ImageDraw.Draw(b)
    d.rounded_rectangle((0, 0, W * k - 1, H * k - 1), 20 * k, outline=255, width=k)
    b = b.resize((W, H), Image.LANCZOS).point(lambda v: int(v * 0.10))
    white = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    white.putalpha(b)
    img.alpha_composite(white)


def save_webp(frames, path, quality=82):
    frames[0].save(
        path, save_all=True, append_images=frames[1:], duration=FRAME_MS,
        loop=0, quality=quality, method=5, lossless=False,
    )
    print(path, round(os.path.getsize(path) / 1e6, 2), "MB", len(frames), "frames")


def ramp(l):
    stops = [0.0, 0.35, 0.7, 1.0]
    cols = [(8, 8, 12), (46, 46, 62), (142, 142, 166), (238, 238, 248)]
    return np.stack([np.interp(l, stops, [c[i] for c in cols]) for i in range(3)], -1)


# ----------------------------------------------------------------- header
def build_knot():
    N, M, R = 560, 40, 0.36
    t = np.linspace(0, 2 * np.pi, N, endpoint=False)
    r = np.cos(3 * t) + 2
    P = np.stack([r * np.cos(2 * t), r * np.sin(2 * t), -np.sin(3 * t)], 1)
    P1 = np.roll(P, -1, 0) - np.roll(P, 1, 0)
    P2 = np.roll(P, -1, 0) - 2 * P + np.roll(P, 1, 0)
    T = P1 / np.linalg.norm(P1, axis=1, keepdims=True)
    B = np.cross(T, P2)
    B /= np.linalg.norm(B, axis=1, keepdims=True)
    Nn = np.cross(B, T)
    phi = np.linspace(0, 2 * np.pi, M, endpoint=False)
    nrm = np.cos(phi)[None, :, None] * Nn[:, None, :] + np.sin(phi)[None, :, None] * B[:, None, :]
    V = P[:, None, :] + R * nrm
    return V.reshape(-1, 3), nrm.reshape(-1, 3), N, M


def rot(ax, a):
    c, s = math.cos(a), math.sin(a)
    if ax == "x":
        return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if ax == "y":
        return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def render_knot(V, Nrm, N, M, k, F, W, H, cx, cy, SS=2):
    ph = 2 * math.pi * k / F
    Rm = rot("y", ph) @ rot("x", 0.42 + 0.10 * math.sin(ph)) @ rot("z", 0.30)
    Vr = V @ Rm.T
    nr = Nrm @ Rm.T
    D, s = 16.0, 50.0 * SS
    pf = D / (D - Vr[:, 2])
    sx = cx * SS + s * Vr[:, 0] * pf
    sy = cy * SS - s * Vr[:, 1] * pf

    L1 = np.array([-0.45, 0.65, 0.62]); L1 /= np.linalg.norm(L1)
    L2 = np.array([0.85, -0.25, 0.30]); L2 /= np.linalg.norm(L2)
    Vv = np.array([0, 0, 1.0])
    Hh = L1 + Vv; Hh /= np.linalg.norm(Hh)
    nz = np.clip(nr[:, 2], 0, 1)
    diff = np.clip(nr @ L1, 0, 1)
    spec = np.clip(nr @ Hh, 0, 1) ** 90
    fres = (1 - nz) ** 3
    ry = 2 * nr[:, 2] * nr[:, 1]
    env = 0.5 + 0.5 * np.sin(ry * 4.6 + 1.0)
    lum = 0.03 + 0.46 * diff ** 1.1 + 0.20 * env * (0.35 + 0.65 * np.sqrt(nz))
    col = (
        ramp(np.clip(lum, 0, 1))
        + spec[:, None] * 255 * 0.85
        + fres[:, None] * np.array(ACCENT) * 0.80
        + (np.clip(nr @ L2, 0, 1) ** 2)[:, None] * np.array(ACCENT) * 0.55
    )
    col = np.clip(col, 0, 255)

    i0 = np.arange(N)[:, None]; j0 = np.arange(M)[None, :]
    i1 = (i0 + 1) % N; j1 = (j0 + 1) % M
    idx = np.stack([i0 * M + j0 + 0 * j0, i1 * M + j0, i1 * M + j1, i0 * M + j1 + 0 * i0], -1)
    idx = np.broadcast_to(idx, (N, M, 4)).reshape(-1, 4)
    fz = Vr[:, 2][idx].mean(1)
    fnz = nr[:, 2][idx].mean(1)
    fcol = col[idx].mean(1).astype(np.uint8)
    vis = np.where(fnz > -0.12)[0]
    order = vis[np.argsort(fz[vis])]

    layer = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for q in order:
        a = idx[q]
        c = tuple(int(v) for v in fcol[q]) + (255,)
        d.polygon([sx[a[0]], sy[a[0]], sx[a[1]], sy[a[1]], sx[a[2]], sy[a[2]], sx[a[3]], sy[a[3]]],
                  fill=c, outline=c)
    return layer.resize((W, H), Image.LANCZOS)


def header(F=120, W=1200, H=380):
    cx, cy = 905, 190
    bg = make_bg(W, H, (cx, cy))
    S = 2
    txt = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(txt)
    x0 = 72 * S
    # label
    d.rectangle((x0, 64 * S, x0 + 8 * S, 72 * S), fill=ACCENT)
    spaced(d, (x0 + 22 * S, 58 * S), "PORTFOLIO", font("JetBrainsMono.ttf", 15 * S, 500), MUTED, 5 * S)
    # title
    d.text((x0 - 3 * S, 92 * S), "Ryan Graphix", font=font("SpaceGrotesk.ttf", 80 * S, 700), fill=WHITE)
    d.text((x0 - 3 * S, 168 * S), "Designz", font=font("SpaceGrotesk.ttf", 80 * S, 300), fill=(176, 166, 255))
    # subtitle + stack
    d.text((x0, 284 * S), "Syed Reyyan Abbas Rizvi", font=font("SpaceGrotesk.ttf", 22 * S, 500), fill=MUTED)
    spaced(d, (x0, 330 * S), "REACT  /  TYPESCRIPT  /  VITE  /  TAILWIND  /  FRAMER MOTION",
           font("JetBrainsMono.ttf", 12 * S, 500), DIM, 2 * S)
    txt = txt.resize((W, H), Image.LANCZOS)
    bg.alpha_composite(txt)

    mask = rounded_mask(W, H, 20)
    V, Nrm, N, M = build_knot()
    rng = np.random.default_rng(7)
    parts = [(rng.uniform(680, W - 30), rng.uniform(0, H), rng.uniform(0.8, 1.8), rng.choice([1, 2]),
              rng.uniform(40, 150)) for _ in range(46)]

    frames = []
    for k in range(F):
        obj = render_knot(V, Nrm, N, M, k, F, W, H, cx, cy)
        halo = obj.split()[3].filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(v * 0.30))
        glow = Image.new("RGBA", (W, H), ACCENT + (0,))
        glow.putalpha(halo)
        fr = bg.copy()
        fr.alpha_composite(glow)
        fr.alpha_composite(obj)
        pl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        pd = ImageDraw.Draw(pl)
        for (px, py, r, sp, al) in parts:
            y = (py - sp * H * k / F) % H
            edge = min(y, H - y) / 40
            a = int(al * min(1, edge))
            pd.ellipse((px - r, y - r, px + r, y + r), fill=(200, 195, 255, a))
        fr.alpha_composite(pl)
        draw_border(fr, mask)
        fr.putalpha(mask)
        frames.append(fr)
    return frames


# ----------------------------------------------------------------- footer
def footer(F=96, W=1200, H=250):
    bg = make_bg(W, H, (600, 250), glow_rx=620, glow_ry=170, dots=False)
    S = 2
    txt = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(txt)
    x0 = 72 * S
    spaced(d, (x0, 40 * S), "DESIGNED & BUILT BY", font("JetBrainsMono.ttf", 12 * S, 500), DIM, 4 * S)
    d.text((x0 - S, 62 * S), "Syed Reyyan Abbas Rizvi", font=font("SpaceGrotesk.ttf", 30 * S, 600), fill=WHITE)
    f = font("JetBrainsMono.ttf", 15 * S, 500)
    t = "ryangraphix.vercel.app"
    w = spaced_width(d, t, f, 1 * S)
    spaced(d, (W * S - 72 * S - w, 74 * S), t, f, (176, 166, 255), 1 * S)
    txt = txt.resize((W, H), Image.LANCZOS)
    bg.alpha_composite(txt)

    mask = rounded_mask(W, H, 20)
    SS, hy, fl, camH, cxs = 2, 118, 300.0, 1.0, W / 2
    zs = 2.2 * (14 / 2.2) ** np.linspace(0, 1, 26)
    xs = np.linspace(-34, 34, 170)
    zc = 2.2 * (14 / 2.2) ** np.linspace(0, 1, 44)
    xc = np.linspace(-34, 34, 49)

    def height(x, z, ph):
        return 0.26 * np.sin(0.55 * x + ph - 0.55 * z) + 0.15 * np.sin(1.1 * x - 2 * ph + 0.4 * z)

    frames = []
    for k in range(F):
        ph = 2 * math.pi * k / F
        layer = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)

        def seg(P, Z, base_a, wd):
            sx = (cxs + P[0] * fl / Z) * SS
            sy = (hy + (camH - P[1]) * fl / Z) * SS
            near = 1 - (Z - 2.2) / (14 - 2.2)
            for i in range(len(sx) - 1):
                ef = max(0.0, 1 - abs((sx[i] / SS - cxs) / 640)) ** 0.7
                a = base_a * (0.12 + 0.88 * near[i]) * ef
                if a < 2:
                    continue
                c = tuple(int(ACCENT[j] + (215 - ACCENT[j]) * near[i] * 0.45) for j in range(3)) + (int(a),)
                d.line((sx[i], sy[i], sx[i + 1], sy[i + 1]), fill=c, width=wd)

        for z in zs[::-1]:
            Z = np.full_like(xs, z)
            seg((xs, height(xs, z, ph)), Z, 215, 2)
        for x in xc:
            X = np.full_like(zc, x)
            seg((X, height(X, zc, ph)), zc, 120, 2)

        lines = layer.resize((W, H), Image.LANCZOS)
        halo = lines.filter(ImageFilter.GaussianBlur(5))
        fr = bg.copy()
        fr.alpha_composite(halo)
        fr.alpha_composite(lines)
        draw_border(fr, mask)
        fr.putalpha(mask)
        frames.append(fr)
    return frames


if __name__ == "__main__":
    save_webp(header(), os.path.join(OUT, "header.webp"))
    save_webp(footer(), os.path.join(OUT, "footer.webp"))
