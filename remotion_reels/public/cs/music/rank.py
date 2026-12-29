import sys, glob, os, json, numpy as np, librosa
sys.path.insert(0, '/Users/haneefshaikh/Documents/Video_production/tools/earshot')
S = sys.argv[1]
ROOT = '/Users/haneefshaikh/Documents/Video_production'
meta = {t['file']: t for t in json.load(open(f'{ROOT}/reel_kit_v2/assets/tracks.json'))}
SR = 22050

def tempo(y):
    _, P = librosa.effects.hpss(y)
    oe = librosa.onset.onset_strength(y=P, sr=SR)
    t0 = float(librosa.feature.tempo(onset_envelope=oe, sr=SR, aggregate=np.mean)[0])  # prior-weighted coarse tempo
    fps = SR / 512; best = (0, 0); oe = oe - oe.mean()
    for bpm in np.arange(t0 * 0.96, t0 * 1.04, 0.1):  # refine within +-4%
        lag = fps * 60 / bpm
        sc = sum(np.dot(oe[:-int(round(k * lag))], oe[int(round(k * lag)):]) / (len(oe) - k * lag) for k in (1, 2, 4))
        if sc > best[0]: best = (sc, bpm)
    return best[1], P

def melprof(P):
    m = librosa.power_to_db(librosa.feature.melspectrogram(y=P, sr=SR, n_mels=32).mean(1))
    return m - m.mean()

def energetic_start(y):
    # first time from which 1 s low+full RMS stays near the track's loud level for 24 s
    rms = librosa.feature.rms(y=y, frame_length=SR, hop_length=SR // 4)[0]
    db = 20 * np.log10(rms + 1e-9); hi = np.percentile(db, 90)
    ok = db > hi - 4; need = 24 * 4
    for i in range(len(ok) - need):
        if ok[i:i + need].mean() > 0.95: return i / 4
    return float(np.argmax(db) / 4)

from earshot.models import clap
C = clap.get()
GENRES = ['upbeat funky pop', 'deep house', 'tech house', 'minimal techno', 'hip hop beat', 'trap', 'EDM festival drop',
          'cinematic epic drums', 'electro funk groove', 'chill lofi', 'disco', 'afrobeat', 'commercial advertising jingle',
          'video game chiptune', 'ambient pad', 'rock guitar', 'dubstep', 'lofi hip hop beat', 'corporate technology background music', 'future bass', 'dark cinematic tension', 'boom bap']
T = C.embed_text(GENRES)

ref, _ = librosa.load(f'{S}/ref_music.wav', sr=SR)
rbpm, rP = tempo(ref)
r48, _ = librosa.load(f'{S}/ref_music.wav', sr=48000)
rE = C.embed_audio([r48])[0]
rG = (rE @ T.T); print(f'REF bpm {rbpm:.1f}; CLAP genre top:', [GENRES[i] for i in np.argsort(rG)[::-1][:5]])
rM = melprof(rP)

rows = []
for f in sorted(glob.glob(f'{ROOT}/work/mixkit/dl/*.mp3')):
    k = os.path.basename(f)[:-4]
    y, _ = librosa.load(f, sr=SR)
    st = meta[k]['drop'] if k in meta else energetic_start(y)
    seg = y[int(st * SR):int((st + 20) * SR)]
    bpm, P = tempo(seg)
    tdist = min(abs(np.log2(bpm * r / rbpm)) for r in (0.5, 1, 2))
    x48, _ = librosa.load(f, sr=48000, offset=st, duration=20)
    E = C.embed_audio([x48])[0]
    cos = float(E @ rE)
    G = E @ T.T; gcos = float(np.corrcoef(G, rG)[0, 1])
    mel = float(np.corrcoef(melprof(P), rM)[0, 1])
    rows.append(dict(k=k, st=st, bpm=bpm, tdist=tdist, clap=cos, genre=gcos, mel=mel,
                     tags=[GENRES[i] for i in np.argsort(G)[::-1][:3]]))

def z(v): v = np.array(v); return (v - v.mean()) / (v.std() + 1e-9)
sc = z([r['clap'] for r in rows]) + 0.7 * z([r['genre'] for r in rows]) + 0.5 * z([r['mel'] for r in rows]) \
     - 1.0 * z([r['tdist'] for r in rows])
for r, s in zip(rows, sc): r['score'] = float(s)
rows.sort(key=lambda r: -r['score'])
for r in rows:
    print(f"{r['k']:26s} score {r['score']:+.2f}  bpm {r['bpm']:6.1f} (d{r['tdist']:.3f})  clap {r['clap']:.3f}  genre {r['genre']:.2f}  mel {r['mel']:.2f}  start {r['st']:.1f}  {r['tags']}")
json.dump(rows, open(f'{S}/rank.json', 'w'), indent=1)
