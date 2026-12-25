from pathlib import Path
import random
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFilter
OUT = Path('public/sprites'); RAW = Path('raw-assets')
ROWS = [['player_olive','player_blue','pickup_shield','pickup_missile','pickup_bomb','pickup_repair'],
        ['alien_scout','alien_interceptor','alien_bomber','alien_ring'],
        ['alien_heavy_mech','alien_bio_heavy','tank_1','turret_1'],
        ['boss_mech','boss_alien','meteor_1','meteor_2','debris_1']]

def outside(white):
    """Area putih yang tersambung ke tepi."""
    lab, _ = ndimage.label(np.pad(white, 1, constant_values=True), np.ones((3,3)) * [[0,1,0],[1,1,1],[0,1,0]])
    return (lab == lab[0, 0])[1:-1, 1:-1]

def label(mask):
    return ndimage.label(mask)

src_img = Image.open(RAW/'spritesheet_airstrike.png').convert('RGBA')
data = np.array(src_img); rgb, A = data[...,:3], data[...,3]
transparent = A[0,0] == 0
if transparent:  # latar sudah transparan: pakai alpha asli
    solid = A > 40
else:
    low = rgb.min(axis=2)
    solid = ~outside(low >= 238)
    for _ in range(2):  # defringe: buang piksel terang di tepi
        edge = np.array(Image.fromarray((~solid).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(3))) > 0
        solid &= ~(edge & (low > 215))
    A = np.full(solid.shape, 255, np.uint8)
H, W = solid.shape
# proximity merge: dilasi pada versi 1/4
small = Image.fromarray(solid.astype(np.uint8)*255).resize((W//4, H//4), Image.BOX).point(lambda v: 255 if v else 0)
lab, n = label(np.array(small.filter(ImageFilter.MaxFilter(11))) > 0)
lab = np.array(Image.fromarray(lab).resize((W, H), Image.NEAREST))
boxes = []
for i in range(1, n+1):
    ys, xs = np.nonzero((lab == i) & solid)
    if len(ys) > 2000: boxes.append((ys.min(), ys.max()+1, xs.min(), xs.max()+1, i))
assert len(boxes) == 19, f'ditemukan {len(boxes)} sprite, seharusnya 19'
boxes.sort(key=lambda b: b[0]+b[1])
info = []; k = 0
for names in ROWS:
    for name, (y0,y1,x0,x1,i) in zip(names, sorted(boxes[k:k+len(names)], key=lambda b: b[2])):
        alpha = solid[y0:y1, x0:x1] & (lab[y0:y1, x0:x1] == i)
        crop = rgb[y0:y1, x0:x1]
        if not transparent and name in ('alien_ring', 'pickup_repair'):  # lubang tertutup yang memang latar
            holes, c = label((crop.min(axis=2) >= 246) & alpha)
            for h in range(1, c+1):
                p = holes == h
                if p.sum() > 150 and (name == 'alien_ring' or np.nonzero(p)[0].mean() < alpha.shape[0]*.2): alpha &= ~p
        im = Image.fromarray(np.dstack([crop, np.where(alpha, A[y0:y1, x0:x1], 0).astype(np.uint8)]))
        out = Image.new('RGBA', (im.width+10, im.height+10)); out.paste(im, (5,5))
        out.save(OUT/f'{name}.png', optimize=True)
        info.append((name, out.size, 'UP' if name.startswith('player') else 'N/A' if name.startswith(('pickup','meteor','debris')) else 'DOWN'))
    k += len(names)

src = next((p for p in (RAW/'bg_outpost.jpg', RAW/'bg_outpost.png') if p.exists()), None)
if src:  # crossfade tepi atas-bawah supaya seamless
    a = np.array(Image.open(src).convert('RGB'), float); f = a.shape[0]//10
    t = np.linspace(0, 1, f)[:,None,None]
    a[:f] = a[-f:]*(1-t) + a[:f]*t
    bg = Image.fromarray(a[:-f].astype(np.uint8))
else:  # tile sementara buatan skrip (seamless)
    random.seed(7); bg = Image.new('RGB', (400, 600), '#4b5a38'); d = ImageDraw.Draw(bg)
    for _ in range(5000):
        x, y = random.randrange(400), random.randrange(600); d.rectangle([x,y,x+1,y+1], random.choice(['#435032','#566740','#3c4a2e']))
    d.rectangle([160,0,240,600], '#33373b')
    for y in range(10, 600, 60): d.rectangle([197,y,203,y+30], '#d9d6c3')
    for y in (90, 390):
        d.rectangle([0,y+90,160,y+112], '#3b3f42')
        for x in (30, 280):
            d.rectangle([x+6,y+6,x+96,y+70], '#2f3a26'); d.rectangle([x,y,x+90,y+64], '#777d73', outline='#22261f', width=2)
            for s in range(x+10, x+90, 16): d.line([s,y+3,s,y+61], '#5d635a', 3)
    bg = bg.resize((800, 1200), Image.NEAREST)
bg.save(OUT/'bg_terrain_outpost.png', optimize=True)
info.append(('bg_terrain_outpost', bg.size, 'N/A'))
for p in ['pesawatplayer','alien2','alien3','alien4','alien5','meteor']:
    info.append((p, Image.open(OUT/f'{p}.png').size, 'N/A' if p == 'meteor' else 'DOWN'))
Path('ASSET_MANIFEST.md').write_text('# Aset public/sprites\n| File | Piksel | Arah |\n|---|---|---|\n' + ''.join(f'| {n}.png | {s[0]}x{s[1]} | {f} |\n' for n,s,f in info))
sheet = Image.new('RGB', (1500, 1000), '#c0c')
for j,(n,_,_) in enumerate(info[:20]):
    im = Image.open(OUT/f'{n}.png').convert('RGBA'); im.thumbnail((290,240)); sheet.paste(im, (j%5*300+5, j//5*250+5), im)
sheet.save('/tmp/contact.png')
