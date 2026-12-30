# Sounds of the animal films, all made here (free): python3 party-sfx.py <film> out.wav. The times are in films.json: "sfx": [[time, kind, volume?], ...].
import numpy as np, sys, wave, json, os
S=44100; f=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/films.json'))[sys.argv[1]]; o=np.zeros(int(S*(f['length']+3))); r=np.random.default_rng(4)
def tt(d): return np.arange(int(d*S))/S
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def noise(d): return r.standard_normal(int(d*S))
def poof(d=.9): t=tt(d); return lp(noise(d),14)*np.exp(-t*5)*2+np.sin(2*np.pi*(90*t-40*t*t))*np.exp(-t*9)*.9
def chime(base=1100,n=8,step=.05):
    x=np.zeros(int(S*(n*step+1.2)))
    for k in range(n): t=tt(1.1); q=base*2**(k*[2,3][k%2]/12); y=np.sin(2*np.pi*q*t)*np.exp(-t*5)*.16+np.sin(2*np.pi*q*2.76*t)*np.exp(-t*9)*.05; i=int(k*step*S); x[i:i+len(y)]+=y
    return x
def pop(q=620): t=tt(.16); return np.sin(2*np.pi*(q*t+900*t*t))*np.exp(-t*26)*.7
def thud(): t=tt(.3); return np.sin(2*np.pi*(150*t-120*t*t))*np.exp(-t*18)*.9
def whoosh(d=.6): t=tt(d); return lp(noise(d)-lp(noise(d),30),3)*np.sin(np.pi*t/d)**2*.4
def boing(): t=tt(.7); return np.sin(2*np.pi*(170*t+26*np.sin(2*np.pi*7*t)/7*np.exp(-t*3)+90*t*t))*np.exp(-t*5)*.6
def squeak(): t=tt(.22); return np.sin(2*np.pi*(820*t+700*t*t))*np.sin(np.pi*t/.22)*.22
def click(): t=tt(.09); return noise(.09)*np.exp(-t*90)*.6
def shutter(): x=np.zeros(int(S*.4)); c=click(); x[:len(c)]+=c; x[int(.09*S):int(.09*S)+len(c)]+=c*.8; return x
def sneeze(): t=tt(.55); return lp(noise(.55),5)*np.where(t<.06,t/.06,np.exp(-(t-.06)*9))*1.1
def splat(): t=tt(.35); return lp(noise(.35),22)*np.exp(-t*16)*3
def roll(): 
    x=np.zeros(int(S*1.7))
    for u in np.arange(0,1.6,.055): t=tt(.05); i=int(u*S); x[i:i+len(t)]+=r.standard_normal(len(t))*np.exp(-t*70)*.12*(.35+u/1.6)
    return x
def keys():
    x=np.zeros(int(S*1.5))
    for u in np.cumsum(r.uniform(.05,.12,13)): t=tt(.03); i=int(u*S); x[i:i+len(t)]+=lp(r.standard_normal(len(t)),3)*np.exp(-t*160)*.7
    return x
def ding(): t=tt(.9); return (np.sin(2*np.pi*1320*t)+.6*np.sin(2*np.pi*1980*t))*np.exp(-t*6)*.22
def wind(d=3.): t=tt(d); return lp(noise(d),40)*np.sin(np.pi*t/d)*(1+.4*np.sin(2*np.pi*.8*t))*.9
def up(): t=tt(1.6); return np.sin(2*np.pi*(260*t+190*t*t))*np.sin(np.pi*t/1.6)*.16
def down(): t=tt(1.1); return np.sin(2*np.pi*(900*t-300*t*t))*np.sin(np.pi*t/1.1)*.2
E=f['end']; ev=f['sfx']+[[E['from'],'whoosh'],[E['from']+.3,'pop'],[E['from']+1.05,'click']]+[[E['from']+1.35+i*.75,'ding'] for i in range(len(E['msgs']))]+[[E['last'],'whoosh'],[E['last']+.15,'chime',.8],[E['last']+1.1,'keys',.7]]
for e in ev: x=globals()[e[1]](); i=int(e[0]*S); n=min(len(x),len(o)-i); o[i:i+n]+=x[:n]*(e[2] if len(e)>2 else 1)
o=np.tanh(o[:int(S*f['length'])]*.85); w=wave.open(sys.argv[2],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(S); w.writeframes((o*30000).astype('<i2').tobytes())
