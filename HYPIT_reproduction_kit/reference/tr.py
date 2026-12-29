from faster_whisper import WhisperModel
m=WhisperModel("small.en",device="cpu",compute_type="int8")
segs,_=m.transcribe(__import__("numpy").frombuffer(open("a.wav","rb").read()[44:],dtype="int16").astype("float32")/32768,word_timestamps=True,vad_filter=False)
import json
out=[]
for s in segs:
    print(f"[{s.start:5.2f}-{s.end:5.2f}] {s.text.strip()}")
    out.append(dict(start=s.start,end=s.end,text=s.text,words=[dict(w=w.word,s=w.start,e=w.end) for w in s.words]))
json.dump(out,open("transcript.json","w"),indent=1)
