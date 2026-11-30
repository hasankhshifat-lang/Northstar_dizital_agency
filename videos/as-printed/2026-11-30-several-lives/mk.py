import json, os
# Storyboard = the shot list below. Each shot's purpose is in the comment above it.
# Newspaper line boxes come from the Library of Congress OCR (ALTO TextLine coordinates) of each page, scaled to
# raw/<id>.jpg (raw/<id>.lines.json, made by raw/fetch.py; raw/ is git-ignored). Every quoted line was read on the
# scan itself (the OCR text is noisy); see FACTS.md.
# Structure for this episode (variation from the last five): a running TALLY. The `card` on the read shots climbs
# through the film: several -> 1,000 -> 2,000 -> 2,600 -> 5,000 -> 8,000, day by day, Saturday night to Thursday.
H = os.path.dirname(os.path.abspath(__file__))
LN = {}
def L(item, *ranges):
    if item not in LN: LN[item] = json.load(open(f'{H}/raw/{item}.lines.json'))
    out = []
    for r in ranges:
        a, b = (r, r) if isinstance(r, int) else r
        out += [LN[item][i][1:] for i in range(a, b + 1)]
    return out

LOC = "Library of Congress, Prints & Photographs"
items = [
 dict(id="card8000", kind="print", src="raw/pic_2022652511.tif", horizon=1000, nomask=True, inches=7, label="UNDERWOOD & UNDERWOOD STEREOGRAPH · GALVESTON · 1900", short="\"A ruined city where 8,000 lives went out…\" (stereograph, 1900)", catalog="LC-DIG-stereo-1s45630", credit="Underwood & Underwood, 1900", row="\"8,000 lives\" (souvenir card)"),
 dict(id="rep9", kind="paper", src="raw/rep9.jpg", label="THE ST. LOUIS REPUBLIC · SUN 9 SEP 1900", short="The St. Louis Republic, 9 September 1900", catalog="LCCN sn84020274", row="\"several lives\""),
 dict(id="swept", kind="print", src="raw/pic_2022652644.tif", crop=[538, 154, 2928, 2593], horizon=764, nomask=True, inches=6, label="LOOKING TOWARD THE GULF · GALVESTON · 1900", short="Looking toward the Gulf, Galveston (stereograph, 1900)", catalog="LC-DIG-stereo-1s45762", credit="Keystone View Co., 1900"),
 dict(id="trib10", kind="paper", src="raw/trib10.jpg", label="NEW-YORK TRIBUNE · MON 10 SEP 1900", short="New-York Tribune, 10 September 1900", catalog="LCCN sn83030214", row="2,000 · 2,600"),
 dict(id="roma", kind="print", src="raw/pic_2022652604.tif", crop=[650, 152, 2900, 2545], horizon=942, nomask=True, inches=6, label="THE STEAMER ROMA ON THE RAILWAY BRIDGES · GALVESTON BAY · 1900", short="The steamer Roma on the railway bridges (stereograph, 1900)", catalog="LC-DIG-stereo-1s45722", credit="Underwood & Underwood, 1900"),
 dict(id="hp10", kind="paper", src="raw/hp10.jpg", label="THE HOUSTON DAILY POST · MON 10 SEP 1900", short="The Houston Daily Post, 10 September 1900", catalog="LCCN sn86071197", row="1,000 (Timmins)"),
 dict(id="star10", kind="paper", src="raw/star10.jpg", label="EVENING STAR · WASHINGTON · 10 SEP 1900", short="Evening Star, 10 September 1900", catalog="LCCN sn83045462", row="1,500 to 5,000"),
 dict(id="ruins", kind="print", src="raw/pic_2014699675.tif", crop=[120, 330, 5760, 4100], horizon=1440, nomask=True, inches=7, label="GALVESTON 1900 · 18TH AND N STREETS · BAIN NEWS SERVICE", short="Galveston 1900, 18th and N Streets (Bain News Service)", catalog="LC-DIG-ggbain-19744", credit="Bain News Service"),
 dict(id="trib11", kind="paper", src="raw/trib11.jpg", label="NEW-YORK TRIBUNE · TUE 11 SEP 1900", short="New-York Tribune, 11 September 1900", catalog="LCCN sn83030214", row="\"probably one thousand\" (AP)"),
 dict(id="hp12", kind="paper", src="raw/hp12.jpg", label="THE HOUSTON DAILY POST · WED 12 SEP 1900", short="The Houston Daily Post, 12 September 1900", catalog="LCCN sn86071197", row="5,000 (the mayor)"),
 dict(id="star13", kind="paper", src="raw/star13.jpg", label="EVENING STAR · WASHINGTON · 13 SEP 1900", short="Evening Star, 13 September 1900", catalog="LCCN sn83045462", row="\"death list now put at 5,000\""),
 dict(id="leaving", kind="print", src="raw/pic_00651084.tif", crop=[534, 153, 2909, 2577], horizon=0, nomask=True, inches=6, label="PEOPLE LEAVING THE CITY AFTER THE FLOOD · 1900", short="Galveston disaster, people leaving city after flood (stereograph)", catalog="LC-DIG-stereo-1s45692", credit="M. H. Zahner, c1900"),
 dict(id="trib13", kind="paper", src="raw/trib13.jpg", label="NEW-YORK TRIBUNE · THU 13 SEP 1900", short="New-York Tribune, 13 September 1900", catalog="LCCN sn83030214", row="8,000 to 10,000"),
 dict(id="hp13", kind="paper", src="raw/hp13.jpg", label="THE HOUSTON DAILY POST · THU 13 SEP 1900", short="The Houston Daily Post, 13 September 1900", catalog="LCCN sn86071197", row="\"8000 will be the total\""),
 dict(id="seawall", kind="print", src="raw/pic_2015646656.tif", crop=[526, 151, 2863, 2544], horizon=990, nomask=True, inches=6, label="THE NEW SEA-WALL OF GALVESTON · KEYSTONE · 1909", short="The new sea-wall of Galveston (stereograph, 1909)", catalog="LC-DIG-stereo-1s15568", credit="Keystone View Co., 1909"),
]
B = dict(
 r_deck=L('rep9', (569, 575)), r_sev=L('rep9', (577, 580)), r_sev1=L('rep9', (579, 580)), r_mid=L('rep9', (666, 671)), r_dallas=L('rep9', (599, 602)),
 t10_head=L('trib10', 6, 7, 10), t10_2600=L('trib10', (31, 33)), t10_men=L('trib10', (47, 50)), t10_bridges=L('trib10', (89, 95)),
 h10_head=L('hp10', 181, 183), h10_tim=L('hp10', 187, 189, 192, 193), h10_est=L('hp10', 197, 198), h10_see=L('hp10', 201),
 s10_head=L('star10', 23, 26), s10_600=L('star10', 166, 167), s10_never=L('star10', (177, 181)),
 t11_who=L('trib11', (836, 838)), t11_1000=L('trib11', (842, 845)), t11_sent=L('trib11', (845, 850)),
 h12_mayor=L('hp12', (182, 185)), h12_phone=L('hp12', 131, 132), h12_list=L('hp12', (137, 139)),
 s13_head=L('star13', 37, 40), t13_away=L('trib13', 828, 829), t13_8000=L('trib13', (843, 845)), h13_head=L('hp13', (456, 458)),
)
TALLY = lambda date, v, unit, src: dict(label=f"AS PRINTED · {date}", value=v, unit=unit, source=src)
long = [
 # COLD OPEN (variation: opens on an object, a souvenir card with a printed caption; not a face, page or title card)
 dict(type="photo", item="card8000", focus=[1560, 950], nf=0.45, zoom=1.0, drift=[0.15, 0],
  labels=[dict(at=[1560, 330], text="\"8,000 lives went out\"", sub="caption printed on this card · 1900")],
  say="This souvenir card was sold in nineteen hundred. Its caption says eight thousand lives went out, in the fury of one night, in Galveston, Texas. But the first report that reached the outside world didn't say eight thousand. It said several."),
 # the printed claim, exactly as readers saw it (tally starts)
 dict(type="read", item="rep9", boxes=B['r_sev'], card=TALLY("9 SEP 1900", "SEVERAL", "lives lost", "St. Louis Republic"),
  say="Saint Louis, Sunday morning. A bulletin from Vera Cruz, Mexico, states that the Mexican cable reports immense damage in Galveston. Several lives were lost, before eight p.m., when the cable report left. Nothing has been received since that hour."),
 # title: the conflict and the two questions, no answer
 dict(type="title", item="rep9", title="Several Lives", sub="GALVESTON · SEPTEMBER 1900 · AS PRINTED", chapterName="Several lives",
  say="Within four days, the papers would print one thousand. Then two thousand six hundred. Then five thousand. Then eight. So how did several become eight thousand? And why was every early number too low?"),
 dict(type="chapter", kicker="PART 1", title="The last cable", chapterName="The last cable", item="rep9", say="Part one. The last cable."),
 # the place, seen: what the island looked like afterwards (context, non-graphic)
 dict(type="photo", item="swept", focus=[1700, 900], nf=0.4, drift=[0.2, 0], labels=[dict(at=[1700, 620], text="Toward the Gulf", sub="Galveston beach after the storm · 1900")],
  say="Galveston, in nineteen hundred, was a city of thirty eight thousand people, on a low island of sand, off the coast of Texas. On Saturday, September eighth, a hurricane came ashore just south of it. Category four, in today's terms. Storm tides of eight to fifteen feet covered the whole island."),
 dict(type="read", item="rep9", boxes=B['r_deck'],
  say="The Republic's headline. Huge waves roll into Galveston, wrecking many bridges and buildings. Fear felt of an appalling disaster."),
 # the silence, in print: the mainland can't reach the island
 dict(type="read", item="rep9", boxes=B['r_mid'],
  say="From Houston, on the mainland, at midnight. Persons are offering extraordinary sums to the telegraph companies, to get messages through to Galveston. Up to midnight, nothing has been heard from Galveston."),
 dict(type="read", item="rep9", boxes=B['r_dallas'],
  say="And from Dallas. All Texas is in the keenest state of doubt and uncertainty tonight, concerning the fate of Galveston."),
 # the open loop: one sentence got out, then nothing; who gets out first?
 dict(type="table", item="rep9", zoom=0.8,
  say="So the one line that got out came the long way round. On the cable to Mexico, and back again from Vera Cruz. It left the island at eight p.m. on Saturday, and the storm blew for hours after that. Then the island went silent. So who would be the first person to get out, and tell what had happened?"),
 dict(type="chapter", kicker="PART 2", title="By schooner", chapterName="By schooner", item="trib10", say="Part two. By schooner."),
 # why nobody could get in or out: the bridges (print, then the picture)
 dict(type="read", item="trib10", boxes=B['t10_bridges'],
  say="Galveston was joined to the mainland by bridges. The railroad companies declined to risk their locomotives. The railroad bridges across the bay were either wrecked, or likely to be destroyed with the weight of a train on them. The approaches to the wagon bridge were gone."),
 dict(type="photo", item="roma", focus=[1980, 960], nf=0.5, drift=[-0.2, 0], labels=[dict(at=[1980, 760], text="The steamer Roma", sub="driven over the railway bridges · Galveston Bay, 1900")],
  say="This is what was left of the railway bridges. The storm drove a steamship, the Roma, right over them. No train would cross this bay for days. Anyone leaving the island had to go by water."),
 # the first messenger, named, with his route and his hour
 dict(type="read", item="hp10", boxes=B['h10_tim'],
  say="Sunday night, eight o'clock, Houston. James Timmins, the superintendent of a cotton compress company, arrived from Galveston, one of the first to reach here with tidings. He had got away on a schooner about noon, crossed the bay to Morgan's Point, and caught the train."),
 dict(type="read", item="hp10", boxes=B['h10_head'], card=TALLY("10 SEP 1900", "1000", "drowned, killed or missing", "Houston Daily Post"),
  say="Monday morning, the Houston Post. One thousand persons drowned, killed, or missing. It is estimated."),
 dict(type="read", item="hp10", boxes=B['h10_est'],
  say="The number wasn't his own count. The estimates made by citizens of Galveston, were that four thousand houses had been destroyed, and that at least one thousand people had been drowned, killed, or were missing."),
 # the key phrase of the whole story, planted early
 dict(type="read", item="hp10", boxes=B['h10_see'],
  say="And Timmins added a careful phrase. The city was a complete wreck, so far as he could see, from the water front, and from the Tremont hotel."),
 dict(type="table", item="hp10", zoom=0.8,
  say="So far as he could see. Remember that phrase. It explains almost every number in this story. Because that same morning, other numbers were already arriving, by other roads."),
 dict(type="chapter", kicker="PART 3", title="Thousands", chapterName="Thousands", item="trib10", say="Part three. Thousands."),
 dict(type="read", item="trib10", boxes=B['t10_head'],
  say="New York, Monday morning. The Tribune. Thousands of lives lost. Meagre details of a great calamity."),
 dict(type="read", item="trib10", boxes=B['t10_men'], card=TALLY("10 SEP 1900", "2000", "lives lost", "New-York Tribune"),
  say="Two men were picked up, who floated across to the mainland. They estimated the loss of life, up to the time they left, at two thousand."),
 dict(type="read", item="trib10", boxes=B['t10_2600'], card=TALLY("10 SEP 1900", "2600", "lives lost", "New-York Tribune"),
  say="And from New Orleans, by way of Memphis, a message fixing the loss of life at Galveston at two thousand six hundred. The message came by cable, from Vera Cruz. The Mexican line, again."),
 dict(type="read", item="star10", boxes=B['s10_head'],
  say="In Washington, the Evening Star didn't pick one figure. Death and ruin. Fifteen hundred to five thousand lives lost."),
 dict(type="read", item="star10", boxes=B['s10_600'],
  say="Its own dispatch, from Galveston, said six hundred to one thousand persons killed."),
 # the truest line of the week, planted for the ending
 dict(type="read", item="star10", boxes=B['s10_never'],
  say="And then, a sentence that turned out to be the truest thing printed all week. An accurate count of the dead is impossible now. And the real number killed in the storm, will probably never be known."),
 # why the numbers disagree (picture of what the messengers could and couldn't see)
 dict(type="photo", item="ruins", focus=[2470, 1900], nf=0.55, zoom=1.1, drift=[0.15, -0.1], labels=[dict(at=[2470, 1250], text="18th and N streets", sub="Galveston, 1900 · Bain News Service")],
  say="Why so many different numbers? Look at where they came from. A man on a schooner. Two men floating on wreckage. A cable that went quiet at eight p.m. Each of them saw a piece of the island. Nobody had seen all of it. Not yet."),
 dict(type="chapter", kicker="PART 4", title="Sent by the mayor", chapterName="Sent by the mayor", item="trib11", say="Part four. Sent by the mayor."),
 dict(type="read", item="trib11", boxes=B['t11_who'],
  say="Tuesday's Tribune carried the most trusted voice yet. Richard Spillane, a well known Galveston newspaper man, and day correspondent of the Associated Press."),
 dict(type="read", item="trib11", boxes=B['t11_sent'],
  say="I am just from the city, having been commissioned by the Mayor, and Citizens' Committee, to get in touch with the outside world, and appeal for help. Houston was the nearest point, at which working telegraph instruments could be found."),
 dict(type="read", item="trib11", boxes=B['t11_1000'], card=TALLY("11 SEP 1900", "1000", "dead, \"probably\"", "Associated Press (R. Spillane)"),
  say="One of the most awful tragedies of modern times has visited Galveston. The city is in ruins, and the dead will number, probably, one thousand."),
 dict(type="table", item="trib11", zoom=0.8,
  say="This was the official messenger, sent out by the mayor himself. And his number was the same as Timmins'. One thousand. Both men had left the island at about noon on Sunday, less than a day after the storm. So what did the mayor see, once they were gone?"),
 # THE TURN (~55%): the mayor's own statement, five times the first estimate, and the reason
 dict(type="read", item="hp12", boxes=B['h12_mayor'], card=TALLY("12 SEP 1900", "5000", "lives lost", "Mayor Walter C. Jones"),
  say="Wednesday. The Houston Post printed a statement, signed by the mayor, Walter C. Jones. To the people of the United States. It is my opinion, based on personal information, that five thousand people have lost their lives here. Approximately one third of the residence portion of the city, has been swept away."),
 dict(type="read", item="hp12", boxes=B['h12_phone'],
  say="It reached Houston by long distance telephone, through La Porte, across the bay. Mayor Walter C. Jones estimates the number of dead at five thousand, and he is conservative."),
 dict(type="table", item="hp12", zoom=0.8, ring=B['h12_mayor'][1],
  say="One third of the residence portion. That is the answer to Timmins' careful phrase. The messengers had seen the city from the waterfront, and from a hotel downtown. The mayor was describing whole neighborhoods of houses that were simply gone. And the number kept rising."),
 dict(type="chapter", kicker="PART 5", title="Never counted", chapterName="Never counted", item="trib13", say="Part five. Never counted."),
 dict(type="read", item="star13", boxes=B['s13_head'],
  say="Thursday's Evening Star. Twenty five thousand are homeless. Death list now put at five thousand."),
 dict(type="read", item="trib13", boxes=B['t13_away'],
  say="The Tribune's correspondent sent something new. This morning, for the first time, it was possible to get away from Galveston."),
 dict(type="photo", item="leaving", focus=[1650, 1120], nf=0.5, zoom=1.05, drift=[0, -0.15], labels=[dict(at=[1650, 700], text="Leaving the island", sub="Galveston, 1900 · stereograph")],
  say="Boats carried people across the bay to a train at Texas City. A thousand men, women and children, the Tribune said. Photographs like this one show them leaving by water. And as more people got out, more of the story got out with them."),
 dict(type="read", item="trib13", boxes=B['t13_8000'], card=TALLY("13 SEP 1900", "8000", "to 10,000 lives", "New-York Tribune"),
  say="Many well posted, conservative men, today place the loss of life at eight thousand to ten thousand. A definite count of the dead will never be made."),
 dict(type="read", item="hp13", boxes=B['h13_head'],
  say="In Houston, the Post's own man on the island put it plainly. Galveston's dead. A Post representative insists, that eight thousand will be the total."),
 # why nobody could count, in the mayor's words; the disposal of the dead stated once, plainly, no detail
 dict(type="read", item="hp12", boxes=B['h12_list'],
  say="Why could nobody count? The mayor's message had already said it. There is little attempt at identification. And it is safe to say, that there will never be a complete list of the dead, or of the living. For there are many missing, some of whom are dead, and some alive."),
 dict(type="table", item="hp12", zoom=0.75,
  say="In that first week, thousands of the dead were buried at sea, or burned, most of them before anyone could write down a name. Every count after that, would be an estimate."),
 dict(type="chapter", kicker="PART 6", title="The record", chapterName="The record", item="card8000", say="Part six. The record."),
 # VERDICT: the first named estimate vs the record, the printed one struck
 dict(type="compare", a=dict(label="ASSOCIATED PRESS · NEW-YORK TRIBUNE · 11 SEP 1900", quote="\"…the dead will number probably one thousand.\"", value="1000", unit="dead, as printed"),
  b=dict(label="THE RECORD · NATIONAL HURRICANE CENTER", quote="estimates range from 6,000 to 12,000", value="8000", unit="dead (estimate)", source="NOAA National Hurricane Center"), strike="a",
  say="So, the numbers. The first estimate from the man the mayor sent out: probably one thousand. The estimate today, from the National Hurricane Center: about eight thousand dead, in a range from six thousand to twelve thousand. The deadliest weather disaster in United States history. The first count caught about one in eight."),
 # the second modern source, and the souvenir card closes the loop opened in the first shot
 dict(type="photo", item="card8000", focus=[1560, 950], nf=0.5, zoom=1.15, drift=[-0.1, 0],
  say="The Texas State Historical Association puts the dead in the city at six to eight thousand, and up to twelve thousand for the whole island. And that souvenir card, sold the same year? Its eight thousand was closer than anything the papers printed in the first three days."),
 # aftermath (picture): what the city did so it wouldn't happen again
 dict(type="photo", item="seawall", focus=[1810, 1500], nf=0.5, drift=[0.15, 0], labels=[dict(at=[1810, 1000], text="The new sea-wall", sub="Galveston · published 1909")],
  say="Galveston rebuilt behind a seawall, seventeen feet above the low tide line. Then it raised the ground of the city itself, by as much as seventeen feet. This photograph of the new wall was published in nineteen oh nine."),
 # ENDING: answer the opening question, then one comment question and one short like/subscribe line
 dict(type="read", item="rep9", boxes=B['r_sev1'],
  say="So how did several become eight thousand? The first report left the island before the storm was over. Every messenger after it could only count what he could see. And most of the rest of the number was in the houses that were gone. Here's my question for you. Why do you think the first numbers after a disaster almost always come in low? Tell me in the comments."),
 dict(type="end", say="If you like history read from the original pages, like this video, and subscribe to As Printed. What the papers said, and what the archive says."),
]
short = [
 # 0-1 s: the printed line, mid-action, with the tally card
 dict(type="read", item="rep9", boxes=B['r_sev1'], card=TALLY("9 SEP 1900", "SEVERAL", "lives lost", "St. Louis Republic"),
  say="Several lives were lost, before eight p.m., when the cable report left."),
 # 1-5 s: the question
 dict(type="photo", item="card8000", focus=[1560, 950], nf=0.5, zoom=1.2, lead=0.5,
  say="That was the first word from Galveston, Texas, in nineteen hundred. The real number was closer to eight thousand. So how?"),
 dict(type="read", item="rep9", boxes=B['r_mid'][-2:], lead=0.4,
  say="A hurricane had cut the island off. Nothing has been heard from Galveston."),
 dict(type="read", item="hp10", boxes=B['h10_head'], card=TALLY("10 SEP 1900", "1000", "estimated", "Houston Daily Post"), lead=0.4,
  say="Sunday night, a man got out by schooner. One thousand dead, it is estimated."),
 dict(type="read", item="trib11", boxes=B['t11_1000'][-2:], lead=0.4,
  say="The mayor's own messenger: the dead will number, probably, one thousand."),
 dict(type="read", item="hp12", boxes=B['h12_mayor'][1:3], card=TALLY("12 SEP 1900", "5000", "lives lost", "Mayor W. C. Jones"), lead=0.4,
  say="Then the mayor himself. Five thousand. A third of the homes, swept away."),
 dict(type="read", item="trib13", boxes=B['t13_8000'][1:], lead=0.4,
  say="Then eight to ten thousand. A definite count of the dead will never be made."),
 dict(type="compare", lead=0.4, a=dict(label="FIRST ESTIMATE · AP, SEP 1900", quote="\"…probably one thousand.\"", value="1000", unit="dead"),
  b=dict(label="THE RECORD", quote="range 6,000 to 12,000", value="8000", unit="dead (estimate)", source="NOAA National Hurricane Center"), strike="a",
  say="Today's estimate: about eight thousand. The messengers counted what they could see. And the first report said: several."),
]
ep = dict(slug="several-lives", title="Several Lives", indexTitle="Galveston · September 1900", seed=30, items=items,
 end=dict(sub="The Galveston hurricane, as printed, September 1900", credits=["Library of Congress · Chronicling America", "Library of Congress · Prints & Photographs", "Death toll: NOAA National Hurricane Center; Texas State Historical Association", "Narration: VibeVoice · Piano: Salamander Grand (CC BY 3.0)"]),
 films=dict(long=dict(size="1920x1080", shots=long), short=dict(size="1080x1920", shots=short)))
json.dump(ep, open(f'{H}/episode.json', 'w'), indent=1, ensure_ascii=False)
w = lambda f: sum(len(s.get('say', '').split()) for s in f)
print('long words', w(long), 'shots', len(long), 'short words', w(short), 'shots', len(short))
