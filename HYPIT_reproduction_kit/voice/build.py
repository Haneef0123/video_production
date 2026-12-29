import subprocess,re,os,json,numpy as np,soundfile as sf,librosa
from plan import P
SR=24000; V='en-US-AndrewMultilingualNeural'; os.makedirs('ph',exist_ok=True)
def syl(t):
    t=t.lower().replace('25,000','twenty five thousand').replace('100','a hundred').replace(' ai ',' a i ').replace('b-roll','b roll')
    n=0
    for w in re.findall(r"[a-z']+",t):
        g=len(re.findall(r"[aeiouy]+",w))
        if w.endswith('e') and g>1 and not w.endswith('le'): g-=1
        n+=max(1,g)
    return n
def synth(text,rate,fn):
    for _ in range(6):
        if os.path.exists(fn+'.mp3'): os.remove(fn+'.mp3')
        subprocess.run(['/tmp/etts/bin/edge-tts','--voice',V,f'--rate={rate}','--text',text,'--write-media',fn+'.mp3'],capture_output=True)
        if os.path.exists(fn+'.mp3') and os.path.getsize(fn+'.mp3')>1000: break
    y,_=librosa.load(fn+'.mp3',sr=SR); yt,_=librosa.effects.trim(y,top_db=40); return yt
def pct(r): return f"{'+' if r>=0 else ''}{int(round(r*100))}%"
out=[];log=[]
for i,(tts,theirs,td,gap) in enumerate(P):
    target=td*syl(tts)/syl(theirs)
    r=0.12;best=None
    for it in range(5):
        y=synth(tts,pct(r),f'ph/{i:02d}'); d=len(y)/SR
        if best is None or abs(d-target)<abs(best[1]-target): best=(y.copy(),d,r)
        nr=max(-0.3,min(1.0,(1+r)*d/target-1))
        if abs(nr-r)<0.03: break
        r=nr
    y,d,r=best
    fade=int(0.004*SR); y[:fade]*=np.linspace(0,1,fade); y[-fade:]*=np.linspace(1,0,fade)
    out.append(y); out.append(np.zeros(int(gap*SR)))
    log.append((i,tts,pct(r),round(td,2),round(target,2),round(d,2),gap)); print(log[-1],flush=True)
sf.write('voice_raw.wav',np.concatenate(out),SR); json.dump(log,open('log.json','w'))
