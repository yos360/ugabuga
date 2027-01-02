"""cut the owner's own track so that its beats fall on the film's beats: music.py <mp3> <bpm> <phase> <start beat> <dur> <out>"""
import sys,numpy as np,librosa,soundfile as sf
f,bpm,ph,sb,D,o=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5]),sys.argv[6]; SR=48000
y,_=librosa.load(f,sr=SR,mono=False); y=np.vstack([y,y]) if y.ndim==1 else y
if abs(bpm-120)>.02: y=librosa.effects.time_stretch(y,rate=120/bpm); ph*=bpm/120
a=ph+sb*.5-.1; i=int(round(a*SR)); n=int(D*SR); pad=max(0,-i); y=np.pad(y,((0,0),(pad,SR))); out=y[:,i+pad:i+pad+n].copy()
t=np.arange(out.shape[1])/SR; out*=np.clip(t/.012,0,1)*np.clip((D-t)/.5,0,1); sf.write(o,(out/np.abs(out).max()*.9).T,SR)
