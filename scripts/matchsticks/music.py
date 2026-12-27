# Music for one film: python3 music.py <film> -> <film>.wav at -14 LUFS. "music" in films.json (a number) picks the key, the chords, the pattern and the sound.
import sys,json,subprocess
name=sys.argv[1];film=json.load(open('films.json'))[name];S=film['music'];SUP=film.get('kind')=='sup'
import numpy as np,wave
R=48000;D=17.6;N=int(D*R);out=np.zeros((N,2));rng=np.random.default_rng(S)
def add(s,t,g=1,p=0):
    i=int(t*R);s=s[:max(0,N-i)];out[i:i+len(s),0]+=s*g*(1-p*.5);out[i:i+len(s),1]+=s*g*(1+p*.5)
f=lambda m:440*2**((m-69)/12)
def pluck(m,d,bright=.5):
    n=int(R/f(m));buf=rng.uniform(-1,1,n);k=int(d*R);y=np.empty(k)
    # smooth the burst a little for a nylon tone
    buf=bright*buf+(1-bright)*np.convolve(buf,np.ones(5)/5,'same')
    for i in range(0,k,n):
        seg=buf[:min(n,k-i)];y[i:i+len(seg)]=seg;buf=.996*.5*(buf+np.roll(buf,1))
    t=np.arange(k)/R;return y*np.minimum(1,(d-t)/.05)
def tone(m,d,dec=4):
    t=np.arange(int(d*R))/R;w=2*np.pi*f(m)*t;return (np.sin(w)+.3*np.sin(2*w))*np.exp(-t*dec)*np.minimum(1,t/.005)
def block(m,d=.08):
    t=np.arange(int(d*R))/R;return np.sin(2*np.pi*f(m)*t)*np.exp(-t*45)
o=.1
K=[0,-3,2,5,-5,3,-2,4][S%8]
CH=[[(41,[60,65,69,72]),(43,[59,62,67,71]),(45,[60,64,69,72]),(48,[60,64,67,72])],[(48,[60,64,67,72]),(45,[60,64,69,72]),(41,[60,65,69,72]),(43,[59,62,67,74])],[(45,[60,64,69,72]),(41,[60,65,69,72]),(48,[60,64,67,72]),(43,[59,62,67,71])]][S%3]
ch=[(r+K,[n+K for n in c]) for r,c in CH]
pat=[[0,1,2,3,1,2,3,2],[0,2,1,3,2,3,1,2],[3,2,1,2,0,1,2,1],[0,3,2,3,1,3,2,3]][S%4]
mel={}
for bar in range(4):
    tones=[n+12 for n in ch[bar][1]]+[ch[bar][1][0]+24]
    mel[bar]=[tones[int(rng.integers(len(tones)))] if rng.random()<(.8 if k%2==0 else .4) else None for k in range(8)]
BR=[.8,.45,.65][S%3]
for bar in range(9):
    t=o+bar*2;root,tr=ch[bar%4]
    if t>D-1.2:break
    clock=not SUP and 5.6<=t+.01<10.6
    for i in range(8):
        add(pluck(tr[pat[i]],1.6,.35),t+i*.25,.2 if i%2==0 else .14,(pat[i]-1.5)*.4)
    add(tone(root-12 if root>44 else root,1.6,2.5),t,.22);add(tone(root,.8,4),t+1,.12)
    if bar>=1:
        for i in range(8):
            m=mel[bar%4][i]
            if m and not clock:(add(pluck(m,1.2,BR),t+i*.25,.2,.2),add(tone(m+12,.9,6),t+i*.25,.1,-.3))
# shaker on the off-beats, and the far fireworks of film.html (film second T = file second T+.6)
for k in range(int((D-1)*4)):
    n=int(.05*R);add(np.diff(rng.standard_normal(n+1))*np.exp(-np.arange(n)/R*90),o+k*.25,.035 if k%2 else .015,.4)
# the clock: film second 5..10 = file second 5.6..10.6
for k in range(0 if SUP else 5):
    T=5.6+k
    add(block(88),T,.5+.05*k);add(block(81),T+.5,.3+.04*k)
for m,dt in((72,0),(76,.06),(79,.12),(84,.18)):add(pluck(m+K,1.6,.8),(8.6 if SUP else 10.6)+dt,.3)
for m,dt in((60,0),(64,.05),(67,.1),(72,.15),(76,.2),(84,.25)):add(pluck(m+K,2.6,.6),13.1+dt,.26)
e=np.ones(N);k=int(1.0*R);e[-k:]=np.linspace(1,0,k)**1.5;out*=e[:,None]
out=np.tanh(out*1.1);out/=abs(out).max()/.8
w=wave.open('raw.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((out*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i','raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',name+'.wav'],check=True)
