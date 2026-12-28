"""Remake of the reference sad background music, synthesized from code.
Analysed from the reference: D minor, slow piano arpeggio over
Dm - Bb - F - A, soft string pad, sparse high melody (F-A-G-E).
Original synthesis, no sampled audio."""
import numpy as np, wave, sys
sr=44100; dur=60; t=np.arange(sr*dur)/sr; out=np.zeros_like(t)
N={'D2':73.42,'A1':55.0,'Bb1':58.27,'F2':87.31,'D3':146.83,'F3':174.61,'A3':220.0,
   'Bb2':116.54,'C4':261.63,'D4':293.66,'E4':329.63,'F4':349.23,'G4':392.0,'A4':440.0,'C5':523.25,'D5':587.33,'F5':698.46,'G5':783.99}
def piano(start,f,length=2.2,amp=0.20):
    seg=(t>=start)&(t<start+length); tt=t[seg]-start
    env=(1-np.exp(-tt*90))*np.exp(-tt*1.9)
    tone=sum(a*np.sin(2*np.pi*f*h*tt) for h,a in [(1,1),(2,0.45),(3,0.18),(4,0.07)])
    out[seg]+=amp*env*tone
def pad(start,freqs,length=7.5):
    seg=(t>=start)&(t<start+length); tt=t[seg]-start
    env=np.minimum(1,tt/2)*np.minimum(1,(length-tt)/2)
    for f in freqs:
        out[seg]+=0.045*env*(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2*f*tt))
# 8 bars of 7.5s: Dm Bb F A | Dm Bb F A
prog=[('D2',['D3','F3','A3'],['D4','F4','A4','F4']),
      ('Bb1',['Bb2','D3','F3'],['D4','F4','A4','F4']),
      ('F2',['F3','A3','C4'],['F4','A4','G4','F4']),
      ('A1',['A3','C4','E4'],['E4','A4','G4','E4'])]
for bar in range(8):
    root,padn,arp=prog[bar%4]; base=bar*7.5
    piano(base,N[root],4.5,0.30)
    pad(base,[N[n] for n in padn])
    for i,n in enumerate(arp*2):
        piano(base+0.9*i,N[n],2.4,0.16 if i%2 else 0.20)
# sparse emotional high melody, like the reference lead
mel=[(2,'F5',1.8),(4,'A4',1.6),(8,'G5',1.8),(11,'F5',2.2),(15,'E4',1.6),
     (19,'F4',2.0),(23,'A4',1.6),(26,'G4',1.8),(30,'G5',2.0),(34,'F5',2.2),
     (38,'E4',1.8),(42,'F4',2.0),(46,'A4',1.6),(50,'G4',1.8),(54,'F4',2.4),(57,'D4',2.8)]
for start,n,length in mel:
    piano(start,N[n],length+1.2,0.13)
out*=np.minimum(1,t/1.2)*np.minimum(1,(dur-t)/2.5)
stereo=np.stack([out,out*0.97],axis=1)
pcm=(np.clip(stereo,-0.95,0.95)*32767).astype(np.int16)
path=sys.argv[1] if len(sys.argv)>1 else '/tmp/remake.wav'
with wave.open(path,'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
print('wrote',path)
