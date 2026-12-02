"""Shot list + key action times for Short 20 (বরফ পানিতে ডোবে না কেন? ice floats / density, fish arot at a river ghat at dawn) -> cues.json. Run after voice_split.py."""
import json
TL = json.load(open("timeline.json")); L = {l["id"]: l for l in TL["lines"]}
VEND = TL["voice_end"]; DUR = round(VEND + 1.3, 2)
pop = 0.30                                     # frame-1 event: the ice block Mama is pressing under shoots up and splashes him
close = L["m1"]["t0"] + 2.40 / 1.12            # cut closer on "ভিতরে নিশ্চয়ই বেলুন ভরা!" (mama take word time 2.40 s)
TB = 1.14
t1 = L["t1"]["t0"]; t2 = L["t2"]["t0"]; t3 = L["t3"]["t0"]
dekho = t1 + 4.34 / TB                         # "দেখো!" Bithi holds up the frozen bottle
w2 = lambda x: t2 + (x - 5.87) / TB            # bithi take word times (silencedetect + Whisper) -> film time
w3 = lambda x: t3 + (x - 15.11) / TB
same = w2(5.87)                                # "একই পানি" two bottles, same line
weight = w2(6.56)                              # "একই ওজন" the balance stays level
vol = w2(7.44)                                 # "কিন্তু বরফ জায়গা নেয় বেশি" the frozen bottle bulges, level above the line
dens = w2(10.45)                               # "তাই বরফের ঘনত্ব কম" molecule boxes: water packed vs ice lattice with gaps
flo = w2(12.3)                                 # "কম ঘনত্বের জিনিস পানিতে ভাসে"
nine = w3(16.38)                               # "প্রায় দশ ভাগের নয় ভাগই..." the stripes count under the waterline
chop = L["m2"]["t1"] + .30                     # Mama's hammer knocks the tip off (music cut, cold pause)
rise = chop + .45                              # the block bobs up and a new tip rises
shots = [
  [0, L["b1"]["t0"] - .1, "open"],
  [L["b1"]["t0"] - .1, t1 - .2, "boltuQ"],
  [t1 - .2, t2 - .15, "enter"],
  [t2 - .15, t3 - .1, "board"],
  [t3 - .1, L["b2"]["t0"] - .1, "tenth"],
  [L["b2"]["t0"] - .1, L["m2"]["t0"] - .1, "tip"],
  [L["m2"]["t0"] - .1, L["m3"]["t0"] - .3, "chop"],
  [L["m3"]["t0"] - .3, L["t5"]["t0"] - .1, "deadpan"],
  [L["t5"]["t0"] - .1, VEND, "puzzle"],
  [VEND, DUR, "end"],
]
r = lambda x: round(x, 3)
shots = [[r(a), r(b), n] for a, b, n in shots]
json.dump({"DUR": DUR, "VEND": r(VEND), "pop": pop, "close": r(close), "dekho": r(dekho), "same": r(same), "weight": r(weight), "vol": r(vol),
           "dens": r(dens), "flo": r(flo), "nine": r(nine), "chop": r(chop), "rise": r(rise), "shots": shots}, open("cues.json", "w"), indent=1)
for s in shots: print(s)
print("DUR", DUR, dict(close=r(close), dekho=r(dekho), weight=r(weight), vol=r(vol), dens=r(dens), flo=r(flo), nine=r(nine), chop=r(chop)))
