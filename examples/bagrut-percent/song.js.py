import numpy as np,wave
R=48000;DUR=19.0;N=int(DUR*R);out=np.zeros((N,2));rng=np.random.default_rng(5)
def add(s,t,g=1,p=0):
    i=int(t*R)
    if i>=N:return
    s=s[:N-i];out[i:i+len(s),0]+=s*g*(1-p*.5);out[i:i+len(s),1]+=s*g*(1+p*.5)
f=lambda m:440*2**((m-69)/12)
def note(m,d,k='pluck'):
    t=np.arange(int(d*R))/R;w=2*np.pi*f(m)*t
    if k=='pluck':s=(np.sin(w)+.4*np.sin(2*w)*np.exp(-t*10)+.2*np.sin(3*w)*np.exp(-t*25))*np.exp(-t*6)
    elif k=='bass':s=(np.sin(w)+.3*np.sin(2*w))*np.exp(-t*3)
    elif k=='buzz':s=np.sign(np.sin(w))*.5*np.exp(-t*4)
    else:s=(np.sin(w)+.5*np.sin(w*1.004))*np.minimum(1,t/.1)*np.minimum(1,(d-t)/.3)
    return s*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)
def noise(d,dec):
    t=np.arange(int(d*R))/R;n=np.diff(rng.standard_normal(len(t)),prepend=0);return n*np.exp(-t*dec)
def kick():
    t=np.arange(int(.2*R))/R;return np.sin(2*np.pi*(52*t+8*(1-np.exp(-t*30))/3))*np.exp(-t*15)
b=.4  # 150 bpm
chords=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
mel=[76,None,72,76,79,None,77,76]
for bar in range(12):
    t=bar*1.6
    if t>=DUR-.5:break
    root,tr=chords[bar%4]
    soft=t>=4.0 and t<8.0   # mistake section: thinner
    for m in tr:add(note(m,1.7,'pad'),t,.03)
    for i in range(4):
        if not soft or i%2==0:add(kick(),t+i*b,.4)
        add(noise(.04,90),t+i*b+b/2,.04)
        add(note(root+(12 if i%2 else 0),.35,'bass'),t+i*b,.18)
    if t>=15.0:continue
    for i in range(8):
        m=mel[i]
        if m and not soft:add(note(m+[0,0,-5,2][bar%4]*0,.3),t+i*.2,.12,.3 if i%2 else -.3)
# question pops
for T,m in((0,84),(.2,88),(.5,91)):add(note(m,.2),T,.2)
# mistake: pops, then red cross buzz and 'לא עובד'
for T,m in((4.3,72),(4.8,74),(5.6,76)):add(note(m,.2),T,.18)
add(noise(.25,12),6.6,.25);add(note(40,.5,'buzz'),6.6,.2);add(note(39,.5,'buzz'),7.1,.2)
# the trick: bright, each multiplication a rising tick
add(note(88,.3),8.2,.2)
for i,m in enumerate((72,76,79,84)):add(note(m,.3),9.1+i*.8,.22)
add(note(96,.5),11.7,.22);add(note(91,.5),11.85,.18)
# ask
add(note(79,.2),13.2,.2);add(note(83,.2),13.4,.2);add(note(86,.5),13.6,.22)
# end card
for m in(60,64,67,72):add(note(m,1.6,'pad'),15.4,.07)
for T,m in((15.4,84),(15.8,88),(16.2,91)):add(note(m,.3),T,.2)
e=np.ones(N);k=int(1.0*R);e[-k:]=np.linspace(1,0,k)**1.5;out*=e[:,None]
out=np.tanh(out*1.1);out/=abs(out).max()/.8
w=wave.open('raw.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((out*32767).astype('<i2').tobytes())
