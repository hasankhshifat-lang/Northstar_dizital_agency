"""Shot list + key action times for Short 24 (সূর্যাস্তে আকাশ লাল হয় কেন? path length of sunlight through the air,
jhalmuri cart on Cox's Bazar beach at sunset) -> cues.json. Run after voice_split.py. Word times come from the ElevenLabs word timings."""
import json
TL = json.load(open("timeline.json")); L = {l["id"]: l for l in TL["lines"]}
VEND = TL["voice_end"]; DUR = round(VEND + .9, 2)
TM, TBo, TB = 1.12, 1.12, 1.21
w = lambda lid, x, c0, tp: L[lid]["t0"] + (x - c0) / tp
pop = 0.30                                   # frame-1 event: Mama's palm-leaf fan swing blows a puff of muri off the cart
morning = w("b1", 1.28, 0, TBo)              # "সকালে" bubble: the red sun rising over a village in the morning
aha = w("m2", 6.88, 5.83, TM)                # "ঘুম" Mama's finger goes up; bubble: a sleepy sun with red eyes
path = w("t1", 3.6, 0, TB)                   # "আলোর পথ" tag
milk = w("t2", 7.24, 4.78, TB)               # "একটু দুধ" Bithi tips the spoon of milk into the bottle's open neck
torch = w("t2", 9.2, 4.78, TB)               # "টর্চ" the torch clicks on at the bottle's base
dusk = w("t3", 16.0, 10.18, TB)              # "সকাল-সন্ধ্যায়" the board's sun slides down to the horizon
long = w("t3", 20.0, 10.18, TB)              # "অনেক লম্বা পথ" the long path through the air lights up
scat = w("t3", 22.32, 10.18, TB)             # "নীল আলো চারদিকে" blue arrows leave the beam along the path
eyered = w("t3", 26.64, 10.18, TB)           # "লাল আর কমলা" the beam reaching the eye turns orange-red
right = L["t4"]["t0"]                        # "ঠিক ধরেছ!"
sink = L["m3"]["t1"] + .15                   # the sun slips under the sea during the cold pause (music cut)
orange = w("t5", 33.84, 29.18, TB)           # "কমলা" the cloud in the callout turns orange
shots = [
  [0, L["b1"]["t0"] - .1, "open"],
  [L["b1"]["t0"] - .1, L["m2"]["t0"] - .15, "boltuQ"],
  [L["m2"]["t0"] - .15, L["t1"]["t0"] - .15, "eyes"],
  [L["t1"]["t0"] - .15, L["t2"]["t0"] - .1, "enter"],
  [L["t2"]["t0"] - .1, L["t3"]["t0"] - .1, "demo"],
  [L["t3"]["t0"] - .1, L["b3"]["t0"] - .15, "path"],
  [L["b3"]["t0"] - .15, L["m3"]["t0"] - .3, "callback"],
  [L["m3"]["t0"] - .3, L["t5"]["t0"] - .1, "deadpan"],
  [L["t5"]["t0"] - .1, VEND, "puzzle"],
  [VEND, DUR, "end"],
]
r = lambda x: round(x, 3)
shots = [[r(a), r(b), n] for a, b, n in shots]
C = dict(DUR=DUR, VEND=r(VEND), pop=pop, morning=r(morning), aha=r(aha), path=r(path), milk=r(milk), torch=r(torch), dusk=r(dusk), long=r(long),
         scat=r(scat), eyered=r(eyered), right=r(right), sink=r(sink), orange=r(orange), shots=shots)
json.dump(C, open("cues.json", "w"), indent=1)
for s in shots: print(s)
print({k: v for k, v in C.items() if k != "shots"})
