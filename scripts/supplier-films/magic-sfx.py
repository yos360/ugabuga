# Sounds of the magician film, all made here (free): python3 magic-sfx.py out.wav. Times follow films.json "magic" (set VANISH/HAT after looking at clip 1).
import numpy as np, sys, wave
S=44100; L=24; o=np.zeros(S*L+S); r=np.random.default_rng(4)
VANISH,HAT,CARDS=1.75,3.95,15.05
def put(t,x,g=1.): i=int(t*S); n=min(len(x),len(o)-i); o[i:i+n]+=x[:n]*g
def tt(d): return np.arange(int(d*S))/S
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def noise(d): return r.standard_normal(int(d*S))
def poof(d=.9): t=tt(d); return lp(noise(d),14)*np.exp(-t*5)*2.2+np.sin(2*np.pi*(90*t-40*t*t))*np.exp(-t*9)*.9
def chime(base,n,step,up=1): 
    x=np.zeros(int(S*(n*step+1.2)))
    for k in range(n): t=tt(1.1); f=base*2**((k if up else n-k)*[2,3][k%2]/12); y=np.sin(2*np.pi*f*t)*np.exp(-t*5)*.16+np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9)*.05; i=int(k*step*S); x[i:i+len(y)]+=y
    return x
def pop(f=620): t=tt(.16); return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*26)*.7
def thud(): t=tt(.3); return np.sin(2*np.pi*(150*t-120*t*t))*np.exp(-t*18)*.9+lp(noise(.3),6)*np.exp(-t*50)*.5
def whoosh(d=.6): t=tt(d); return (noise(d)-lp(noise(d),30))*np.sin(np.pi*t/d)**2*.22
def riffle(d):
    x=np.zeros(int(S*(d+.1)))
    for u in np.arange(0,d,.022): i=int((u+r.uniform(0,.008))*S); t=tt(.012); x[i:i+len(t)]+=r.standard_normal(len(t))*np.exp(-t*420)*.42*(.4+.6*np.sin(np.pi*u/d))
    return x
for u in np.arange(0,1.7,.055): t=tt(.05); put(u,(r.standard_normal(len(t))-0)*np.exp(-t*70)*.1*(.35+u/1.7))  # drum roll
put(VANISH-.3,whoosh(.4)); put(VANISH,poof()); put(VANISH+.1,chime(1100,9,.05),.9); put(HAT,thud()); put(HAT+.8,thud(),.4)
put(5.2,pop(420),.6); put(9.5,whoosh(.4)); put(9.6,chime(900,7,.05),.8)
for t,f in((10.4,620),(11.3,700),(12.1,800)): put(t,pop(f)); put(t+.05,chime(1500,2,.08),.7)
put(CARDS,poof(.6),.5); put(CARDS,riffle(3.1)); put(CARDS,whoosh(1.2),.8)
put(18.4,whoosh(.6),1.3); put(18.95,thud(),.4); put(19.15,whoosh(.5)); put(19.5,chime(800,12,.055),1.2)
o=o[:S*L]; o=np.tanh(o*.85); w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(S); w.writeframes((o*30000).astype('<i2').tobytes())
