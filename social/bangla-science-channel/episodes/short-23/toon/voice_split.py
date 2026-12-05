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
CUT = {"mama": [(0, 4.82), (4.84, 7.37), (7.40, 10.08)],
       "boltu": [(0, 3.26), (3.34, 5.98), (6.14, 9.96), (10.06, 12.0)],
       "bithi": [(0, 6.27), (6.28, 10.5), (10.5, 24.0), (24.01, 25.53), (25.54, 33.04)]}
ORDER = [("m1","mama",0),("b1","boltu",0),("m2","mama",1),("t1","bithi",0),("t2","bithi",1),
         ("b2","boltu",1),("t3","bithi",2),("b3","boltu",2),("t4","bithi",3),("m3","mama",2),("b4","boltu",3),("t5","bithi",4)]
TEXT = {"m1":"আকাশ এত নীল ক্যান জানস? রোজ ভোরে আমি নিজে রং কইরা দিই!",
        "b1":"তাহলে রাতে রংটা যায় কোথায়, মামা?",
        "m2":"উমম... শিশিরে ধুইয়া যায়!",
        "t1":"মামা, আকাশে কোনো রং নেই! সূর্যের সাদা আলোর ভেতরেই সব রং মিশে থাকে।",
        "t2":"দেখো, পানিতে এক ফোঁটা দুধ, আর পাশ থেকে টর্চ।",
        "b2":"আরে! পানিটা নীলচে দেখাচ্ছে!",
        "t3":"দুধের ছোট্ট কণাগুলো লাল আলোর চেয়ে নীল আলোকে অনেক বেশি চারদিকে ছড়িয়ে দেয়। আকাশে এই কাজটা করে বাতাসের অণু। ছড়ানো নীল আলো সব দিক থেকে চোখে আসে, তাই আকাশ নীল দেখায়।",
        "b3":"তাহলে মহাকাশে তো বাতাস নেই, তাই সেখানে আকাশ কালো?",
        "t4":"একদম ঠিক!",
        "m3":"তাইলে আমার রঙের বালতি...",
        "b4":"গোঁফে পড়ছে, মামা।",
        "t5":"ধাঁধা! গ্লাসের ওপাশ থেকে সোজা টর্চের দিকে তাকালে আলোটা কমলা দেখায় কেন? উত্তর কমেন্টে লেখো!"}
# beat BEFORE each line: paint drop lands at 0.3 s before m1; the paint drip + cold pause before b4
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
