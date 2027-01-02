"""Small typographic toolkit: every glyph is a set of closed polylines, so letters can flow, bend, droop and be bitten."""
import skia, numpy as np, math, re, functools
pi=math.pi; sin=math.sin; cos=math.cos
W,H=1080,1920
FC={(w,s):skia.Typeface.MakeFromFile(f'r{w}{s}.ttf') for w in (700,900) for s in 'hl'}
def cl(x,a=0.,b=1.): return max(a,min(b,x))
def lerp(a,b,q): return a+(b-a)*q
def seg(u,a,b): return cl((u-a)/(b-a))
def io(x): x=cl(x); return x*x*(3-2*x)
def ioC(x): x=cl(x); return 4*x**3 if x<.5 else 1-(-2*x+2)**3/2
def oB(x,s=1.7): x=cl(x); return 1+(s+1)*(x-1)**3+s*(x-1)**2
def oC(x): return 1-(1-cl(x))**3
def el(x): x=cl(x); return 1 if x>=1 else (0 if x<=0 else 1-math.exp(-7*x)*cos(x*9))     # a soft settle
def bounce(x):
    x=cl(x)
    if x<1/2.75: return 7.5625*x*x
    if x<2/2.75: x-=1.5/2.75; return 7.5625*x*x+.75
    if x<2.5/2.75: x-=2.25/2.75; return 7.5625*x*x+.9375
    x-=2.625/2.75; return 7.5625*x*x+.984375
def hexc(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def mix(a,b,q): a,b=hexc(a),hexc(b); return '#%02x%02x%02x'%tuple(round(lerp(x,y,cl(q))) for x,y in zip(a,b))
def paint(c,a=1.,stroke=0,cap=True):
    r,g,b=hexc(c); p=skia.Paint(AntiAlias=True,Color=skia.Color(r,g,b,round(255*cl(a))))
    if stroke: p.setStyle(skia.Paint.kStroke_Style); p.setStrokeWidth(stroke); p.setStrokeCap(skia.Paint.kRound_Cap); p.setStrokeJoin(skia.Paint.kRound_Join)
    return p
def contours(path):
    out=[]; cur=[]; it=skia.Path.Iter(path,False)
    while True:
        v,q=it.next()
        if v==skia.Path.kDone_Verb: break
        q=[(a.x(),a.y()) for a in q]
        if v==skia.Path.kMove_Verb:
            if len(cur)>2: out.append(np.array(cur))
            cur=[q[0]]
        elif v==skia.Path.kLine_Verb: cur+=[tuple(lerp(q[0][k],q[1][k],s/8) for k in (0,1)) for s in range(1,9)]
        elif v==skia.Path.kQuad_Verb: cur+=[tuple((1-s)**2*q[0][k]+2*s*(1-s)*q[1][k]+s*s*q[2][k] for k in (0,1)) for s in [j/10 for j in range(1,11)]]
        elif v==skia.Path.kCubic_Verb: cur+=[tuple((1-s)**3*q[0][k]+3*s*(1-s)**2*q[1][k]+3*s*s*(1-s)*q[2][k]+s**3*q[3][k] for k in (0,1)) for s in [j/12 for j in range(1,13)]]
    if len(cur)>2: out.append(np.array(cur))
    return out
def area(r): return .5*np.sum(r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1])
M=320
def resample(a):
    a=np.vstack([a,a[:1]]); d=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]; s=np.linspace(0,d[-1],M,endpoint=False); k=np.r_[True,np.diff(d)>1e-6]
    return np.stack([np.interp(s,d[k],a[k,j]) for j in (0,1)],1)
@functools.lru_cache(None)
def glyph(ch,w=900):
    """contours at 1000 px/em on the baseline, and the advance"""
    f=skia.Font(FC[(w,'h' if '\u0590'<=ch<='\u05ff' else 'l')],1000); f.setHinting(skia.FontHinting.kNone); g=f.unicharToGlyph(ord(ch)); p=f.getPath(g); return ([] if p is None else contours(p)), f.getWidths([g])[0]
@functools.lru_cache(None)
def shape(ch):
    """one character centred on 0,0 at 1000 px/em: outer contour(s) first, biggest first; holes after"""
    cs=[resample(c) for c in glyph(ch)[0]]; cs.sort(key=lambda c:-abs(area(c))); cs=cs if area(cs[0])>0 else [c[::-1] for c in cs]; b=np.vstack(cs); off=(b.max(0)+b.min(0))/2; return [c-off for c in cs]
def align(a,b):
    A=a-a.mean(0); B=b-b.mean(0); best=min(range(0,M,4),key=lambda k:((A-np.roll(B,-k,0))**2).sum()); return np.roll(b,-best,0)
@functools.lru_cache(None)
def pair(x,y):
    a=CUSTOM.get(x) or shape(x); b=CUSTOM.get(y) or shape(y); A=[a[0]]; B=[align(a[0],b[0])]; ha,hb=a[1:],b[1:]
    for i in range(max(len(ha),len(hb))):
        if i<len(ha) and i<len(hb): A.append(ha[i]); B.append(align(ha[i],hb[i]))
        elif i<len(ha): c=ha[i].mean(0); A.append(ha[i]); B.append(np.repeat([c*.6],M,0))
        else: c=hb[i].mean(0); A.append(np.repeat([c*.6],M,0)); B.append(hb[i])
    return A,B
CUSTOM={}
def morph(x,y,q):
    if q<=0: return [c.copy() for c in (CUSTOM.get(x) or shape(x))]
    if q>=1 and q==1: return [c.copy() for c in (CUSTOM.get(y) or shape(y))]
    A,B=pair(x,y); return [a+(b-a)*(q if i==0 else cl(q)) for i,(a,b) in enumerate(zip(A,B))]
def topath(cs):
    b=skia.PathBuilder() if hasattr(skia,'PathBuilder') else skia.Path()
    for c in cs: b.addPolygon([skia.Point(float(x),float(y)) for x,y in c],True) if hasattr(b,'addPolygon') else b.addPoly([skia.Point(float(x),float(y)) for x,y in c],True)
    b.setFillType(skia.PathFillType.kWinding); return b.detach() if hasattr(b,'detach') else b
def tf(cs,x=0,y=0,s=1.,sx=1.,sy=1.,rot=0.,px=0.,py=0.):
    """scale, then rotate about (px,py) (in scaled units), then move"""
    r=math.radians(rot); R=np.array([[cos(r),sin(r)],[-sin(r),cos(r)]]); P=np.array([px,py]); return [((c*np.array([s*sx,s*sy])-P)@R)+P+np.array([x,y]) for c in cs]
def bend(cs,A):
    """the shape droops like a stalk: the base stays, the top curls by A radians"""
    b=np.vstack(cs); y1,y0=b[:,1].max(),b[:,1].min(); h=y1-y0
    if abs(A)<1e-3: return cs
    o=[]
    for c in cs:
        v=(y1-c[:,1])/h; th=A*v*v; k=np.linspace(0,1,60); tt=A*k*k; X=np.r_[0,np.cumsum(np.sin((tt[1:]+tt[:-1])/2))]/59*h; Y=np.r_[0,np.cumsum(np.cos((tt[1:]+tt[:-1])/2))]/59*h
        cx=np.interp(v,k,X); cy=np.interp(v,k,Y); o.append(np.stack([cx+c[:,0]*np.cos(th),y1-cy+c[:,0]*np.sin(th)],1))
    return o
def tokens(s): return re.findall(r'[a-z0-9]+(?:[.:][a-z0-9]+)*|.',s)
def line(s,size,w=900,track=0.):
    """letters of one line: [(char, x centre offset, contours centred on own x, on the baseline)], total width. Right-to-left."""
    vis=[]
    for t in reversed(tokens(s)): vis+=list(t)
    x=0; o=[]; k=size/1000
    for ch in vis:
        cs,a=glyph(ch,w); o.append((ch,x+a*k/2,[(c-np.array([a/2,0]))*k for c in cs])); x+=a*k+track
    return [(c,cx-x/2,cs) for c,cx,cs in o],x
def fit(s,size,maxw,w=900):
    _,x=line(s,size,w); return size*min(1,maxw/x)
def ov(x,y,rx,ry): return skia.Rect.MakeLTRB(x-rx,y-ry,x+rx,y+ry)
def rr(cv,x,y,w,h,r,p): cv.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x-w/2,y-h/2,w,h),min(r,w/2),min(r,h/2)),p)
