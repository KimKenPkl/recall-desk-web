"""Render the original Mực mascot from shaded 3D ellipsoids (NumPy + Pillow)."""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PURPLE, LILAC, DARK = (125, 112, 246), (173, 162, 255), (47, 41, 104)
WHITE, INK = (242, 237, 255), (31, 24, 65)


def render(avatar):
    size = 640
    span = 2.18 if avatar else 3.15
    cy = .69 if avatar else .18
    axis = (np.arange(size) + .5) / size * span - span / 2
    x, y = np.meshgrid(axis, cy - axis)
    out = np.zeros((size, size, 4), dtype=np.uint8)
    depth = np.full(x.shape, -np.inf)

    def ellipsoid(center, radius, color, tilt=0, gloss=.22):
        cx, cy, cz = center
        rx, ry, rz = radius
        c, s = np.cos(tilt), np.sin(tilt)
        u, v = (c*(x-cx)+s*(y-cy))/rx, (-s*(x-cx)+c*(y-cy))/ry
        w = np.sqrt(np.maximum(0, 1-u*u-v*v))
        z = cz + rz*w
        visible = (u*u+v*v <= 1) & (z > depth)
        depth[visible] = z[visible]
        nu, nv = u[visible]/rx, v[visible]/ry
        n = np.array([c*nu-s*nv, s*nu+c*nv, w[visible]/rz])
        n /= np.linalg.norm(n, axis=0)
        light = np.array([-.44,.62,.65])
        light /= np.linalg.norm(light)
        half = light + np.array([0,0,1])
        half /= np.linalg.norm(half)
        lambert = np.maximum(0, light @ n)
        spec = np.maximum(0, half @ n) ** 25
        rim = (1-n[2])**2
        rgb = np.array(color)[:, None]*(.52+.48*lambert) + 255*gloss*spec + np.array([23,19,46])[:,None]*rim
        out[visible,:3] = np.clip(rgb.T,0,255).astype(np.uint8)
        out[visible,3] = 255

    if not avatar:
        for i in range(29):
            t = i/28
            a = t*3.9
            r = .17 - .095*t
            ellipsoid((.38+.62*np.sin(a/2),-.70+.68*t-.21*np.sin(a),-.13),(r,r,r),PURPLE)
        ellipsoid((0,-.58,0),(.54,.58,.41),PURPLE)
        ellipsoid((-.02,-.64,.30),(.35,.39,.17),LILAC)
        ellipsoid((-.40,-.57,.11),(.31,.115,.15),PURPLE,.65)
        ellipsoid((.46,-.61,.10),(.29,.115,.14),PURPLE,-.60)
        for side in (-1,1):
            ellipsoid((side*.35,-1.00,.14),(.24,.16,.25),PURPLE,side*.16)

    ellipsoid((-.44,.99,-.08),(.37,.39,.28),PURPLE,.2)
    ellipsoid((.43,1.02,-.08),(.38,.40,.29),PURPLE,-.2)
    ellipsoid((0,.53,0),(.94,.69,.54),PURPLE,-.055)
    ellipsoid((.02,.35,.32),(.72,.40,.33),LILAC,-.04)
    ellipsoid((.00,.67,.34),(.88,.13,.14),DARK)
    for side in (-1,1):
        cx = side*.37
        ellipsoid((cx,.69,.46),(.35,.33,.22),DARK,side*.11)
        ellipsoid((cx,.70,.55),(.284,.257,.188),WHITE,side*.11,.33)
        ellipsoid((cx+.035,.69,.70),(.116,.159,.09),INK,side*.05,.31)
        ellipsoid((cx+.009,.754,.782),(.035,.039,.018),WHITE)
        ellipsoid((side*.62,.337,.51),(.105,.058,.046),(225,158,245),side*-.16)
        ellipsoid((side*.09,.365,.635),(.036,.022,.022),DARK)
    for t in np.linspace(-1,1,19):
        ellipsoid((t*.195,.235+.061*t*t,.62-.026*t*t),(.022,.021,.021),DARK,gloss=.03)

    image = Image.fromarray(out)
    return image.resize((128 if avatar else 320,)*2, Image.Resampling.LANCZOS)


if __name__ == "__main__":
    head = render(True)
    head.save(ROOT / "muc-avatar.webp", quality=91, method=6)
    head.resize((64,64), Image.Resampling.LANCZOS).save(ROOT / "muc-icon.png", optimize=True)
    render(False).save(ROOT / "muc-3d.webp", quality=92, method=6)
