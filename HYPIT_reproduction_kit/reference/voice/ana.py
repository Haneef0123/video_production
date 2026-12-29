import json,numpy as np,librosa,pyloudnorm as pyln,parselmouth
from resemblyzer import VoiceEncoder, preprocess_wav
d=json.load(open('../transcript.json'))
yf,sr=librosa.load('their.wav',sr=24000)
print('dur',len(yf)/sr,'LUFS',round(pyln.Meter(sr).integrated_loudness(yf),1),'peak dBFS',round(20*np.log10(np.abs(yf).max()),1))
W=[w for s in d for w in s['words']]
gaps=[(W[i]['e'],W[i+1]['s'],W[i+1]['s']-W[i]['e'],W[i]['w'].strip()) for i in range(len(W)-1)]
print('words',len(W),'span',round(W[-1]['e']-W[0]['s'],2),'WPM',round(len(W)/(W[-1]['e']-W[0]['s'])*60))
sp=sum(w['e']-w['s'] for w in W)+sum(g[2] for g in gaps if g[2]<=0.15)
print('articulation WPM',round(len(W)/sp*60))
print('pauses>0.12',[(round(a,2),round(g,2),t) for a,b,g,t in gaps if g>0.12])
P=parselmouth.Sound(yf,sr).to_pitch(0.01,60,300); pf=P.selected_array['frequency']; p=pf[pf>0]
st=12*np.log2(p/np.median(p))
print('f0 median',round(np.median(p)),'p5-95',np.percentile(p,[5,95]).round(),'range st',round(np.percentile(st,95)-np.percentile(st,5),1),'sd',round(st.std(),2))
print('centroid',round(float(np.median(librosa.feature.spectral_centroid(y=yf,sr=sr)))))
for s in d:
    n=len(s['words']); dur=s['words'][-1]['e']-s['words'][0]['s']
    print(f"{s['start']:5.2f}-{s['end']:5.2f} {n:2d}w {n/max(dur,.01)*60:4.0f}wpm | {s['text'].strip()}")
enc=VoiceEncoder(verbose=False)
e=enc.embed_utterance(preprocess_wav(yf[:int(44.5*sr)],source_sr=sr))
z,_=librosa.load('/workspace/repost-eval/voice/their.wav',sr=16000); e2=enc.embed_utterance(preprocess_wav(z[:int(45*16000)],source_sr=16000))
print('similarity vs DepbjidJHrj voice',round(float(np.dot(e,e2)),3))
import glob,os
for f in sorted(glob.glob('/workspace/repost-eval/voice/cand/*.mp3'))[:40]:
    c,_=librosa.load(f,sr=16000); ec=enc.embed_utterance(preprocess_wav(c,source_sr=16000)); print(f'{os.path.basename(f):45s} sim={float(np.dot(e,ec)):.3f}')
# sfx / music: digital silence + onsets in gaps
hop=240; r=librosa.feature.rms(y=yf,frame_length=480,hop_length=hop)[0]; db=20*np.log10(r+1e-9)
print('digital-silent frames %.1f%%'%(100*np.mean(db<-90)))
gdb=[]
for a,b,g,t in gaps:
    if g>0.25:
        seg=yf[int((a+.04)*sr):int((b-.04)*sr)]; gdb.append((round(a,2),round(20*np.log10(np.sqrt(np.mean(seg**2))+1e-9),1)))
print('gap RMS dB',gdb)
tail=yf[int(W[-1]['e']*sr+0.1*sr):]; print('tail dB',round(20*np.log10(np.sqrt(np.mean(tail**2))+1e-9),1),'len',round(len(tail)/sr,2))
on=librosa.onset.onset_detect(y=yf,sr=sr,units='time'); 
ins=[round(o,2) for o in on if any(a+0.03<o<b-0.03 for a,b,g,t in gaps if g>0.2)]
print('onsets inside gaps',ins)
