"""Makes the paper textures and torn edges in public/paper (run: python tools/make-paper.py)."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d

SRC = "tools/paper-source.jpg"
OUT = "public/paper/"
rng = np.random.default_rng(26)


def seamless(a, m=150):
    """Cross-fade opposite edges so the texture repeats without a visible join."""
    h, w = a.shape[:2]
    t = np.linspace(0, 1, m)
    t = t * t * (3 - 2 * t)
    x = a[:, : w - m].copy()
    x[:, :m] = a[:, :m] * t[None, :, None] + a[:, w - m :] * (1 - t[None, :, None])
    y = x[: h - m].copy()
    y[:m] = x[:m] * t[:, None, None] + x[h - m :] * (1 - t[:, None, None])
    return y


photo = seamless(np.asarray(Image.open(SRC).convert("RGB")).astype(float))
lum = photo.mean(axis=2)
# Remove the broad light/dark drift, keep the creases.
flat = lum - gaussian_filter(lum, 170, mode="wrap")
relief = flat / flat.std()


def save(a, name, q):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(OUT + name, quality=q, method=6)


def fibres(h, w):
    """Fine pressed-paper grain: mostly sideways strands plus a little speckle."""
    n = gaussian_filter(rng.standard_normal((h, w)), (0.9, 7), mode="wrap")
    m = gaussian_filter(rng.standard_normal((h, w)), (2.5, 16), mode="wrap")
    g = gaussian_filter(rng.standard_normal((h, w)), 0.7, mode="wrap")
    return n / n.std() + m / m.std() + g / g.std() * 0.6


# Soft creases over pressed-paper grain, in the club's colours.
h, w = relief.shape
r = np.where(relief < 0, relief * 5.0, relief * 3.2) + fibres(h, w) * 1.5
cream = np.array([237, 221, 206])[None, None] + r[..., None] * np.array([0.95, 1.0, 1.05])
save(cream, "cream.webp", 80)
r = np.where(relief < 0, relief * 5.5, relief * 4.0) + fibres(h, w) * 1.2
crimson = np.array([122, 8, 14])[None, None] + r[..., None] * np.array([1.7, 0.45, 0.5])
save(crimson, "crimson.webp", 78)


def noise1d(w, beta, lo, hi):
    f = np.fft.rfftfreq(w, 1 / w)
    amp = np.zeros_like(f)
    k = (f >= lo) & (f <= hi)
    amp[k] = f[k] ** -beta
    s = np.fft.irfft(amp * np.exp(1j * rng.uniform(0, 2 * np.pi, f.size)), w)
    return s / s.std()


def noise2d(h, w, s):
    n = gaussian_filter(rng.standard_normal((h, w)), s, mode="wrap")
    return n / n.std()


def smooth(v, a=0.9):
    return np.clip(v / a + 0.5, 0, 1)


def torn_edge(name, flip=False, W=2400, H=340):
    """One repeating strip. The sheet is BELOW the edge.
    *-mask: where the textured sheet shows.  *-rim: the thick torn core + soft shadow."""
    edge = (
        196
        + noise1d(W, 0.5, 4, 9) * 27    # big rolling waves
        + noise1d(W, 1.0, 10, 50) * 7   # tugs and nicks
        + noise1d(W, 0.8, 50, 300) * 1.3
    )
    # Exposed core: a thick crumbly band, as in the club's posts.
    core = 25 + noise1d(W, 0.6, 5, 24) * 7 + noise1d(W, 0.7, 24, 160) * 2.6
    core = np.clip(core, 9, None)
    y = np.arange(H)[:, None]
    fine = noise2d(H, W, 1.2) * 0.9 + noise2d(H, W, 3.5) * 1.6
    sheet = smooth(y - edge[None] + fine, 1.3)
    outer = smooth(y - (edge - core)[None] + noise2d(H, W, 1.2) + noise2d(H, W, 4) * 2.0, 1.3)

    m = np.zeros((H, W, 4), np.uint8)
    m[..., 3] = sheet * 255
    if flip:  # bottom edge of a sheet: the same kind of tear, upside down
        m = m[::-1]
    Image.fromarray(m, "RGBA").save(OUT + name + "-mask.webp", lossless=True, method=6)

    # Lumpy pulp, lit from above so ridges catch light and dips go dark.
    bumps = noise2d(H, W, 2.2) + noise2d(H, W, 5) * 2.4 + noise2d(H, W, 11) * 3.0
    light = np.gradient(bumps, axis=0) * (1 if flip else -1) + np.gradient(bumps, axis=1) * 0.45
    light = np.clip(light / light.std(), -2.4, 2.4)
    tone = 236 + light * 11
    tone -= 34 * np.exp(-np.clip(edge[None] - y, 0, None) / 3.0)  # tucked under the surface
    pulp = tone[..., None] * np.array([1.0, 0.957, 0.91])

    sh = np.roll(outer, -12 if flip else -5, axis=0)
    soft = np.stack([gaussian_filter(sh, s, mode=("nearest", "wrap")) for s in (5, 16)])
    shadow = np.clip(soft[0] * 0.45 + soft[1] * 0.55, 0, 1) * 0.6
    a = outer + shadow * (1 - outer)
    rgb = pulp * outer[..., None] + np.array([24, 2, 4]) * (shadow * (1 - outer))[..., None]
    rgb /= np.maximum(a, 1e-4)[..., None]
    rim = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)
    if flip:
        rim = rim[::-1]
    Image.fromarray(rim, "RGBA").save(OUT + name + "-rim.webp", quality=80, method=6)


torn_edge("top")
torn_edge("bottom", flip=True)
