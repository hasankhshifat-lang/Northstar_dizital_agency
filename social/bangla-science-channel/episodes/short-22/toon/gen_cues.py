"""Shot list + key action times for Short 22 (সুই পানিতে ভাসে কেন? surface tension / পৃষ্ঠটান,
old-Dhaka tailor shop in the evening) -> cues.json. Run after voice_split.py. Word times come from the ElevenLabs word timings."""
import json
TL = json.load(open("timeline.json")); L = {l["id"]: l for l in TL["lines"]}
VEND = TL["voice_end"]; DUR = round(VEND + .9, 2)
TM, TBo, TB = 1.12, 1.12, 1.21
w = lambda lid, x, c0, tp: L[lid]["t0"] + (x - c0) / tp
pop = 0.30                                   # frame-1 event: Mama lets go of the needle, it lands on the water and floats (ring ripple)
close = w("m1", 3.04, 0, TM) - .05           # cut closer on "নিচে নিশ্চয়ই কাঁচ আছে!" (he knocks on the bowl looking for glass)
sink = w("b1", 1.52, 0, TBo)                 # "ভারী" Boltu's iron nail sinks in his glass
board = w("t1", 2.9, 0, TB) - .1             # "টানটান চামড়ার মতো" -> board: magnified water surface under the needle
skin = w("t1", 6.0, 0, TB)                   # "পৃষ্ঠটান" label
mol = w("t2", 7.6, 7.1, TB)                  # "কণারা" molecule view
top = w("t2", 9.76, 7.1, TB)                 # "ওপরের কণারা" highlight a surface particle
side = w("t2", 10.72, 7.1, TB)               # "পাশের" sideways pulls
down = w("t2", 11.56, 7.1, TB)               # "নিচের" downward pull
light = w("t2", 14.16, 7.1, TB)              # "হালকা সুই" back to the needle on the surface film
dip = w("t2", 17.36, 7.1, TB)                # "দেবে যায়" the film dips
notear = w("t2", 18.56, 7.1, TB)             # "ছেঁড়ে না"
touch = w("t3", 21.32, 19.59, TB)            # "দিই" Bithi touches the wet soap to the water's edge
lower = w("t3", 22.6, 19.59, TB)             # "টান কমিয়ে"
sinkN = w("t3", 24.4, 19.59, TB)             # "সুই ডুবে যায়" the needle sinks
bug = w("b2", 4.72, 3.56, TBo)               # "পোকারা" thought bubble: a pond bug standing on the film
place = w("m2", 5.76, 4.6, TM) + .1          # "ভাসাই" Mama lays the big scissors on the water
cut = L["m2"]["t1"] + .35                    # music cut: the scissors sink at once
shots = [
  [0, L["b1"]["t0"] - .1, "open"],
  [L["b1"]["t0"] - .1, L["t1"]["t0"] - .15, "boltuQ"],
  [L["t1"]["t0"] - .15, board, "enter"],
  [board, light - .1, "board"],
  [light - .1, L["t3"]["t0"] - .1, "dimple"],
  [L["t3"]["t0"] - .1, L["b2"]["t0"] - .1, "soap"],
  [L["b2"]["t0"] - .1, L["m2"]["t0"] - .15, "react"],
  [L["m2"]["t0"] - .15, L["m3"]["t0"] - .3, "scissors"],
  [L["m3"]["t0"] - .3, L["t5"]["t0"] - .1, "deadpan"],
  [L["t5"]["t0"] - .1, VEND, "puzzle"],
  [VEND, DUR, "end"],
]
r = lambda x: round(x, 3)
shots = [[r(a), r(b), n] for a, b, n in shots]
C = dict(DUR=DUR, VEND=r(VEND), pop=pop, close=r(close), sink=r(sink), board=r(board), skin=r(skin), mol=r(mol), top=r(top), side=r(side), down=r(down),
         light=r(light), dip=r(dip), notear=r(notear), touch=r(touch), lower=r(lower), sinkN=r(sinkN), bug=r(bug), place=r(place), cut=r(cut), shots=shots)
json.dump(C, open("cues.json", "w"), indent=1)
for s in shots: print(s)
print({k: v for k, v in C.items() if k != "shots"})
