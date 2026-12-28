import numpy as np,wave
R=48000;N=int(14.6*R);out=np.zeros((N,2));rng=np.random.default_rng(11)
def add(s,t,g=1,p=0):
    i=int(t*R);s=s[:max(0,N-i)];out[i:i+len(s),0]+=s*g*(1-p*.5);out[i:i+len(s),1]+=s*g*(1+p*.5)
f=lambda m:440*2**((m-69)/12)
def note(m,d,k='pluck'):
    t=np.arange(int(d*R))/R;w=2*np.pi*f(m)*t
    if k=='pluck':s=(np.sin(w)+.35*np.sin(2*w)*np.exp(-t*9)+.18*np.sin(4*w)*np.exp(-t*20))*np.exp(-t*5)
    elif k=='bass':s=(np.sin(w)+.3*np.sin(2*w))*np.exp(-t*3.2)
    else:s=(np.sin(w)+.5*np.sin(w*1.003)+.2*np.sin(2*w))*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.3)
    return s*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)
def noise(d,dec,hp=1):
    t=np.arange(int(d*R))/R;n=rng.standard_normal(len(t));n=np.diff(n,prepend=0) if hp else n;return n*np.exp(-t*dec)
def kick():
    t=np.arange(int(.22*R))/R;return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))/2.8))*np.exp(-t*14)
b=.5;o=.1  # 120 bpm; bar lines fall on .6+... seconds of film time
ch=[(38,[62,65,69]),(34,[62,65,70]),(41,[60,65,69]),(36,[60,64,67])]
mel=[81,None,77,81,86,None,84,81, 82,None,77,82,86,None,82,77, 84,None,81,84,89,None,84,81, 79,None,76,79,84,None,88,84]
for bar in range(8):
    t=o+bar*2;root,tr=ch[bar%4]
    if t>13.5:break
    clock=3.2<=t+.01<8.2
    for m in tr:add(note(m,2.1,'pad'),t,.035,(m%3-1)*.6)
    for i in range(4):
        add(kick(),t+i*b,.42);add(noise(.05,90),t+i*b+.25,.035,.4)
        add(note(root+(12 if i%2 else 0)-0,.45,'bass'),t+i*b,.2)
        if i%2:add(noise(.14,30),t+i*b,.05,-.2)
    for i in range(8):
        m=mel[(bar%4)*8+i]
        if m and not(clock and i%2):add(note(m-(12 if clock else 0),.5),t+i*.25,.13 if clock else .17,.3 if i%2 else -.3)
# the clock: film second 4.6..9.6 = file second 5.2..10.2
for k in range(5):
    T=3.2+k
    for h,m in((0,96),(.5,91)):add(note(m,.09),T+h,.3+.05*k)
for m in(62,65,69,74):add(note(m,1.1),8.2,.16)
for i,T in enumerate((.9,1.25,1.6,1.95)):add(note(84+[0,2,4,7][i],.25),T,.2)
for m in(65,69,72,77):add(note(m,1.6),10.6+(m-65)*.012,.14)
e=np.ones(N);k=int(.9*R);e[-k:]=np.linspace(1,0,k)**1.5;out*=e[:,None]
out=np.tanh(out*1.1);out/=abs(out).max()/.8
w=wave.open('raw.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((out*32767).astype('<i2').tobytes())
