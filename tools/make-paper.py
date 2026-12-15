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


# Cream sheet: same creases, lit on warm paper. Shadows are stronger than highlights.
r = np.where(relief < 0, relief * 9.5, relief * 5.5)
cream = np.array([241, 234, 222])[None, None] + r[..., None] * np.array([0.95, 1.0, 1.1])
save(cream, "cream.webp", 80)
crimson = np.array([124, 17, 20])[None, None] + r[..., None] * np.array([1.9, 0.62, 0.62])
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


def torn_edge(name, shadow_dy, shadow_alpha, flip=False, W=2400, H=240):
    """One repeating strip. The sheet is BELOW the edge.
    *-mask: where the textured sheet shows.  *-rim: white torn fibres + soft shadow."""
    edge = (
        138
        + noise1d(W, 1.0, 2, 9) * 15   # slow wander of the tear
        + noise1d(W, 0.9, 10, 60) * 6  # tugs and nicks
        + noise1d(W, 0.7, 60, 360) * 1.1 # fibre-level roughness
    )
    # Width of the exposed white core: nearly nothing in places, wide in others.
    core = 9 + 11 * np.clip(noise1d(W, 0.8, 3, 26) * 0.6 + 0.5, 0, 2.2) + noise1d(W, 0.6, 40, 400) * 1.3
    core = np.clip(core, 3, None)
    y = np.arange(H)[:, None]
    fine = noise2d(H, W, 1.1) * 1.3 + noise2d(H, W, 3) * 1.5
    sheet = smooth(y - edge[None] + fine)
    outer = smooth(y - (edge - core)[None] + noise2d(H, W, 1.0) * 1.8 + noise2d(H, W, 3.2) * 1.7)

    m = np.zeros((H, W, 4), np.uint8)
    m[..., 3] = sheet * 255
    if flip:  # bottom edge of a sheet: same tear, upside down
        m = m[::-1]
    Image.fromarray(m, "RGBA").save(OUT + name + "-mask.webp", lossless=True, method=6)

    sh = np.roll(outer, shadow_dy, axis=0)
    if shadow_dy > 0:
        sh[:shadow_dy] = 0
    soft = np.stack([gaussian_filter(sh, s, mode=("nearest", "wrap")) for s in (5, 17)])
    shadow = np.clip(soft[0] * 0.45 + soft[1] * 0.55, 0, 1) * shadow_alpha
    fibre = 246 + noise2d(H, W, 0.8) * 4 + noise2d(H, W, 2.4) * 4
    # The core darkens slightly where it dips under the printed surface.
    fibre -= 30 * np.exp(-np.clip(edge[None] - y, 0, None) / 2.2)
    a = outer + shadow * (1 - outer)
    rgb = fibre[..., None] * np.array([1.0, 0.985, 0.955]) * outer[..., None]
    rgb += np.array([26, 3, 4]) * (shadow * (1 - outer))[..., None]
    rgb /= np.maximum(a, 1e-4)[..., None]
    rim = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)
    if flip:
        rim = rim[::-1]
    Image.fromarray(rim, "RGBA").save(OUT + name + "-rim.webp", quality=82, method=6)


torn_edge("top", -8, 0.45)
torn_edge("bottom", -14, 0.6, flip=True)
