from PIL import Image,ImageDraw
import random
random.seed(8)
W,H=180,320
im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
# sky gradient: deep teal to pink-orange at horizon (y=170)
def lerp(a,b,t):return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
top=(14,22,64);mid=(52,44,110);hor=(236,120,120)
for y in range(0,175):
    t=y/175
    c=lerp(top,mid,t/.6) if t<.6 else lerp(mid,hor,(t-.6)/.4)
    # banding for pixel look
    d.line([(0,y),(W,y)],fill=tuple((v//6)*6 for v in c))
# moon
mx,my,r=60,52,22
d.ellipse([mx-r,my-r,mx+r,my+r],fill=(255,224,238))
d.ellipse([mx-r+7,my-r-3,mx+r+7,my+r-3],fill=lerp(top,mid,my/105))
d.ellipse([mx-r,my-r,mx+r,my+r],outline=None)
# redraw crescent properly
im2=Image.new('RGB',(W,H));
# sea
for y in range(175,250):
    t=(y-175)/75
    c=lerp((120,70,130),(12,40,84),t)
    d.line([(0,y),(W,y)],fill=tuple((v//5)*5 for v in c))
# moon/sun glow reflection stripes
for i in range(14):
    y=178+i*5;w=max(3,int(26-i*1.4)+random.randint(-3,3))
    d.line([(90-w//2,y),(90+w//2,y)],fill=(255,170,150) if i%2==0 else (236,120,120))
# far island
d.polygon([(100,175),(118,160),(130,152),(146,166),(160,175)],fill=(44,32,86))
# lighthouse on island
d.rectangle([128,128,134,160],fill=(240,236,250));d.rectangle([128,138,134,142],fill=(207,47,86));d.rectangle([127,124,135,128],fill=(60,50,100));d.rectangle([129,120,133,124],fill=(255,230,120))
# sand
d.polygon([(0,262),(60,246),(120,252),(180,240),(180,320),(0,320)],fill=(214,170,118))
for _ in range(260):
    x=random.randint(0,W-1);y=random.randint(255,319);d.point((x,y),fill=random.choice([(230,190,140),(190,148,100)]))
# wet shore
d.line([(0,262),(60,246),(120,252),(180,240)],fill=(255,240,220),width=2)
# palms at sides
def palm(x0,sx):
    for i in range(70):
        x=x0+sx*int(i*i/160);y=318-i*2
        d.rectangle([x,y,x+3,y+2],fill=(54,30,56))
    tx=x0+sx*int(69*69/160)+1;ty=318-138
    for ang in (-1.5,-0.9,-0.3,0.3,0.9,1.5):
        for k in range(20):
            px=tx+int(sx*(k*1.0)*(1 if ang>0 else -1)*abs(ang)*0.9+ (0 if abs(ang)>0.2 else 0));py=ty-int(k*0.5*(1.6-abs(ang)))+int(k*k*0.045*(1+abs(ang)))
            d.rectangle([px,py,px+2,py+2],fill=(26,70,66) if k%3 else (36,96,84))
palm(4,1);palm(176,-1)
im.save('ug-bg.png')
