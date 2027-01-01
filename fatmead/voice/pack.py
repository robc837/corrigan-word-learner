import soundfile as sf,numpy as np,json,subprocess,sys;sys.path.insert(0,'.')
from lines import L
R=24000;out=[np.zeros(R//4,'f')];t=.25;ix={}
for n in L:
  x,_=sf.read(f'lewis/{n}.wav',dtype='float32');i=np.where(abs(x)>.01)[0];x=x[max(0,i[0]-480):i[-1]+1800]
  x=np.tanh(x/np.sqrt((x[abs(x)>.02]**2).mean())*.24*1.3)/1.05;x[-600:]*=np.linspace(1,0,600)
  ix[n]=[round(t,2),round(len(x)/R,2)];pad=np.zeros(R//4+(-len(x)-R//4)%240,'f');out+=[x,pad];t+=(len(x)+len(pad))/R
sf.write('all.wav',np.concatenate(out),R)
subprocess.run('ffmpeg -y -loglevel error -i all.wav -ac 1 -b:a 48k -map_metadata -1 /home/user/corrigan-word-learner/fatmead/voice.mp3',shell=True,check=True)
x=ix.pop('baines');ix.update({k:x for k in('big8','fuse4','zap7','thin5')})  # his favourite, used in several places
open('ix.json','w').write(json.dumps(ix,separators=(',',':')));print(round(t),'s')
