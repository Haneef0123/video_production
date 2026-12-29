import numpy as np,soundfile as sf,json,subprocess,pyloudnorm as pyln
SR=24000; TAIL=1.25
log=json.load(open('log.json')); v,_=sf.read('voice_raw.wav')
st=[];en=[];t=0
for l in log: st.append(t); t+=l[5]; en.append(t); t+=l[6]
v=np.concatenate([v,np.zeros(int(TAIL*SR))]); N=len(v)
sf.write('v_pad.wav',v,SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','v_pad.wav','-af','highshelf=f=2500:g=3.5,acompressor=threshold=-20dB:ratio=3:attack=5:release=60:makeup=1','-ar','24000','-ac','1','v_proc.wav'],check=True)
vp,_=sf.read('v_proc.wav'); vp=vp[:N]
mask=np.zeros(N,bool)
for a,b in zip(st,en): mask[int(a*SR):min(N,int((b+0.015)*SR))]=True
vp[~mask]=0.0
speech_rms=np.sqrt(np.mean(vp[mask]**2))
def ding(f,dur=0.45,tau=0.13):
    tt=np.arange(int(dur*SR))/SR; e=np.exp(-tt/tau)*np.minimum(1,tt/0.004)
    return e*(np.sin(2*np.pi*f*tt)+0.12*np.sin(2*np.pi*2*f*tt)+0.04*np.sin(2*np.pi*3*f*tt))
def tick(f): return ding(f,0.06,0.012)
def pop(f): return ding(f,0.18,0.04)
def click():
    n=int(0.006*SR); x=np.random.RandomState(1).randn(n)*np.exp(-np.arange(n)/(0.0012*SR))
    return np.convolve(x,[1,-1],'same')
s=np.zeros(N); placed=[]
def place(x,t0,rel_db,active,name):
    a=int(t0*SR); x=x[:max(0,min(len(x),N-a))]
    act=x[:int(active*SR)]; r=np.sqrt(np.mean(act**2))+1e-12
    s[a:a+len(x)]+=speech_rms*10**(rel_db/20)/r*x; placed.append((name,round(t0,2)))
# (segment index whose END the event follows, offset s, kind, freq) -- measured from the reference gaps
EV=[(0,0.03,'ding',1108),(0,0.26,'ding',1109),(2,0.25,'pop',608),(3,0.41,'tick',2147),(4,0.30,'ding',616),
    (7,0.16,'ding',1175),(8,0.47,'tick',2825),(9,0.28,'tick',2590),(9,0.45,'pop',732),(10,0.23,'click',0),
    (11,0.04,'click',0),(11,0.38,'ding',1293),(12,0.40,'ding',1355),(12,0.53,'tick',1935),(14,0.25,'tick',2084),
    (17,0.05,'tick',1802),(20,0.32,'ding',875),(22,0.05,'click',0),(22,0.37,'ding',1569),(23,0.07,'pop',522)]
for k,off,kind,f in EV:
    t0=en[k]+off
    if kind=='ding': place(ding(f),t0,-13.5,0.3,f'ding {f}Hz')
    elif kind=='pop': place(pop(f),t0,-12,0.1,f'pop {f}Hz')
    elif kind=='tick': place(tick(f),t0,-17,0.03,f'tick {f}Hz')
    else: place(click(),t0,-8,0.006,'click')
json.dump(placed,open('sfx_times.json','w'))
meter=pyln.Meter(SR)
def master(x,name):
    g=10**((-17.2-meter.integrated_loudness(x))/20); y=x*g
    lim=10**(-1.6/20)
    if np.abs(y).max()>lim:
        y=np.where(np.abs(y)>lim*0.9, np.sign(y)*(lim*0.9+(lim*0.1)*np.tanh((np.abs(y)-lim*0.9)/(lim*0.1))), y)
        y*=10**((-17.2-meter.integrated_loudness(y))/20)
    y[np.abs(y)<1e-9]=0
    sf.write(name+'.wav',y,SR,subtype='PCM_16')
    subprocess.run(['ffmpeg','-v','error','-y','-i',name+'.wav','-codec:a','libmp3lame','-b:a','192k',name+'.mp3'],check=True)
    print(name,'LUFS %.2f peak %.2f dBFS dur %.2f'%(meter.integrated_loudness(y),20*np.log10(np.abs(y).max()),len(y)/SR))
master(vp+s,'/workspace/share/hypit/hypit_voice_A_theirstyle')
master(vp,'/workspace/share/hypit/hypit_voice_A_nosfx')
