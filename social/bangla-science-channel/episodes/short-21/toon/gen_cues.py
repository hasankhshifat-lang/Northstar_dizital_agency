"""Shot list + key action times for Short 21 (প্রেশার কুকারে রান্না তাড়াতাড়ি হয় কেন? boiling point rises with pressure,
bachelor mess kitchen at night) -> cues.json. Run after voice_split.py. Word times come from the ElevenLabs word timings."""
import json
TL = json.load(open("timeline.json")); L = {l["id"]: l for l in TL["lines"]}
VEND = TL["voice_end"]; DUR = round(VEND + .9, 2)
TM, TBo, TB = 1.12, 1.12, 1.19
w = lambda lid, x, c0, tp: L[lid]["t0"] + (x - c0) / tp
pop = 0.30                                   # frame-1 event: the cooker whistle lifts and blasts steam at Mama's "mic" ladle
close = w("m1", 2.04, 0, TM) - .05           # cut closer on "সিটি দিলেই রান্না ফাস্ট!"
lid = w("t1", 1.76, 0, TB)                   # "ঢাকনা আটকানো" Bithi taps the locked lid handle
steam = w("t1", 3.36, 0, TB)                 # "বাষ্প বের হতে পারে না" -> board: steam trapped vs escaping
press = w("t1", 5.48, 0, TB)                 # "ভেতরে চাপ বাড়ে" pressure arrows grow
bp = w("t2", 7.627, 6.38, TB)                # "স্ফুটনাঙ্ক বাড়ে" thermometers appear
open100 = w("t2", 10.44, 6.38, TB)           # "১০০ ডিগ্রিতেই ফোটে" open pot thermometer stops at 100
c120 = w("t2", 13.24, 6.38, TB)              # "প্রায় ১২০" cooker thermometer climbs to 120
grain = w("t2", 15.04, 6.38, TB) - .1        # "বেশি গরমে চাল তাড়াতাড়ি সেদ্ধ" back in the kitchen: two grains
soft = w("t2", 16.84, 6.38, TB)              # "সেদ্ধ" Bithi's grain squashes soft
weight = w("t3", 18.44, 17.71, TB)           # "সিটির ভারটা মুখ চেপে রাখে"
more = w("t3", 20.36, 17.71, TB)             # "চাপ বেশি হলে"
lift = w("t3", 21.52, 17.71, TB)             # "উঠে" the weight lifts
vent = w("t3", 22.4, 17.71, TB)              # "বাড়তি বাষ্প ছেড়ে দেয়"
place = w("m2", 4.96, 3.82, TM) + .1         # "সিটি বসাই" Mama sets the spare whistle on the kettle lid
cut = L["m2"]["t1"] + .35                    # music cut: the kettle steams from its open spout, the whistle never moves
shots = [
  [0, L["b1"]["t0"] - .1, "open"],
  [L["b1"]["t0"] - .1, L["t1"]["t0"] - .15, "boltuQ"],
  [L["t1"]["t0"] - .15, steam - .1, "enter"],
  [steam - .1, grain, "board"],
  [grain, L["t3"]["t0"] - .1, "grain"],
  [L["t3"]["t0"] - .1, L["b2"]["t0"] - .1, "whistle"],
  [L["b2"]["t0"] - .1, L["m2"]["t0"] - .15, "react"],
  [L["m2"]["t0"] - .15, L["m3"]["t0"] - .3, "kettle"],
  [L["m3"]["t0"] - .3, L["t5"]["t0"] - .1, "deadpan"],
  [L["t5"]["t0"] - .1, VEND, "puzzle"],
  [VEND, DUR, "end"],
]
r = lambda x: round(x, 3)
shots = [[r(a), r(b), n] for a, b, n in shots]
C = dict(DUR=DUR, VEND=r(VEND), pop=pop, close=r(close), lid=r(lid), steam=r(steam), press=r(press), bp=r(bp), open100=r(open100), c120=r(c120),
         grain=r(grain), soft=r(soft), weight=r(weight), more=r(more), lift=r(lift), vent=r(vent), place=r(place), cut=r(cut), shots=shots)
json.dump(C, open("cues.json", "w"), indent=1)
for s in shots: print(s)
print({k: v for k, v in C.items() if k != "shots"})
