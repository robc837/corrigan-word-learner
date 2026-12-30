import re,json,unicodedata,sys,pathlib
R=pathlib.Path(__file__).parent; out=[];seen={}
for i in range(1,11):
    L=(R/f'src/{i}.txt').read_text().strip().split('\n'); t=L[0][1:]
    L+=[l.split('|',1)[1] for l in (R/'src/extra.txt').read_text().strip().split('\n') if l.split('|')[0]==str(i)]
    n=0
    for l in L[1:]:
        p=l.split('|'); assert len(p)==5,l
        if p[0] in seen: print('dup',p[0]); continue
        assert p[1] in 'anvd'; assert re.search('[A-Z]',p[2]),l
        seen[p[0]]=1; out.append([p[0],p[1],p[2],p[3],p[4],i-1]);n+=1
    print(i,t,n)
print(len(out))
drop=(R/'src/drop.txt').read_text().split()
print('unmatched drops',[d for d in drop if d not in seen])
cut=set([d for d in drop if d in seen][:len(out)-1000])
out=sorted([w for w in out if w[0] not in cut],key=lambda w:w[0].lower())
from collections import Counter
print(len(out),sorted(Counter(w[0][0] for w in out).items()),Counter(w[5] for w in out))
assert len(out)==1000 and len({w[3] for w in out})==1000
(R/'site').mkdir(exist_ok=True)
(R/'site/words.json').write_text('[\n'+',\n'.join(json.dumps(w,ensure_ascii=False) for w in out)+'\n]\n')
# check syllables/stress against CMUdict
if len(sys.argv)>1:
    d={}
    for l in open(sys.argv[1]):
        a=l.split('#')[0].split(); d.setdefault(re.sub(r'\(\d\)','',a[0]),[]).append([x[-1] for x in a[1:] if x[-1].isdigit()])
    miss=0
    for w in out:
        k=unicodedata.normalize('NFD',w[0]).encode('ascii','ignore').decode()
        c=d.get(k) or d.get(re.sub('is(e|ed)$',r'iz\1',k)) or d.get(k.replace('our','or'))
        if not c: miss+=1; continue
        s=w[2].split('-'); st=[j for j,x in enumerate(s) if x.isupper()]
        if not any(len(x)==len(s) and any(x[j]=='1' for j in st) for x in c): print(w[0],w[2],c)
        # word used in example?
    print('not in cmu',miss)
    for w in out:
        if w[0][:4].lower() not in w[4].lower(): print('EX',w[0],w[4])
