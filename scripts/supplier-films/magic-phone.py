import cv2,numpy as np,subprocess
from PIL import Image,ImageDraw,ImageFont
c=cv2.VideoCapture('/tmp/clips/magic-3.mp4'); F=[]
while 1:
    ok,f=c.read()
    if not ok: break
    F.append(f)
g=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.float32) for f in F]
X0,Y0,X1,Y1=299,651,422,878; T=g[0][Y0:Y1,X0:X1]; cx,cy=(X0+X1)/2,(Y0+Y1)/2
mask=np.zeros_like(T); mask[:22]=1; mask[-22:]=1; mask[:,:16]=1; mask[:,-16:]=1
R=[]
for G in g:
    best=(-9,)
    for a in np.arange(-9,9.1,1.):
        for sc in (.94,.97,1.,1.03):
            M=cv2.getRotationMatrix2D((T.shape[1]/2,T.shape[0]/2),-a,sc); t2=cv2.warpAffine(T,M,(T.shape[1],T.shape[0]),borderMode=cv2.BORDER_REPLICATE); r=cv2.matchTemplate(G[590:930,250:470],t2,cv2.TM_CCORR_NORMED,mask=mask); r=np.nan_to_num(r,posinf=0); _,v,_,l=cv2.minMaxLoc(r)
            if v>best[0]: best=(v,l,a,sc)
    v,l,a,sc=best; R.append((250+l[0]+T.shape[1]/2,590+l[1]+T.shape[0]/2,sc,v,a))
R=np.array(R); print(R[::9].round(3))
# smooth lightly so that the picture sits still on the screen
K=np.array([1,2,3,2,1])/9; S=np.stack([np.convolve(np.pad(R[:,i],2,'edge'),K,'valid') for i in range(5)],1); S[82:]=S[82]; S[:,3]=S[:,2]*197; S[:,2]=S[:,2]*101
W,H=440,800; fo=lambda s:ImageFont.truetype('/home/claude/tk-main/tools/reels/kit/fonts/Heebo.ttf',s)
def ui(n):
    im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im); d.rounded_rectangle((90,130,350,350),60,fill='#1fae5b'); d.polygon([(130,330),(130,410),(210,345)],fill='#1fae5b')
    for x in(155,220,285): d.ellipse((x-17,223,x+17,257),fill='white')
    d.ellipse((290,80,410,200),fill='#e5203c'); f=fo(84); f.set_variation_by_axes([800]); d.text((350,138),str(n),font=f,fill='white',anchor='mm')
    f=fo(74); f.set_variation_by_axes([800]); d.text((220,500),'הודעה'if n==1 else 'הודעות',font=f,fill='#1d2b22',anchor='mm',direction='rtl'); d.text((220,590),'חדשה'if n==1 else 'חדשות',font=f,fill='#1d2b22',anchor='mm',direction='rtl'); return cv2.cvtColor(np.array(im),cv2.COLOR_RGB2BGR)
U={n:ui(n) for n in(1,2,3)}
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','716x1284','-r','24','-i','-','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','/tmp/clips/magic-3b.mp4'],stdin=subprocess.PIPE)
E=86
for j in range(112):
    i=j if j<E else 2*E-2-j; f=F[i]; t=j/24; n=1+(t>1.7)+(t>2.5); x,y,w,h,a=S[i]
    if t>.42:
        w2,h2=w-4,h-24; y2=y+5; th=np.deg2rad(a); R2=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]]); q=np.array([[-w2/2,-h2/2],[w2/2,-h2/2],[w2/2,h2/2],[-w2/2,h2/2]])@R2.T+[x,y2]
        M=cv2.getPerspectiveTransform(np.float32([[0,0],[W,0],[W,H],[0,H]]),np.float32(q)); o=cv2.warpPerspective(U[n],M,(716,1284),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_CONSTANT,borderValue=(255,255,255)).astype(np.float32)*np.array([1,.995,.985]); k=cv2.GaussianBlur(cv2.warpPerspective(np.full((H,W),1.,np.float32),M,(716,1284)),(7,7),0)[...,None]*min(1,(t-.42)/.1); f=(f*(1-k)+o*k).astype(np.uint8)
    p.stdin.write(f.tobytes())
p.stdin.close(); p.wait()
