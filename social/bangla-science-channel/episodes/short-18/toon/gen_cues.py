"""Shot list + key action times for Short 18 (হাতের কি নিজের মগজ আছে? reflex action / প্রতিবর্ত ক্রিয়া) -> cues.json. Run after voice_split.py."""
import json
TL = json.load(open("timeline.json")); L = {l["id"]: l for l in TL["lines"]}
VEND = TL["voice_end"]; DUR = round(VEND + 1.8, 2)
touch = 0.28                                   # frame-1 event: Mama's flattening fingers touch the side of the hot coal iron
jerk = 0.36                                    # ...the hand snaps back BEFORE his face knows (the reflex on screen)
feel = 0.80                                    # face catches up: eyes pop ("উফ!" lands with the voice)
t2 = L["t2"]["t0"]; TEMPO = 1.12
w = lambda take: t2 + (take - 6.38) / TEMPO    # word times in the bithi take (Whisper words) -> film time
skin = w(6.5)                                  # "চামড়া গরম টের পেল"
s0, s1 = w(8.3), w(10.9)                       # sensory pulse: fingertip -> spinal cord ("খবর ছুটল স্নায়ু দিয়ে সুষুম্নাকাণ্ডে")
m0, m1 = w(12.0), w(13.6)                      # motor pulse: cord -> muscle ("হুকুম গেল পেশিতে")
yank = w(13.75)                                # "হাত সরাও!" the hand on the board jerks away
b0, b1 = s1, w(17.6)                           # the slow message up the cord to the brain arrives late
pain = w(17.9)                                 # "ব্যথা টের পেলে পরে" brain flashes
chips = [L["t3"]["t0"] + .2, L["t3"]["t0"] + 1.9, L["t3"]["t0"] + 2.9, L["t3"]["t0"] + 3.7]   # প্রতিবর্ত ক্রিয়া / দ্রুত / ইচ্ছার বাইরে / বাঁচায়
tapB = L["t4"]["t1"] + .15                     # Bithi taps below Boltu's kneecap with a rolled newspaper
tapM = L["m2"]["t1"] + .35                     # ...then below Mama's (he ordered it not to move)
shots = [
  [0, L["b1"]["t0"] - .1, "open"],
  [L["b1"]["t0"] - .1, L["t1"]["t0"] - .3, "boltuQ"],
  [L["t1"]["t0"] - .3, L["t1"]["t1"] - .05, "enter"],
  [L["t1"]["t1"] - .05, L["t3"]["t0"] - .1, "arc"],
  [L["t3"]["t0"] - .1, L["b2"]["t0"] - .1, "name"],
  [L["b2"]["t0"] - .1, L["t4"]["t0"] + 1.3, "ask"],
  [L["t4"]["t0"] + 1.3, tapB + .9, "kneeB"],
  [tapB + .9, L["m2"]["t0"] - .1, "laugh"],
  [L["m2"]["t0"] - .1, tapM - .45, "order"],
  [tapM - .45, tapM + 1.0, "kneeM"],
  [tapM + 1.0, L["m3"]["t0"] - .05, "pause"],
  [L["m3"]["t0"] - .05, L["t5"]["t0"] - .05, "deadpan"],
  [L["t5"]["t0"] - .05, VEND, "puzzle"],
  [VEND, DUR, "end"],
]
r = lambda x: round(x, 3)
shots = [[r(a), r(b), n] for a, b, n in shots]
json.dump({"DUR": DUR, "VEND": r(VEND), "touch": touch, "jerk": jerk, "feel": feel, "skin": r(skin), "s0": r(s0), "s1": r(s1), "m0": r(m0), "m1": r(m1),
           "yank": r(yank), "b0": r(b0), "b1": r(b1), "pain": r(pain), "chips": [r(c) for c in chips], "tapB": r(tapB), "tapM": r(tapM), "shots": shots}, open("cues.json", "w"), indent=1)
for s in shots: print(s)
print("DUR", DUR, {k: r(v) for k, v in dict(skin=skin, s0=s0, s1=s1, m0=m0, m1=m1, yank=yank, b1=b1, pain=pain, tapB=tapB, tapM=tapM).items()})
