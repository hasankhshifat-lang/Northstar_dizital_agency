import json, os
# Storyboard = the shot list below. Each shot's purpose is in the comment above it.
# Newspaper line boxes: Library of Congress ALTO OCR TextLine coordinates scaled to raw/<id>.jpg (raw/<id>.lines.json, made
# by the research step from the page's ALTO XML; raw/ is git-ignored); boxes on one printed row are merged. Every quoted
# line was read on the scan itself (crops checked by eye); see FACTS.md. OCR misreads corrected from the scans: Herald
# 5 Dec 1869 "270 days" (OCR "2.0 days"); Evening Telegraph 17 Mar 1870 "Barnum" (OCR "Carnum"); Twain sketch "a plaster
# cast" (OCR "a plotter rant").
# Structure for this episode (variation from the last five): THE GIANT'S AGE. The opening is a printed claim of proof
# ("These are proofs of a giant race on this continent"), not a toll, a time, a verdict or a sentence of blame. The film
# follows the giant's printed AGE as each theory replaced the last (a petrified man; "a long time"; "the marks of the
# ages"; 220-250 years; "for ages"; "very recently buried"; carved July 1868), with AGE AS PRINTED cards, a lab-style
# chemistry beat, a Twain coda, and a compare of "for ages" against eleven months in the ground.
# Set: Hoaxes in Print (1/3; next: the Moon Hoax, 1835).
H = os.path.dirname(os.path.abspath(__file__))
LN = {}
def L(item, *ranges):
    if item not in LN: LN[item] = json.load(open(f'{H}/raw/{item}.lines.json'))
    out = []
    for r in ranges:
        a, b = (r, r) if isinstance(r, int) else r
        out += [LN[item][i][1:] for i in range(a, b + 1)]
    rows = []                                   # merge boxes on the same printed row
    for bx in sorted(out, key=lambda b: (b[1], b[0])):
        for r in rows:
            ov = min(r[3], bx[3]) - max(r[1], bx[1])
            if ov > 0.5 * min(r[3] - r[1], bx[3] - bx[1]) and abs(r[0] - bx[0]) < 700:
                r[0], r[1], r[2], r[3] = min(r[0], bx[0]), min(r[1], bx[1]), max(r[2], bx[2]), max(r[3], bx[3]); break
        else: rows.append(list(bx))
    return sorted(rows, key=lambda b: b[1])

items = [
 dict(id="ash", kind="paper", src="raw/ash.jpg", label="ASHTABULA WEEKLY TELEGRAPH · OHIO · SAT 30 OCT 1869 · P. 2", short="Ashtabula Weekly Telegraph, 30 Oct 1869", catalog="LCCN sn83035216", row="\"proofs of a giant race\""),
 dict(id="giant", kind="negative", src="raw/ph_giant.jpg", crop=[330, 500, 5420, 4060], horizon=520, inches=9, label="THE CARDIFF GIANT IN ITS PIT · 1869 · C. O. GOTT (BAIN COPY)", short="Cardiff Giant, photograph copyright 1869 by C. O. Gott (Bain News Service copy)", catalog="LC-B2-2781-13", credit="Bain News Service"),
 dict(id="dodge", kind="paper", src="raw/dodge.jpg", label="DODGEVILLE CHRONICLE · WISCONSIN · FRI 12 NOV 1869 · P. 1", short="Dodgeville Chronicle, 12 Nov 1869", catalog="LCCN sn85033019", row="\"inhumed a long time\""),
 dict(id="et17", kind="paper", src="raw/et17.jpg", label="THE EVENING TELEGRAPH · PHILADELPHIA · THU 17 MAR 1870 · P. 6", short="Evening Telegraph, 17 Mar 1870 (from the Buffalo Courier, 14 Mar)", catalog="LCCN sn83025925", row="\"liked to be humbugged\""),
 dict(id="her22", kind="paper", src="raw/her22.jpg", label="THE NEW YORK HERALD · WED 22 DEC 1869 · P. 12", short="New York Herald, 22 Dec 1869", catalog="LCCN sn83030313", row="\"there for ages\""),
 dict(id="her5", kind="paper", src="raw/her5.jpg", label="THE NEW YORK HERALD · SUN 5 DEC 1869 · P. 5", short="New York Herald, 5 Dec 1869", catalog="LCCN sn83030313", row="\"270 days\""),
 dict(id="bf", kind="paper", src="raw/bf.jpg", label="BELLOWS FALLS TIMES · VERMONT · FRI 10 DEC 1869 · P. 1", short="Bellows Falls Times, 10 Dec 1869", catalog="LCCN sn84022549", row="\"very recently buried\""),
 dict(id="marsh", kind="negative", src="raw/ph_marsh.jpg", crop=[640, 712, 3675, 5775], horizon=4600, inches=7, label="PROF. O. C. MARSH · YALE COLLEGE · BRADY-HANDY", short="Prof. O. C. Marsh (Brady-Handy collection)", catalog="LC-BH832-175", credit="Brady-Handy Collection"),
 dict(id="cfg", kind="paper", src="raw/cfg.jpg", label="CEDAR FALLS GAZETTE · IOWA · FRI 17 DEC 1869 · P. 1", short="Cedar Falls Gazette, 17 Dec 1869", catalog="LCCN sn83025161", row="\"George Hull\""),
 dict(id="mpt", kind="paper", src="raw/mpt.jpg", inches=14, label="MINERAL POINT TRIBUNE · WISCONSIN · THU 17 FEB 1870 · P. 6", short="Mineral Point Tribune, 17 Feb 1870 (from the Chicago Tribune, 2 Feb)", catalog="LCCN sn86086770", row="\"hair would not petrify\""),
 dict(id="et11", kind="paper", src="raw/et11.jpg", label="THE EVENING TELEGRAPH · PHILADELPHIA · FRI 11 FEB 1870 · P. 4", short="Evening Telegraph, 11 Feb 1870", catalog="LCCN sn83025925", row="\"any number to order\""),
 dict(id="mpt3", kind="paper", src="raw/mpt3.jpg", inches=14, label="MINERAL POINT TRIBUNE · WISCONSIN · THU 3 FEB 1870 · P. 7", short="Mineral Point Tribune, 3 Feb 1870 (Mark Twain's ghost sketch)", catalog="LCCN sn86086770", row="\"its own ghost\""),
]
B = dict(
 # Ashtabula Weekly Telegraph, 30 Oct 1869
 a_head=L('ash', 372), a_body=L('ash', (373, 377)), a_ten=L('ash', (377, 381)), a_meas=L('ash', (385, 388)),
 a_phys=L('ash', (409, 412)), a_race=L('ash', (422, 428)),
 d_hall=L('dodge', (828, 833)),
 # Evening Telegraph, 17 Mar 1870 (Buffalo Courier, 14 Mar)
 s_date=L('et17', (7, 9)), s_leav=L('et17', (17, 20)), s_ward=L('et17', (22, 28)), s_boyn=L('et17', (35, 40)),
 s_orig=L('et17', (47, 49)), s_humb=L('et17', (83, 88)), s_foley=L('et17', (103, 105)), s_acid=L('et17', (139, 142)),
 s_sold=L('et17', (181, 183)), s_paid=L('et17', (210, 213)), s_mother=L('et17', (249, 257)),
 # New York Herald, 22 Dec 1869, p. 12
 h_ad=L('her22', (783, 787)), h_spec=L('her22', (803, 807)), h_art=L('her22', (1264, 1265)), h_hum=L('her22', (1268, 1269)),
 h_ages=L('her22', (1270, 1276)),
 # New York Herald, 5 Dec 1869, p. 5
 v_head=L('her5', (1112, 1114)), v_270=L('her5', (1136, 1143)),
 # Bellows Falls Times, 10 Dec 1869
 b_head=L('bf', (926, 932)), b_nap=L('bf', (942, 944)), b_box=L('bf', (944, 953)), b_lent=L('bf', (953, 958)),
 b_marsh=L('bf', (962, 967)), b_worn=L('bf', (971, 976)), b_tool=L('bf', (977, 987)), b_recent=L('bf', (992, 1000)),
 # Cedar Falls Gazette, 17 Dec 1869
 c_exp=L('cfg', (1287, 1292)), c_june=L('cfg', (1293, 1298)),
 # Mineral Point Tribune, 17 Feb 1870 (Chicago Tribune)
 m_head=L('mpt', (569, 574)), m_barn=L('mpt', (594, 598)), m_july=L('mpt', (605, 606)), m_model=L('mpt', (611, 618)),
 m_hair=L('mpt', (634, 641)), m_acid=L('mpt', (645, 651)), m_baker=L('mpt', (671, 675)),
 # Evening Telegraph, 11 Feb 1870
 e_susp=L('et11', (315, 322)), e_order=L('et11', (327, 332)),
 # Mineral Point Tribune, 3 Feb 1870 (Twain)
 t_head=L('mpt3', (0, 4)), t_ghost=L('mpt3', (98, 102)), t_cast=L('mpt3', (130, 133)), t_sold=L('mpt3', (146, 149)),
)
AGE = lambda v, src, unit="", note="": dict(label="AGE AS PRINTED", value=v, unit=unit, note=note, source=src)
long = [
 # COLD OPEN (variation: a printed claim of PROOF, read in close-up; not a toll, a time, a verdict or blame)
 dict(type="read", item="ash", boxes=B['a_race'][-3:],
  say="These are proofs of a giant race on this continent. That is what an Ohio newspaper printed in October, eighteen sixty nine, two weeks after a stone man was dug up on a farm in New York."),
 # the stakes in one look: the find itself, then the experts and the money
 dict(type="photo", item="giant", focus=[2885, 2250], nf=0.45, drift=[0.06, 0], zoom=1.05,
  say="Ten feet tall, two feet under the ground. Doctors called it a petrified man. Scholars gave it centuries. Businessmen paid thirty thousand dollars for a share."),
 # title: the promise stated (the title's answer), the question is how
 dict(type="title", item="ash", title="Hair Would Not Petrify", sub="THE CARDIFF GIANT · NEW YORK · 1869 · AS PRINTED", chapterName="Proofs of a giant race",
  say="It had been in the ground for eleven months. This is how the papers found out, one theory at a time, ending in a Chicago barn, with a beard that had to come off."),
 dict(type="chapter", kicker="PART 1", title="Two feet down", chapterName="Two feet down", item="ash", say="Part one. Two feet down."),
 # the first report, as printed
 dict(type="read", item="ash", boxes=B['a_head'] + B['a_body'],
  say="Wonderful discovery. A petrified human body was recently found near Syracuse, New York, by some men while engaged in digging a well. It was found about two feet beneath the surface of the earth."),
 # the photograph from that fall: what they saw
 dict(type="photo", item="giant", focus=[1500, 2230], nf=0.5, drift=[0.1, 0.02], labels=[dict(at=[1700, 1600], text="The Cardiff Giant", sub="in its pit · 1869 · photograph by C. O. Gott")],
  say="This photograph was taken that fall, at the pit, on William Newell's farm in Cardiff. His well diggers struck the stone on October sixteenth. Within days, a tent stood over the hole, and visitors paid to look."),
 # measured like a body (card: the first "age")
 dict(type="read", item="ash", boxes=B['a_meas'][:2] + B['a_phys'], card=AGE("?", "Ashtabula Weekly Telegraph, 30 Oct 1869", "", "a body, or a statue?"),
  say="The Syracuse Standard measured it like a body. Natural standing height, ten feet two and one half inches. And several physicians, the paper said, were fairly of the opinion that the form is that of a petrified human body."),
 # the giant-race "proof"
 dict(type="read", item="ash", boxes=B['a_race'],
  say="Then the paper offered proof. On a railroad grading near Cazenovia, it said, the skeletons of five mammoth human beings were exhumed, one of them eleven feet tall. These are proofs of a giant race on this continent."),
 dict(type="table", item="ash", zoom=0.8, ring=B['a_race'][-2],
  say="Notice what is missing. No names. No museum. Nothing anyone could check. Just a claim, printed next to a stone."),
 dict(type="chapter", kicker="PART 2", title="A high order of sculpture", chapterName="A high order of sculpture", item="dodge", say="Part two. A high order of sculpture."),
 # the state geologist: half right
 dict(type="read", item="dodge", boxes=B['d_hall'], card=AGE("long", "Dodgeville Chronicle, 12 Nov 1869", "time", "Prof. James Hall"),
  say="Next came the state's top scientist. His verdict reached Wisconsin. Professor Hall, the State Geologist of New York, says that the Cardiff giant is a statue cut from gypsum, and is of a high order of sculpture. It has apparently been inhumed a long time, and its source or origin is beyond conjecture."),
 dict(type="table", item="dodge", zoom=0.8, ring=B['d_hall'][3],
  say="Half right. James Hall saw that it was carved stone, not a man. But a long time? That was the half that sold tickets."),
 # the other experts, as a later paper collected them
 dict(type="read", item="et17", boxes=B['s_leav'],
  say="Others went further. General Leavenworth: it has the marks of the ages stamped upon every limb and feature, in a manner which no art can imitate."),
 dict(type="read", item="et17", boxes=B['s_ward'],
  say="Professor Ward, of Rochester University: all one's feelings persuade to accept it as a real human being, once instinct with life and activity, now a noble corpse."),
 dict(type="read", item="et17", boxes=B['s_boyn'], card=AGE("220–250", "Dr. Boynton, as printed 1870", "years", "\"the early Jesuit fathers\""),
  say="And Doctor Boynton thought it was the work of the early Jesuit fathers, who visited the Onondaga valley two hundred and twenty to two hundred and fifty years ago."),
 dict(type="chapter", kicker="PART 3", title="The wonder of the century", chapterName="The wonder of the century", item="her22", say="Part three. The wonder of the century."),
 # money
 dict(type="read", item="et17", boxes=B['s_sold'],
  say="By now there was money in it. Newell had sold three quarters of it for thirty thousand dollars, retaining one fourth."),
 dict(type="read", item="her22", boxes=B['h_ad'],
  say="In December, the Herald ran the advertisement. The Cardiff Giant. The wonder of the nineteenth century. Which has puzzled all scientific men."),
 dict(type="read", item="her22", boxes=B['h_ages'], card=AGE("ages", "Syracuse Standard, 17 Nov 1869", "", "the sculptor Palmer"),
  say="On the same page, the sculptor Palmer, of Albany, was told that many lawyers believed in the iron-bound box humbug. He responded. That giant was done long before any of your lawyers were dreamt of. It has been there for ages."),
 # the chemistry argument: the first hint of youth
 dict(type="read", item="her5", boxes=B['v_270'],
  say="Others argued with chemistry. Gypsum dissolves in water. A letter in the Herald complained that one doubter makes two hundred and seventy days, six hours and thirty one minutes a sufficient time to liquefy his entire body. Others said two and one half days. If they were right, it could not have lain there for ages."),
 dict(type="chapter", kicker="PART 4", title="The iron-bound box", chapterName="The iron-bound box", item="bf", say="Part four. The iron-bound box."),
 # the turn: the mood changes in print
 dict(type="read", item="bf", boxes=B['b_head'],
  say="By December the mood was turning. In Vermont: no one is now found so poor as to do reverence to the petrification theory, at least in public. But the advocates of humbug hypothesis are on the increase."),
 dict(type="read", item="bf", boxes=B['b_box'],
  say="Then a rumor. One Hull, a relative of Newell's, was seen carrying a heavy iron-bound box toward Newell's. It was claimed the box held machinery. Nobody is pointed out as having sent or received any such machinery."),
 dict(type="read", item="bf", boxes=B['b_lent'],
  say="And since Newell came into his fortune, he has lent Hull some ten thousand dollars, without any particular reason known."),
 # the scientist who read the stone
 dict(type="photo", item="marsh", focus=[2175, 2900], nf=0.5, drift=[0.04, -0.03], labels=[dict(at=[2950, 1500], text="Othniel C. Marsh", sub="Yale College · Brady-Handy")],
  say="Then the paper turned to Yale. Othniel Marsh was a young professor of paleontology, soon one of America's best known fossil hunters."),
 dict(type="read", item="bf", boxes=B['b_marsh'],
  say="In a letter to the Buffalo Courier, Marsh said the statue was cut out of a piece of gypsum, already water-worn on three of its sides before the sculptor began."),
 dict(type="read", item="bf", boxes=B['b_tool'],
  say="The tool marks are still very distinct on different parts of the statue. Where the polishing was carelessly done, they are nearly as distinct and fresh as when first cut."),
 dict(type="read", item="bf", boxes=B['b_recent'], card=AGE("recent", "Prof. O. C. Marsh, Bellows Falls Times, 10 Dec 1869", "", "\"very recently buried\""),
  say="A short time in that wet ground would have erased them. Hence, Marsh wrote, the giant must have been very recently buried where discovered."),
 dict(type="chapter", kicker="PART 5", title="Fort Dodge, Iowa", chapterName="Fort Dodge, Iowa", item="cfg", say="Part five. Fort Dodge, Iowa."),
 # where the stone came from
 dict(type="read", item="cfg", boxes=B['c_exp'],
  say="Then Iowa recognized the stone. The Fort Dodge Northwest considers it a humbug, and claims that it was carved out of a block of gypsum taken from the quarries near that place."),
 dict(type="read", item="cfg", boxes=B['c_june'],
  say="On the sixth of June, eighteen sixty eight, two men came to Fort Dodge, stopped at the Saint Charles Hotel, registering their names. George Hull, Binghamton, New York. And H. B. Martin, Boston."),
 dict(type="table", item="cfg", zoom=0.8, ring=B['c_june'][3],
  say="Sixteen months before the well diggers struck the stone. And there is the name again. Hull."),
 dict(type="chapter", kicker="PART 6", title="Hair would not petrify", chapterName="Hair would not petrify", item="mpt", say="Part six. Hair would not petrify."),
 # the workshop
 dict(type="read", item="mpt", boxes=B['m_head'],
  say="In February, the Chicago Tribune claimed it. To that city belongs the honor of having been the birthplace of the so-called Cardiff Giant."),
 dict(type="read", item="mpt", boxes=B['m_barn'] + B['m_july'],
  say="A block of gypsum twelve feet long was brought from Fort Dodge, and placed in a gentleman's barn near Lincoln Park, on the North Side. In the latter part of July, the work of chiseling began."),
 dict(type="read", item="mpt", boxes=B['m_model'],
  say="A model was necessary. So one of the men, Hull by name, who is himself a giant in size, stripped, and chose the peculiar position to suit the twisted and unfavorable portion of the stone."),
 dict(type="read", item="mpt", boxes=B['m_hair'], card=AGE("July 1868", "Chicago Tribune, as reprinted 17 Feb 1870", "", "carved in a barn"),
  say="The German carver gave the figure ringlets dangling from the head, and a long beard. Hull said that would never do. Hair would not petrify. The carver removed the hair."),
 dict(type="read", item="mpt", boxes=B['m_acid'],
  say="Now to make him look old. A gallon of strong acid was put on him, producing spongy looking cavities. Then English ink, for the appearance of venerable age."),
 # back into the photograph: the "marks of the ages" were acid and ink
 dict(type="photo", item="giant", focus=[1250, 2250], nf=0.6, zoom=1.35, drift=[0.05, 0],
  say="Look again. The pitted skin, the dark stains. The marks of the ages, the general had said, which no art can imitate. Acid and ink."),
 dict(type="read", item="mpt", boxes=B['m_baker'],
  say="And the carver's own review, when told it was a very poor piece of workmanship. Well, they hurried me like thunder. Any baker could make as good a thing out of dough."),
 dict(type="chapter", kicker="PART 7", title="The partner talks", chapterName="The partner talks", item="et17", say="Part seven. The partner talks."),
 # the second man on the hotel register
 dict(type="read", item="et17", boxes=B['s_orig'],
  say="In March, the second name on that hotel register walked into a Buffalo hotel and asked for a newspaper man. The Courier printed his story, told by its originator, the prime author of the most consummate fraud of the age."),
 dict(type="read", item="et17", boxes=B['s_humb'],
  say="It printed his name as both Morton and Martin. His reason? I knew the American people liked to be humbugged, and would pay well for it. I wanted to beat Barnum."),
 dict(type="read", item="et17", boxes=B['s_acid'],
  say="The marks to indicate the action of water and time were chiselled out, and it took ninety dollars' worth of acids and ink to give it its present color."),
 dict(type="read", item="et17", boxes=B['s_mother'],
  say="And there was meant to be a sequel. If Hull hadn't made a fool of himself, I should have had the mother of the giant dug up near the same spot."),
 # VERDICT: printed age against the record, the printed one struck
 dict(type="compare", a=dict(label="AS PRINTED · 17 NOV 1869", quote="\"It has been there for ages.\"", value="250", unit="years (Boynton)"),
  b=dict(label="THE RECORD", quote="buried Nov 1868 · found 16 Oct 1869", value="11", unit="months in the ground", source="Franco, New York History (1969); Buffalo Courier (1870)"), strike="a",
  say="So, how old was it? As printed, it had been there for ages, or two hundred and fifty years. The record: carved in Chicago in the summer of eighteen sixty eight, buried on Newell's farm that November, and dug up eleven months later."),
 # why it went so far: it sold, and copies multiplied
 dict(type="read", item="her22", boxes=B['h_spec'],
  say="Why did the papers carry it so far? Partly because it sold. The Herald even ran this joke notice. I am now negotiating for a farm in the town of Cardiff, and shall be prepared to exhume petrifactions of gypsum, to order, for exhibition to scientific men."),
 dict(type="read", item="et11", boxes=B['e_susp'],
  say="A Philadelphia paper wrote the obituary. A suspicion of humbug served to whet curiosity. But soon duplicate giants began to appear in alarming numbers, until no one was able to tell which was the simon pure."),
 # the Twain coda: the copy across the street
 dict(type="read", item="mpt3", boxes=B['t_head'],
  say="One copy was made for the showman P. T. Barnum, and shown in New York. Mark Twain made it a ghost story. The giant's ghost haunts a building across the street from the copy, looking for its body."),
 dict(type="read", item="mpt3", boxes=B['t_cast'] + B['t_sold'],
  say="Twain breaks the news. You have been haunting a plaster cast of yourself. The real Cardiff Giant is in Albany. And the ghost answers. The petrified man has sold everybody else, and now the infamous fraud has ended by selling its own ghost."),
 # ENDING: where it is now; answer the opening; question; one like/subscribe line
 dict(type="photo", item="giant", focus=[2885, 2250], nf=0.45, drift=[-0.05, 0],
  say="Both giants still exist. The original lies at the Farmers' Museum in Cooperstown, New York. A copy said to be Barnum's is on show in Michigan. People still pay to see them."),
 dict(type="read", item="ash", boxes=B['a_race'][-3:],
  say="These are proofs of a giant race on this continent. Printed two weeks after the stone came out of the ground. It took the papers until December to name the man behind it, and until March to print what the acid cost."),
 dict(type="table", item="ash", zoom=0.8, ring=B['a_race'][-2],
  say="If you had stood at that pit in eighteen sixty nine, what would you have believed? Tell me in the comments. And if you like history read from the original pages, like this video and subscribe to As Printed."),
 dict(type="end", say="This was the first story in our new set of famous hoaxes, as the papers printed them."),
]
short = [
 # 0-1 s: the printed line, mid-action
 dict(type="read", item="ash", boxes=B['a_race'][-3:-1],
  say="These are proofs of a giant race on this continent."),
 # 1-5 s: the object and the question
 dict(type="photo", item="giant", focus=[2885, 2250], nf=0.5, zoom=1.2, lead=0.5,
  say="Ohio, eighteen sixty nine, about a ten foot stone man dug up in New York. How old was he?"),
 dict(type="read", item="dodge", boxes=B['d_hall'][3:], lead=0.4,
  say="The state geologist said: inhumed a long time."),
 dict(type="read", item="her22", boxes=B['h_ages'][-2:], lead=0.4,
  say="A sculptor said: it has been there for ages."),
 dict(type="read", item="bf", boxes=B['b_recent'][-2:], lead=0.4,
  say="Then a Yale professor saw fresh tool marks. Very recently buried."),
 dict(type="read", item="cfg", boxes=B['c_june'][:4], lead=0.4,
  say="Iowa found the quarry and a hotel register. George Hull, eighteen sixty eight."),
 dict(type="read", item="mpt", boxes=B['m_hair'][3:6], lead=0.4,
  say="Chicago found the barn. The carver gave him a beard. Hair would not petrify."),
 dict(type="compare", lead=0.4, a=dict(label="AS PRINTED · 1869", quote="\"there for ages\"", value="250", unit="years"),
  b=dict(label="THE RECORD", quote="buried Nov 1868", value="11", unit="months", source="found 16 Oct 1869"), strike="a",
  say="Two hundred and fifty years in print. Eleven months in the ground. Proof of a giant race?"),
]
ep = dict(slug="hair-would-not-petrify", title="Hair Would Not Petrify", indexTitle="The Cardiff Giant · 1869", seed=61, items=items,
 end=dict(sub="A stone giant and its printed age, New York 1869", credits=["Library of Congress · Chronicling America", "LoC Prints & Photographs (Bain; Brady-Handy)", "Record: Buffalo Courier, 14 Mar 1870; B. Franco, New York History 50 (1969)", "Narration: VibeVoice · Piano: Salamander Grand (CC BY 3.0)"]),
 films=dict(long=dict(size="1920x1080", shots=long), short=dict(size="1080x1920", shots=short)))
json.dump(ep, open(f'{H}/episode.json', 'w'), indent=1, ensure_ascii=False)
w = lambda f: sum(len(s.get('say', '').split()) for s in f)
print('long words', w(long), 'shots', len(long), 'short words', w(short), 'shots', len(short))
