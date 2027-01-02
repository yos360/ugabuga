"""Cut our own ACE-Step track to the film. usage: music.py <mp3> <bpm> <phase> <jump from beat> <jump beats> -> raw.wav"""
import sys,numpy as np,librosa,soundfile as sf
from scipy.signal import butter,sosfiltfilt
from film import BPM,OFF,BT,DUR
f,bpm,ph,jf,jn=sys.argv[1],*map(float,sys.argv[2:6]); SR=48000; y,_=librosa.load(f,sr=SR,mono=False); y=np.vstack([y,y]) if y.ndim==1 else y
if abs(bpm-BPM)>.02: y=librosa.effects.time_stretch(y,rate=BPM/bpm); ph*=bpm/BPM
n=int(DUR*SR); out=np.zeros((2,n)); d=int(round((ph-OFF)*SR)); src=lambda a,l: np.pad(y,((0,0),(SR,SR*9)))[:,SR+a:SR+a+l]
cut=int((OFF+jf*BT-.03)*SR); jump=int(round(jn*BT*SR)); x=int(.03*SR); w=np.sqrt(np.linspace(0,1,x))
out=src(d,n).copy(); b=src(d+jump,n); out[:,cut+x:]=b[:,cut+x:]; out[:,cut:cut+x]=out[:,cut:cut+x]*w[::-1]+b[:,cut:cut+x]*w
t=np.arange(n)/SR; bt=(t-OFF)/BT; g=lambda a,e,r=.6,q=.9: np.clip((bt-a)/r,0,1)*np.clip((e-bt)/q,0,1)
def soft(x,fc): return sosfiltfilt(butter(2,fc,fs=SR,output='sos'),x,axis=1)
br=g(15.8,20.1); ni=g(35.8,45.6,1.,1.2)
out=out*(1-br)+soft(out,650)*1.25*br; out=out*(1-ni)+soft(out,1100)*.85*ni
out*=np.clip((DUR-t)/.45,0,1); sf.write('raw.wav',out.T/np.abs(out).max()*.9,SR)
