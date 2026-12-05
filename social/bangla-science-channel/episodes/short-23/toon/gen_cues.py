"""Shot list + key action times for Short 23 (আকাশ নীল কেন? scattering of sunlight by air molecules,
upper deck canteen of a river launch at midday) -> cues.json. Run after voice_split.py. Word times come from the ElevenLabs word timings."""
import json
TL = json.load(open("timeline.json")); L = {l["id"]: l for l in TL["lines"]}
VEND = TL["voice_end"]; DUR = round(VEND + .9, 2)
TM, TBo, TB = 1.12, 1.12, 1.21
w = lambda lid, x, c0, tp: L[lid]["t0"] + (x - c0) / tp
pop = 0.30                                   # frame-1 event: a fat drop of blue paint falls off Mama's roller and splats on the counter
paint = w("m1", 3.76, 0, TM)                 # "রং কইরা দিই" he rolls the roller across the sky
night = w("b1", .88, 0, TBo)                 # "রাতে" thought bubble: the same sky at night (dark, moon, stars)
dew = w("m2", 5.88, 4.84, TM)                # "শিশিরে" Mama's bubble: dew drops washing the blue off the sky
white = w("t1", 2.88, 0, TB) - .1            # "সূর্যের সাদা আলো" -> board: sunbeam
split = w("t1", 4.84, 0, TB)                 # "সব রং" the white beam fans into its colours
milk = w("t2", 8.24, 6.28, TB)               # "দুধ" one drop of milk from the spoon into the glass
torch = w("t2", 9.68, 6.28, TB)              # "টর্চ" the torch clicks on from the side
red = w("t3", 12.32, 10.5, TB)               # "লাল আলোর চেয়ে" red goes straight through
blue = w("t3", 13.36, 10.5, TB)              # "নীল আলোকে" blue bounces off the particles
spread = w("t3", 15.4, 10.5, TB)             # "ছড়িয়ে দেয়" blue arrows every way
air = w("t3", 16.32, 10.5, TB)               # "আকাশে এই কাজটা করে বাতাসের অণু" -> sky view with air molecules
eyes = w("t3", 19.2, 10.5, TB)               # "ছড়ানো নীল আলো সব দিক থেকে চোখে আসে"
sky = w("t3", 22.2, 10.5, TB)                # "তাই আকাশ নীল দেখায়"
space = w("b3", 6.64, 6.14, TBo)             # "মহাকাশে" camera view rises above the air layer: black sky
right = L["t4"]["t0"]                        # "একদম ঠিক!"
drip = L["m3"]["t1"] + .45                   # the blob drips from the roller onto Mama's moustache; music cut (cold pause)
orange = w("t5", 30.28, 25.54, TB)           # "কমলা"
shots = [
  [0, L["b1"]["t0"] - .1, "open"],
  [L["b1"]["t0"] - .1, L["m2"]["t0"] - .15, "boltuQ"],
  [L["m2"]["t0"] - .15, L["t1"]["t0"] - .15, "dew"],
  [L["t1"]["t0"] - .15, white, "enter"],
  [white, L["t2"]["t0"] - .1, "white"],
  [L["t2"]["t0"] - .1, L["t3"]["t0"] - .1, "demo"],
  [L["t3"]["t0"] - .1, L["b3"]["t0"] - .15, "scatter"],
  [L["b3"]["t0"] - .15, L["m3"]["t0"] - .3, "space"],
  [L["m3"]["t0"] - .3, L["t5"]["t0"] - .1, "deadpan"],
  [L["t5"]["t0"] - .1, VEND, "puzzle"],
  [VEND, DUR, "end"],
]
r = lambda x: round(x, 3)
shots = [[r(a), r(b), n] for a, b, n in shots]
C = dict(DUR=DUR, VEND=r(VEND), pop=pop, paint=r(paint), night=r(night), dew=r(dew), white=r(white), split=r(split), milk=r(milk), torch=r(torch),
         red=r(red), blue=r(blue), spread=r(spread), air=r(air), eyes=r(eyes), sky=r(sky), space=r(space), right=r(right), drip=r(drip), orange=r(orange), shots=shots)
json.dump(C, open("cues.json", "w"), indent=1)
for s in shots: print(s)
print({k: v for k, v in C.items() if k != "shots"})
