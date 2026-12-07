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
def raw(f, t0, t1, tempo):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",f"{t0:.3f}","-to",f"{t1:.3f}","-i",f,"-af",f"atempo={tempo}","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).copy()
def load(f, rng, tempo):
    # rng = [(a, b), ...]: pieces of one take spliced with a short pause (for trimmed words)
    parts = []
    for i, (a, b) in enumerate(rng):
        p = raw(f, max(0, a - .01), b + .01, tempo); n = int(.015*SR); p[:n] *= np.linspace(0,1,n); p[-n:] *= np.linspace(1,0,n)
        parts += [p, np.zeros(int(.12*SR), np.float32)] if i < len(rng) - 1 else [p]
    x = np.concatenate(parts)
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
TEMPO = {"mama": 1.15, "boltu": 1.15, "bithi": 1.25}
# cuts per line (seconds in each take, from the ElevenLabs word timings); trimmed for EXP-bithi-001 (40–45 s):
# t1 ends after "নেই!", t2 drops "আলো পার হয়,", b1 ends after "না,", Boltu's callback line and Bithi's "একদম ঠিক!" are left out
CUT = {"m1": [(0.07, 3.6)], "m2": [(3.66, 7.52)], "m3": [(7.59, 9.52)],
       "b1": [(0.07, 2.8)], "b2": [(4.39, 7.6)], "b4": [(11.91, 15.28)],
       "t1": [(0.14, 2.32)], "t2": [(4.44, 7.92), (8.95, 12.8)], "t3": [(12.88, 30.88)], "t5": [(32.28, 38.56)]}
ORDER = [("m1","mama"),("b1","boltu"),("m2","mama"),("t1","bithi"),("t2","bithi"),("b2","boltu"),("t3","bithi"),("m3","mama"),("b4","boltu"),("t5","bithi")]
TEXT = {"m1":"ওই কালা মেঘটা ময়লা হইয়া গেছে! সাবান দিয়া ঘইষা দিই!",
        "b1":"কিন্তু মামা, বৃষ্টির পানি তো কালো না!",
        "m2":"উমম... তাইলে নিশ্চয়ই মেঘে কেউ কালি ঢালছে!",
        "t1":"মামা, মেঘে কালি নেই!",
        "t2":"দেখো, সাদা রুমালের পেছনে টর্চ। এক ভাঁজে ঝকঝকে সাদা। এবার অনেক ভাঁজ করি...",
        "b2":"আরে! একই সাদা রুমাল, অথচ এখন ধূসর!",
        "t3":"মেঘ হলো পানির অসংখ্য ছোট্ট ফোঁটা। ফোঁটাগুলো সব রঙের আলো সমানভাবে ছড়িয়ে দেয়, তাই পাতলা মেঘ সাদা। কিন্তু বৃষ্টির মেঘ অনেক পুরু। আলো ওপরেই ছড়িয়ে ফিরে যায়, নিচ পর্যন্ত খুব কম আসে, তাই নিচ থেকে মেঘটা ধূসর-কালো দেখায়।",
        "m3":"তাইলে মেঘটা আর ধোয়া লাগবো না?",
        "b4":"উল্টো, মেঘই এখন তোমার কাপড় ধুয়ে দিচ্ছে, মামা।",
        "t5":"ধাঁধা! মেঘ তো পানির ফোঁটা, তাহলে মেঘ আকাশ থেকে পড়ে যায় না কেন? উত্তর কমেন্টে লেখো!"}
# beat BEFORE each line: the soap-brush splat at 0.3 s before m1; the first raindrops fall in the cold pause before b4
GAP = {"m1": .45, "b1": .2, "m2": .2, "t1": .25, "t2": .2, "b2": .5, "t3": .2, "m3": .3, "b4": 1.6, "t5": .4}
os.makedirs("voices", exist_ok=True)
t = 0; tl = []; clips = []
for lid, who in ORDER:
    x = load(f"takes/{who}.mp3", CUT[lid], TEMPO[who])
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
