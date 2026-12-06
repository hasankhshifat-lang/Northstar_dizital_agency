import json, os
# Storyboard = the shot list below. Each shot's purpose is in the comment above it.
# Newspaper line boxes: Library of Congress ALTO OCR TextLine coordinates scaled to raw/<id>.jpg (raw/<id>.lines.json, made
# by the research step from the page's ALTO XML; raw/ is git-ignored); boxes on one printed row are merged. Every quoted
# line was read on the scan itself (crops checked by eye); see FACTS.md.
# Structure for this episode (variation from the last five): THE DAY COUNTER. The film follows the moon story as it was
# copied from paper to paper, with a "DAYS SINCE THE SUN" card on each new page (day 5 New Haven ... day 26 Kentucky,
# day 39 Arkansas, day 134 the Cape of Good Hope). Opens on a creature description (the winged men), not a toll, a time,
# a verdict, a sentence of blame or a claim of proof; the dominant image is an 1835 lithograph; the verdict is the size of
# a lens; the answer to "who saw them?" is the man in the story, who read it last.
# Set: Hoaxes in Print (2/3; previous: the Cardiff Giant 9EDS0fcvOaE).
# Content care: the 1835 lithograph has partly unclothed winged figures (period art). The camera never closes in on them:
# close-ups go to the unicorns, the herd, the caption and the copyright line; the winged figures are seen only at a distance.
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
            if ov > 0.5 * min(r[3] - r[1], bx[3] - bx[1]) and abs(r[0] - bx[0]) < 300:
                r[0], r[1], r[2], r[3] = min(r[0], bx[0]), min(r[1], bx[1]), max(r[2], bx[2]), max(r[3], bx[3]); break
        else: rows.append(list(bx))
    return sorted(rows, key=lambda b: (b[0] // 500, b[1]))

items = [
 dict(id="ky19", kind="paper", src="raw/ky19.jpg", label="KENTUCKY GAZETTE · LEXINGTON · SAT 19 SEP 1835 · P. 2", short="Kentucky Gazette, 19 Sep 1835", catalog="LCCN sn82014783", row="day 26: \"the winged men\""),
 dict(id="lunar", kind="print", src="raw/pr_lunar.jpg", horizon=2600, nomask=True, inches=14, label="\"LUNAR ANIMALS AND OTHER OBJECTS\" · LITHOGRAPH · NEW YORK · 1835", short="Lunar Animals and Other Objects, lithograph entered by Benj. H. Day, 1835", catalog="LC-DIG-pga-02667", credit="Library of Congress, Popular Graphic Arts", row="day 5: the prints"),
 dict(id="lunarcap", kind="print", src="raw/pr_lunar.jpg", crop=[2500, 4960, 6050, 5700], horizon=0, nomask=True, inches=7, label="\"LUNAR ANIMALS\" · DETAIL: \"ENTERED ... 1835 BY BENJ. H. DAY\"", short="Lunar Animals (1835), detail of the copyright line", catalog="LC-DIG-pga-02667", credit="Library of Congress, Popular Graphic Arts"),
 dict(id="lunarnote", kind="print", src="raw/pr_lunar.jpg", crop=[6450, 60, 8750, 480], horizon=0, nomask=True, inches=5, label="\"LUNAR ANIMALS\" · DETAIL: \"DEPOSITED AUGUST 29, 1835\"", short="Lunar Animals (1835), detail of the deposit note", catalog="LC-DIG-pga-02667", credit="Library of Congress, Popular Graphic Arts"),
 dict(id="nhh29", kind="paper", src="raw/nhh29.jpg", label="THE DAILY HERALD · NEW HAVEN · SAT 29 AUG 1835 · P. 1", short="Daily Herald (New Haven), 29 Aug 1835", catalog="LCCN sn82015818", row="day 5: \"New discoveries\""),
 dict(id="cape", kind="print", src="raw/pr_cape.jpg", horizon=746, water=True, nomask=True, inches=8, label="CAPE TOWN AND TABLE MOUNTAIN · ENGRAVING · 1835", short="Cape Town and Table Mountain (engraving in J. N. Reynolds, 1835)", catalog="LC-USZ62-25018", credit="Harper & Bros., 1835"),
 dict(id="nhh29b", kind="paper", src="raw/nhh29b.jpg", label="THE DAILY HERALD · NEW HAVEN · SAT 29 AUG 1835 · P. 2", short="Daily Herald (New Haven), 29 Aug 1835, p. 2", catalog="LCCN sn82015818", row="the bison, the goat"),
 dict(id="nhg8", kind="paper", src="raw/nhg8.jpg", label="NEW-HAMPSHIRE GAZETTE · PORTSMOUTH · TUE 8 SEP 1835 · P. 1", short="New-Hampshire Gazette, 8 Sep 1835", catalog="LCCN sn83025588", row="day 15: \"man-bat\""),
 dict(id="nhh31", kind="paper", src="raw/nhh31.jpg", label="THE DAILY HERALD · NEW HAVEN · MON 31 AUG 1835 · P. 2", short="Daily Herald (New Haven), 31 Aug 1835", catalog="LCCN sn82015818", row="day 7: \"a complete hoax\""),
 dict(id="ni1", kind="paper", src="raw/ni1.jpg", label="DAILY NATIONAL INTELLIGENCER · WASHINGTON · TUE 1 SEP 1835 · P. 2", short="Daily National Intelligencer, 1 Sep 1835", catalog="LCCN sn83026172", row="day 8: \"a consummate hoax\""),
 dict(id="hot3", kind="paper", src="raw/hot3.jpg", label="HERALD OF THE TIMES · NEWPORT, R.I. · THU 3 SEP 1835 · P. 3", short="Herald of the Times (Newport), 3 Sep 1835", catalog="LCCN sn83021167", row="day 10: \"a Mr. Locke\""),
 dict(id="cin11", kind="paper", src="raw/cin11.jpg", label="DAILY CINCINNATI REPUBLICAN · FRI 11 SEP 1835 · P. 2", short="Daily Cincinnati Republican, 11 Sep 1835", catalog="LCCN sn84045036", row="day 18: \"affirmative proof\""),
 dict(id="prov16", kind="paper", src="raw/prov16.jpg", label="REPUBLICAN HERALD · PROVIDENCE · WED 16 SEP 1835 · P. 1", short="Republican Herald (Providence), 16 Sep 1835", catalog="LCCN sn83021460", row="day 23: \"rather late in the day\""),
 dict(id="ark", kind="paper", src="raw/ark.jpg", label="THE ARKANSAS ADVOCATE · LITTLE ROCK · FRI 2 OCT 1835 · P. 2", short="Arkansas Advocate, 2 Oct 1835", catalog="LCCN sn87062070", row="day 39: \"if corroborated\""),
 dict(id="table", kind="print", src="raw/ph_table.jpg", crop=[570, 185, 2855, 2610], horizon=1700, nomask=True, inches=6, label="TABLE MOUNTAIN, CAPE TOWN · KEYSTONE STEREOGRAPH · 1900", short="A view of Table Mountain, Cape Town (stereograph, 1900)", catalog="LC-DIG-stereo-1s37232", credit="Keystone View Co., 1900"),
 dict(id="prov36", kind="paper", src="raw/prov36.jpg", label="REPUBLICAN HERALD · PROVIDENCE · WED 6 APR 1836 · P. 3", short="Republican Herald (Providence), 6 Apr 1836", catalog="LCCN sn83021460", row="day 134: Herschel's letter"),
 dict(id="moon", kind="print", src="raw/ph_moon.jpg", crop=[490, 200, 2875, 2620], horizon=0, nomask=True, inches=6, label="FULL MOON · L. M. RUTHERFURD · NEGATIVES 15 SEP & 13 NOV 1864", short="Full Moon, from negatives by L. M. Rutherfurd, 1864 (stereograph)", catalog="LC-DIG-stereo-1s53960", credit="L. M. Rutherfurd, 1864"),
]
B = dict(
 k_head=L('ky19', (334, 335)), k_sun=L('ky19', (336, 344)), k_ps=L('ky19', (612, 617)), k_wing=L('ky19', (616, 622)),
 k_pamph=L('ky19', (634, 638)),
 n_from=L('nhh29', 314), n_head=L('nhh29', (315, 321)), n_cape=L('nhh29', (321, 331)), n_glass=L('nhh29', (348, 357)),
 n_trees=L('nhh29', (419, 423)),
 b_bison=L('nhh29b', (150, 153)), b_goat=L('nhh29b', (176, 181)),
 g_bat=L('nhg8', (859, 866)),
 h_hoax=L('nhh31', (23, 29)), h_truth=L('nhh31', (34, 37)), h_prints=L('nhh31', (37, 43)),
 i_hoax=L('ni1', (39, 50)), i_manu=L('ni1', (51, 58)), i_cut=L('ni1', (80, 88)), i_edit=L('ni1', (75, 79)),
 i_stup=L('ni1', (94, 99)), i_imm=L('ni1', (101, 105)), i_ca=L('ni1', (141, 153)), i_star=L('ni1', (165, 167)),
 t_locke=L('hot3', (30, 36)), t_err=L('hot3', (44, 50)), t_credit=L('hot3', (50, 57)),
 c_head=L('cin11', (563, 569)), c_proof=L('cin11', (577, 589)), c_locke=L('cin11', (605, 612)),
 p_late=L('prov16', (651, 662)), p_lens=L('prov16', (754, 764)),
 a_hoax=L('ark', (117, 133)),
 r_head=L('prov36', (119, 127)), r_thanks=L('prov36', (128, 133)), r_keep=L('prov36', (133, 141)), r_humble=L('prov36', (142, 145)),
)
DAY = lambda v, place, src: dict(label="DAYS SINCE THE SUN", value=v, unit="days", note=place, source=src)
LUN = dict(bat=[2167, 3014], unicorn=[6657, 4333], herd=[7034, 3234], note=[7410, 300], caption=[4333, 5250], temple=[5212, 2010], entered=[3000, 4985])
long = [
 # COLD OPEN (variation: a creature description read in close-up; the strangest printed line first)
 dict(type="read", item="ky19", boxes=B['k_wing'][1:5],
  say="They were first seen on the wing, and presently alighted and walked. Their stature about four feet. That is how a Kentucky newspaper described the men of the Moon, in September, eighteen thirty five."),
 # the stakes in one look: the 1835 picture of them (wide: the winged figures only at a distance)
 dict(type="photo", item="lunar", focus=[4400, 3000], nf=0.3, drift=[0.05, 0], zoom=0.85,
  say="Men with wings. Herds of bison. A blue goat with a single horn. All of it seen, the papers said, through the greatest telescope ever built, by the most famous astronomer alive, Sir John Herschel."),
 # title: the promise (Herschel was the last to know) and the question (how long did it take?)
 dict(type="title", item="ky19", title="The Last to Know", sub="THE GREAT MOON HOAX · 1835 · AS PRINTED", chapterName="Men with wings",
  say="By then, New York papers had been calling it a hoax for almost three weeks. And the man the story was about had not heard a word. This is how the moon story traveled, paper to paper, day by day, until it reached him."),
 dict(type="chapter", kicker="PART 1", title="A copy of a copy", chapterName="A copy of a copy", item="nhh29", say="Part one. A copy of a copy."),
 # day 5: the story as most Americans got it, already twice copied
 dict(type="read", item="nhh29", boxes=B['n_from'] + B['n_head'], card=DAY("5", "New Haven, Connecticut", "Daily Herald, 29 Aug 1835"),
  say="Day five. New Haven, Connecticut. The Daily Herald, copying the Newark Daily Advertiser, which had copied the New York Sun. New discoveries in the Moon. We are likely soon to be made familiarly acquainted with the Man in the Moon, his habits and character."),
 dict(type="read", item="nhh29", boxes=B['n_cape'],
  say="The source, it said, was the Edinburgh Journal of Science. Herschel had built an observatory at the Cape of Good Hope, and his associate, Doctor Andrew Grant, had sent the Journal an account."),
 # the true part: where Herschel really was, and how far away
 dict(type="photo", item="cape", focus=[768, 560], nf=0.4, drift=[0.06, 0], labels=[dict(at=[768, 380], text="Cape Town and Table Mountain", sub="engraving · 1835")],
  say="That part was true. Herschel had arrived at the Cape in January eighteen thirty four, to map the southern sky. From New York, that was months away by ship. Nobody could ask him."),
 # the claim that can be checked: the lens
 dict(type="read", item="nhh29", boxes=B['n_glass'],
  say="Then the telescope. The object glass of this stupendous fabric is twenty four feet in diameter. It weighs nearly seven tons, and its estimated magnifying power is forty two thousand times."),
 dict(type="table", item="nhh29", zoom=0.8, ring=B['n_glass'][1],
  say="Twenty four feet across. Remember that number. We will check it at the end."),
 dict(type="chapter", kicker="PART 2", title="The man-bat", chapterName="The man-bat", item="nhh29b", say="Part two. The man-bat."),
 dict(type="read", item="nhh29b", boxes=B['b_bison'],
  say="Then animals. Continuous herds of brown quadrupeds, having all the external characteristics of the bison."),
 dict(type="read", item="nhh29b", boxes=B['b_goat'],
  say="Then a monster. Bluish lead color, about the size of a goat, with a head and beard like him, and a single horn."),
 # the picture that sold it: close-up on the unicorn goats (not the winged figures)
 dict(type="photo", item="lunar", focus=LUN['unicorn'], nf=0.55, drift=[-0.05, 0], zoom=1.25, labels=[dict(at=[6500, 3800], text="\"A single horn\"", sub="lithograph · New York · 1835")],
  say="Here it is, drawn. New Yorkers could buy this lithograph within days. Lunar animals and other objects, discovered by Sir John Herschel."),
 dict(type="photo", item="lunarcap", focus=[4270, 5040], nf=0.5, zoom=1.0, drift=[0.04, 0],
  say="Read the small print. Entered according to Act of Congress, eighteen thirty five, by Benjamin H. Day. Benjamin Day owned the Sun."),
 dict(type="photo", item="lunarnote", focus=[7500, 260], nf=0.5, zoom=1.0, drift=[-0.03, 0],
  say="And in the corner, in ink: deposited August twenty ninth. Day five. The Sun was already selling the pictures."),
 # day 15: the winged men, in New Hampshire
 dict(type="read", item="nhg8", boxes=B['g_bat'], card=DAY("15", "Portsmouth, New Hampshire", "New-Hampshire Gazette, 8 Sep 1835"),
  say="Then the winged men. Day fifteen, New Hampshire. The three families then almost simultaneously spread their wings. We scientifically denominated them the Vespertilio homo, or man bat."),
 dict(type="chapter", kicker="PART 3", title="Nevertheless we copy it", chapterName="Nevertheless we copy it", item="nhh31", say="Part three. Nevertheless, we copy it."),
 # day 7: doubt reaches print, with a promise
 dict(type="read", item="nhh31", boxes=B['h_hoax'], card=DAY("7", "New Haven, Connecticut", "Daily Herald, 31 Aug 1835"),
  say="But doubt was in print almost at once. Day seven, New Haven again. Some of our editorial brethren, especially in New York, treat the late wonderful discoveries as mere matter of moonshine, a complete hoax."),
 dict(type="read", item="nhh31", boxes=B['h_truth'],
  say="Apocryphal or not, the paper decided, the story is worth reading for its ingenuity. The truth will be known in a few days."),
 dict(type="table", item="nhh31", zoom=0.8, ring=B['h_truth'][-1],
  say="The truth will be known in a few days. How many days? That is the question this whole story turns on."),
 # day 8: the exposure, and the sentence that let the hoax outlive it
 dict(type="read", item="ni1", boxes=B['i_hoax'], card=DAY("8", "Washington, D.C.", "Daily National Intelligencer, 1 Sep 1835"),
  say="Day eight. Washington. The National Intelligencer quoted New York's Journal of Commerce. A consummate hoax. The Sun, one of the penny papers in this city, has been regaling its readers. A great many honest people have been gulled into the belief that such discoveries have been actually made."),
 dict(type="read", item="ni1", boxes=B['i_manu'],
  say="There is no doubt but the article was manufactured in this country, and that it belongs to the same school as Robinson Crusoe and Gulliver's Travels. Nevertheless we copy it."),
 dict(type="table", item="ni1", zoom=0.8, ring=B['i_manu'][4],
  say="Nevertheless we copy it. Hold on to that sentence. It is how the hoax outlived its exposure, and it is how the story finally reached Herschel."),
 # the editors' confession
 dict(type="read", item="ni1", boxes=B['i_cut'],
  say="Then the Intelligencer made a confession. Seeing the imposing heading, we had, ourselves, without reading, cut out the first part of the article when it reached us in the New York papers, and were near serving it up to our readers as a veritable account."),
 dict(type="read", item="ni1", boxes=B['i_ca'],
  say="And the doubters. Can any one suppose, the Commercial Advertiser asked, that such preparations should have been made without a word of notice in the English papers? Wonderful as is the tale, it is surpassed in marvellousness by the fact, that it has found credence."),
 dict(type="read", item="ni1", boxes=B['i_star'],
  say="The Evening Star had the driest line of all. The lithographers and printers are the only respectable body who hope to make any money out of the humbug."),
 dict(type="chapter", kicker="PART 4", title="Affirmative proof", chapterName="Affirmative proof", item="hot3", say="Part four. Affirmative proof."),
 # day 10: a name
 dict(type="read", item="hot3", boxes=B['t_locke'], card=DAY("10", "Newport, Rhode Island", "Herald of the Times, 3 Sep 1835"),
  say="Day ten. Newport, Rhode Island, quoting the New York Morning Herald. The author of the late hoax is ascertained to be a Mr. Locke, an Englishman, who was formerly employed as reporter for the New York Courier and Enquirer."),
 dict(type="read", item="hot3", boxes=B['t_err'],
  say="The Herald listed his mistakes. Among them: there was no Edinburgh Journal of Science. A few years ago there was such a work, but it merged into another journal published in London."),
 # day 18: the Sun doubles down
 dict(type="read", item="cin11", boxes=B['c_head'], card=DAY("18", "Cincinnati, Ohio", "Daily Cincinnati Republican, 11 Sep 1835"),
  say="Day eighteen. Cincinnati. More news from the Moon, and the Sun's answer to its critics. The Sun maintains that this is a veritable story and not a hoax, yet it maintains it in somewhat ambiguous terms."),
 dict(type="read", item="cin11", boxes=B['c_proof'],
  say="The opinion of the public press seems to be pretty equally divided, the Sun wrote. But knowing our power to place the question beyond further controversy, by the immediate production of affirmative proof, we feel no particular anxiety. The cry of hoax and humbug will be crammed down the throats of its too knowing exclaimers."),
 dict(type="table", item="cin11", zoom=0.8, ring=B['c_proof'][7],
  say="The immediate production of affirmative proof. Keep watching for it."),
 dict(type="read", item="cin11", boxes=B['c_locke'],
  say="On the same page, the man the Herald had named. An English gentleman named Locke, residing in that city. But the latter denies it, and declines the honor intended to be conferred upon him."),
 dict(type="chapter", kicker="PART 5", title="Rather late in the day", chapterName="Rather late in the day", item="prov16", say="Part five. Rather late in the day."),
 # the story keeps traveling after its exposure
 dict(type="read", item="prov16", boxes=B['p_late'], card=DAY("23", "Providence, Rhode Island", "Republican Herald, 16 Sep 1835"),
  say="Day twenty three. Providence printed this successful hoax. We are aware that it is rather late in the day to copy it, but still there may be many of our readers into whose hands it may not have fallen."),
 dict(type="read", item="ky19", boxes=B['k_head'] + B['k_sun'], card=DAY("26", "Lexington, Kentucky", "Kentucky Gazette, 19 Sep 1835"),
  say="Day twenty six. Lexington, Kentucky. Wonderful astronomical discoveries. The New York Sun has for the last three days electrified its readers, with the discoveries recently made by Sir John Herschel. The Gazette printed it without one word of doubt."),
 dict(type="read", item="ky19", boxes=B['k_ps'] + B['k_pamph'],
  say="Even the postscript came along. Since the above was in type, the editor of the Sun has favored us with a proof slip. The whole will be published in a pamphlet on Monday, at the Sun office."),
 dict(type="table", item="ky19", zoom=0.8, ring=B['k_pamph'][1],
  say="For a reader in Lexington, that Monday was weeks gone. The story crossed the mountains as news. The doubt stayed behind in New York."),
 dict(type="read", item="ark", boxes=B['a_hoax'], card=DAY("39", "Little Rock, Arkansas Territory", "Arkansas Advocate, 2 Oct 1835"),
  say="Day thirty nine. Little Rock, Arkansas Territory. Men and women with a kind of wing like a bat. We take the whole matter to be a hoax. If, however, it shall be corroborated, we shall publish the account."),
 dict(type="table", item="ark", zoom=0.8, ring=B['a_hoax'][-2],
  say="One frontier paper did what the Sun had promised. It waited for proof."),
 dict(type="chapter", kicker="PART 6", title="Day one hundred thirty-four", chapterName="Day 134", item="prov36", say="Part six. Day one hundred and thirty four."),
 # where Herschel was all this time
 dict(type="photo", item="table", focus=[1140, 900], nf=0.4, drift=[0, 0.08], labels=[dict(at=[1140, 420], text="Table Mountain", sub="Cape Town · stereograph, 1900")],
  say="So where was the astronomer? Here, below Table Mountain, at a house called Feldhausen, his telescope on the real southern sky. On October twenty eighth, his journal recorded his first glorious sight of Halley's Comet."),
 # the answer: how he finally heard
 dict(type="read", item="prov36", boxes=B['r_head'], card=DAY("134", "Cape of Good Hope", "letter dated 5 Jan 1836, printed 6 Apr 1836"),
  say="Then, on day one hundred and thirty four, he wrote a letter. Boston printed it in the spring. To Captain Caldwell, of the American ship Levant, Table Bay. Cape of Good Hope, January fifth, eighteen thirty six."),
 dict(type="read", item="prov36", boxes=B['r_thanks'],
  say="Sir John Herschel presents his compliments to Captain Caldwell, and begs to thank him for his communication of the extraordinary and most elaborate hoax in the New York Journal of Commerce for September second, eighteen thirty five."),
 dict(type="table", item="prov36", zoom=0.8, ring=B['r_thanks'][3],
  say="The Journal of Commerce. The paper that called it a consummate hoax, and then copied it anyway. That copy crossed the ocean, and an American sea captain passed it to the man in the story."),
 dict(type="read", item="prov36", boxes=B['r_keep'],
  say="He kept it, partly as a curiosity, and partly as a perpetual reminder how trivial are the discoveries which all our boasted science has yet realized, in comparison of what exists unknown and unsuspected."),
 dict(type="read", item="prov36", boxes=B['r_humble'],
  say="And he invited the captain to come and see, to satisfy him by ocular inspection, on how very humble a scale his astronomical operations here are conducted."),
 # VERDICT: the printed lens against the real mirror, the printed one struck
 dict(type="compare", a=dict(label="AS PRINTED · 29 AUG 1835", quote="\"24 feet in diameter\"", value="24", unit="feet (lens)"),
  b=dict(label="THE RECORD", quote="Herschel's 20-foot reflector at the Cape", value="18.7", unit="inches (mirror)", source="Royal Museums Greenwich"), strike="a",
  say="So, the lens. As printed, twenty four feet across. The record: the telescope Herschel used at the Cape had a metal mirror eighteen point seven inches wide. A humble scale, as he put it. About one fifteenth the size."),
 dict(type="photo", item="moon", focus=[1160, 1090], nf=0.5, zoom=1.1, drift=[0, -0.04], labels=[dict(at=[1160, 2240], text="Full Moon", sub="photographed by L. M. Rutherfurd · New York, 1864")],
  say="And the Moon itself? Twenty nine years later, in New York, Lewis Rutherfurd photographed it. No forests, no herds, no wings. Craters and dark plains."),
 # why it traveled so far: scissors and headlines
 dict(type="read", item="ni1", boxes=B['i_edit'],
  say="Why did it travel so far after it was exposed? Washington had given the answer. Few readers are at the same time attentive and thorough, and least of all, editors of daily journals, who read little more than the captions of the articles they mark for copying."),
 dict(type="read", item="hot3", boxes=B['t_credit'],
  say="And the author? Even the paper that unmasked him praised Mr. Locke's ingenuity, his learning, and his irresistible drollery. Richard Adams Locke is credited today as the writer. He acknowledged it in print in eighteen forty. The affirmative proof never came."),
 # ENDING: answer the opening; question; one like/subscribe line
 dict(type="read", item="ky19", boxes=B['k_wing'][1:5],
  say="They were first seen on the wing. Printed in Kentucky on day twenty six. The man who could have settled it in one sentence read it on day one hundred and thirty four, and kept it as a curiosity."),
 dict(type="table", item="ky19", zoom=0.8, ring=B['k_wing'][2],
  say="If your newspaper had printed this in eighteen thirty five, would you have believed it? Tell me in the comments. And if you like history read from the original pages, like this video and subscribe to As Printed."),
 dict(type="end", say="This was the second story in our set of famous hoaxes, as the papers printed them."),
]
short = [
 # 0-1 s: the printed line, mid-action
 dict(type="read", item="ky19", boxes=B['k_wing'][1:3],
  say="They were first seen on the wing, and presently alighted and walked."),
 # 1-5 s: the picture and the question
 dict(type="photo", item="lunar", focus=LUN['unicorn'], nf=0.5, zoom=1.15, lead=0.5,
  say="Men with wings, on the Moon. Printed in Kentucky, in eighteen thirty five. So who saw them?"),
 dict(type="read", item="nhh29", boxes=B['n_glass'][:3], lead=0.4,
  say="The New York Sun said John Herschel did, through a lens twenty four feet across."),
 dict(type="read", item="ni1", boxes=B['i_hoax'][:3], lead=0.4,
  say="Within a week, New York papers called it a consummate hoax."),
 dict(type="read", item="hot3", boxes=B['t_locke'][2:5], lead=0.4,
  say="They even named the writer. A reporter, Mister Locke."),
 dict(type="read", item="ky19", boxes=B['k_sun'][:3], lead=0.4,
  say="Kentucky printed it anyway, as news, more than three weeks later."),
 dict(type="read", item="prov36", boxes=B['r_thanks'], lead=0.4,
  say="And Herschel? He heard in January, from a sea captain. The most elaborate hoax, he wrote."),
 dict(type="compare", lead=0.4, a=dict(label="AS PRINTED · 1835", quote="\"24 feet in diameter\"", value="24", unit="feet"),
  b=dict(label="THE RECORD", quote="Herschel's mirror", value="18.7", unit="inches", source="Royal Museums Greenwich"), strike="a",
  say="Twenty four feet in print. An eighteen inch mirror in real life. Would you have believed the winged men?"),
]
ep = dict(slug="last-to-know", title="The Last to Know", indexTitle="The Great Moon Hoax · 1835", seed=83, items=items,
 end=dict(sub="Men on the Moon, as the papers copied them, 1835", credits=["Library of Congress · Chronicling America", "LoC Prints & Photographs (Popular Graphic Arts; stereographs)", "Record: Herschel's letter of 5 Jan 1836; Royal Museums Greenwich (20-ft reflector)", "Narration: VibeVoice · Piano: Salamander Grand (CC BY 3.0)"]),
 films=dict(long=dict(size="1920x1080", shots=long), short=dict(size="1080x1920", shots=short)))
json.dump(ep, open(f'{H}/episode.json', 'w'), indent=1, ensure_ascii=False)
w = lambda f: sum(len(s.get('say', '').split()) for s in f)
print('long words', w(long), 'shots', len(long), 'short words', w(short), 'shots', len(short))
