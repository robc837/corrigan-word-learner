import sys,os,numpy as np,soundfile as sf;sys.path.insert(0,'.')
from lines import L;from kokoro_onnx import Kokoro
k=Kokoro('kokoro.onnx','voices.bin');out=sys.argv[1];os.makedirs(out,exist_ok=True)
v=sum(k.get_voice_style(n)*float(w) for n,w in(a.split(':') for a in sys.argv[2].split(',')))
bad={c for _,p,_ in L.values() for c in p if c not in k.tokenizer.vocab};print('unknown symbols:',bad)
def f0(x,r):
  e=[];
  for i in range(0,len(x)-2048,1024):
    w=x[i:i+2048]*np.hanning(2048)
    if np.sqrt((w**2).mean())<.02:continue
    a=np.correlate(w,w,'full')[2047:];lo,hi=r//300,r//60;j=lo+a[lo:hi].argmax()
    if a[j]>.4*a[0]:e.append(r/j)
  return np.median(e) if e else 0
FAST=1.33  # brisk, but still clear
ps=[]
for n,(t,p,s) in L.items():
  x,r=k.create(p,voice=v.astype(np.float32),speed=s*FAST,lang='en-gb',is_phonemes=True);sf.write(f'{out}/{n}.wav',x,r);ps.append(f0(x,r))
print(out,'median pitch',round(np.median([p for p in ps if p])),'Hz')
