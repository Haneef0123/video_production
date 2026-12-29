import subprocess,numpy as np,librosa,soundfile as sf,json
SR=24000
log=json.load(open('log.json'))
subprocess.run(['/tmp/etts/bin/edge-tts','--voice','en-US-AndrewMultilingualNeural','--rate=+40%','--text','Captions, B-roll, effects,','--write-media','ph/10_11.mp3'],capture_output=True)
c,_=librosa.load('ph/10_11.mp3',sr=SR); c,_=librosa.effects.trim(c,top_db=40)
iv=librosa.effects.split(c,top_db=35,frame_length=512,hop_length=128)
gaps=[(iv[i][1],iv[i+1][0]) for i in range(len(iv)-1) if (iv[i+1][0]-iv[i][1])/SR>0.05]
a,b=gaps[-1]; print('split at',a/SR,b/SR)
seg={10:c[:a+int(0.01*SR)],11:c[b-int(0.01*SR):]}
out=[]
for l in log:
    i=l[0]
    if i in seg: y=seg[i].copy(); l[2]='+40% (joint)'
    else:
        y,_=librosa.load(f'ph/{i:02d}.mp3',sr=SR); y,_=librosa.effects.trim(y,top_db=40)
    f=int(0.004*SR); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f)
    l[5]=round(len(y)/SR,3); out+= [y,np.zeros(int(l[6]*SR))]
    print(l)
sf.write('voice_raw.wav',np.concatenate(out),SR); json.dump(log,open('log.json','w'))
