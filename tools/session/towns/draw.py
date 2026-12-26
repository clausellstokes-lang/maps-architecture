"""Draws whole towns for a reader who looks for what is odd.

  python3 draw.py <raw folder> <out folder> <town> [<town> ...]                   one picture a town, 1400 px: the whole map to its edge
  python3 draw.py --near <raw folder> <out folder> <town> [<town> ...]            the same, but the town alone with the ground round it (<town>-near.png)
  python3 draw.py --crop <raw folder> <out.png> <town> <x m> <y m> <half width m>  a piece at a larger scale, with the same coordinates

Walls red, main gates red dots, main roads dark, other streets thin, water blue, quarters by outline, the market square yellow, blocks where a town is laid to S8.
The figures along the edges are metres from the market, east and north. A name is that of a line in the raw folder.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFont
from geom import Town, areas, read

SIDE, K = 1400, 2                       # the picture's width; drawn twice as large and scaled down
LEFT, TOP, RIGHT, FOOT = 62, 40, 18, 74
GROUND, TOWNS, BLOCK, WATER = (236, 238, 222), (250, 247, 240), (226, 208, 176), (158, 196, 224)
QUARTER, STREET, MAIN, WALL, SQUARE, GRID, EDGE = (228, 188, 124), (120, 112, 104), (50, 46, 44), (190, 36, 36), (246, 206, 70), (205, 206, 196), (60, 60, 60)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'


def font(n, bold=False):
    try:
        return ImageFont.truetype(FONT % ('-Bold' if bold else ''), n * K)
    except OSError:
        return ImageFont.load_default(n * K)


def nice(span, most):
    """The least step of 1, 2 or 5 times a power of ten that needs no more than `most` steps."""
    e = 10 ** math.floor(math.log10(span / most))
    return next(e * m for m in (1, 2, 5, 10) if span / (e * m) <= most)


def draw(t, cx, cy, half, out, note=''):
    P = SIDE - LEFT - RIGHT              # the map's side in pixels of the picture
    im = Image.new('RGB', (P * K, P * K), GROUND)
    d = ImageDraw.Draw(im)
    s = P * K / (2 * half)
    U = lambda p: ((p[0] - cx + half) * s, (cy + half - p[1]) * s)
    per = K / s                          # metres of one pixel of the picture
    # Lines grow with the scale, within bounds that keep a whole town readable.
    wide = lambda metres, least, most: max(1, round(K * min(most, max(least, metres / per))))
    seen = lambda b: b[0] < cx + half and b[2] > cx - half and b[1] < cy + half and b[3] > cy - half

    def fill(g, col):
        for p in areas(g):
            if seen(p.bounds):
                if p.interiors:
                    m = Image.new('1', im.size)
                    e = ImageDraw.Draw(m)
                    e.polygon([U(q) for q in p.exterior.coords], fill=1)
                    for h in p.interiors:
                        e.polygon([U(q) for q in h.coords], fill=0)
                    im.paste(col, mask=m)
                else:
                    d.polygon([U(q) for q in p.exterior.coords], fill=col)

    def line(pts, col, w, close=False):
        pts = [U(q) for q in pts]
        d.line(pts + (pts[:2] if close else []), fill=col, width=w, joint='curve')

    for o in t.outline:
        if o is not None:
            fill(o, TOWNS)
    for _, g in t.quarters or []:
        fill(g, TOWNS)
    for b in (t.d.get('s8') or {}).get('blocks', []):
        k = [t.m(p) for p in b['kerb']]
        if len(k) > 2:
            d.polygon([U(q) for q in k], fill=BLOCK)
    fill(t.water, WATER)
    step = nice(2 * half, 12)
    ticks = lambda c: [k * step for k in range(math.ceil((c - half) / step), math.floor((c + half) / step) + 1)]
    for v in ticks(cx):
        d.line((U((v, cy - half)), U((v, cy + half))), fill=GRID, width=1)
    for v in ticks(cy):
        d.line((U((cx - half, v)), U((cx + half, v))), fill=GRID, width=1)
    for _, g in t.quarters or []:
        for p in areas(g):
            for r in (p.exterior, *p.interiors):
                # Wider than the streets and main roads that lie on it, so that it shows on both sides of them.
                line(r.coords, QUARTER, wide(14, 3.8, 11))
    if t.box:
        x0, y0, x1, y1 = t.box
        line([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], EDGE, 2 * K, True)
    if t.plaza is not None:
        fill(t.plaza, SQUARE)
        line(t.plaza.exterior.coords, EDGE, K)
    by = lambda ways: (w for w in ways if seen(w.line.bounds))
    for w in by(t.sides):
        line(w.pts, STREET, wide(w.width or 6, 0.8, 5))
    for w in by(t.mains):
        line(w.pts, MAIN, wide(w.width or 12, 2.2, 8))
    for w in t.walls:
        line(w.ring, WALL, wide(6, 2.6, 6), True)
    z = K * min(11, max(5, 9 / per))
    for w in t.walls:
        for g in w.gates:
            x, y = U(g)
            d.ellipse((x - z, y - z, x + z, y + z), fill=WALL, outline='white', width=K)
    page = Image.new('RGB', (SIDE * K, (TOP + P + FOOT) * K), 'white')
    page.paste(im, (LEFT * K, TOP * K))
    d = ImageDraw.Draw(page)
    X, Y, S = LEFT * K, TOP * K, P * K
    d.rectangle((X, Y, X + S, Y + S), outline=EDGE, width=K)
    d.text((X, 8 * K), t.name, fill='black', font=font(17, True))
    d.text((X + S, 11 * K), note + 'metres from the market, east and north', fill=EDGE, font=font(13), anchor='ra')
    for v in ticks(cx):
        x = X + U((v, cy))[0]
        d.line((x, Y + S, x, Y + S + 6 * K), fill=EDGE, width=K)
        d.text((x, Y + S + 8 * K), f'{v:g}', fill='black', font=font(13), anchor='ma')
    for v in ticks(cy):
        y = Y + U((cx, v))[1]
        d.line((X - 6 * K, y, X, y), fill=EDGE, width=K)
        d.text((X - 9 * K, y), f'{v:g}', fill='black', font=font(13), anchor='rm')
    # The scale bar and the key, under the map.
    y = Y + S + 50 * K
    bar = nice(2 * half, 6)
    x = X + S - bar * s
    d.line((x, y, X + S, y), fill='black', width=4 * K)
    d.text((x - 8 * K, y), f'{bar:g} m', fill='black', font=font(14, True), anchor='rm')
    x = X
    box = lambda col, edge: lambda x: d.rectangle((x, y - 8 * K, x + 28 * K, y + 8 * K), fill=col, outline=edge, width=K)
    rule = lambda col, w: lambda x: d.line((x, y, x + 28 * K, y), fill=col, width=w)
    key = [('wall, gate', lambda x: (rule(WALL, 4 * K)(x), d.ellipse((x + 8 * K, y - 6 * K, x + 20 * K, y + 6 * K), fill=WALL, outline='white', width=K))), ('main road', rule(MAIN, 3 * K)),
           ('street', rule(STREET, K)), ('water', box(WATER, WATER)), ('quarter', box(TOWNS, QUARTER)), ('market square', box(SQUARE, EDGE))]
    if t.d.get('s8'):
        key.append(('block', box(BLOCK, BLOCK)))
    if t.box and not (cx - half > t.box[0] and cx + half < t.box[2] and cy - half > t.box[1] and cy + half < t.box[3]):
        key.append(("map's edge", rule(EDGE, 2 * K)))
    for text, f in key:
        f(x)
        d.text((x + 34 * K, y), text, fill='black', font=font(13), anchor='lm')
        x += 34 * K + d.textlength(text, font=font(13)) + 16 * K
    page.resize((SIDE, TOP + P + FOOT), Image.LANCZOS).save(out)
    print(out)


def load(raw, name):
    p = os.path.join(raw, name + '.jsonl')
    if not os.path.exists(p):
        sys.exit(f'no line {p}')
    d = read(p)
    if not d or not d.get('walls'):
        sys.exit(f'{name} has no map: {(d or {}).get("log") or (d or {}).get("thrown")}')
    return Town(d, name)


def view(t, whole):
    """The middle and half width of the picture: the town with 150 m round it (or a tenth of its size), or the whole map."""
    if whole:
        b = t.box
        return (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, max(b[2] - b[0], b[3] - b[1]) / 2 * 1.01
    bs = [g.bounds for g in [w.area for w in t.walls] + [g for _, g in t.quarters or []] + [o for o in t.outline if o is not None] if not g.is_empty]
    x0, y0, x1, y1 = min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)
    h = max(x1 - x0, y1 - y0) / 2
    return (x0 + x1) / 2, (y0 + y1) / 2, h + max(0.1 * h, min(150, 0.3 * h))


def main(a):
    if len(a) == 7 and a[0] == '--crop':
        draw(load(a[1], a[3]), float(a[4]), float(a[5]), float(a[6]), a[2])
    elif len(a) > 2 and a[0] != '--crop':
        near = a[0] == '--near'
        raw, out, *names = a[near:]
        os.makedirs(out, exist_ok=True)
        for n in names:
            t = load(raw, n)
            draw(t, *view(t, not near), os.path.join(out, n + ('-near' if near else '') + '.png'))
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
