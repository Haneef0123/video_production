import sys,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8')
def load(f): return np.frombuffer(open(f,'rb').read()[44:],dtype='int16').astype('float32')/32768
for f in sys.argv[1:]:
  s,_=m.transcribe(load(f),initial_prompt='The tool is called Hypit.');print(f,[x.text for x in s])
  s,_=m.transcribe(load(f));print(f,'noprompt',[x.text for x in s])
