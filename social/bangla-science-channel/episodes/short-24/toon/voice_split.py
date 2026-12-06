"""Cut the three ElevenLabs takes into lines, speed up slightly, fixed gain per line, lay out with beats ->
voices/<id>.wav, voices/vo.wav, timeline.json (start/end per line) and voices/lips.json (o/b per 1/24 s)."""
import subprocess, re, json, os, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
SR = 48000
def segs(f, d=0.7):
    out = subprocess.run(["ffmpeg","-i",f,"-af",f"silencedetect=noise=-38dB:d={d}","-f","null","-"],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",out)]; en=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",out)]
    m=re.search(r"Duration: (\d+):(\d+):([\d.]+)",out); dur=int(m.group(2))*60+float(m.group(3))
    s=[];cur=0.0
    for a,b in zip(st,en):
        if a-cur>0.3: s.append([cur,a])
        cur=b
    if dur-cur>0.3: s.append([cur,dur])
    return s
def load(f, t0, t1, tempo):
    x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",f"{t0:.3f}","-to",f"{t1:.3f}","-i",f,"-af",f"atempo={tempo}","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).copy()
    # trim silence at the edges (-45 dB), keep 60 ms
    fr = SR // 100; e = np.array([np.sqrt((x[i:i+fr]**2).mean()) for i in range(0, len(x)-fr, fr)]); on = np.where(e > 10**(-45/20))[0]
    a = max(0, on[0]*fr - int(.06*SR)); b = min(len(x), (on[-1]+1)*fr + int(.12*SR)); x = x[a:b]
    # compress internal pauses longer than 0.22 s to 0.22 s (keeps the rhythm, saves time)
    fr2 = SR // 100; e2 = np.array([np.sqrt((x[i:i+fr2]**2).mean()) for i in range(0, len(x)-fr2, fr2)]); quiet = e2 < 10**(-42/20)
    keep = np.ones(len(x), bool); run = 0
    for i, qv in enumerate(quiet):
        run = run + 1 if qv else 0
        if run > 22: keep[i*fr2:(i+1)*fr2] = False
    x = x[keep]
    f = int(.03*SR); x[:f] *= np.linspace(0,1,f); f2 = int(.1*SR); x[-f2:] *= np.linspace(1,0,f2)
    fr = x[:len(x)//480*480].reshape(-1,480); r = np.sqrt((fr**2).mean(1)); act = r[r > 10**(-40/20)]
    g = 10**(-20/20)/max(1e-6, np.sqrt((act**2).mean())); g = min(g, 10**(-1/20)/max(1e-6, np.abs(x).max()))
    return x * g
TEMPO = {"mama": 1.12, "boltu": 1.12, "bithi": 1.21}
# explicit cuts per take (seconds), from the ElevenLabs word timings (+ Whisper check)
CUT = {"mama": [(0, 5.80), (5.83, 9.38), (9.40, 11.44)],
       "boltu": [(0, 3.92), (4.0, 8.74), (8.80, 11.5), (11.62, 13.68)],
       "bithi": [(0, 4.77), (4.78, 10.17), (10.18, 27.99), (28.0, 29.18), (29.18, 36.48)]}
ORDER = [("m1","mama",0),("b1","boltu",0),("m2","mama",1),("t1","bithi",0),("t2","bithi",1),
         ("b2","boltu",1),("t3","bithi",2),("b3","boltu",2),("t4","bithi",3),("m3","mama",2),("b4","boltu",3),("t5","bithi",4)]
TEXT = {"m1":"সূর্যটা সারাদিন জ্বইলা জ্বইলা গরমে লাল হইয়া গেছে! দাঁড়া, একটু বাতাস দিই!",
        "b1":"কিন্তু মামা, সকালে ওঠার সময়ও তো সূর্য লাল থাকে!",
        "m2":"উমম... ঘুম থেইকা উঠলে চোখ লাল হয় না?",
        "t1":"মামা, সূর্যের রং বদলায় না, বদলায় আলোর পথ!",
        "t2":"দেখো, লম্বা বোতলে পানি আর একটু দুধ, আর এক মাথায় টর্চ।",
        "b2":"আরে! টর্চের কাছে পানিটা নীলচে, কিন্তু শেষ মাথায় কমলা!",
        "t3":"দুপুরে সূর্য মাথার ওপরে, তখন আলো বাতাসের অল্প পথ পেরিয়ে আসে। কিন্তু সকাল-সন্ধ্যায় সূর্য থাকে দিগন্তে, আলোকে পেরোতে হয় অনেক লম্বা পথ। পথেই নীল আলো চারদিকে ছড়িয়ে পড়ে, তাই আমাদের চোখে বেশি আসে লাল আর কমলা।",
        "b3":"তাই তো আগের ধাঁধায় টর্চটা কমলা দেখাচ্ছিল!",
        "t4":"ঠিক ধরেছ!",
        "m3":"তাইলে আমার পাখার বাতাস...",
        "b4":"সূর্য তো ডুবে গেছে, মামা।",
        "t5":"ধাঁধা! মেঘ তো সাদা, তাহলে সূর্যাস্তের সময় মেঘও কমলা দেখায় কেন? উত্তর কমেন্টে লেখো!"}
# beat BEFORE each line: the fan gust at 0.3 s before m1; the sun sinks during the cold pause before b4
GAP = {"m1": .45, "b1": .25, "m2": .25, "t1": .3, "t2": .25, "b2": .6, "t3": .25, "b3": .3, "t4": .2, "m3": .35, "b4": 1.9, "t5": .5}
S = {w: CUT[w] for w in TEMPO}
os.makedirs("voices", exist_ok=True)
t = 0; tl = []; clips = []
for lid, who, k in ORDER:
    a, b = S[who][k]; x = load(f"takes/{who}.mp3", max(0, a-.01), b+.01, TEMPO[who])
    t += GAP[lid]; tl.append({"id": lid, "who": who, "t0": round(t,3), "t1": round(t+len(x)/SR,3), "text": TEXT[lid]})
    clips.append((t, x)); t += len(x)/SR
    import soundfile as sf; sf.write(f"voices/{lid}.wav", x, SR)
END = round(t + .2, 3)
vo = np.zeros(int((END + 3) * SR), np.float32)
for t0, x in clips: i = int(t0*SR); vo[i:i+len(x)] += x
import soundfile as sf; sf.write("voices/vo.wav", vo, SR)
# lip sync envelopes (style: RMS openness + spectral brightness at 24 Hz)
lips = {}
for (t0, x), L in zip(clips, tl):
    hop = SR // 24; o, bb = [], []
    p = None; R = []; C = []
    for i in range(0, len(x), hop):
        w = x[i:i+int(.05*SR)]
        if len(w) < 64: w = np.pad(w, (0, 64-len(w)))
        R.append(np.sqrt((w**2).mean())); sp = np.abs(np.fft.rfft(w * np.hanning(len(w)))); fq = np.fft.rfftfreq(len(w), 1/SR)
        C.append((sp*fq).sum()/(sp.sum()+1e-9))
    R = np.array(R); p = np.percentile(R, 95) + 1e-9
    lips[L["id"]] = {"o": [round(float(np.clip((r/p-.1)/.8,0,1)),2) for r in R], "b": [round(float(np.clip((c-1200)/2600,0,1)),2) for c in C]}
json.dump({"voice_end": END, "lines": tl}, open("timeline.json","w"), ensure_ascii=False, indent=1)
json.dump(lips, open("voices/lips.json","w"))
for L in tl: print(L["id"], L["who"], L["t0"], L["t1"])
print("voice end", END)
