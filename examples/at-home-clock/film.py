"""'A day at home' for UGABUGA's front page. The clock is the child: its digits wake up, droop, get bitten, shove each other.
Four minutes take for ever; after one breath the day flies. All times are in beats; BPM and OFF come from the track."""
from kt import *
import sys, subprocess, json
BPM,OFF=112.0,.42
BT=60/BPM; NB=52; TAIL=1.2; DUR=OFF+NB*BT+TAIL
K='#1E1B2E'; Y='#FFD54D'; WH='#FFFFFF'; OR='#FF6B2C'; TQ='#16B3C6'; CR='#FFEFC2'; NT='#262250'
CX=540
# ---------------------------------------------------------------- background: one day of light
def bgc(b):
    P=[(0,Y),(16,Y),(18,'#FFE08A'),(20,'#FFDB6B'),(28,'#FFD257'),(32,'#FFC45C'),(35.2,'#FFB36B'),(40,'#FFB36B'),(41,Y),(60,Y)]
    for (a,c),(d,e) in zip(P,P[1:]):
        if b<d: return mix(c,e,io(seg(b,a,d)))
    return Y
# ---------------------------------------------------------------- captions
CAP=[(0.35,3,'בוקר טוב!',150),(3,6,'משעמם לי.',150),(6,9,'מה יש לאכול?',140),(9,12,'הוא נגע בי!',150),(12,13.6,'והשעה?',150),(13.6,16,'רק 8:04.',170),
     (16.3,20,'רגע. נושמים.',140),(20.3,22.2,'תורי!',160),(22.3,24,'ניצחתי!',170),(24,26.2,'רגע, רגע...',140),(26.2,28,'אני יודע!',160),(32.4,35.7,'כתבתי לבד!',150)]
NCAP=[(36.5,38.5,'עוד סיפור אחד.',140),(38.5,40.5,'ישנים.',170),(40.8,42.3,'ומחר?',200),(42.4,44.9,'כבר הכנו לכם.',150)]
def words(cv,s,size,cy,u,out,col,maxw=950,hop=0.):
    """a caption: its letters rise in one after another, and leave together"""
    size=fit(s,size,maxw); L,_=line(s,size); n=len(L)
    for i,(c,x,cs) in enumerate(L):
        if c==' ': continue
        k=(n-1-i)/max(1,n-1); q=oB(seg(u,k*.35,k*.35+.38),1.4); a=seg(u,k*.35,k*.35+.12)*(1-out)
        if a<=0: continue
        y=cy+(1-q)*size*.55+out*size*.25-hop*abs(sin(pi*(u*1.0+k*.5)))*size*.12
        cv.drawPath(topath(tf(cs,x=CX+x,y=y+size*.35,sy=lerp(.6,1,q))),paint(col,a))
def captions(cv,b,C=CAP,col=K):
    for a,e,s,z in C:
        if a<=b<e+.05: words(cv,s,z,1440,b-a,seg(b,e-.22,e),col)
# ---------------------------------------------------------------- the clock, part 1
EM=.74; GX=258; Y1,Y2=455,1005
def eye(cv,x,y,w,h,op,lx,ly,lid=0.,white=WH,pup=K):
    """an eye in the hole of a zero. op 0..1 is how far it is open, lid tilts an angry lid."""
    hh=h*max(.03,op)
    if op<.1: cv.drawLine(x-w*.8,y+h*.1,x+w*.8,y+h*.1,paint(white,1,stroke=14)); return
    cv.save(); cv.clipRect(skia.Rect.MakeLTRB(x-w*2,y-h*2,x+w*2,y+h*2)); cv.drawOval(ov(x,y,w,hh),paint(white))
    c=skia.PathBuilder(); c.addOval(ov(x,y,w,hh)); cv.save(); cv.clipPath(c.detach(),True); cv.drawCircle(x+lx*w*.45,y+ly*h*.5,w*.62,paint(pup)); cv.drawCircle(x+lx*w*.45-w*.18,y+ly*h*.5-w*.2,w*.16,paint(white)); cv.restore()
    if lid: p=skia.PathBuilder(); s=1 if lid>0 else -1; p.moveTo(x-w*1.3,y-h*1.3); p.lineTo(x+w*1.3,y-h*1.3); p.lineTo(x+w*1.3,y-h*(.15 if s>0 else .95)); p.lineTo(x-w*1.3,y-h*(.95 if s>0 else .15)); p.close(); cv.drawPath(p.detach(),paint(K))
    cv.restore()
def solid(cs): return cs[:1]     # a digit without its hole (the eye sits there)
TR=.32
def blink(b,ts): return 1-max([math.exp(-((b-t)*9)**2) for t in ts]+[0])
def minute(cv,b,gone,pulse):
    q_in=1
    # bottom right: the minute
    D='01234'; k=int(cl(b//3,0,4)); u=b-3*k; x,y,r,sx,sy=CX+GX,Y2,0,1,1
    if k<4 and u>3-TR: q=el(u-(3-TR)); cs=morph(D[k],D[k+1],q)
    elif k>0 and u<1.2: q=el(u+TR); cs=morph(D[k-1],D[k],q)
    else: cs=morph(D[k],D[k],0)
    post=[]
    if k==0 and b<3-TR: cs=solid(cs)
    if k==1:
        # bored: it flops on the floor, sighs, and gets up again as a 2
        f=bounce(seg(u,.55,1.25))*(1-ioC(seg(u,2.3,2.62))); l=.10*sin(pi*seg(u,.2,.55))*(u<.55); cs=bend(cs,-.5*sin(pi*seg(u,.5,1.0))); r=90*f-60*l; si=sin(pi*seg(u,1.45,2.2)); sx=1+.07*si*f; x-=14*f; y+=78*f-4*si
    if k==2:
        n=sum(u>t for t in (1.,1.5,2.)); hide=seg(u,2.5,2.7); post=[(-215,-130,120),(-240,140,130),(-70,20,140)][:n] if hide<1 else []; r=-3*math.exp(-6*((u%.5)))*(u>1)*(u<2.4); post=[(a,c,s*(1-hide)) for a,c,s in post]
    if k==3:
        h1=math.exp(-((u-.5)*7)**2); rec=(math.exp(-4*max(0,u-1.25))*(u>1.25)*sin(min(pi,(u-1.25)*6))) if u>1.25 else 0; h3=math.exp(-((u-2)*7)**2); x+=-62*h1+66*rec-46*h3; r=-6*h1+7*rec-4*h3; sx=1-.07*h1-.05*h3
    hole=cs[1:] if k==4 else []
    if k==4: cs=cs[:1]
    if gone<1:
        P_=topath(tf(cs,s=EM*pulse*q_in*(1-gone),sx=sx,sy=sy,x=lerp(x,CX,gone),y=lerp(y,860,gone),rot=r)); cv.drawPath(P_,paint(K)); cv.save(); cv.clipPath(P_,True)
        for a,c,s in post: [cv.drawCircle(x+a+s*.62*cos(t),y+c+s*.62*sin(t),s*.46,paint(bgc(b))) for t in np.arange(0,2*pi,pi/4)]; cv.drawCircle(x+a,y+c,s*.97,paint(bgc(b)))
        cv.restore()
    if k==0 and b<3-TR: eye(cv,x,y,70*q_in,118*q_in,oB(seg(b,.6,.95),1)*blink(b,[1.35,1.62]),-.9*io(seg(b,1.9,2.2)),.1)
    if k==2 and u>1:    # crumbs
        for j,t in enumerate((1.,1.5,2.)):
            v=u-t
            if 0<v<.7:
                for i in range(6): g=np.random.default_rng(j*10+i); an=g.uniform(-2.7,-.5); cv.drawCircle(x-200+cos(an)*g.uniform(120,420)*v,y+(-120,140,20)[j]+sin(an)*g.uniform(200,520)*v+620*v*v,g.uniform(10,24)*(1-(v/.7)**3),paint(K))
    if k==3:
        for t in (.5,1.25,2.):
            v=u-t
            if 0<v<.45:
                for i in range(7): an=-pi/2+(i-3)*.42; cv.drawLine(CX+cos(an)*(40+120*v),Y2-300+sin(an)*(10+120*v),CX+cos(an)*(80+300*v),Y2-300+sin(an)*(50+300*v),paint(OR,1-v/.45,stroke=18))
        a=seg(u,1.25,1.37)*(1-seg(u,2.5,2.8))
    if k==4 and gone<.3:
        q=oB(seg(u,.25,.6),1.3)*(1-seg(gone,0,.3)); g=lerp(-.9,0,io(seg(b,14.1,14.4))); eye(cv,x-38,y+8,56*q,80*q,blink(b,[15.1]),g,.05) if q>.05 else None
def clock1(cv,b):
    pulse=1+.018*math.exp(-5*(b%1)); q_in=1
    gone=ioC(seg(b,15.75,16.7))            # everything flows into the breathing circle
    # top row 08
    for ch,sx in (('0',-1),('8',1)):
        dy=-10*abs(sin(pi*b)) if b<3 else 0; sag=18*io(seg(b,3.4,5))*(1-seg(b,5.7,6))
        cs=tf(shape(ch),s=EM*pulse*q_in*(1-gone),x=lerp(CX+sx*GX,CX,gone),y=lerp(Y1+dy+sag,860,gone),rot=sx*1.5*sin(pi*b/3)*(b<12))
        cv.drawPath(topath(cs),paint(K))
    minute(cv,b,gone,pulse)
    # bottom left: the zero with the eye
    lx,ly,op,lid=0,0,1,0; x0,y0,r0,sx0,sy0=CX-GX,Y2,0,1,1; mouth=0
    if b<3: op=oB(seg(b,.45,.8),1)*blink(b,[1.35,1.62]); lx=.9*io(seg(b,1.9,2.2)); ly=.1
    elif b<6: lx=.9; ly=lerp(.1,.75,io(seg(b,3.6,4.8))); op=blink(b,[5.05])*lerp(1,.72,seg(b,4,5)); y0+=14*io(seg(b,3.6,5))*(1-seg(b,5.6,6)); sy0=1-.03*io(seg(b,3.6,5))*(1-seg(b,5.6,6))
    elif b<9:
        u=b-6; lx=1; ly=.1; c=0
        for t in (1.,1.5,2.): c=max(c,math.exp(-((u-t)*6.5)**2))
        x0+=120*c; r0=8*c; mouth=seg(u,.45,.7)*(1-seg(u,2.3,2.6)); op=blink(b,[8.55]); M_=abs(sin(pi*2*(u-.75))) if .75<u<2.25 else .0
    elif b<12:
        u=b-9; h1=math.exp(-((u-.5)*7)**2); h2=math.exp(-((u-1.25)*7)**2); h3=math.exp(-((u-2)*7)**2); a=seg(u,.5,.62)*(1-seg(u,2.5,2.8))
        rec=math.exp(-4*max(0,u-.5))*(u>.5)*sin(min(pi,(u-.5)*6)); x0+=-64*rec+70*h2+46*h3; r0=-7*rec+6*h2+4*h3; lx=.9; lid=a; ly=.1
    else: lx=lerp(.9,0,io(seg(b,14.0,14.3))); ly=lerp(.1,.05,1); op=blink(b,[15.1]); 
    cs=tf(solid(shape('0')),s=EM*pulse*q_in*lerp(1,.9,gone),sx=sx0,sy=sy0,x=lerp(x0,CX,gone),y=lerp(y0,860,gone),rot=r0)
    if gone<1: cv.drawPath(topath(cs),paint(mix(K,TQ,gone)))
    if gone<.3:
        if mouth>.05: ey=y0-95; cv.save(); cv.translate(x0,y0); cv.rotate(r0); eye(cv,10,-120,52,60,op,lx,ly); m=.25+.75*M_; cv.drawOval(ov(60,95,95*mouth,92*mouth*m),paint(OR)); cv.restore()
        else: cv.save(); cv.translate(x0,y0); cv.rotate(r0); eye(cv,0,0,70*q_in,118*q_in,op*(1-seg(gone,0,.3)),lx,ly,lid); cv.restore()
# ---------------------------------------------------------------- the breath
def breath(cv,b):
    if not 15.75<=b<20.6: return
    f=ioC(seg(b,15.9,16.8)); inh=io(seg(b,16.5,18)); exh=io(seg(b,18.2,19.8)); R=lerp(230,360,inh)*lerp(1,.45,exh); out=ioC(seg(b,19.75,20.25))
    for i in range(4,0,-1): cv.drawCircle(CX,860,R+(70+46*inh*(1-exh))*i,paint(WH,.16*f*(1-out)))
    if f>=1: cv.drawCircle(CX,860,max(1,R*(1-out)),paint(TQ))
    elif f>0: cv.drawCircle(CX,860,R*f,paint(TQ))
    o=seg(b,16.9,17.2)*(1-seg(b,19.6,19.85))
    if o>0:
        for s in (-1,1): p=skia.PathBuilder(); cv.drawArc(ov(CX+s*R*.36,860-R*.08,R*.17,R*.13),20,140,False,paint(WH,o,stroke=16))
        cv.drawArc(ov(CX,860+R*.16,R*.2,R*(.10+.06*inh*(1-exh))),25,130,False,paint(WH,o,stroke=16))
# ---------------------------------------------------------------- the day flies: a small clock that spins between hours
HRS=[(19.6,8*60+4),(20.4,600),(23.5,600),(24.4,720),(27.5,720),(28.4,900),(31.5,900),(32.4,1020),(35.4,1020),(36.4,1200)]
def clock2(cv,b,col=K):
    if not 19.6<b<41: return
    m=1200
    for (a,x),(d,y) in zip(HRS,HRS[1:]):
        if b<d: m=lerp(x,y,ioC(seg(b,a,d))); break
    m=int(m); t=f'{m//60}:{m%60:02d}'; a=seg(b,19.7,20)*(1-seg(b,40.3,40.7)); moving=any(h[0]<b<n[0] and h[1]!=n[1] for h,n in zip(HRS,HRS[1:]))
    sz=170; adv=sz*.69; W_=sum(adv if c!=':' else sz*.36 for c in t); x=CX-W_/2
    for c in t:
        w=adv if c!=':' else sz*.36; cs=[(q-np.array([glyph(c)[1]/2,0]))*sz/1000 for q in glyph(c)[0]]; cv.drawPath(topath(tf(cs,x=x+w/2,y=300+(6*sin(b*40+x) if moving else 0))),paint(col,a)); x+=w
# ---------------------------------------------------------------- noughts and crosses
def xo(cv,b):
    u=b-20
    if not 0<=u<4.3: return
    out=ioC(seg(u,3.62,4.1)); cv.save(); cv.translate(CX,860); cv.scale(1-out,1-out); cv.rotate(-50*out); s=250
    for i,(x0,y0,x1,y1) in enumerate(((-s/2,-1.45*s,-s/2,1.45*s),(s/2,-1.45*s,s/2,1.45*s),(-1.45*s,-s/2,1.45*s,-s/2),(-1.45*s,s/2,1.45*s,s/2))):
        q=oC(seg(u,.05+i*.1,.4+i*.1))
        if q>0: cv.drawLine(x0,y0,lerp(x0,x1,q),lerp(y0,y1,q),paint(K,1,stroke=30))
    MV=[('x',0,0),('o',1,-1),('x',-1,1),('o',-1,-1),('x',1,-1) if False else ('x',1,-1)]
    MV=[('x',0,0,.5),('o',-1,-1,.9),('x',1,-1,1.25),('o',1,1,1.6),('x',-1,1,2.0)]
    w=seg(u,2.3,2.7)
    for m,x,y,t in MV:
        q=oB(seg(u,t,t+.3),2.2)
        if q<=0: continue
        j=-46*abs(sin(pi*(u-2.7)*1.5+x))*(m=='x')*seg(u,2.7,2.85)*(1-seg(u,3.5,3.6)); cv.save(); cv.translate(x*s,y*s+j); cv.scale(q,q)
        if m=='x':
            for g in (-1,1): cv.drawLine(-64,-64*g,64,64*g,paint(OR,1,stroke=52))
        else:
            cv.drawCircle(0,0,68,paint(TQ,1,stroke=46))
        cv.restore()
    if w>0: q=oC(w); a=1.38*s; cv.drawLine(-a,a,lerp(-a,a,q),lerp(a,-a,q),paint(WH,1,stroke=20))
    cv.restore()
# ---------------------------------------------------------------- the riddle: ? thinks, its dot jumps, it becomes !
def riddle(cv,b):
    u=b-24
    if not -.1<=u<4.4: return
    q=oB(seg(u,-.1,.35),1.6); ans=el(seg(u,2.05,2.9)); out=ioC(seg(u,3.7,4.1)); th=seg(u,.3,.6)*(1-seg(u,1.85,2.05))
    cs=morph('?','!',ans) if ans>0 else morph('?','?',0); S_=.98*q*(1+.10*math.exp(-5*max(0,u-2.05))*(u>2.05))
    if u>2.1:
        for i in range(12): an=i*pi/6+.26; z=oC(seg(u,2.1,2.7)); a=1-seg(u,2.9,3.4); cv.drawLine(CX+cos(an)*(330+110*z),860+sin(an)*(400+110*z),CX+cos(an)*(360+210*z),860+sin(an)*(430+210*z),paint(WH,a,stroke=26))
    rot=(13*sin(pi*u))*th; sq=1-.08*math.exp(-((u-1.95)*8)**2)
    body=tf(cs[:1],s=S_*(1-out),sy=sq,x=CX,y=860-26*out,rot=rot,py=300); cv.drawPath(topath(body),paint(K))
    if len(cs)>1:
        jmp=abs(sin(pi*u*1.0))*th*70 if th>0 else 0; dot=tf(cs[1:],s=S_*(1-out),x=CX,y=860-jmp); cv.drawPath(topath(dot),paint(mix(OR,K,0)))
# ---------------------------------------------------------------- the floor is lava: the letters themselves jump
def lava(cv,b):
    u=b-28
    if not -.2<=u<4.4: return
    up=io(seg(u,-.15,.85))*(1-io(seg(u,3.35,4.35)))
    for r,(t1,y1,s1,n0) in enumerate((('הרצפה',735,300,0),('לבה!',1075,330,5))):
        L,_=line(t1,fit(t1,s1,930)); n=len(L); z=fit(t1,s1,930)
        for i,(c,x,cs) in enumerate(L):
            k=(n-1-i)+n0; q=oB(seg(u,.02+k*.05,.4+k*.05),1.5); t=(u-.5-(k%3)*.33)
            j=abs(sin(pi*t)) if u>.5 else 0; land=math.exp(-9*(t%1)) if t>0 else 0; end=1-seg(u,3.35,3.6); off=ioC(seg(u,3.6,4.05))
            cv.drawPath(topath(tf(cs,x=CX+x,y=y1+z*.35+(1-q)*900-120*j*end-1500*off,sx=1+.10*land*end,sy=1-.13*land*end,rot=6*sin(pi*t+k)*j*end)),paint(K))
    for w,(c,hh,sp,am) in enumerate(((mix(OR,'#FFB347',.45),1235,1.1,34),(OR,1330,-1.5,30))):
        p=skia.PathBuilder(); y0=hh+(1-up)*760; p.moveTo(-20,H+20); p.lineTo(-20,y0)
        for X in range(-20,1121,20): p.lineTo(X,y0+am*sin(X/92+u*2.6*sp)+am*.45*sin(X/41-u*3.1))
        p.lineTo(1100,H+20); p.close(); cv.drawPath(p.detach(),paint(c))
    if up>.3:
        for i in range(7): v=(u*.55+i*.37)%1; cv.drawCircle(90+150*i+20*sin(i*9),1500-170*v+(1-up)*700,(26+10*(i%3))*sin(pi*v),paint('#FFD08A',.9))
# ---------------------------------------------------------------- the pencil writes its first word
def stroke_pts(P,n=40):
    P=np.array(P,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; s=np.linspace(0,d[-1],n); return np.stack([np.interp(s,d,P[:,j]) for j in (0,1)],1)
WR=[[(742,690),(770,760),(812,880),(838,945)],[(842,700),(828,770),(790,800)],[(764,800),(736,860),(742,944)],          # א
    [(640,720),(618,700),(600,760),(590,860),(584,940)],[(606,770),(640,712),(682,728),(690,820),(684,930),(640,936)],     # מ
    [(392,694),(420,765),(462,880),(486,948)],[(494,704),(480,772),(442,806)],[(414,806),(386,866),(394,946)]]              # א
WR=[[(x-75,y) for x,y in s] for s in WR]; HEART=[(540,1130),(470,1068),(452,1020),(484,990),(524,1004),(540,1040),(556,1004),(596,990),(628,1020),(610,1068),(540,1130)]
def pencil(cv,b):
    u=b-32
    if not .1<=u<4.5: return
    q=oB(seg(u,.2,.65),1.2); out=ioC(seg(u,3.7,4.3)); cv.save(); cv.translate(0,(1-q)*1300-1500*out); cv.rotate(-2,CX,860); rr(cv,CX,870,860,700,44,paint(WH))
    for i in range(5): cv.drawLine(160,660+i*115,920,660+i*115,paint('#CFE6F2',1,stroke=5))
    ST=[stroke_pts(s) for s in WR]+[stroke_pts(HEART,70)]; L=[len(s) for s in ST]; tot=sum(L); pr=seg(u,.65,2.6)*tot; tip=None; acc=0
    for s,n in zip(ST,L):
        k=int(cl(pr-acc,0,n)); acc+=n
        if k>=2:
            p=skia.PathBuilder(); p.moveTo(*map(float,s[0]))
            for x,y in s[1:k]: p.lineTo(float(x),float(y))
            hrt=n==70; cv.drawPath(p.detach(),paint(OR if hrt else K,1,stroke=26 if hrt else 34))
        if k>=1 and (k<n or acc==tot): tip=s[k-1]
        elif tip is None: tip=s[0]
        if k<n: break
    if tip is None: tip=ST[0][0]
    done=oB(seg(u,2.65,2.95),2)
    if done>0:
        p=skia.PathBuilder(); p.moveTo(540,1130); p.cubicTo(400,1040,450,960,540,1030); p.cubicTo(630,960,680,1040,540,1130); p.close(); cv.save(); cv.translate(540,1060); z=done*(1+.1*math.exp(-5*((u-2.7)%1))); cv.scale(z,z); cv.translate(-540,-1060); cv.drawPath(p.detach(),paint(OR)); cv.restore()
    away=ioC(seg(u,2.65,3.1)); tx,ty=float(tip[0])+420*away,float(tip[1])+lerp(0,-120,away); cv.save(); cv.translate(tx,ty); cv.rotate(28+5*sin(u*14)*(pr<tot)*(pr>0)); cv.scale(1.25,1.25)
    def poly(P,c): p=skia.PathBuilder(); p.moveTo(*P[0]); [p.lineTo(*a) for a in P[1:]]; p.close(); cv.drawPath(p.detach(),paint(c))
    poly([(0,0),(-38,-92),(38,-92)],'#F6D9AE'); poly([(0,0),(-14,-34),(14,-34)],K); poly([(-38,-90),(38,-90),(38,-430),(-38,-430)],TQ); poly([(-13,-90),(13,-90),(13,-430),(-13,-430)],mix(TQ,WH,.3)); poly([(-38,-428),(38,-428),(38,-462),(-38,-462)],'#C9CCD6'); rr(cv,0,-486,76,62,24,paint(OR)); cv.restore(); cv.restore()
# ---------------------------------------------------------------- night: the same eyes close
def night(cv,b):
    u=b-36; cv.drawRect(skia.Rect.MakeWH(W,H),paint(NT)); rng=np.random.default_rng(4)
    for i in range(46): x,y=rng.uniform(30,1050),rng.uniform(60,1750); cv.drawCircle(x,y,rng.uniform(2.5,6),paint(CR,.35+.5*abs(sin(u*rng.uniform(.5,1.3)+i))))
    my=lerp(760,560,oC(seg(u,-.2,1.4))); cv.drawCircle(868,my,92,paint(CR)); cv.drawCircle(868-42,my-22,82,paint(NT))
    br=1+.018*sin(pi*(u-2.9)*.5)*seg(u,2.8,3.2); o1=lerp(.66,.30,io(seg(u,1.0,2.2)))*(1-io(seg(u,2.25,2.6))); pk=oB(seg(u,4.9,5.2),1)*(1-io(seg(u,8.3,8.7)))*blink(b,[42.15]); dn=6*sin(pi*u*.5)
    for s in (-1,1):
        x,y=CX+s*GX,980+dn; cv.drawPath(topath(tf(solid(shape('0')),s=EM,sx=2-br,sy=br,x=x,y=y)),paint(CR)); o=o1 if s>0 else max(o1,pk)
        if o>.1: eye(cv,x,y,70,118,o,0 if u<5 else .15,.3 if u<5 else .0,white=NT,pup=CR)
        else: cv.drawArc(ov(x,y-22,78,46),20,140,False,paint(NT,1,stroke=20))
    if 2.9<u<5:
        for i in range(4):
            v=(u-2.9)*.6-i*.28
            if 0<v<1: cv.drawPath(topath(tf(shape('z'),s=.10+.14*v,x=CX-30+90*v+20*sin(v*7),y=720-330*v,rot=-10+12*sin(v*6))),paint(CR,sin(pi*v)*(1-seg(u,4.6,4.9))))
    captions(cv,b,NCAP,CR); clock2(cv,b,CR)
# ---------------------------------------------------------------- the card
LOGO=skia.Image.open('mascot.png') if __import__('os').path.exists('mascot.png') else None
def card(cv,b):
    u=b-45
    cv.drawRect(skia.Rect.MakeWH(W,H),paint(Y))
    words(cv,'בוגה',330,560,u-.45,0,K,900,hop=0); words(cv,'לעזרת חבר',190,840,u-.8,0,K,940)
    words(cv,'יום שלם של דברים לעשות בבית',74,1030,u-1.4,0,K,930)
    q=oB(seg(u,2.95,3.35),1.5)
    if q>0: p=1+.025*math.exp(-5*(u%1))+.07*math.exp(-5*max(0,u-7))*(u>7); cv.save(); cv.translate(CX,1210); cv.scale(q*p,q*p); rr(cv,0,0,900,176,88,paint(K)); L,_=line('ugabuga.co.il',108); [cv.drawPath(topath(tf(cs,x=x,y=33)),paint(Y)) for c,x,cs in L]; cv.restore()
    words(cv,'בחינם ובלי הרשמה',74,1385,u-3.7,0,K,800)
    up=oB(seg(u,4.0,4.6),1.1)
    for s in (-1,1):
        x,y=CX+s*205,lerp(2250,1790,up)+8*sin(pi*u+s); cv.drawPath(topath(tf(solid(shape('0')),s=.58,x=x,y=y,rot=s*2)),paint(K)); eye(cv,x,y-70,56,84,blink(b,[50.6]),-.1*s,-.75 if u<6.6 else lerp(-.75,0,io(seg(u,6.6,6.95))))
def day(cv,b):
    cv.drawRect(skia.Rect.MakeWH(W,H),paint(bgc(b)))
    if b<17: clock1(cv,b)
    breath(cv,b); xo(cv,b); riddle(cv,b); pencil(cv,b); lava(cv,b); clock2(cv,b); captions(cv,b)
def frame(cv,b):
    """day, then the evening comes down in bands of colour, then the morning sun rises over it"""
    if b<36.7: day(cv,b)
    if 35.2<b<36.7:
        q=io(seg(b,35.2,36.7))
        for i,c in enumerate(('#F58A63','#C25C7C','#6B3F80',None)):
            yy=lerp(-260,H+900,q)-i*150; p=skia.PathBuilder(); p.moveTo(-10,-900); p.lineTo(W+10,-900); p.lineTo(W+10,yy-170); p.quadTo(CX,yy+170,-10,yy-170); p.close(); p=p.detach()
            if c: cv.drawPath(p,paint(c))
            else: cv.save(); cv.clipPath(p,True); night(cv,b); cv.restore()
    elif 36.7<=b<45.9: night(cv,b)
    if b>=44.7:
        if b<45.9:
            q=io(seg(b,44.7,45.9))
            for i,c in enumerate(('#6B3F80','#C25C7C','#F58A63','#FFB36B',None)):
                r=lerp(-10,2900,q)-i*130
                if r<=0: continue
                if c: cv.drawCircle(CX,H+420,r,paint(c))
                else: p=skia.PathBuilder(); p.addOval(ov(CX,H+420,r,r)); cv.save(); cv.clipPath(p.detach(),True); card(cv,b); cv.restore()
        else: card(cv,b)
FPS=30; SUB=8; SH=.55
def render(t,sub=SUB):
    acc=None
    for i in range(sub):
        s=skia.Surface(W,H); frame(s.getCanvas(),(t+(i/sub-.5)*SH/FPS-OFF)/BT); a=s.toarray(colorType=skia.kRGBA_8888_ColorType)[:,:,:3].astype(np.uint16); acc=a if acc is None else acc+a
    return (acc/sub+.5).astype(np.uint8)
if __name__=='__main__':
    from PIL import Image
    m=sys.argv[1]
    if m=='sheet':      # like the reference sheet: two frames a second, ten in a row
        st=float(sys.argv[2]) if len(sys.argv)>2 else 0; dt=float(sys.argv[3]) if len(sys.argv)>3 else .5; n=int((DUR-st)/dt) if len(sys.argv)<5 else int(sys.argv[4]); im=Image.new('RGB',(10*216,-(-n//10)*384))
        for i in range(n): im.paste(Image.fromarray(render(st+i*dt,2)).resize((216,384),Image.LANCZOS),((i%10)*216,i//10*384))
        im.save('/tmp/sheet.jpg',quality=90)
    elif m=='part':
        a,e,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','15','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',o],stdin=subprocess.PIPE)
        for i in range(a,e): ff.stdin.write(render(i/FPS).tobytes())
        ff.stdin.close(); ff.wait()
