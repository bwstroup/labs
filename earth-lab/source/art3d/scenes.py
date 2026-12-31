"""Repairs the Playground scenes and cuts the 12 station pictures. Run: python3 scenes.py <ship> <water> <sheet4> <sheet5> <out folder>
Baked-in labels, rings and arrows come out, because the app draws its own (exact, tappable and readable)."""
import sys, cv2, numpy as np
ship, water, s4, s5, out = sys.argv[1:6]
def fill(im, m, r=7): return cv2.inpaint(im, m, r, cv2.INPAINT_TELEA)
# ship: Albi came back as a propeller, so remove it; the app draws Albi. Also take the numbered pins out.
im = cv2.imread(ship).astype(np.float32); src = im.copy()
y = np.arange(736)[:, None]; x = np.arange(1312)[None, :]
hull = ((x - 703) / 449.) ** 2 + ((y - 265) / 138.) ** 2 <= 1
def lerp(cols, a, b, where):
    t = ((np.arange(a, b) - a) / (b - a))[:, None, None]; r = src[a-3:a, cols].mean(0)[None] * (1-t) + src[b:b+3, cols].mean(0)[None] * t
    w = where[a:b, cols][..., None]; im[a:b, cols] = np.where(w, r, im[a:b, cols])
lerp(slice(1160, 1272), 250, 312, np.ones_like(hull)); im[308:348, 1126:1190] = np.where(hull[308:348, 1126:1190][..., None], im[308:348, 1126:1190], src[348:352, 1126:1190].mean(0)[None])
sky = im[296, 1190].copy()
lerp(slice(985, 1112), 258, 318, hull)
ramp = np.clip((np.arange(985, 1112) - 985) / 48., 0, 1)[None, :, None]; im[258:318, 985:1112] = im[258:318, 985:1112] * ramp + src[258:318, 985:1112] * (1 - ramp)
im[222:312, 1112:1162] = np.where(hull[222:312, 1112:1162][..., None], im[222:312, 1112:1162], sky)
edge = im[222:312, 1104:1112].mean(1); inside = hull[222:312, 1112:1162]
im[222:312, 1112:1162] = np.where(inside[..., None], edge[:, None], im[222:312, 1112:1162])
z = im[214:320, 1100:1172]; im[214:320, 1100:1172] = cv2.GaussianBlur(z, (0, 0), 1.3)
cv2.imwrite(f'{out}/ship.jpg', im.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
# water cycle: the baked labels and rings stay underneath; the app's own label plates and rings sit exactly on top
im = cv2.imread(water); m = np.zeros(im.shape[:2], np.uint8)
cv2.fillPoly(m, [np.array([[222,360],[250,350],[290,290],[340,226],[400,172],[440,155],[436,122],[518,136],[522,154],[472,198],[455,194],[410,205],[350,255],[300,320],[272,374],[296,368],[296,392],[250,440],[232,438]])], 255)
cv2.fillPoly(m, [np.array([[788,124],[860,130],[940,168],[1000,232],[1024,252],[1044,258],[1040,336],[1022,334],[966,300],[968,280],[1000,280],[975,240],[915,190],[850,158],[790,148]])], 255)
m = cv2.dilate(m, np.ones((15,15), np.uint8)); arrows = m.copy()
cv2.ellipse(m, (1016,472), (18,28), 0, 0, 360, 255, -1); cv2.ellipse(m, (1228,463), (22,28), 0, 0, 360, 255, -1)
im = fill(im, m, 7)
w = cv2.GaussianBlur(arrows.astype(np.float32)/255, (0,0), 5)[..., None]; im = (cv2.GaussianBlur(im, (0,0), 9) * w + im * (1 - w)).astype(np.uint8)
patch = im[652:736, 1086:1196].copy()      # soil over the underground waterfall: groundwater soaks through soil, it isn't a waterfall
a = np.zeros(patch.shape[:2], np.float32); a[6:, 8:-8] = 1; a = cv2.GaussianBlur(a, (0,0), 4); a[-10:] = a[-11]; a = a[..., None]
im[652:736, 639:749] = (patch * a + im[652:736, 639:749] * (1 - a)).astype(np.uint8)
cv2.imwrite(f'{out}/water-cycle.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 88])
# station pictures
A, B = cv2.imread(s4), cv2.imread(s5)
box = {'loop':(A,112,160,332,362),'carbon':(A,416,176,618,376),'roots':(A,128,546,334,758),'sort':(A,392,548,612,752),'wvc':(A,102,924,310,1110),'blanket':(A,387,986,619,1168),
 'curve':(B,128,164,334,364),'stripes':(B,394,170,618,352),'core':(B,174,540,294,772),'spoon':(B,398,550,618,772),'grains':(B,114,1006,330,1122),'clock':(B,394,942,614,1162)}
for k, (src, x0, y0, x1, y1) in box.items():
    p = 14; c = src[max(0,y0-p):y1+p, max(0,x0-p):x1+p].copy(); h, w = c.shape[:2]
    lab = cv2.cvtColor(c, cv2.COLOR_BGR2LAB).astype(float)
    # background = smooth surface fitted through the border pixels
    yy, xx = np.mgrid[:h,:w] / 100.; F = np.dstack([np.ones((h,w)), xx, yy, xx*yy, xx**2, yy**2]).reshape(-1,6)
    e = np.zeros((h,w), bool); e[:9]=e[-9:]=True; e[:,:9]=e[:,-9:]=True
    bg = np.dstack([(F @ np.linalg.lstsq(F[e.ravel()], lab[...,i][e], rcond=None)[0]).reshape(h,w) for i in range(3)])
    d = np.abs(lab - bg); sc = d[...,0]*.45 + np.hypot(d[...,1], d[...,2])*1.5
    gc = np.full((h,w), cv2.GC_PR_BGD, np.uint8); gc[sc>26]=cv2.GC_PR_FGD; gc[sc>52]=cv2.GC_FGD; gc[sc<9]=cv2.GC_BGD; gc[e]=cv2.GC_BGD
    cv2.grabCut(c, gc, None, np.zeros((1,65)), np.zeros((1,65)), 4, cv2.GC_INIT_WITH_MASK)
    f = ((gc==1)|(gc==3)).astype(np.uint8)
    if k == 'stripes': f[:] = 0; f[176-170+p:347-170+p, 401-394+p:612-394+p] = 1
    if k == 'blanket': f[np.ptp(c.astype(int), axis=2) < 75] = 0
    if k == 'roots':      # the bumps grew arms: keep round bumps only, like real root nodules
        yy2, xx2 = np.mgrid[:h,:w]
        near = np.minimum(np.hypot(xx2-(190-128+p), yy2-(704-546+p)), np.hypot(xx2-(264-128+p), yy2-(698-546+p))) < 56
        f[near & (c[...,0].astype(int) > c[...,1].astype(int) - 14) & (yy2 > 668-546+p)] = 0
        f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((5,5), np.uint8))
        for cx, cy, R in ((190-128+p, 704-546+p, 27), (264-128+p, 698-546+p, 27)):
            dd = np.hypot(xx2-cx, yy2-cy); li = np.clip(1.12 - np.hypot(xx2-cx+R*.35, yy2-cy+R*.4)/(R*2.3), .5, 1.1)[..., None]
            c = np.where((dd < R)[..., None], (np.array([165,125,232]) * li).clip(0,255), c).astype(np.uint8); f[dd < R] = 1
    n, l, st, _ = cv2.connectedComponentsWithStats(f); f = np.isin(l, [i for i in range(1,n) if st[i,4]>(260 if k == 'roots' else 90)]).astype(np.uint8)
    if k in ('sort','clock','spoon','stripes','core'):    # solid shapes: no holes inside
        cs,_ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(f, cs, -1, 1, -1)
    al = np.clip(cv2.GaussianBlur(f.astype(np.float32), (0,0), .9)*1.3-.15, 0, 1)
    o = np.dstack([c, (al*255).astype(np.uint8)]); s = max(h,w); q = np.zeros((s,s,4), np.uint8); q[(s-h)//2:(s-h)//2+h, (s-w)//2:(s-w)//2+w] = o
    cv2.imwrite(f'{out}/station-{k}.png', cv2.resize(q, (192,192), interpolation=cv2.INTER_AREA))
