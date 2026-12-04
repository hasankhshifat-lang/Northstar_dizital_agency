import json, os
# Storyboard = the shot list below. Each shot's purpose is in the comment above it.
# Newspaper line boxes: Library of Congress ALTO OCR TextLine coordinates scaled to raw/<id>.jpg (raw/<id>.lines.json, made
# by the research step from the page's ALTO XML; raw/ is git-ignored); boxes on one printed row are merged. Every quoted
# line was read on the scan itself (crops checked by eye); see FACTS.md. Two OCR misreads were corrected on the scans:
# the Herald printed "2,000 picnickers" (OCR "3,000") and the Star-Mirror "AT LEAST 1000" (OCR "1900").
# Structure for this episode (variation from the last five): A LIST OF THE BLAMED. The opening is a sentence of blame
# ("Somebody must have been to blame"), not a toll, a time, a verdict or a quotation of a person. The film follows the
# blame as it moved in the first three days, one target per part (the water ballast, a new law, the inspectors, the
# inspector's son-in-law, the owners and the employer), each printed by a different paper; then the two courts
# (1916, 1935). Cards are BLAMED #1–6. Set: Who the Papers Blamed (3/3).
H = os.path.dirname(os.path.abspath(__file__))
LN = {}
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

RAW = dict(wh='wh0725', wt='wt0725', sm='sm0726', top='top0724', epl='epl0724', ml='ml0724', wt8='wt0725b', ml26='ml0726', es='es0727', ml16='ml0219')
P = lambda n: f"raw/ph_{n}.jpg"
items = [
 dict(id="wh", kind="paper", src="raw/wh0725.jpg", label="THE WASHINGTON HERALD · SUN 25 JULY 1915 · P. 1", short="Washington Herald, 25 July 1915", catalog="LCCN sn83045433", row="\"Somebody must have been to blame\""),
 dict(id="up", kind="negative", src=P("det1911"), crop=[90, 160, 3320, 2640], horizon=1720, water=True, inches=9, label="STEAMER EASTLAND · CLEVELAND · c. 1911 · DETROIT PUBLISHING CO.", short="Steamer Eastland, Cleveland, Ohio, c. 1911 (Detroit Publishing Co.)", catalog="LC-D4-22668", credit="Detroit Publishing Co."),
 dict(id="card", kind="print", src=P("pc1907"), crop=[170, 140, 3200, 1800], horizon=1500, water=True, inches=7, label="\"EASTLAND IN RIVER, CHICAGO\" · POSTCARD · 1907", short="Eastland in River, Chicago, postcard, 1907", catalog="LoC PCRD 1 - Illinois - Chicago, no. 36", credit="Library of Congress"),
 dict(id="over", kind="negative", src=P("bain_over"), crop=[40, 200, 3360, 2440], horizon=400, water=True, inches=9, label="EASTLAND OVERTURNED IN CHICAGO RIVER · 24 JULY 1915 · BAIN", short="Eastland overturned in Chicago River, 24 July 1915 (Bain News Service)", catalog="LC-B2-3555-7", credit="Bain News Service"),
 dict(id="wt", kind="paper", src="raw/wt0725.jpg", label="THE WASHINGTON TIMES · SUN 25 JULY 1915 · P. 1", short="Washington Times, 25 July 1915", catalog="LCCN sn84026749", row="\"Inspection service held responsible\""),
 dict(id="sm", kind="paper", src="raw/sm0726.jpg", label="THE DAILY STAR-MIRROR · MOSCOW, IDAHO · MON 26 JULY 1915 · P. 1", short="Daily Star-Mirror, 26 July 1915", catalog="LCCN sn89055128", row="\"Federal inspectors accused\""),
 dict(id="top", kind="paper", src="raw/top0724.jpg", label="THE TOPEKA STATE JOURNAL · SAT 24 JULY 1915 · P. 2", short="Topeka State Journal, 24 July 1915", catalog="LCCN sn82016014", row="the ballast"),
 dict(id="epl", kind="paper", src="raw/epl0724.jpg", label="EVENING PUBLIC LEDGER · PHILADELPHIA · SAT 24 JULY 1915 · P. 2", short="Evening Public Ledger, 24 July 1915", catalog="LCCN sn83045211", row="the seamen's law"),
 dict(id="ml", kind="paper", src="raw/ml0724.jpg", label="THE MILWAUKEE LEADER · SAT 24 JULY 1915 · P. 6", short="Milwaukee Leader, 24 July 1915", catalog="LCCN sn83045293", row="\"It would seem so\""),
 dict(id="wt8", kind="paper", src="raw/wt0725b.jpg", label="THE WASHINGTON TIMES · SUN 25 JULY 1915 · P. 8", short="Washington Times, 25 July 1915, p. 8", catalog="LCCN sn84026749", row="\"Inquire strictly and fearlessly\""),
 dict(id="red", kind="negative", src=P("redfield"), crop=[60, 60, 2420, 3340], horizon=2400, inches=7, label="WILLIAM C. REDFIELD · SECRETARY OF COMMERCE · BAIN", short="William C. Redfield, Secretary of Commerce (Bain News Service)", catalog="LC-B2-3288-2", credit="Bain News Service"),
 dict(id="ml26", kind="paper", src="raw/ml0726.jpg", label="THE MILWAUKEE LEADER · MON 26 JULY 1915 · P. 1", short="Milwaukee Leader, 26 July 1915", catalog="LCCN sn83045293", row="\"Reid's son-in-law\""),
 dict(id="es", kind="paper", src="raw/es0727.jpg", label="EVENING STAR · WASHINGTON · TUE 27 JULY 1915 · P. 5", short="Evening Star, 27 July 1915", catalog="LCCN sn83045462", row="\"Forced to buy tickets\""),
 dict(id="pan", kind="print", src=P("pan"), crop=[20, 20, 2500, 676], horizon=330, water=True, inches=14, label="THE WRECK OF THE EASTLAND · PANORAMA · c. 1915", short="The wreck of the Eastland, panorama, c. 1915", catalog="LoC PAN US GEOG - Illinois no. 34", credit="Library of Congress"),
 dict(id="ml16", kind="paper", src="raw/ml0219.jpg", label="THE MILWAUKEE LEADER · SAT 19 FEB 1916 · P. 1", short="Milwaukee Leader, 19 Feb 1916", catalog="LCCN sn83045293", row="\"Eastland men not to blame\""),
]
B = dict(
 # Washington Herald, 25 July 1915, p. 1
 w_head=L('wh', (14, 15)), w_blame=L('wh', (713, 715)), w_steele=L('wh', (744, 748)), w_top=L('wh', (556, 556)),
 # Washington Times, 25 July 1915, p. 1
 t_head=L('wt', (10, 11)), t_insp=L('wt', (12, 14)), t_photo=L('wt', (15, 16)), t_hann=L('wt', (21, 25)), t_cert=L('wt', (29, 32)),
 t_cap=L('wt', (66, 73)),
 # Daily Star-Mirror, 26 July 1915, p. 1
 s_toll=L('sm', (464, 467)), s_acc=L('sm', (469, 472)), s_arr=L('sm', (195, 196)), s_steele=L('sm', (202, 208)),
 # Topeka State Journal, 24 July 1915, p. 2
 p_ball=L('top', (115, 122)), p_theory=L('top', (123, 130)),
 # Evening Public Ledger, 24 July 1915, p. 2
 e_head=L('epl', (577, 580)), e_schantz=L('epl', (591, 598)), e_fine=L('epl', (572, 576)), e_unsafe=L('epl', (645, 655)),
 # Milwaukee Leader, 24 July 1915, p. 6
 m_head=L('ml', (1, 8)), m_top=L('ml', (14, 17)), m_law=L('ml', (26, 31)),
 # Washington Times, 25 July 1915, p. 8
 r_tel=L('wt8', (915, 928)),
 # Milwaukee Leader, 26 July 1915, p. 1
 n_farce=L('ml26', (16, 19)), n_union=L('ml26', (20, 27)), n_whom=L('ml26', (250, 254)), n_reid=L('ml26', (691, 696)),
 n_son=L('ml26', (698, 707)), n_lic=L('ml26', (707, 710)),
 # Evening Star, 27 July 1915, p. 5
 h_hoyne=L('es', (724, 735)), h_tix=L('es', (736, 745)), h_rebate=L('es', (745, 757)), h_comp=L('es', (759, 771)),
 # Milwaukee Leader, 19 Feb 1916, p. 1
 g_head=L('ml16', (604, 608)), g_quote=L('ml16', (609, 613)), g_case=L('ml16', (620, 627)), g_six=L('ml16', (628, 638)),
)
BL = lambda n, src, v, unit="": dict(label=f"BLAMED #{n}", value=v, unit=unit, source=src)
long = [
 # COLD OPEN (variation: a sentence of blame, read in close-up; no toll, no time, no person's quote first)
 dict(type="read", item="wh", boxes=B['w_blame'][:2],
  say="Somebody must have been to blame. That is what a Washington paper printed, the morning after a passenger steamer rolled over in the Chicago River, while it was still tied to the dock."),
 # the conflict in one look: the headline itself says "at her dock"
 dict(type="table", item="wh", zoom=0.7, ring=B['w_head'][1],
  say="Not in a storm. Not out on the lake. At her dock, in the middle of a city, on a Saturday morning in July, nineteen fifteen. Within three days, the papers had blamed a law, a machine, the government, a family, a company, and an employer."),
 # title: the question, no answer
 dict(type="title", item="wh", title="Somebody Must Have Been to Blame", sub="THE EASTLAND · CHICAGO · 1915 · AS PRINTED", chapterName="Somebody must have been to blame",
  say="Six men were charged. So who did the courts blame in the end? It took them twenty years to say, and the answer was not the one the papers expected."),
 dict(type="chapter", kicker="PART 1", title="Tied to the dock", chapterName="Tied to the dock", item="up", say="Part one. Tied to the dock."),
 # the ship before (photo: what she looked like upright)
 dict(type="photo", item="up", focus=[1700, 1450], nf=0.4, drift=[0.1, 0], labels=[dict(at=[1700, 1200], text="The steamer Eastland", sub="Cleveland · c. 1911 · Detroit Publishing Co.")],
  say="This is the Eastland, a few years earlier, on Lake Erie. A long, narrow excursion steamer, built in nineteen oh three, with decks stacked high above the water. Look at how much of her stands above the waterline."),
 dict(type="photo", item="card", focus=[1600, 1000], nf=0.4, drift=[-0.08, 0.03], labels=[dict(at=[1500, 650], text="\"Eastland in River, Chicago\"", sub="postcard · 1907")],
  say="By nineteen fifteen she carried day trips out of Chicago. On July twenty fourth, the Western Electric Company's employees had chartered a fleet of steamers for their yearly picnic across the lake, at Michigan City, Indiana."),
 # the event, plainly, no graphic detail
 dict(type="photo", item="over", focus=[2300, 1200], nf=0.4, drift=[0.06, 0.04], labels=[dict(at=[2400, 900], text="The Eastland on her side", sub="Chicago River · 24 July 1915 · Bain")],
  say="The Eastland boarded first, at the dock between Clark and LaSalle Streets. Around two thousand five hundred people climbed aboard. At about seven twenty eight, she leaned toward the river, and rolled onto her side. Hundreds were trapped below the decks."),
 # what the papers first printed about the toll (it kept changing)
 dict(type="read", item="wh", boxes=B['w_head'],
  say="The papers had no count, so they guessed. More than fourteen hundred Chicago picnickers die, said the Herald's headline."),
 dict(type="read", item="wh", boxes=B['w_blame'][1:3], card=dict(label="THE HERALD'S OWN STORY", value="2,000", unit="picnickers", note="the headline said 1,400", source="Washington Herald, 25 July 1915"),
  say="Its own story, on the same page, said two thousand. The same morning, another Washington paper printed: Eastland dead may reach eighteen hundred."),
 # the real count, early, so the rest of the film is about blame, not numbers
 dict(type="table", item="wt", zoom=0.75, ring=B['t_head'][0],
  say="The real number would be eight hundred and forty four. Every count in the first days was too high. But the toll is not the strangest thing in these pages. The blame is. And it started before the last bodies were out of the river."),
 dict(type="chapter", kicker="PART 2", title="The water in the tanks", chapterName="The water in the tanks", item="top", say="Part two. The water in the tanks."),
 # blamed #1: the ballast (a machine, and whoever ran it)
 dict(type="read", item="top", boxes=B['p_ball'],
  say="The first theory was printed the same afternoon, in Kansas. The Eastland was equipped with water ballast, tanks of water low in the hull, so she could ride lighter in shallow harbors."),
 dict(type="read", item="top", boxes=B['p_theory'], card=BL(1, "Topeka State Journal, 24 July 1915", "Ballast", "\"it was thought\""),
  say="It was the theory of the officials, the Topeka State Journal said, that most of the ballast had been forced from the tanks, in anticipation of a heavy load. The steamer was thus rendered top-heavy, it was thought."),
 dict(type="table", item="top", zoom=0.8, ring=B['p_theory'][5],
  say="Notice the words. A theory. It was thought. Somebody worked those tanks. The papers would learn his name in two days."),
 # the top-heavy picture, printed as evidence
 dict(type="read", item="wt", boxes=B['t_photo'],
  say="The Washington Times printed a photograph of the ship, with a caption that had already decided. Photograph of Eastland, showing her top-heavy upper structure."),
 dict(type="read", item="epl", boxes=B['e_fine'],
  say="But in Philadelphia, the Evening Public Ledger printed two opinions on one page. Government records, it said, showed the Eastland was considered by the inspection service to be a fine boat."),
 dict(type="read", item="epl", boxes=B['e_unsafe'],
  say="A few columns over, a dispatch from Cleveland, where she used to sail. Eastland was long considered unsafe, owing to the fact that she was top-heavy and unwieldy. A fine boat, or a known danger? The same page could not decide."),
 dict(type="chapter", kicker="PART 3", title="A law not yet in force", chapterName="A law not yet in force", item="epl", say="Part three. A law not yet in force."),
 # blamed #2: a law (the shipowners' angle)
 dict(type="read", item="epl", boxes=B['e_head'], card=BL(2, "Evening Public Ledger, 24 July 1915", "A law", "the Seamen's Act"),
  say="On the same page, a second culprit. New seaman's labor law blamed for catastrophe."),
 dict(type="read", item="epl", boxes=B['e_schantz'],
  say="The man blaming it managed another steamship line, in Detroit. The boat was simply top-heavy, he said, because of life rafts and other equipment required by the seamen's law. When the bill was before Congress, we argued that some such accident might occur. But they laughed at us."),
 dict(type="table", item="epl", zoom=0.8, ring=B['e_head'][0],
  say="The Seamen's Act, pushed by Senator Robert La Follette, had been signed that March. Its lifeboat rules were not due to take full effect until November. But owners were already adding boats, and the Eastland had added more. Whether that weight mattered is still argued today."),
 # the same disaster, the opposite lesson
 dict(type="read", item="ml", boxes=B['m_head'],
  say="The seamen's union read the same disaster the opposite way. In the Milwaukee Leader, a socialist paper, the headline: Danger great on boats. Unionists say law is only remedy for evil."),
 dict(type="read", item="ml", boxes=B['m_law'],
  say="Would the La Follette law have prevented the disaster, the union's Chicago secretary was asked. It would seem so, from what we know thus far. There would have been only as many passengers as there was lifeboat capacity."),
 dict(type="table", item="ml", zoom=0.8, ring=B['m_law'][2],
  say="One side said the law sank the ship. The other said the law would have saved it. Neither had seen the inside of the hull. The divers were still at work."),
 dict(type="chapter", kicker="PART 4", title="The inspectors", chapterName="The inspectors", item="wt", say="Part four. The inspectors."),
 # blamed #3: the federal inspection service
 dict(type="read", item="wt", boxes=B['t_insp'], card=BL(3, "The Washington Times, 25 July 1915", "Inspectors", "the federal service"),
  say="By Sunday, the blame had reached Washington. Inspection service held responsible for river disaster."),
 dict(type="read", item="wt", boxes=B['t_hann'],
  say="The charge came from Colonel John Hannan, secretary to Senator La Follette, the author of the seamen's bill. A scathing arraignment of the United States steamboat inspection service, which is declared largely responsible."),
 dict(type="read", item="wt", boxes=B['t_cert'],
  say="The boat was greatly overloaded, he asserted, by authority of a certificate issued by the inspection service. The government had signed off on the number of passengers."),
 # the man in charge of the inspectors orders an inquiry
 dict(type="photo", item="red", focus=[1050, 1150], nf=0.45, drift=[0.05, -0.03], labels=[dict(at=[1650, 1700], text="William C. Redfield", sub="Secretary of Commerce · Bain")],
  say="That service answered to the Secretary of Commerce, William Redfield."),
 dict(type="read", item="wt8", boxes=B['r_tel'],
  say="Redfield sent a telegram to his steamboat inspection office in Chicago. Leave nothing undone to determine cause of disaster, and fix responsibility for same. Inquire strictly and fearlessly whether any official neglect or incompetence. Go to the bottom of the matter."),
 dict(type="read", item="ml26", boxes=B['n_union'],
  say="The union went further. The federal inspection service is charged with the direct responsibility for conditions that made the Eastland disaster inevitable. This inspection, they said, has long been a farce."),
 dict(type="chapter", kicker="PART 5", title="A family on board", chapterName="A family on board", item="ml26", say="Part five. A family on board."),
 # blamed #4: the inspector and his son-in-law (the ballast man gets a name)
 dict(type="read", item="ml26", boxes=B['n_reid'],
  say="On Monday, the papers named the inspector. One of the first matters the state's attorney went into was the permission given by Robert Reid, federal inspector of hulls, for the Eastland to carry passengers on Lake Michigan."),
 dict(type="read", item="ml26", boxes=B['n_son'], card=BL(4, "The Milwaukee Leader, 26 July 1915", "Family", "inspector · son-in-law"),
  say="And then this. Reid's son-in-law, J. M. Erickson, it was learned today, was chief engineer. As chief engineer, Erickson was in charge of the ship's water ballast machinery."),
 dict(type="table", item="ml26", zoom=0.8, ring=B['n_son'][0],
  say="Remember the tanks from part two. The man who ran them was the son-in-law of the man who signed the license. The papers did not say anyone had proved a thing. They did not need to. The headline wrote itself."),
 dict(type="chapter", kicker="PART 6", title="The owners and the picnic", chapterName="The owners and the picnic", item="sm", say="Part six. The owners and the picnic."),
 # blamed #5: the owners (arrests)
 dict(type="read", item="sm", boxes=B['s_arr'],
  say="Meanwhile, the police arrested all the officers of the Eastland, the captain, Harry Pedersen, among them."),
 dict(type="read", item="sm", boxes=B['s_steele'], card=BL(5, "Daily Star-Mirror, 26 July 1915", "Owners", "St. Joseph-Chicago S.S. Co."),
  say="And on shore, an officer of the company that owned her. W. C. Steele, secretary and treasurer of the Saint Joseph-Chicago Steamship Company, was arrested and locked up at a police station."),
 dict(type="read", item="sm", boxes=B['s_acc'],
  say="In Idaho, the same front page that printed the arrest ran this. Federal inspectors accused. The Cook County state's attorney, Maclay Hoyne, maintains their neglect is responsible for the disaster."),
 # blamed #6: the employer and the tickets
 dict(type="read", item="es", boxes=B['h_tix'], card=BL(6, "Evening Star, 27 July 1915", "The picnic", "\"forced to buy tickets\""),
  say="By Tuesday, even the picnic was on trial. Forced to buy tickets. Hoyne seized letters between the Western Electric employees' organization, which gave the picnic, and the company that ran the steamers."),
 dict(type="read", item="es", boxes=B['h_comp'],
  say="Employees complained they had been almost compelled to buy tickets. Those who refused in earlier years, they said, got less paid work or were discharged, although probably without the sanction of the company's executives."),
 dict(type="read", item="es", boxes=B['h_hoyne'],
  say="Hoyne put it simply. If more passengers were taken on the boat than her papers permitted, certain individuals must be responsible. If the boat was not in shape to receive passengers, other individuals are responsible for that."),
 dict(type="table", item="es", zoom=0.8, ring=B['h_tix'][0],
  say="So, after three days. The ballast. A law. The inspectors. A family. The owners. The picnic. Everybody had a name for the guilty party. Now the courts would have to choose one."),
 dict(type="chapter", kicker="PART 7", title="The courts", chapterName="The courts", item="ml16", say="Part seven. The courts."),
 # the record (1): six indicted, then the 1916 ruling
 dict(type="photo", item="pan", focus=[1250, 330], nf=0.35, drift=[0.12, 0], labels=[dict(at=[1300, 200], text="The wreck of the Eastland", sub="panorama · c. 1915")],
  say="A coroner's jury recommended charges against nearly everyone the papers had named. A federal grand jury in Chicago indicted six men: two officers of the owning company, the inspectors Robert Reid and Charles Eckliff, Captain Pedersen, and the engineer, Joseph Erickson."),
 dict(type="read", item="ml16", boxes=B['g_head'],
  say="The men were in Michigan, and the government asked a federal judge there to send them to Chicago for trial. In February nineteen sixteen, the same Milwaukee paper printed the result. Eastland men not to blame, ruling."),
 dict(type="read", item="ml16", boxes=B['g_quote'],
  say="Judge Clarence Sessions, in Grand Rapids. The evidence in this matter wholly fails to establish probable cause for believing these defendants guilty of any crime charged in the indictments."),
 dict(type="read", item="ml16", boxes=B['g_six'],
  say="He refused to send them to Chicago. The indictments against all six were held insufficient. The state's own charges were later dropped. No one was ever convicted for the Eastland."),
 # VERDICT: the printed certainty against the record, the printed one struck
 dict(type="compare", a=dict(label="AS PRINTED · 25 JULY 1915", quote="\"Somebody must have been to blame\"", value="6", unit="men indicted"),
  b=dict(label="THE RECORD · 1916", quote="\"wholly fails to establish probable cause\"", value="0", unit="convicted", source="Judge C. W. Sessions, Grand Rapids"), strike="a",
  say="Six men indicted. None convicted. But the civil cases, the lawsuits over money, went on. For twenty years."),
 # the record (2): 1935, the one man
 dict(type="photo", item="over", focus=[2300, 1200], nf=0.5, zoom=1.15, drift=[-0.05, 0],
  say="In nineteen thirty five, a federal appeals court upheld a finding that the Eastland had been seaworthy, and that she rolled over because of the negligence of the engineer in charge of her water ballast tanks."),
 dict(type="read", item="ml26", boxes=B['n_son'][-3:],
  say="The engineer in charge of the ballast. In nineteen fifteen, the papers had already printed whose job that was. As chief engineer, Erickson was in charge of the ship's water ballast machinery. And the ruling let the company limit what it owed."),
 # ENDING: answer the opening, question, one like/subscribe line
 dict(type="read", item="wh", boxes=B['w_blame'][:1],
  say="Somebody must have been to blame. The papers named six suspects in three days. The courts took twenty years and named one job, the ballast, and cleared the ship. Eight hundred and forty four people died at the dock."),
 dict(type="table", item="wh", zoom=0.75, ring=B['w_blame'][0],
  say="So who should have answered for the Eastland? The engineer, the inspector who signed the license, the owners, or the law? Tell me in the comments. And if you like history read from the original pages, like this video and subscribe to As Printed."),
 dict(type="end", say="This was the last story in our set, Who the Papers Blamed."),
]
short = [
 # 0-1 s: the printed line, mid-action
 dict(type="read", item="wh", boxes=B['w_blame'][:1],
  say="Somebody must have been to blame."),
 # 1-5 s: the event and the question
 dict(type="photo", item="over", focus=[2300, 1200], nf=0.5, zoom=1.2, lead=0.5,
  say="In July nineteen fifteen, the steamer Eastland rolled over in the Chicago River, still tied to the dock. Eight hundred and forty four people died. So who did the papers blame?"),
 dict(type="read", item="top", boxes=B['p_theory'][2:6], lead=0.4,
  say="Day one: the water in her ballast tanks. Top-heavy, it was thought."),
 dict(type="read", item="epl", boxes=B['e_head'], lead=0.4,
  say="The same day, a new law. Seaman's labor law blamed for catastrophe."),
 dict(type="read", item="wt", boxes=B['t_insp'], lead=0.4,
  say="Day two, the government. Inspection service held responsible."),
 dict(type="read", item="ml26", boxes=B['n_son'][:2], lead=0.4,
  say="Day three, a family. The inspector's son-in-law was the chief engineer."),
 dict(type="read", item="es", boxes=B['h_tix'][:1], lead=0.4,
  say="Then the picnic itself. Forced to buy tickets."),
 dict(type="read", item="ml16", boxes=B['g_head'], lead=0.4,
  say="Six men were indicted. In nineteen sixteen: Eastland men not to blame."),
 dict(type="compare", lead=0.4, a=dict(label="AS PRINTED · 1915", quote="\"Somebody must have been to blame\"", value="6", unit="indicted"),
  b=dict(label="THE RECORD · 1916", quote="\"fails to establish probable cause\"", value="0", unit="convicted", source="Judge Sessions"), strike="a",
  say="No one was ever convicted. Twenty years later, a court blamed the ballast. So, somebody must have been to blame. Who?"),
]
ep = dict(slug="eastland-blame", title="Somebody Must Have Been to Blame", indexTitle="The Eastland · 1915", seed=53, items=items,
 end=dict(sub="Six suspects in three days, Chicago 1915", credits=["Library of Congress · Chronicling America", "LoC Prints & Photographs (Bain, Detroit Publishing Co.)", "Record: U.S. v. Arnold et al. (1916); The Eastland, 78 F.2d 984 (7th Cir. 1935)", "Narration: VibeVoice · Piano: Salamander Grand (CC BY 3.0)"]),
 films=dict(long=dict(size="1920x1080", shots=long), short=dict(size="1080x1920", shots=short)))
json.dump(ep, open(f'{H}/episode.json', 'w'), indent=1, ensure_ascii=False)
w = lambda f: sum(len(s.get('say', '').split()) for s in f)
print('long words', w(long), 'shots', len(long), 'short words', w(short), 'shots', len(short))
