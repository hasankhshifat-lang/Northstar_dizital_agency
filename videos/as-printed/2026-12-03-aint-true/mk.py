import json, os
# Storyboard = the shot list below. Each shot's purpose is in the comment above it.
# Newspaper line boxes: Library of Congress ALTO OCR TextLine coordinates scaled to raw/<id>.jpg (raw/<id>.lines.json, made
# by the research step; raw/ is git-ignored); boxes on one printed row are merged. The Columbus Dispatch page (cd) has OCR
# lines that run across two columns, so its boxes are drawn by hand on the scan. Every quoted line was read on the scan
# itself (crops checked by eye); see FACTS.md.
# Structure for this episode (variation from the last five): ONE SENTENCE, FIVE VERSIONS. The opening is a boy's question
# read in close-up (not a verdict, a toll, a time or a headline). The film follows the same printed exchange through five
# papers in nine days (cards VERSION 1–5), each version adding something; then the record (Jackson's own account, 1949)
# and the legend's wording against what was printed. No disaster, no death toll.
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
    if item == 'nyh': rows = [[r[0], r[1], min(r[2], 1566), r[3]] for r in rows]   # keep boxes inside the column
    return sorted(rows, key=lambda b: b[1])

RAW = dict(gf='gf0929', bt='bt0929', ew='ew0930', nyh='nyh1001', cd='cd1006', ew19='ew1215', ew21='ew0803')
P = lambda n: f"raw/pic_{n}.tif"
items = [
 dict(id="gf", kind="paper", src="raw/gf0929.jpg", label="GREAT FALLS DAILY TRIBUNE · MONTANA · WED 29 SEPT 1920 · P. 1", short="Great Falls Daily Tribune, 29 Sept 1920, p. 1", catalog="LCCN sn84024808", row="\"It ain't true, is it, Joe?\""),
 dict(id="j13", kind="print", src=P(2016884164), crop=[100, 100, 4980, 3560], horizon=2000, nomask=True, inches=8, label="JOE JACKSON · CLEVELAND · 1913 · HARRIS & EWING", short="\"Shoeless\" Joe Jackson, Cleveland AL, 1913 (Harris & Ewing)", catalog="LC-DIG-hec-02792", credit="Harris & Ewing"),
 dict(id="com", kind="print", src=P(2014695361), crop=[760, 220, 4800, 6900], horizon=4300, nomask=True, inches=7, label="CHARLES COMISKEY · OWNER, CHICAGO AL · 1914 · BAIN", short="Charles Comiskey, owner, Chicago AL, 1914 (Bain News Service)", catalog="LC-DIG-ggbain-15387", credit="Bain News Service"),
 dict(id="ew19", kind="paper", src="raw/ew1215.jpg", label="THE EVENING WORLD · NEW YORK · MON 15 DEC 1919 · P. 3", short="The Evening World (New York), 15 Dec 1919, p. 3", catalog="LCCN sn83030193", row="\"being run for gamblers?\""),
 dict(id="coin", kind="print", src=P(2016852884), crop=[150, 320, 6880, 5200], horizon=2500, nomask=True, inches=8, label="TOSSING FOR THE OPENING OF THE 1919 WORLD SERIES · NATIONAL PHOTO CO.", short="Louis Comiskey tossing a coin to decide the opening of the World Series, 1919 (National Photo Co.)", catalog="LC-DIG-npcc-33394", credit="National Photo Company"),
 dict(id="cic", kind="negative", src=P(2014705563), crop=[90, 130, 3300, 4800], horizon=1900, nomask=True, inches=7, label="EDDIE CICOTTE · CHICAGO AL · 1917 · BAIN", short="Eddie Cicotte, Chicago AL, 1917 (Bain News Service)", catalog="LC-DIG-ggbain-25381", credit="Bain News Service"),
 dict(id="j20", kind="negative", src=P(2014711114), crop=[90, 260, 3290, 4800], horizon=2000, nomask=True, inches=7, label="SHOELESS JOE JACKSON · CHICAGO AL · 1920 · BAIN", short="Shoeless Joe Jackson, Chicago AL, 1920 (Bain News Service)", catalog="LC-DIG-ggbain-30958", credit="Bain News Service"),
 dict(id="bt", kind="paper", src="raw/bt0929.jpg", label="THE BRIDGEPORT TIMES · CONN. · WED 29 SEPT 1920 · P. 10", short="The Bridgeport Times and Evening Farmer, 29 Sept 1920, p. 10", catalog="LCCN sn92051227", row="\"It isn't true, is it, Joe?\""),
 dict(id="fans", kind="print", src=P(2001704385), crop=[1260, 1120, 6850, 5900], horizon=3300, nomask=True, inches=8, label="BASEBALL FANS · CHICAGO DAY AT WHITE SOX PARK · c. 1910–13", short="Baseball Fans, Chicago Day at White Sox Park, c. 1910–1913 (Bain Collection)", catalog="LC-DIG-ppmsca-53869", credit="Bain Collection"),
 dict(id="ew", kind="paper", src="raw/ew0930.jpg", label="THE EVENING WORLD · NEW YORK · THU 30 SEPT 1920 · P. 2", short="The Evening World (New York), 30 Sept 1920, p. 2 (Hugh S. Fullerton)", catalog="LCCN sn83030193", row="\"It ain't so, Joe, is it?\""),
 dict(id="nyh", kind="paper", src="raw/nyh1001.jpg", label="THE NEW YORK HERALD · FRI 1 OCT 1920 · P. 10 · EDITORIAL", short="The New York Herald, 1 Oct 1920, p. 10 (editorial)", catalog="LCCN sn83045774", row="Spartacus, Hercules, Richard"),
 dict(id="cd", kind="paper", src="raw/cd1006.jpg", label="THE COLUMBUS DISPATCH · MISSISSIPPI · WED 6 OCT 1920 · P. 4", short="The Columbus Dispatch (Columbus, Miss.), 6 Oct 1920, p. 4", catalog="LCCN sn87065031", row="\"Joe, tell us it ain't so.\""),
 dict(id="ew21", kind="paper", src="raw/ew0803.jpg", label="THE EVENING WORLD · NEW YORK · WED 3 AUG 1921 · P. 1", short="The Evening World (New York), 3 Aug 1921, p. 1", catalog="LCCN sn83030193", row="\"Regardless of the verdict\""),
 dict(id="landis", kind="print", src=P(2016837552), crop=[120, 520, 4150, 4900], horizon=2400, nomask=True, inches=7, label="JUDGE KENESAW MOUNTAIN LANDIS · 2 MAY 1924 · NATIONAL PHOTO CO.", short="Judge Landis, 2 May 1924 (National Photo Company)", catalog="LC-DIG-npcc-11282", credit="National Photo Company"),
]
B = dict(
 # Great Falls Daily Tribune, 29 Sept 1920, p. 1 (Associated Press story + unsigned "Just Kids" dispatch)
 g_head=L('gf', (597, 603)), g_ap=L('gf', (607, 609)), g_cic=L('gf', (758, 765)), g_j5k=L('gf', (766, 769)),
 k_head=L('gf', (613, 615)), k_a=L('gf', (616, 623)), k_b=L('gf', (624, 629)), k_q=L('gf', (627, 628)), k_c=L('gf', (630, 635)),
 # Bridgeport Times, 29 Sept 1920, p. 10
 bt=L('bt', (470, 475)),
 # Evening World, 30 Sept 1920, p. 2 (Fullerton)
 e_head=L('ew', (294, 299), (385, 387)), e_by=L('ew', 300), e_shoes=L('ew', (314, 323)), e_untrue=L('ew', (324, 326)),
 e_fell=L('ew', (396, 405)), e_boys=L('ew', (406, 418)), e_out=L('ew', (419, 426)), e_q=L('ew', 427), e_sob=L('ew', (428, 431)),
 e_faith=L('ew', (432, 437)),
 # New York Herald, 1 Oct 1920, p. 10 (editorial)
 h_head=L('nyh', (394, 399)), h_q=L('nyh', (432, 434)), h_myth=L('nyh', (440, 451)), h_ends=L('nyh', (452, 460)), h_sold=L('nyh', (461, 469)),
 # Evening World, 15 Dec 1919, p. 3 (Fullerton)
 f_head=L('ew19', (3, 4), 9), f_sub=L('ew19', (10, 15)), f_doubt=L('ew19', (77, 83)),
 # Evening World, 3 Aug 1921, p. 1
 a_head=L('ew21', (122, 124)), a_acq=L('ew21', (134, 142)), a_landis=L('ew21', (156, 158), (166, 167)),
)
# Columbus Dispatch (Miss.), 6 Oct 1920, p. 4: hand-drawn boxes (raw/cd1006.jpg px), checked with tools/boxes.py
CD = dict(intro=[[520, 183, 866, 403]], up=[[520, 413, 866, 487]], leader=[[520, 752, 866, 798]], tell=[[540, 800, 866, 822]],
          grim=[[520, 830, 866, 903]], boys=[[540, 911, 866, 933]])
V = lambda n, src, v, unit="": dict(label=f"VERSION {n}", value=v, unit=unit, source=src)
long = [
 # COLD OPEN (variation: a child's question, read in close-up; no verdict, no toll, no headline first)
 dict(type="read", item="gf", boxes=B['k_q'],
  say="It ain't true, is it, Joe? Yes, kid, I'm afraid it is. That is how a newspaper in Montana printed it, the morning after a boy stopped Shoeless Joe Jackson outside a Chicago courthouse."),
 # the conflict: the legend's words are not the printed words
 dict(type="table", item="gf", zoom=0.75, ring=B['k_b'][2],
  say="You probably know the line differently. Say it ain't so, Joe. It is the most famous sentence in baseball. But that is not what this page says. And it is not what the next four papers said either."),
 # title: the question, no answer
 dict(type="title", item="gf", title="It Ain't True, Is It, Joe?", sub="THE BLACK SOX · 1920 · AS PRINTED", chapterName="It ain't true, is it, Joe?",
  say="In nine days, the boy's question was printed five different ways. So what did he really say? Did anyone say anything at all? And why did one of the reporters admit, in the same column, that a good story can outlive the truth?"),
 dict(type="chapter", kicker="PART 1", title="The idol", chapterName="The idol", item="j13", say="Part one. The idol."),
 # who Jackson was (photo: the face the boys knew)
 dict(type="photo", item="j13", focus=[2900, 1250], nf=0.45, drift=[0.1, -0.04], labels=[dict(at=[2950, 600], text="Joe Jackson", sub="Cleveland · 1913 · Harris & Ewing")],
  say="Joe Jackson grew up in a mill town in South Carolina. He went to work in a mill at six or seven, and he never learned to read or write much. But he could hit. His lifetime average, three fifty six, is among the highest ever."),
 # the team and the owner
 dict(type="photo", item="com", focus=[2600, 1400], nf=0.4, drift=[0, 0.08], labels=[dict(at=[2600, 700], text="Charles Comiskey", sub="owner of the White Sox · 1914 · Bain")],
  say="By nineteen nineteen he played for the Chicago White Sox, owned by Charles Comiskey. That October, the White Sox played Cincinnati in the World Series, and lost, five games to three."),
 dict(type="photo", item="coin", focus=[3700, 2400], nf=0.4, drift=[-0.1, 0], labels=[dict(at=[3300, 1300], text="The coin toss", sub="deciding where the 1919 Series opens · National Photo Co.")],
  say="Here, the owner's son tosses the coin that decided where that Series would open. After the last game, a rumor spread that it had not been played straight."),
 # the warning in print, by a name that comes back
 dict(type="read", item="ew19", boxes=B['f_head'],
  say="In December nineteen nineteen, the New York Evening World put the whisper in print. Is big league baseball being run for gamblers, with players in the deal?"),
 dict(type="read", item="ew19", boxes=B['f_doubt'],
  say="The writer was Hugh Fullerton, a famous baseball reporter. Seven White Sox players, it was charged, had conspired with gamblers to throw the series. I have steadfastly refused to believe this possible, he wrote. Remember his name."),
 # the confession, ten months later
 dict(type="read", item="gf", boxes=B['g_head'],
  say="On September twenty eighth, nineteen twenty, a Cook County grand jury indicted eight White Sox players. In Montana, the Great Falls Daily Tribune led with it the next morning. Confessions obtained from Cicotte, and Jackson."),
 dict(type="photo", item="cic", focus=[1800, 1300], nf=0.45, drift=[0.06, 0.05], labels=[dict(at=[1800, 600], text="Eddie Cicotte", sub="pitcher · Chicago · 1917 · Bain")],
  say="Eddie Cicotte was the team's best pitcher."),
 dict(type="read", item="gf", boxes=B['g_cic'],
  say="According to court attaches, he told the grand jury he received ten thousand dollars from the gamblers, and found the money under the pillow in his hotel room, the night before the first game."),
 dict(type="read", item="gf", boxes=B['g_j5k'], card=dict(label="THE GRAND JURY", value="$5,000", unit="received", note="promised $20,000", source="Great Falls Daily Tribune, 29 Sept 1920"),
  say="Jackson, it was said, testified he was promised twenty thousand dollars by Chick Gandil, the first baseman, but received only five thousand."),
 # the argument that never ended (one beat, then back to the story)
 dict(type="photo", item="j20", focus=[1250, 2300], nf=0.45, drift=[0.08, 0], labels=[dict(at=[1450, 1350], text="Shoeless Joe Jackson", sub="Chicago · 1920 · Bain")],
  say="Yet in that Series, Jackson batted three seventy five, with twelve hits and the only home run. Fans still argue about that. This story is about something else: what happened when he walked out of the grand jury room."),
 dict(type="chapter", kicker="PART 2", title="Version one", chapterName="Version one", item="gf", say="Part two. Version one."),
 dict(type="read", item="gf", boxes=B['k_head'],
  say="Right beside the confessions, the Great Falls paper ran a short piece. Just kids, and they had to hear idol's story to believe."),
 dict(type="read", item="gf", boxes=B['k_a'], card=V(1, "Great Falls Daily Tribune, 29 Sept 1920", "100s", "of kids, aged 6 to 16"),
  say="Chicago, September twenty eighth. When Joe Jackson left the criminal courts building in custody of a sheriff, after telling his story to the grand jury, he found several hundred youngsters, ranging in age from six to sixteen, waiting for a glimpse of their former idol."),
 dict(type="read", item="gf", boxes=B['k_b'],
  say="One little urchin stepped up to the outfielder and, grabbing his coat sleeve, said: It ain't true, is it, Joe? Yes, kid, I'm afraid it is, Jackson replied."),
 dict(type="read", item="gf", boxes=B['k_c'],
  say="The boys opened a path for the ball player, and stood in silence until he passed out of sight. Well, I'd never have thought it, sighed the lad who had stopped Jackson."),
 # what the piece does not tell us
 dict(type="table", item="gf", zoom=0.8, ring=B['k_b'][0],
  say="Look at what is missing. No name for the boy. No name for the reporter. Other papers ran the same words that week. Jackson would later name the man he said wrote it first: Charley Owens, of the Chicago Daily News."),
 dict(type="photo", item="fans", focus=[4300, 3500], nf=0.4, drift=[-0.1, 0], labels=[dict(at=[4400, 2300], text="White Sox fans", sub="Chicago Day at White Sox Park · c. 1910–13")],
  say="Chicago really did love the White Sox. These are fans at their park a few years earlier. But several hundred children at a criminal court, and one perfect sentence? Jackson would remember it very differently."),
 # the same day, a second wording
 dict(type="read", item="bt", boxes=B['bt'], card=V(2, "The Bridgeport Times, 29 Sept 1920", "isn't", "not \"ain't\""),
  say="The same day, in Connecticut, the Bridgeport Times printed it another way. A crowd of small boys asked: It isn't true, is it, Joe? And Jackson answered not one kid, but all of them. Yes, boys, I'm afraid it is."),
 dict(type="chapter", kicker="PART 3", title="Version three", chapterName="Version three", item="ew", say="Part three. Version three."),
 # the writer from Part 1 returns
 dict(type="read", item="ew", boxes=B['e_head'],
  say="The next day, the New York Evening World gave the story a long feature column. Joe Jackson, idol of the kids, fell from his throne when he told them it's true. The writer was Hugh Fullerton. The same man who had refused to believe it in December."),
 dict(type="read", item="ew", boxes=B['e_boys'],
  say="In Fullerton's telling, it is no longer several hundred youngsters. It is a group of boys outside the big stone building. A great fear and a great hope fought for mastery within each kid's heart."),
 dict(type="read", item="ew", boxes=B['e_out'],
  say="After an hour, a man emerged, guarded like a felon. He did not swagger. He slunk along. And one boy, bolder than the others, pressed forward."),
 dict(type="read", item="ew", boxes=B['e_q'], card=V(3, "The Evening World, 30 Sept 1920 (Fullerton)", "so", "not \"true\""),
  say="It ain't so, Joe, is it? Not true, now. So. The word everyone remembers appears for the first time in the pages we read."),
 dict(type="read", item="ew", boxes=B['e_sob'],
  say="And this time we learn how Jackson felt. He gulped back a sob. The shame of utter shame flushed his brown face. He choked an instant. Yes, kid, I'm afraid it is."),
 dict(type="read", item="ew", boxes=B['e_faith'],
  say="And the world of faith crashed around the heads of the kids. Nothing was true, nothing was honest. There was no Santa Claus."),
 # the comparison, and the loop from the title paid off
 dict(type="table", item="ew", zoom=0.8, ring=B['e_sob'][0],
  say="The Montana version had no sob and no shame. Fullerton's column does not say he was in Chicago that afternoon, or who told him. But higher up, he wrote something that explains a lot."),
 dict(type="read", item="ew", boxes=B['e_shoes'],
  say="He retold the old tale that a scout found Jackson playing barefoot, and had to hog-tie him to get shoes on him."),
 dict(type="read", item="ew", boxes=B['e_untrue'],
  say="Then Fullerton wrote this. The story, perhaps, was untrue. But it survived, and its fame grew."),
 dict(type="chapter", kicker="PART 4", title="Spartacus and Hercules", chapterName="Spartacus and Hercules", item="nyh", say="Part four. Spartacus and Hercules."),
 dict(type="read", item="nyh", boxes=B['h_head'],
  say="On October first, the New York Herald turned the boy into an editorial. The boy and the broken idol. It is easy, it said, to picture the army of small boys outside the prosecutor's offices in Chicago."),
 dict(type="read", item="nyh", boxes=B['h_q'], card=V(4, "The New York Herald, 1 Oct 1920", "Myth", "Spartacus · Hercules"),
  say="One of the boys stepped out of the throng and touched Jackson's sleeve. It ain't true, is it, Joe? Back to true again."),
 dict(type="read", item="nyh", boxes=B['h_myth'],
  say="Then the editorial reached for legends. It was an urchin asking Spartacus to deny that he had quailed before the gladiator. An admiring infant of Olympus begging Hercules. A squire in the Crusades pleading with Richard."),
 dict(type="read", item="nyh", boxes=B['h_ends'],
  say="The narrative ends with the reply, it says. Yes, kid, I'm afraid it is. And then, in its own words: We can imagine what the lad felt and thought. Easy to picture. We can imagine. Three days after a short dispatch, a boy with no name had become a legend."),
 dict(type="chapter", kicker="PART 5", title="Tell us it ain't so", chapterName="Tell us it ain't so", item="cd", say="Part five. Tell us it ain't so."),
 dict(type="read", item="cd", boxes=CD['intro'],
  say="A week later, a small paper in Columbus, Mississippi, reprinted an editorial from the Jackson Daily News. Read it, it told its readers. It is intensely human."),
 dict(type="read", item="cd", boxes=CD['up'],
  say="Up in Chicago the other day, a crowd of small boys stood outside the grand jury room."),
 dict(type="read", item="cd", boxes=CD['leader'] + CD['tell'], card=V(5, "The Columbus Dispatch (Miss.), 6 Oct 1920", "tell us", "\"Joe, tell us it ain't so.\""),
  say="A leader of the band stepped forward and said: Joe, tell us it ain't so."),
 dict(type="read", item="cd", boxes=CD['grim'] + CD['boys'],
  say="Now the sob has become a crooked grimace. A crooked grimace contorted the features of the crooked ball player, when he replied: Boys, I'm afraid it's so."),
 # the five versions side by side (one beat), then the record
 dict(type="table", item="cd", zoom=0.85, ring=CD['tell'][0],
  say="Five versions in nine days. Ain't true. Isn't true. Ain't so. True again. Tell us it ain't so. One urchin, then a crowd, then a leader of the band. And still, not once, the words say it ain't so, Joe."),
 dict(type="chapter", kicker="PART 6", title="The record", chapterName="The record", item="ew21", say="Part six. The record."),
 dict(type="read", item="ew21", boxes=B['a_head'],
  say="The trial came the next summer. On August second, nineteen twenty one, a Chicago jury acquitted the players. By the next morning it did not matter. Acquitted players barred from organized baseball forever by Judge Landis."),
 dict(type="photo", item="landis", focus=[2200, 2700], nf=0.45, drift=[0.06, 0], labels=[dict(at=[2200, 1700], text="Judge Kenesaw Mountain Landis", sub="commissioner of baseball · 1924 · National Photo Co.")],
  say="Kenesaw Mountain Landis was a federal judge and baseball's new commissioner."),
 dict(type="read", item="ew21", boxes=B['a_landis'],
  say="Regardless of the verdict of juries, he wrote, no player who throws a ball game will ever play professional baseball. Joe Jackson never played in the major leagues again."),
 # Jackson's own account (1949), the only other witness on record
 dict(type="photo", item="j13", focus=[2900, 1250], nf=0.5, zoom=1.15, drift=[-0.06, 0],
  say="So did a boy ask him anything? For the answer, there is only one other witness on record: Jackson himself. In nineteen forty nine, two years before he died, he told Furman Bisher of Sport magazine: There wasn't a bit of truth in it."),
 dict(type="photo", item="j20", focus=[1250, 2300], nf=0.5, zoom=1.1, drift=[0.06, 0],
  say="As he came out of the building, he said, a deputy asked him where he was going, and he told him the South Side. There was a big crowd. But nobody else said anything to me, he said. Charley Owens just made up a good story."),
 # VERDICT: the legend's wording against the print, the legend struck
 dict(type="compare", a=dict(label="THE LEGEND · TODAY", quote="\"Say it ain't so, Joe\"", value="0", unit="of 5 versions"),
  b=dict(label="AS PRINTED · 29 SEPT 1920", quote="\"It ain't true, is it, Joe?\"", value="1st", unit="version", source="Great Falls Daily Tribune"), strike="a",
  say="Here is what the record lets us say. The famous words, say it ain't so, Joe, are not in any of the five versions we found from that fall. The first printed version was, it ain't true, is it, Joe?"),
 dict(type="table", item="gf", zoom=0.8, ring=B['k_q'][0],
  say="What it cannot tell us is whether a boy spoke at all. On one side, an unsigned dispatch from the same day. On the other, Jackson, twenty nine years later, with every reason to deny it. Each retelling made it bigger."),
 dict(type="read", item="ew", boxes=B['e_untrue'],
  say="Hugh Fullerton had already written the rule for stories like this one. The story, perhaps, was untrue. But it survived, and its fame grew."),
 # ENDING: answer the opening, the question, one like/subscribe line
 dict(type="read", item="gf", boxes=B['k_q'],
  say="It ain't true, is it, Joe? Maybe a boy asked it. Maybe a reporter wished one had. Jackson died on December fifth, nineteen fifty one. Seventy five years later, which version do you believe? The reporter's, or Jackson's? Tell me in the comments."),
 dict(type="end", say="If you like history read from the original pages, like this video and subscribe to As Printed."),
]
short = [
 # 0-1 s: the printed line, mid-action
 dict(type="read", item="gf", boxes=B['k_q'][:1],
  say="It ain't true, is it, Joe?"),
 # 1-5 s: who, and the question that keeps people
 dict(type="photo", item="j20", focus=[1250, 2300], nf=0.5, zoom=1.2, lead=0.5,
  say="A boy asked Shoeless Joe Jackson that in nineteen twenty, the papers said. So why do we remember, say it ain't so?"),
 dict(type="read", item="bt", boxes=B['bt'][2:4], lead=0.4,
  say="The same day, another paper printed: it isn't true."),
 dict(type="read", item="ew", boxes=B['e_q'] + B['e_sob'][:1], lead=0.4,
  say="The next day, a New York column: it ain't so, Joe, is it? Now Jackson gulped back a sob."),
 dict(type="read", item="nyh", boxes=B['h_myth'][6:9], lead=0.4,
  say="Then an editorial compared the boy to a squire in the Crusades."),
 dict(type="read", item="cd", boxes=CD['tell'], lead=0.4,
  say="A week later, in Mississippi: Joe, tell us it ain't so."),
 dict(type="photo", item="j13", focus=[2900, 1250], nf=0.5, zoom=1.2, lead=0.4,
  say="In nineteen forty nine, Jackson said: there wasn't a bit of truth in it."),
 dict(type="compare", lead=0.4, a=dict(label="THE LEGEND", quote="\"Say it ain't so, Joe\"", value="0", unit="of 5 versions"),
  b=dict(label="AS PRINTED · 1920", quote="\"It ain't true, is it, Joe?\"", value="1st", unit="version", source="Great Falls Daily Tribune"), strike="a",
  say="Five versions. None says, say it ain't so. So which words were real? It ain't true, is it, Joe?"),
]
ep = dict(slug="aint-true", title="It Ain't True, Is It, Joe?", indexTitle="The Black Sox · 1920", seed=41, items=items,
 end=dict(sub="Five versions of one sentence, Chicago 1920", credits=["Library of Congress · Chronicling America", "Library of Congress · Prints & Photographs (Bain, Harris & Ewing, National Photo Co.)", "Record: Jackson to Furman Bisher, Sport, 1949 (via SABR)", "Narration: VibeVoice · Piano: Salamander Grand (CC BY 3.0)"]),
 films=dict(long=dict(size="1920x1080", shots=long), short=dict(size="1080x1920", shots=short)))
json.dump(ep, open(f'{H}/episode.json', 'w'), indent=1, ensure_ascii=False)
w = lambda f: sum(len(s.get('say', '').split()) for s in f)
print('long words', w(long), 'shots', len(long), 'short words', w(short), 'shots', len(short))
