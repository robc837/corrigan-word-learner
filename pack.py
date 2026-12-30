# pack.py <wav dir>: builds site/clips/NN.mp3 and site/clips.json from NNNNn.wav / NNNNs.wav
import json,subprocess,sys,pathlib,re
from concurrent.futures import ThreadPoolExecutor
R=pathlib.Path(__file__).parent/'site';wav=pathlib.Path(sys.argv[1])
h=(R/'index.html').read_text()
js="const slug="+h.split("const slug=")[1].split('\n')[0]+"\nconst shuffle="+h.split("const shuffle=")[1].split('\n')[0]+"\nconst W=require(process.argv[1]).map((w,i)=>[slug(w[0]),i]);console.log(JSON.stringify(shuffle(W,1837)))"
deck=json.loads(subprocess.check_output(['node','-e',js,str((R/'words.json').resolve())]))
enc=lambda f:subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-ac','1','-b:a','48k','-write_xing','0','-id3v2_version','0','-f','mp3','-'])
with ThreadPoolExecutor(4) as x: D=list(x.map(lambda d:[enc(wav/f'{d[1]:04d}{t}.wav') for t in 'ns'],deck))
(R/'clips').mkdir(exist_ok=True);idx=[]
for n in range(0,1000,20):
    b=b''
    for (i,_),(a,s) in zip(deck[n:n+20],D[n:n+20]):
        idx.append(f'"{i}":{json.dumps([n//20,len(b),len(a),len(b)+len(a),len(s)])}');b+=a+s
    (R/f'clips/{n//20:02d}.mp3').write_bytes(b)
(R/'clips.json').write_text('{\n'+',\n'.join(idx)+'\n}\n');print(len(idx))
