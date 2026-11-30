"""Shot list + key action times for Short 19 (চোখের মণি ছোট-বড় হয় কেন? pupil / তারারন্ধ্র, photo studio at load-shedding) -> cues.json. Run after voice_split.py."""
import json
TL = json.load(open("timeline.json")); L = {l["id"]: l for l in TL["lines"]}
VEND = TL["voice_end"]; DUR = round(VEND + 1.3, 2)
lamp = 0.30                                    # frame-1 event: the power returns, the studio lamp blazes
shrink = (0.38, 0.75)                          # ...and Boltu's pupil, huge in Mama's magnifier, snaps small
close = 2.40                                   # cut closer as Mama starts "বল্টু, তোর চোখ কারেন্টে চলে!"
t2 = L["t2"]["t0"]; t3 = L["t3"]["t0"]; TB = 1.16
w2 = lambda x: t2 + (x - 6.37) / TB            # bithi take word times (silencedetect + Whisper) -> film time
w3 = lambda x: t3 + (x - 16.48) / TB
bright = w2(8.64)                              # "বেশি আলোতে" lamp on the board, ring muscle squeezes, pupil small
dark = w2(12.2)                                # "অন্ধকারে" lamp off, radial muscle pulls, pupil big
even = w2(13.32)                               # "তাই চোখে আলো ঢোকে মাপমতো"
chips = [w3(16.6), w3(18.0)]                   # প্রতিবর্ত ক্রিয়া / নিজে থেকেই হয়
ayna = w3(19.45)                               # "আয়নায়..." the mirror test insert
cover = w3(20.5)                               # Boltu's palm over one eye ("ঢাকো")
uncover = w3(22.15)                            # "সরাও" the palm slides away; the pupil shrinks 0.25 s later
off = L["m2"]["t1"] + .35                      # the power cuts again (load-shedding): only eyes in the dark
back = L["t5"]["t0"] - .05                     # power back for the puzzle
shots = [
  [0, L["b1"]["t0"] - .1, "open"],
  [L["b1"]["t0"] - .1, L["t1"]["t0"] - .2, "boltuQ"],
  [L["t1"]["t0"] - .2, L["t1"]["t1"] - .05, "enter"],
  [L["t1"]["t1"] - .05, t3 - .1, "iris"],
  [t3 - .1, ayna - .1, "name"],
  [ayna - .1, L["b2"]["t0"] - .1, "mirror"],
  [L["b2"]["t0"] - .1, L["m2"]["t0"] - .1, "laugh"],
  [L["m2"]["t0"] - .1, off, "order"],
  [off, L["m3"]["t0"] - .05, "dark"],
  [L["m3"]["t0"] - .05, back, "deadpan"],
  [back, VEND, "puzzle"],
  [VEND, DUR, "end"],
]
r = lambda x: round(x, 3)
shots = [[r(a), r(b), n] for a, b, n in shots]
json.dump({"DUR": DUR, "VEND": r(VEND), "lamp": lamp, "shrink": shrink, "close": close, "bright": r(bright), "dark": r(dark), "even": r(even),
           "chips": [r(c) for c in chips], "ayna": r(ayna), "cover": r(cover), "uncover": r(uncover), "off": r(off), "back": r(back), "shots": shots}, open("cues.json", "w"), indent=1)
for s in shots: print(s)
print("DUR", DUR, dict(bright=r(bright), dark=r(dark), even=r(even), ayna=r(ayna), cover=r(cover), uncover=r(uncover), off=r(off)))
