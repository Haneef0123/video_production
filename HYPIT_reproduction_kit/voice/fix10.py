import subprocess,numpy as np,librosa,soundfile as sf,json
SR=24000
def syn(r):
    subprocess.run(['/tmp/etts/bin/edge-tts','--voice','en-US-AndrewMultilingualNeural',f'--rate=+{r}%','--text','Captions, B-roll, effects,','--write-media','c.mp3'],capture_output=True)
    y,_=librosa.load('c.mp3',sr=SR); y,_=librosa.effects.trim(y,top_db=40); return y
for r in [40,55,70,85]:
    y=syn(r); iv=librosa.effects.split(y,top_db=35,frame_length=512,hop_length=128)
    # silences between intervals
    gaps=[(iv[i][1],iv[i+1][0]) for i in range(len(iv)-1) if (iv[i+1][0]-iv[i][1])/SR>0.06]
    print(r,len(y)/SR,[(round(a/SR,2),round((b-a)/SR,2)) for a,b in gaps])
    if r==55: sf.write('c55.wav',y,SR)
    globals()[f'y{r}']=(y,gaps)
