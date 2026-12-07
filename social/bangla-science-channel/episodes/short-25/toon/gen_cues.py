"""Shot list + key action times for Short 25 (বৃষ্টির মেঘ কালো কেন? thin clouds scatter all colours = white; a thick rain cloud sends
little light out of its base = grey-dark from below; dhobi ghat by a pond in a Sylhet tea-garden village) -> cues.json.
Run after voice_split.py. Word times inside a line come from Groq Whisper word timestamps on the cut voice files (voices/<id>.wav)."""
import json
TL = json.load(open("timeline.json")); L = {l["id"]: l for l in TL["lines"]}
VEND = TL["voice_end"]; DUR = round(VEND + .85, 2)
w = lambda lid, x: L[lid]["t0"] + x
pop = 0.30                       # frame-1 event: Mama's soap brush on the bamboo pole "scrubs" the cloud, a splat of suds flies off
clear = w("b1", 1.0)             # "বৃষ্টির পানি" bubble: clear raindrops falling into a glass
aha = w("m2", 1.0)               # "তাইলে নিশ্চয়ই" Mama's finger goes up; bubble: an ink pot pouring onto a cloud
noink = w("t1", .9)              # "কালি নেই!" tag
torch = w("t2", 1.42)            # "টর্চ" Bithi clicks the torch on behind the handkerchief
one = w("t2", 1.94)              # "এক ভাঁজে ঝকঝকে সাদা" tag
fold = w("t2", 3.88)             # "এবার অনেক ভাঁজ" Bithi folds the handkerchief: 1 → 2 → 4 → 8 layers
drops = w("t3", .46)             # "পানির অসংখ্য ছোট্ট ফোঁটা" board: zoom into the cloud, droplets
allc = w("t3", 2.86)             # "সব রঙের আলো" coloured rays scattered from a droplet in all directions
thin = w("t3", 5.04)             # "তাই পাতলা মেঘ সাদা"
thick = w("t3", 6.26)            # "কিন্তু বৃষ্টির মেঘ অনেক পুরু" the thick rain cloud grows beside it
back = w("t3", 8.42)             # "আলো ওপরেই ছড়িয়ে ফিরে যায়" arrows bounce back up off the top
little = w("t3", 9.72)           # "নিচ পর্যন্ত খুব কম আসে" one faint arrow leaves the base
grey = w("t3", 11.6)             # "তাই নিচ থেকে ... ধূসর-কালো" the base darkens, a viewer below
rain = L["m3"]["t1"] + .25       # the first raindrops fall on the drying laundry in the cold pause (music cut)
fall = w("t5", 2.96)             # "পড়ে যায় না কেন?" the callout's droplets + "?"
shots = [
  [0, L["b1"]["t0"] - .1, "open"],
  [L["b1"]["t0"] - .1, L["m2"]["t0"] - .12, "boltuQ"],
  [L["m2"]["t0"] - .12, L["t1"]["t0"] - .12, "ink"],
  [L["t1"]["t0"] - .12, L["t2"]["t0"] - .1, "enter"],
  [L["t2"]["t0"] - .1, L["t3"]["t0"] - .1, "demo"],
  [L["t3"]["t0"] - .1, thick - .1, "board"],
  [thick - .1, L["m3"]["t0"] - .25, "sky"],
  [L["m3"]["t0"] - .25, L["t5"]["t0"] - .1, "deadpan"],
  [L["t5"]["t0"] - .1, VEND, "puzzle"],
  [VEND, DUR, "end"],
]
r = lambda x: round(x, 3)
shots = [[r(a), r(b), n] for a, b, n in shots]
C = dict(DUR=DUR, VEND=r(VEND), pop=pop, clear=r(clear), aha=r(aha), noink=r(noink), torch=r(torch), one=r(one), fold=r(fold), drops=r(drops),
         allc=r(allc), thin=r(thin), thick=r(thick), back=r(back), little=r(little), grey=r(grey), rain=r(rain), fall=r(fall), shots=shots)
json.dump(C, open("cues.json", "w"), indent=1)
for s in shots: print(s)
print({k: v for k, v in C.items() if k != "shots"})
