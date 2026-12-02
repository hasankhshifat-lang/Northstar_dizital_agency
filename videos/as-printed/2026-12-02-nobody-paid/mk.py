import json, os
# Storyboard = the shot list below. Each shot's purpose is in the comment above it.
# Newspaper line boxes: Library of Congress ALTO OCR TextLine coordinates scaled to raw/<id>.jpg (raw/<id>.lines.json, made by
# the fetch helper; raw/ is git-ignored); boxes on one printed row are merged. Every quoted line was read on the scan itself
# (crops checked by eye); see FACTS.md.
# Structure for this episode (variation from the last five): a CASE FILE. The opening is a reaction to a verdict (not a
# toll, not a time, not a headline): a club member woken at his window, "it will go no further". The film is built as
# evidence in order (EXHIBIT A–F on the cards: a member's own words, two papers on stone vs dirt, a rumoured bond, the
# coroners, the engineers), then the verdict, the club's answer, and the court record. No toll story: the death toll
# appears once, as a single beat.
H = os.path.dirname(os.path.abspath(__file__))
LN = {}
RAW = dict(d0707='dispatch0707', d0601='dispatch0601', w0605='world0605', d0605='dispatch0605', w0608='world0608', d0615='dispatch0615', star='star0708')
def L(item, *ranges):
    if item not in LN: LN[item] = json.load(open(f'{H}/raw/{RAW[item]}.lines.json'))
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

P = lambda n: f"raw/pic_{n}.tif"
items = [
 dict(id="d0707", kind="paper", src="raw/dispatch0707.jpg", label="PITTSBURG DISPATCH · SUN 7 JULY 1889 · P. 1", short="Pittsburg Dispatch, 7 July 1889, p. 1", catalog="LCCN sn84024546", row="\"it will go no further\""),
 dict(id="valley", kind="print", src=P(17547), crop=[700, 480, 5600, 4200], horizon=1500, nomask=True, inches=7, label="UP THE CONEMAUGH VALLEY · JUNE 1889 · HISTED", short="View looking up the Conemaugh Valley, June 1889 (Histed, Pittsburgh)", catalog="LC-DIG-ppmsca-17547", credit="Histed, Pittsburgh"),
 dict(id="d0601", kind="paper", src="raw/dispatch0601.jpg", label="PITTSBURG DISPATCH · SAT 1 JUNE 1889 · P. 1", short="Pittsburg Dispatch, 1 June 1889, p. 1", catalog="LCCN sn84024546", row="\"a sword of Damocles\""),
 dict(id="dam", kind="print", src=P(17550), crop=[842, 560, 6452, 4850], horizon=2050, nomask=True, inches=7, label="THE BROKEN DAM, FROM THE BED OF THE LAKE · JUNE 1889", short="View of the broken dam looking from bed of lake, June 1889 (Histed)", catalog="LC-DIG-ppmsca-17550", credit="Histed, Pittsburgh"),
 dict(id="w0605", kind="paper", src="raw/world0605.jpg", label="THE EVENING WORLD · NEW YORK · WED 5 JUNE 1889", short="The Evening World (New York), 5 June 1889, p. 1", catalog="LCCN sn83030193", row="\"It was a dam of dirt\""),
 dict(id="d0605", kind="paper", src="raw/dispatch0605.jpg", label="PITTSBURG DISPATCH · WED 5 JUNE 1889 · P. 4", short="Pittsburg Dispatch, 5 June 1889, p. 4", catalog="LCCN sn84024546", row="\"a bond of $2,000,000\""),
 dict(id="town", kind="print", src=P(17553), crop=[700, 560, 5650, 4350], horizon=1700, nomask=True, inches=7, label="JOHNSTOWN FROM PROSPECT HILL · JUNE 1889 · HISTED", short="General view of Johnstown from Prospect Hill, June 1889 (Histed)", catalog="LC-DIG-ppmsca-17553", credit="Histed, Pittsburgh"),
 dict(id="mount", kind="print", src=P(17550), horizon=0, nomask=True, inches=8, label="HISTED'S PRINTED MOUNT · COPYRIGHT 24 JUNE 1889", short="Histed photograph mount, June 1889", catalog="LC-DIG-ppmsca-17550", credit="Histed, Pittsburgh", row="\"10,000 to 12,000 lives\""),
 dict(id="w0608", kind="paper", src="raw/world0608.jpg", label="THE EVENING WORLD · NEW YORK · SAT 8 JUNE 1889", short="The Evening World (New York), 8 June 1889, p. 1", catalog="LCCN sn83030193", row="\"no one will admit\""),
 dict(id="elder", kind="print", src=P(17554), crop=[680, 560, 5680, 4320], horizon=1500, nomask=True, inches=7, label="CYRUS ELDER'S HOUSE · JUNE 1889 · HISTED", short="Cyrus Elder's house, June 1889 (Histed)", catalog="LC-DIG-ppmsca-17554", credit="Histed, Pittsburgh"),
 dict(id="d0615", kind="paper", src="raw/dispatch0615.jpg", label="PITTSBURG DISPATCH · SAT 15 JUNE 1889 · P. 1", short="Pittsburg Dispatch, 15 June 1889, p. 1", catalog="LCCN sn84024546", row="\"an awful responsibility\""),
 dict(id="star", kind="paper", src="raw/star0708.jpg", label="EVENING STAR · WASHINGTON · MON 8 JULY 1889 · P. 6", short="Evening Star (Washington), 8 July 1889, p. 6", catalog="LCCN sn83045462", row="\"the club is responsible\""),
 dict(id="bridge", kind="print", src=P(17535), crop=[720, 440, 5670, 4320], horizon=1500, nomask=True, inches=7, label="DEBRIS AT THE P.R.R. STONE BRIDGE · JUNE 1889", short="Debris at P.R.R. stone bridge, June 1889 (Histed)", catalog="LC-DIG-ppmsca-17535", credit="Histed, Pittsburgh"),
 dict(id="mills", kind="print", src=P(17534), crop=[740, 600, 5650, 4380], horizon=2600, nomask=True, inches=7, label="CAMBRIA IRON MILLS FROM THE STONE BRIDGE · JUNE 1889", short="Ruins of Cambria Iron Mills from stone bridge P.R.R., June 1889 (Histed)", catalog="LC-DIG-ppmsca-17534", credit="Histed, Pittsburgh"),
 dict(id="camp", kind="print", src=P(17545), crop=[620, 480, 5660, 4250], horizon=1600, nomask=True, inches=7, label="CAMP OF THE RELIEF CORPS · JOHNSTOWN · JUNE 1889", short="Camp of relief corps, June 1889 (Histed)", catalog="LC-DIG-ppmsca-17545", credit="Histed, Pittsburgh"),
]
B = dict(
 irwin=L('d0707', (803, 804)), irwin_q=L('d0707', (790, 794)), notb=L('d0707', (738, 741)),
 mull1=L('d0707', (754, 757)), mull2=L('d0707', (762, 767)), mull3=L('d0707', (771, 777)),
 reed=L('d0707', (809, 811), (819, 824)), thomas=L('d0707', (641, 652)),
 vhead=L('d0707', (499, 503)), vsum=L('d0707', (508, 515)), v1=L('d0707', (533, 544)), v2=L('d0707', (544, 552)),
 lhead=L('d0601', (683, 688)), long=L('d0601', (693, 701)), members=L('d0601', (777, 778), (803, 804)), stone=L('d0601', (731, 732)),
 dirt=L('w0605', (6, 11)), owners=L('w0605', (159, 164)), names=L('w0605', (165, 174)), toll=L('w0605', (59, 61)),
 bond=L('d0605', (1022, 1029)), bond_g=L('d0605', (1009, 1009), (1019, 1020)),
 feel=L('w0608', (14, 15)), villas=L('w0608', (31, 43)), denial=L('w0608', (207, 216)), hammer=L('w0608', (217, 227)), prr=L('w0608', (228, 232)),
 elder=L('w0608', (177, 188)),
 eng=L('d0615', (266, 275)), judicial=L('d0615', (276, 282)),
 star=L('star', (432, 437)),
)
MOUNT = [[2920, 5580, 4700, 5735]]
EX = lambda n, src, v, unit="": dict(label=f"EXHIBIT {n}", value=v, unit=unit, source=src)
long = [
 # COLD OPEN (variation: a reaction to a verdict, read in close-up; no toll, no time, no title card first)
 dict(type="read", item="d0707", boxes=B['irwin'],
  say="On the night a jury blamed his club for the Johnstown Flood, a member named Irwin was woken at his window by a newspaper reporter. It casts censure on us, he said. That is all. But it will go no further."),
 # the conflict: what the club was, what the flood was (the toll once, plainly)
 dict(type="table", item="d0707", zoom=0.75,
  say="His club owned the dam above Johnstown, Pennsylvania. Five weeks earlier, that dam had burst. The official list would later count two thousand two hundred and nine dead."),
 # title: the question, no answer
 dict(type="title", item="d0707", title="It Will Go No Further", sub="JOHNSTOWN · 1889 · AS PRINTED", chapterName="It will go no further",
  say="Within a week, the papers had named the owners of the dam. Within six weeks, a jury called them responsible. So was Irwin right? Did blame in print ever become blame in court?"),
 dict(type="chapter", kicker="PART 1", title="A sword of Damocles", chapterName="A sword of Damocles", item="valley", say="Part one. A sword of Damocles."),
 # the place: a narrow valley below a lake
 dict(type="photo", item="valley", focus=[2700, 1900], nf=0.4, drift=[0.15, -0.05], labels=[dict(at=[2900, 1350], text="The Conemaugh Valley", sub="looking upstream · June 1889 · Histed, Pittsburgh")],
  say="Johnstown was a steel town in a narrow valley, where two rivers meet. Up the valley, in the hills, an old canal reservoir had become a private lake, held back by an old dam."),
 # the first night: a member's own words (EXHIBIT A)
 dict(type="read", item="d0601", boxes=B['lhead'],
  say="On the first of June, the morning after the flood, the Pittsburg Dispatch ran a column headed: Knowing its terrors. A reporter had found James V. Long, a member of the club that owned the lake."),
 dict(type="read", item="d0601", boxes=B['long'], card=EX("A", "Pittsburg Dispatch, 1 June 1889", "Damocles", "a member, on the dam"),
  say="Long was not surprised. It is not unexpected to me, he said, nor to many members of the South Fork Fishing Club. It has always been a sword of Damocles. Time and again the dam has been examined, and every time it was pronounced safe. But no one knew when it would break."),
 # who the members were
 dict(type="read", item="d0601", boxes=B['members'],
  say="The same column listed the cottages on the lake. There were about sixty members, it said, and the membership was confined to the wealthy and prominent residents of the two cities."),
 # the first description of the dam: stone (plant the contradiction)
 dict(type="read", item="d0601", boxes=B['stone'],
  say="Then it described the dam itself. The main portion, the Dispatch said, was formed of the heaviest and most solid stone masonry. Four days later, a New York paper said something very different."),
 # the object: what was left of it
 dict(type="photo", item="dam", focus=[3600, 2300], nf=0.45, zoom=1.05, drift=[0.12, 0], labels=[dict(at=[3700, 1900], text="The broken dam", sub="from the empty bed of the lake · June 1889")],
  say="This is what was left of the dam, photographed that June from the empty bed of the lake. The water had cut straight through the middle."),
 dict(type="chapter", kicker="PART 2", title="The owners of the dam", chapterName="The owners of the dam", item="w0605", say="Part two. The owners of the dam."),
 # EXHIBIT B: the opposite description
 dict(type="read", item="w0605", boxes=B['dirt'], card=EX("B", "The Evening World, 5 June 1889", "Dirt", "not \"solid masonry\""),
  say="On June fifth, the New York Evening World put it in its biggest type. It was a dam of dirt. Loose shale instead of solid masonry. Safety sluiceways closed up, that the game fish might not escape."),
 # the two descriptions side by side; the record on the material
 dict(type="table", item="w0605", zoom=0.8, ring=B['dirt'][3],
  say="Two papers, four days apart, describing the same dam in opposite words. Stone, or dirt. On this one, the record sides with dirt. The National Park Service describes an earth dam, not a stone one."),
 # the question in the headline, and the names under it
 dict(type="read", item="w0605", boxes=B['owners'],
  say="On the same front page, under a heading that asked, The owners of the dam: will they be held responsible for the great disaster? the paper printed a list of the club's members, as far as ascertainable."),
 dict(type="read", item="w0605", boxes=B['names'],
  say="Twenty names. The first was H. C. Frick, the Pittsburg coke and steel man. The rest were names Pittsburg readers knew well. A question in a headline, and a list of names under it."),
 # EXHIBIT C: a rumour in print
 dict(type="read", item="d0605", boxes=B['bond_g'],
  say="In the valley, a Dispatch reporter heard a different story from his guide. A farmer had lost everything. But he says, the guide told him, that the club will return him the money."),
 dict(type="read", item="d0605", boxes=B['bond'], card=EX("C", "Pittsburg Dispatch, 5 June 1889", "$2,000,000", "a bond, said to exist"),
  say="The people around here say, he explained, that when the club built the dam, its members gave a bond of two million dollars, to pay for all damage if it ever broke. If that is so, it will come very handy to a good many people."),
 dict(type="table", item="d0605", zoom=0.8, ring=B['bond'][2],
  say="The paper printed it as hearsay. We found nothing to show that such a bond ever existed. Hold on to that promise."),
 # the town below; the papers' own numbers were wrong too (one beat)
 dict(type="photo", item="town", focus=[2400, 1700], nf=0.4, drift=[-0.12, 0], labels=[dict(at=[2400, 1300], text="Johnstown", sub="from Prospect Hill · June 1889")],
  say="Below, nobody yet knew how many were gone. The Evening World put the dead at twelve to fifteen thousand. The photographer who took these pictures printed his own number on every card."),
 dict(type="table", item="mount", zoom=0.85, ring=MOUNT[0], card=dict(label="THE RECORD", value="2,209", unit="dead", note="list printed ~14 months later", source="National Park Service"),
  say="Loss from ten thousand to twelve thousand lives. The list printed about fourteen months later set the toll at two thousand two hundred and nine. The Park Service says the real number was probably higher."),
 dict(type="chapter", kicker="PART 3", title="A terrible feeling", chapterName="A terrible feeling", item="w0608", say="Part three. A terrible feeling."),
 dict(type="read", item="w0608", boxes=B['feel'],
  say="By June eighth, the Evening World's front page reported a terrible feeling arising against the owners of the dam."),
 dict(type="read", item="w0608", boxes=B['villas'],
  say="Censure, it said, was being directed against the club for its negligence. At the villas on the lake, furniture had been smashed. Nothing was stolen."),
 # the members disappear from the record of their own club
 dict(type="read", item="w0608", boxes=B['denial'],
  say="Those who had always stood as members, the paper said, now declare that it is a thing of the past, and no one will admit his membership. The cottages stood empty. Their owners were waiting for legal action."),
 # EXHIBIT D: the first coroner
 dict(type="read", item="w0608", boxes=B['hammer'], card=EX("D", "The Evening World, 8 June 1889", "Coroner", "Westmoreland County"),
  say="And a first verdict was on its way. Coroner Hammer of Westmoreland County had taken his jury to the dam. The verdict, the paper said, would throw the burden of blame on the club, because of gross, if not criminal, negligence, and carelessness in making repairs."),
 # plant the railroad (pays off in Part 5)
 dict(type="read", item="w0608", boxes=B['prr'],
  say="It also raised a second question. Should the Pennsylvania Railroad, which had once owned the old dam, be held jointly responsible? Remember that railroad."),
 # the man behind the next quote
 dict(type="photo", item="elder", focus=[2600, 1900], nf=0.45, drift=[0.1, 0], labels=[dict(at=[2600, 1250], text="Cyrus Elder's house", sub="Johnstown · June 1889")],
  say="The anger had reasons close to home. Cyrus Elder, the lawyer for the Cambria Iron Company, lost his wife and his only daughter in the flood, the paper said. This was his house."),
 dict(type="read", item="w0608", boxes=B['elder'],
  say="When the club rebuilt the dam, Elder said, his company had an engineer inspect the plans. They were changed to meet his views, and he reported the new dam would be perfectly safe. So what did the experts say now?"),
 dict(type="chapter", kicker="PART 4", title="The verdict", chapterName="The verdict", item="d0615", say="Part four. The verdict."),
 # EXHIBIT E: the engineers
 dict(type="read", item="d0615", boxes=B['eng'], card=EX("E", "Engineering and Building Record, in the Dispatch", "Spillway", "\"inadequate\""),
  say="On June fifteenth, the Dispatch reprinted an engineering journal from New York. The spillway was inadequate. Someone has an awful responsibility, it said, for not making sure that the spillway was of ample dimensions for any possible flood."),
 dict(type="read", item="d0615", boxes=B['judicial'],
  say="This should, and undoubtedly will, be made a matter of judicial investigation. Those responsible, it hoped, will be held accountable."),
 # EXHIBIT F: the Cambria County verdict
 dict(type="read", item="d0707", boxes=B['vhead'],
  say="On July sixth, in Johnstown, the coroner of Cambria County held the last session of his inquest. The Dispatch headline: The frail South Fork dam. And says the members of the fishing club are responsible."),
 dict(type="read", item="d0707", boxes=B['v1'], card=EX("F", "Coroner's jury, Cambria County, 6 July 1889", "Verdict"),
  say="The verdict was written for one victim, Ellen Hite, who drowned on May thirty first. The jury found there was not sufficient waste weir, nor was the dam constructed sufficiently strong, nor of the proper material to withstand the overflow."),
 dict(type="read", item="d0707", boxes=B['v2'],
  say="The owners of said dam were culpable, it said, in not making it as secure as it should have been, with many thousands in the valley below. And we hold that the owners are responsible."),
 # the verdict travels
 dict(type="read", item="star", boxes=B['star'],
  say="In Washington, the Evening Star ran it too. A jury says the fishing club is responsible for the disaster."),
 # the club's answer, the same night
 dict(type="read", item="d0707", boxes=B['mull1'],
  say="The Dispatch found the club's men in Pittsburg that night. William Mullins, its purchasing agent, said: I don't think any of the members of the club have worried themselves about it. The coroner's verdict does not amount to much."),
 dict(type="read", item="d0707", boxes=B['mull2'],
  say="A coroner's verdict and a point of law are different, he said. People who sue will find there is no chance of getting damages."),
 dict(type="read", item="d0707", boxes=B['mull3'],
  say="The break, he said, was beyond the power of man, and the members of the club cannot be held responsible."),
 dict(type="read", item="d0707", boxes=B['reed'],
  say="The club's attorney, James H. Reed, of Knox and Reed, was also a stockholder in the club. The verdict, he said, will have no effect on the result, so far as a civil suit is concerned."),
 # the other side
 dict(type="read", item="d0707", boxes=B['thomas'],
  say="On the other side, a Johnstown firm, John Thomas and Son, was getting ready to file a test suit for damages. Verdict or not, a partner said, we would have entered the suits anyhow. So the question went to the courts."),
 dict(type="chapter", kicker="PART 5", title="The record", chapterName="The record", item="bridge", say="Part five. The record."),
 dict(type="photo", item="bridge", focus=[2600, 2300], nf=0.45, drift=[0.12, 0.05], labels=[dict(at=[2500, 1450], text="The stone bridge", sub="Pennsylvania Railroad · Johnstown · June 1889")],
  say="Here is what the record shows. The National Park Service, which keeps the Johnstown Flood National Memorial, answers it in one sentence. The club was never held legally responsible for the Johnstown Flood, although it was held responsible in public opinion."),
 # VERDICT: the jury's word vs the court record, the printed one struck
 dict(type="compare", a=dict(label="CORONER'S JURY · 6 JULY 1889", quote="\"we hold that the owners are responsible\"", value="Liable", unit="in print"),
  b=dict(label="THE RECORD · NATIONAL PARK SERVICE", quote="\"never held legally responsible\"", value="Never", unit="in court", source="NPS, Johnstown Flood N. Mem."), strike="a",
  say="Responsible, said the jury, in July eighteen eighty nine. In court, the club was never found liable. No court ever ordered its members to pay."),
 # payoff of the planted railroad
 dict(type="read", item="w0608", boxes=B['prr'],
  say="And the railroad? According to the Park Service, the only successful cases from the Johnstown Flood were against the Pennsylvania Railroad Company. It lost two cases, over the loss of property."),
 # payoff of the bond and why the record is thin
 dict(type="photo", item="mills", focus=[2600, 2300], nf=0.45, drift=[-0.1, 0], labels=[dict(at=[2600, 1300], text="Cambria Iron mills", sub="from the stone bridge · June 1889")],
  say="And the two million dollar bond? Nothing in the record shows it ever paid anyone. The club's own papers may be gone too. The Park Service says many may have been thrown out in nineteen seventeen."),
 # what the dam really showed: the record vs both papers
 dict(type="photo", item="dam", focus=[2600, 2700], nf=0.5, zoom=1.15, drift=[-0.1, 0.05],
  say="What the Park Service does describe is the dam. The club patched an old break poorly, never replaced the drain pipes at its base, lowered its top, and put fish screens over the spillway. On May thirty first, those screens clogged, and the water went over the top."),
 dict(type="photo", item="camp", focus=[2600, 1900], nf=0.4, drift=[0.1, 0], labels=[dict(at=[2600, 1400], text="Camp of the relief corps", sub="Johnstown · June 1889")],
  say="So the papers named the right dam, and a coroner's jury agreed with them. What no newspaper could do was turn a verdict in print into a judgment in court."),
 # ENDING: the answer to the opening, the question, one like/subscribe line
 dict(type="read", item="d0707", boxes=B['irwin'],
  say="On that July night, Irwin said the verdict would go no further. In court, he was right. In print, it never went away. If you had sat on that jury, what would you have wanted to happen next? Tell me in the comments."),
 dict(type="end", say="If you like history read from the original pages, like this video, and subscribe to As Printed. What the papers said, and what the archive says."),
]
short = [
 # 0-1 s: the printed line, mid-action
 dict(type="read", item="d0707", boxes=B['irwin'][-2:],
  say="It casts censure on us. That is all. But it will go no further."),
 # 1-5 s: who and why stay
 dict(type="photo", item="dam", focus=[3600, 2300], nf=0.5, zoom=1.2, lead=0.5,
  say="A club member said that in eighteen eighty nine, the night a jury blamed his club for the Johnstown Flood. Was he right?"),
 dict(type="read", item="d0601", boxes=B['stone'], lead=0.4,
  say="The club's dam had burst, and two thousand two hundred and nine people died. One paper called the dam solid stone."),
 dict(type="read", item="w0605", boxes=B['dirt'][:3], lead=0.4,
  say="Another called it a dam of dirt, and asked if the owners would be held responsible."),
 dict(type="read", item="d0707", boxes=B['v2'][-4:], card=EX("F", "Coroner's jury, 6 July 1889", "Verdict"), lead=0.4,
  say="In July, a coroner's jury answered. We hold that the owners are responsible."),
 dict(type="read", item="d0707", boxes=B['mull1'][-2:], lead=0.4,
  say="The club's agent replied: the verdict does not amount to much."),
 dict(type="compare", lead=0.4, a=dict(label="CORONER'S JURY · 1889", quote="\"the owners are responsible\"", value="Liable", unit="in print"),
  b=dict(label="THE RECORD", quote="\"never held legally responsible\"", value="Never", unit="in court", source="National Park Service"), strike="a",
  say="The National Park Service says the club was never held legally responsible. So he was right. It went no further. Except in print."),
]
ep = dict(slug="nobody-paid", title="It Will Go No Further", indexTitle="Johnstown · 1889", seed=37, items=items,
 end=dict(sub="Who the papers blamed for Johnstown, 1889", credits=["Library of Congress · Chronicling America", "Library of Congress · Prints & Photographs (Histed, Pittsburgh, 1889)", "Record: National Park Service, Johnstown Flood National Memorial", "Narration: VibeVoice · Piano: Salamander Grand (CC BY 3.0)"]),
 films=dict(long=dict(size="1920x1080", shots=long), short=dict(size="1080x1920", shots=short)))
json.dump(ep, open(f'{H}/episode.json', 'w'), indent=1, ensure_ascii=False)
w = lambda f: sum(len(s.get('say', '').split()) for s in f)
print('long words', w(long), 'shots', len(long), 'short words', w(short), 'shots', len(short))
