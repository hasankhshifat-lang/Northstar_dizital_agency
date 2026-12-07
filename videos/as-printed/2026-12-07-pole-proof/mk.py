import json, os
# Storyboard = the shot list below. Each shot's purpose is in the comment above it.
# Newspaper line boxes: Library of Congress ALTO OCR TextLine coordinates scaled to raw/<id>.jpg (raw/<id>.lines.json, made
# by the research step from the page's ALTO XML; raw/ is git-ignored); boxes on one printed row are merged. Every quoted
# line was read on the scan itself; see FACTS.md.
# Structure for this episode (variation from the last five): THE PROOF LEDGER. Every chapter is a promise of proof, counted
# on a "PROOF PROMISED" card (#1 the telegram ... #6 "every proof within the power of man"), and the film ends on what
# actually arrived in Copenhagen. Opens on a city council's vote of belief (not a creature, a toll, a time, a verdict or a
# sentence of blame); the dominant image is a photograph of a garlanded man; the verdict is a count of observations.
# Set: Hoaxes in Print (3/3; previous: the Great Moon Hoax GCPSePJtZbY, the Cardiff Giant 9EDS0fcvOaE).
# Fairness: Peary's case against Cook is labeled as Peary's (his club's copyrighted statement); Peary's own claim is said to
# be disputed too. Cook's denials are quoted. "Impostor"/"swindler" are quoted as printed, attributed.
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
 dict(id="cai16", kind="paper", src="raw/cai16.jpg", label="THE CAIRO BULLETIN · ILLINOIS · SAT 16 OCT 1909 · P. 1", short="The Cairo Bulletin, 16 Oct 1909", catalog="LCCN sn93055779", row="#6: \"every proof within the power of man\""),
 dict(id="cookship", kind="negative", src="raw/ph_cookship.jpg", horizon=1900, inches=8, label="DR. FREDERICK A. COOK AND MRS. COOK ON THE GRAND REPUBLIC · NEW YORK · 1909", short="Dr. Frederick A. Cook and wife on ship, Grand Republic (1909)", catalog="LC-USZ62-111672", credit="Bain News Service"),
 dict(id="bis2", kind="paper", src="raw/bis2.jpg", label="BISBEE DAILY REVIEW · ARIZONA · THU 2 SEP 1909 · P. 1", short="Bisbee Daily Review, 2 Sep 1909", catalog="LCCN sn84024827", row="#1: the telegram"),
 dict(id="etr1", kind="paper", src="raw/etr1.jpg", label="EVENING TIMES-REPUBLICAN · MARSHALLTOWN, IOWA · WED 1 SEP 1909 · P. 1", short="Evening Times-Republican, 1 Sep 1909", catalog="LCCN sn85049554", row="\"North Pole reached\""),
 dict(id="mtg2", kind="paper", src="raw/mtg2.jpg", label="THE MONTGOMERY ADVERTISER · ALABAMA · THU 2 SEP 1909 · P. 1", short="Montgomery Advertiser, 2 Sep 1909", catalog="LCCN sn84020645"),
 dict(id="nyt3", kind="paper", src="raw/nyt3.jpg", label="NEW-YORK TRIBUNE · FRI 3 SEP 1909 · P. 2", short="New-York Tribune, 3 Sep 1909", catalog="LCCN sn83030214"),
 dict(id="pearybart", kind="negative", src="raw/ph_pearybart.jpg", horizon=1500, inches=8, label="PEARY AND BARTLETT · BATTLE HARBOR, LABRADOR · 1909", short="Peary & Bartlett, Battle Harbor (1909)", catalog="LC-USZ62-119801", credit="Bain News Service"),
 dict(id="pa11", kind="paper", src="raw/pa11.jpg", label="PERTH AMBOY EVENING NEWS · NEW JERSEY · SAT 11 SEP 1909 · P. 10", short="Perth Amboy Evening News, 11 Sep 1909", catalog="LCCN sn85035720", row="#2: \"backed by proof\""),
 dict(id="pearyparka", kind="negative", src="raw/ph_pearyparka.jpg", horizon=2900, inches=8, label="R. E. PEARY ON THE DECK OF THE ROOSEVELT · BAIN NEWS SERVICE", short="R.E. Peary, on deck of Roosevelt in fur parka (Bain)", catalog="LC-DIG-ggbain-04201", credit="Bain News Service"),
 dict(id="etr21", kind="paper", src="raw/etr21.jpg", label="EVENING TIMES-REPUBLICAN · MARSHALLTOWN, IOWA · TUE 21 SEP 1909 · P. 1", short="Evening Times-Republican, 21 Sep 1909", catalog="LCCN sn85049554", row="#3: \"will get first proofs\""),
 dict(id="cookrec", kind="negative", src="raw/ph_cookrec.jpg", horizon=1500, inches=8, label="RECEPTION OF DR. FREDERICK A. COOK · NEW YORK · 1909", short="Reception of Dr. Frederick A. Cook in New York City (1909)", catalog="LC-USZ62-119530", credit="Bain News Service"),
 dict(id="pearycrowd", kind="negative", src="raw/ph_pearycrowd.jpg", horizon=900, inches=9, label="PEARY SPEAKS TO A WELCOMING CROWD · SYDNEY, NOVA SCOTIA · 21 SEP 1909", short="Peary speaks to welcoming crowd, Sydney (21 Sep 1909)", catalog="LC-DIG-ggbain-04263", credit="Bain News Service"),
 dict(id="york15", kind="paper", src="raw/york15.jpg", label="YORKVILLE ENQUIRER · SOUTH CAROLINA · FRI 15 OCT 1909 · P. 1", short="Yorkville Enquirer, 15 Oct 1909", catalog="LCCN sn84026925", row="#4: \"Peary's proof\""),
 dict(id="bir15", kind="paper", src="raw/bir15.jpg", label="THE BIRMINGHAM AGE-HERALD · ALABAMA · FRI 15 OCT 1909 · P. 1", short="Birmingham Age-Herald, 15 Oct 1909", catalog="LCCN sn85038485", row="#5: Barrill's affidavit"),
 dict(id="sat21d", kind="paper", src="raw/sat21d.jpg", label="SAN ANTONIO LIGHT AND GAZETTE · TEXAS · TUE 21 DEC 1909 · P. 1", short="San Antonio Light and Gazette, 21 Dec 1909", catalog="LCCN sn86090238", row="the proof: 77 typed pages"),
 dict(id="ken22d", kind="paper", src="raw/ken22d.jpg", label="DAILY KENNEBEC JOURNAL · AUGUSTA, MAINE · WED 22 DEC 1909 · P. 1", short="Daily Kennebec Journal, 22 Dec 1909", catalog="LCCN sn82014248", row="the verdict: \"no proof\""),
 dict(id="cookport", kind="negative", src="raw/ph_cookport.jpg", horizon=2600, inches=8, label="DR. F. A. COOK · BAIN NEWS SERVICE · c. 1910–15", short="Dr. F.A. Cook (Bain, c. 1910-1915)", catalog="LC-DIG-ggbain-11883", credit="Bain News Service"),
]
B = dict(
 c_ald=L('cai16', (60, 66)), c_city=L('cai16', (41, 45)), c_proud=L('cai16', (69, 78)), c_lie=L('cai16', (81, 90)),
 b_head=L('bis2', (282, 284)), b_tel=L('bis2', (285, 287)), b_paris=L('bis2', (288, 294)),
 e_head=L('etr1', (112, 113)), e_ngs=L('etr1', (127, 131)), m_head=L('mtg2', (5, 6)),
 t_amund=L('nyt3', (173, 176)), t_brill=L('nyt3', (191, 193)),
 p_head=L('pa11', (432, 434)), p_brick=L('pa11', (435, 439)), p_proof=L('pa11', (440, 442)), p_sails=L('pa11', (451, 462)),
 r_head=L('etr21', (0, 4)), r_await=L('etr21', (10, 24)), r_instr=L('etr21', (24, 32)), r_dk=L('etr21', (49, 58)),
 r_whit=L('etr21', (96, 101)), r_sun=L('etr21', (83, 89)),
 y_head=L('york15', (500, 502)), y_intro=L('york15', (518, 524)), y_boys=L('york15', (541, 549)), y_told=L('york15', (641, 649)),
 a_head=L('bir15', (627, 633)), a_aff=L('bir15', (634, 645)), a_miles=L('bir15', (645, 651)),
 s_head=L('sat21d', (6, 10)), s_docs=L('sat21d', (27, 37)), s_brad=L('sat21d', (51, 53)),
 k_head=L('ken22d', (499, 500)), k_npr=L('ken22d', (520, 525)), k_orig=L('ken22d', (647, 656)), k_none=L('ken22d', (664, 675)),
 k_etah=L('ken22d', (701, 708)), k_find=L('ken22d', (711, 719)), k_conc=L('ken22d', (729, 732)), k_helm=L('ken22d', (589, 597)),
)
PR = lambda v, who, src: dict(label="PROOF PROMISED", value=v, note=who, source=src)
SHIP = dict(cook=[2034, 2120], garl=[2050, 2700])
REC = dict(cook=[1356, 866], garl=[1250, 1400])
long = [
 # COLD OPEN (variation: a city council's vote, read in close-up; the strangest printed line first)
 dict(type="read", item="cai16", boxes=B['c_ald'],
  say="Cook wanted this action postponed until after all his proofs were produced. But we declined, because our sentiment was belief in Cook. That was the president of New York City's board of aldermen, in October nineteen oh nine."),
 # the man they believed in, garlanded: the stakes in one look
 dict(type="photo", item="cookship", focus=SHIP['cook'], nf=0.45, drift=[0.04, -0.02], zoom=0.9,
  labels=[dict(at=[2034, 1800], text="Dr. Frederick A. Cook", sub="New York harbor · September 1909")],
  say="The action was the freedom of the city. The man was Doctor Frederick Cook, of Brooklyn. Six weeks earlier he had told the world he was the first man to stand at the North Pole. And the whole country, it seemed, believed him."),
 # title: the promise (the proof) and the question (what arrived?)
 dict(type="title", item="cai16", title="The Proof Was Coming", sub="DR. COOK'S NORTH POLE · 1909 · AS PRINTED", chapterName="Belief in Cook",
  say="He promised proof, again and again. In December, it finally arrived in Copenhagen, as seventy seven typewritten pages. This is the story of every promise of proof the papers printed, and of what those pages contained."),
 dict(type="chapter", kicker="PART 1", title="A telegram", chapterName="A telegram", item="bis2", say="Part one. A telegram."),
 # promise #1: his own word, by wire
 dict(type="read", item="bis2", boxes=B['b_head'] + B['b_tel'], card=PR("1", "Cook: his telegram", "Bisbee Daily Review, 2 Sep 1909"),
  say="September first, nineteen oh nine. A telegram from Lerwick, in the Shetland Islands. Reached North Pole April twenty first, nineteen oh eight. Discovered land far north. Return to Copenhagen by steamer Hans Egede. Frederick Cook."),
 dict(type="table", item="bis2", zoom=0.8, ring=B['b_tel'][1],
  say="That was all. Nineteen words, and a date more than sixteen months old. Remember that date. Cook had been gone so long that his friends had given him up for lost."),
 dict(type="read", item="etr1", boxes=B['e_head'],
  say="By that evening, it was the biggest headline in America. In Iowa: North Pole reached by Doctor Frederick Cook."),
 dict(type="read", item="etr1", boxes=B['e_ngs'],
  say="In Washington, officials of the National Geographic Society were greatly elated at the news of the reported success."),
 dict(type="read", item="mtg2", boxes=B['m_head'],
  say="In Alabama, in the largest type on the page. North Pole is discovered, by Doctor Cook, an American."),
 dict(type="read", item="bis2", boxes=B['b_paris'],
  say="The next morning, his own words, signed, in the Paris edition of the New York Herald. After a prolonged fight with famine and frost, we at last have succeeded in reaching the North Pole."),
 dict(type="read", item="nyt3", boxes=B['t_amund'] + B['t_brill'],
  say="Even the great Norwegian explorer Roald Amundsen, his old shipmate, praised it. He called Cook's trip to the pole the most brilliant sledge trip in the history of polar exploration."),
 dict(type="table", item="nyt3", zoom=0.8, ring=B['t_brill'][1],
  say="Nobody had seen a single notebook yet. And on September sixth, a second telegram came out of the Arctic."),
 dict(type="chapter", kicker="PART 2", title="A gold brick", chapterName="A gold brick", item="pa11", say="Part two. A gold brick."),
 # the rival: Peary's claim, and his promise #2
 dict(type="photo", item="pearyparka", focus=[1348, 674], nf=0.5, drift=[0, 0.04], zoom=0.8,
  labels=[dict(at=[1348, 300], text="Robert E. Peary", sub="U.S. Navy · aboard the Roosevelt")],
  say="Commander Robert Peary of the United States Navy had spent more than twenty years trying to reach the Pole. On September sixth, he wired that he had done it, on April sixth, nineteen oh nine. Almost a year after Cook's date."),
 dict(type="photo", item="pearybart", focus=[1400, 1200], nf=0.5, drift=[0.03, 0], zoom=0.85,
  labels=[dict(at=[1400, 650], text="Peary and Captain Bartlett", sub="Battle Harbor, Labrador · 1909")],
  say="Then, from Battle Harbor, in Labrador, Peary said something no explorer had ever said in public about another."),
 dict(type="read", item="pa11", boxes=B['p_head'] + B['p_brick'], card=PR("2", "Peary: \"backed by proof\"", "Perth Amboy Evening News, 11 Sep 1909"),
  say="Doctor Cook has simply handed the public a gold brick. He has not been at the pole on April twenty first, nineteen oh eight, or any other time."),
 dict(type="read", item="pa11", boxes=B['p_proof'],
  say="The above statement is made advisedly, and at the proper time will be backed by proof. So now there were two promises."),
 dict(type="read", item="pa11", boxes=B['p_sails'],
  say="In the very next column: Doctor Cook sails for home. Enthusiastically cheered as he leaves Norway, with formal farewells from the Geographical Society, and from the University of Copenhagen."),
 dict(type="table", item="pa11", zoom=0.8, ring=B['p_sails'][-2],
  say="The University of Copenhagen. Keep that name in mind. It is where the proof will finally go."),
 dict(type="chapter", kicker="PART 3", title="Will get first proofs", chapterName="Will get first proofs", item="etr21", say="Part three. Will get first proofs."),
 # promise #3: the arrival in New York, and the plan for the proof
 dict(type="photo", item="cookrec", focus=REC['cook'], nf=0.5, drift=[0.02, 0.03], zoom=0.95,
  labels=[dict(at=[1356, 520], text="Dr. Cook comes home", sub="New York · 21 September 1909")],
  say="September twenty first. A boat called the Grand Republic met Cook's liner in New York harbor. Flowers around his neck, men in uniform, crowds."),
 dict(type="read", item="etr21", boxes=B['r_head'], card=PR("3", "Cook: \"first proofs\" to Copenhagen", "Evening Times-Republican, 21 Sep 1909"),
  say="That evening, Iowa again. Explorer has data and instruments to substantiate his discovery. Denmark believes him. Will get first proofs."),
 dict(type="read", item="etr21", boxes=B['r_await'],
  say="I shall await events, Cook said. When my material has been got together and put into shape, it will be submitted in the first instance to the University of Copenhagen. I will not consent to submit any fragmentary portions of my observations or my records to any one."),
 dict(type="read", item="etr21", boxes=B['r_instr'],
  say="Together with my instruments, some of which I have in my possession now, and others of which are on their way to America at the present moment."),
 dict(type="read", item="etr21", boxes=B['r_sun'],
  say="He even gave a number. The first corrected altitude of the sun on April twenty first gave eighty nine degrees, fifty nine minutes, forty five seconds. Fifteen seconds of arc from the Pole."),
 dict(type="table", item="etr21", zoom=0.8, ring=B['r_sun'][3],
  say="Eighty nine, fifty nine, forty five. A measurement like that is only as good as the notebook it is written in."),
 dict(type="read", item="etr21", boxes=B['r_whit'],
  say="And the rest? Whitney has his instruments and some of the delicate data. Harry Whitney was an American who had been hunting in Greenland, and he was still up there."),
 dict(type="photo", item="pearycrowd", focus=[2100, 900], nf=0.4, drift=[-0.04, 0], zoom=0.9,
  labels=[dict(at=[2100, 600], text="Peary speaks", sub="Sydney, Nova Scotia · 21 September 1909")],
  say="On the same day, far to the northeast, Peary landed in Sydney, Nova Scotia, and spoke to a crowd of his own. Two men, two welcomes, one pole."),
 dict(type="chapter", kicker="PART 4", title="Two Eskimo boys", chapterName="Two Eskimo boys", item="york15", say="Part four. Two Eskimo boys."),
 # promise #2 delivered, Peary's side (labeled as Peary's)
 dict(type="read", item="york15", boxes=B['y_head'] + B['y_intro'], card=PR("4", "Peary's \"proof\": the boys' story", "Yorkville Enquirer, 15 Oct 1909"),
  say="In October, Peary produced his proof. A statement, copyrighted by the Peary Arctic Club. Some of my reasons for saying that Doctor Cook did not go to the North Pole will be understood by those who read the following statements of the two Eskimo boys who went with him."),
 dict(type="read", item="york15", boxes=B['y_boys'],
  say="The boys were Ahwelah and Etukishook. Cook had told the white men at Etah he had been a long way north. The boys said that this was not so. The Eskimos laughed at Doctor Cook's story."),
 dict(type="read", item="york15", boxes=B['y_told'],
  say="The statement added that Cook had told the boys not to tell Peary's men anything about their journey. Remember whose statement this was: Peary's, and his own crew's."),
 dict(type="read", item="cai16", boxes=B['c_lie'],
  say="Cook's answer came on October fifteenth. The Eskimos were made to say what they did not say. I'll bring them here."),
 dict(type="chapter", kicker="PART 5", title="Fourteen miles", chapterName="Fourteen miles", item="bir15", say="Part five. Fourteen miles."),
 # promise #5: an affidavit about a different summit
 dict(type="read", item="bir15", boxes=B['a_head'], card=PR("5", "Barrill: a sworn affidavit", "Birmingham Age-Herald, 15 Oct 1909"),
  say="Then a second blow, from a different mountain. Barrill makes affidavit that Doctor Cook never reached top of Mount McKinley, and that photographs are misleading."),
 dict(type="read", item="bir15", boxes=B['a_aff'],
  say="In nineteen oh six, Cook had announced the first climb of Mount McKinley, the highest peak in North America. Edward Barrill was the only man with him on the summit day. He swore before a notary in Tacoma."),
 dict(type="read", item="bir15", boxes=B['a_miles'],
  say="They did not, in fact, reach the summit. The nearest point reached was at least fourteen miles distant, the elevation at no time exceeding ten thousand feet."),
 dict(type="table", item="bir15", zoom=0.8, ring=B['a_miles'][3],
  say="The mountain is more than twenty thousand feet high. If the first famous climb was in doubt, what about the second?"),
 # promise #6, and the vote of belief from the cold open
 dict(type="read", item="cai16", boxes=B['c_city'], card=PR("6", "Cook: \"every proof\"", "Cairo Bulletin, 16 Oct 1909"),
  say="New York's answer came the very next day. Doctor Cook returned to New York today, calm and smiling as ever, and received the freedom of the city, and branded as a lie Barrill's affidavit."),
 dict(type="read", item="cai16", boxes=B['c_ald'],
  say="And here is our opening line, in its place. Cook wanted this action postponed until all his proofs were produced, but we declined, because our sentiment was belief in Cook."),
 dict(type="read", item="cai16", boxes=B['c_proud'],
  say="This is the proudest moment of my life, Cook said. I will substantiate every claim I've made with every proof within the power of man."),
 dict(type="table", item="cai16", zoom=0.8, ring=B['c_proud'][-2],
  say="Every proof within the power of man. Promise number six. Now, at last, the proof had to go to Copenhagen."),
 dict(type="chapter", kicker="PART 6", title="Seventy-seven pages", chapterName="77 pages", item="sat21d", say="Part six. Seventy seven pages."),
 # what arrived: the verdict, read line by line
 dict(type="read", item="sat21d", boxes=B['s_head'],
  say="December twenty first. San Antonio. Officially say Cook did not reach pole. University of Copenhagen finds that his records do not sustain his claim as discoverer."),
 dict(type="read", item="sat21d", boxes=B['s_docs'],
  say="Here is what Cook's secretary, Walter Lonsdale, had handed in. A typewritten report covering sixty one pages of foolscap. And a typewritten copy of Cook's notebook, sixteen pages."),
 dict(type="table", item="sat21d", zoom=0.8, ring=B['s_docs'][3],
  say="Sixty one and sixteen. Seventy seven typewritten pages. Not one original notebook."),
 dict(type="read", item="ken22d", boxes=B['k_orig'],
  say="The originals, the secretary told the committee, had been sent to Europe by another route, as a precaution, and would be delivered in a few days."),
 dict(type="read", item="ken22d", boxes=B['k_none'],
  say="They never came. The commission is not yet in the possession of the original notebooks and diaries. And the explorer's address is not known here, even to his secretary."),
 dict(type="read", item="ken22d", boxes=B['k_etah'],
  say="A letter from Cook did reach them, postmarked Marseilles. In it he said his instruments, and most of his astronomical observations, had been left at Etah, in Greenland. Without them, he wrote, it seemed unwise and impossible to pass final judgment."),
 dict(type="read", item="ken22d", boxes=B['k_find'],
  say="Then the findings. First, the report Cook sent is the same as the one printed in the New York Herald. Second, the copy of Cook's notebooks does not contain any original astronomical observations whatsoever, but only results."),
 dict(type="read", item="ken22d", boxes=B['k_conc'],
  say="The material transmitted for examination contains no proof that Doctor Cook reached the pole."),
 # VERDICT: the printed sun sight against what was on paper, the printed one struck
 dict(type="compare", a=dict(label="AS PRINTED · 21 SEP 1909", quote="\"89 degrees, 59 minutes, 45 seconds\"", value="89°59′45″", unit="his sun sight"),
  b=dict(label="THE RECORD · 21 DEC 1909", quote="\"not ... any original astronomical observations\"", value="0", unit="original observations", source="University of Copenhagen committee"), strike="a",
  say="So, the measurement. As printed in September: eighty nine degrees, fifty nine minutes, forty five seconds. The record in December: the papers held the answer, but not one original observation to show how he got it."),
 dict(type="read", item="ken22d", boxes=B['k_npr'],
  say="Denmark had expected a verdict of not proven. It did not expect its recent hero to be branded as an impostor. And a member of the committee, Commodore Gustav Holm, went further."),
 dict(type="read", item="ken22d", boxes=B['k_helm'],
  say="Cook's sun sight so near the pole, he said, proved immediately that he was a bad observer. Now his papers convict him of being a swindler. We examined Cook's observations first, and agreed unanimously that they were worthless."),
 dict(type="read", item="sat21d", boxes=B['s_brad'],
  say="In New York, the man who had paid for the expedition, John Bradley, gave the line the papers loved. He fooled us all, from the king of Denmark down. And he fooled me with the rest."),
 # what the record says today (one balanced paragraph)
 dict(type="photo", item="cookport", focus=[1290, 1250], nf=0.5, zoom=0.75, drift=[0, -0.03],
  labels=[dict(at=[1290, 700], text="Dr. Frederick A. Cook", sub="Bain News Service · c. 1910")],
  say="Cook never produced the original notebooks. He went on insisting he had reached the Pole until he died, in nineteen forty. Most historians today conclude that he did not. And Peary's own claim has been argued over ever since: many doubt that he reached the exact spot either."),
 # ENDING: answer the opening; question; one like/subscribe line
 dict(type="read", item="cai16", boxes=B['c_ald'],
  say="Our sentiment was belief in Cook. The city voted before the proof. The proof, when it came, was seventy seven typewritten pages, and not one original observation."),
 dict(type="table", item="cai16", zoom=0.8, ring=B['c_ald'][-1],
  say="If you had been on that board in October nineteen oh nine, would you have waited for the proof? Tell me in the comments. And if you like history read from the original pages, like this video and subscribe to As Printed."),
 dict(type="end", say="This was the third story in our set of famous hoaxes, as the papers printed them."),
]
short = [
 # 0-1 s: the printed line, mid-action
 dict(type="read", item="cai16", boxes=B['c_ald'][3:7],
  say="We declined, because our sentiment was belief in Cook."),
 # 1-5 s: the man and the question
 dict(type="photo", item="cookship", focus=SHIP['cook'], nf=0.5, zoom=1.15, lead=0.5,
  say="New York, nineteen oh nine. The city honored the man who said he reached the North Pole, before he showed any proof. So what was the proof?"),
 dict(type="read", item="bis2", boxes=B['b_tel'], lead=0.4,
  say="First, a telegram. Reached North Pole, April twenty first, nineteen oh eight."),
 dict(type="read", item="pa11", boxes=B['p_brick'][2:], lead=0.4,
  say="His rival Peary called it a gold brick."),
 dict(type="read", item="bir15", boxes=B['a_miles'], lead=0.4,
  say="His mountain guide swore they never got within fourteen miles of a summit Cook had claimed before."),
 dict(type="read", item="sat21d", boxes=B['s_docs'][:5], lead=0.4,
  say="In December, the proof reached Copenhagen. Seventy seven typewritten pages."),
 dict(type="read", item="ken22d", boxes=B['k_find'][5:], lead=0.4,
  say="Not any original astronomical observations whatsoever."),
 dict(type="compare", lead=0.4, a=dict(label="AS PRINTED · 1909", quote="his sun sight", value="89°59′45″", unit=""),
  b=dict(label="THE RECORD", quote="original observations", value="0", unit="", source="University of Copenhagen"), strike="a",
  say="A sun sight in print. Zero observations on paper. Would you have believed in Cook?"),
]
ep = dict(slug="pole-proof", title="The Proof Was Coming", indexTitle="Dr. Cook's North Pole · 1909", seed=97, items=items,
 end=dict(sub="Every promise of proof, as the papers printed it, 1909", credits=["Library of Congress · Chronicling America", "LoC Prints & Photographs (Bain News Service)", "Record: University of Copenhagen committee report, 21 Dec 1909 (as printed)", "Narration: VibeVoice · Piano: Salamander Grand (CC BY 3.0)"]),
 films=dict(long=dict(size="1920x1080", shots=long), short=dict(size="1080x1920", shots=short)))
json.dump(ep, open(f'{H}/episode.json', 'w'), indent=1, ensure_ascii=False)
w = lambda f: sum(len(s.get('say', '').split()) for s in f)
print('long words', w(long), 'shots', len(long), 'short words', w(short), 'shots', len(short))
