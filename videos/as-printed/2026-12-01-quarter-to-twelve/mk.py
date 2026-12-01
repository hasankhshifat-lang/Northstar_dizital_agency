import json, os
# Storyboard = the shot list below. Each shot's purpose is in the comment above it.
# Newspaper line boxes: Library of Congress OCR (ALTO TextLine coordinates) scaled to raw/<id>.jpg (raw/<id>.lines.json,
# made by raw/fetch.py; raw/ is git-ignored), except the New-York Tribune p. 4 (its OCR merges columns): those boxes were
# measured on the scan and checked on crops. Every quoted line was read on the scan itself; see FACTS.md.
# Structure for this episode (variation from the last five): a CLOCK. The opening is a single wrong time on a page
# (11:45 p.m.), the film follows the night by the hour stamps printed on the dispatches (12:30, 1:00, 1:30, 2:00, 3:00,
# 4:10, 7:22, 9:45), and the cards carry times, not counts. First shot: a close read of one printed line (no photo, no
# title card); the turn is the doctor's minute log at 11:45.
H = os.path.dirname(os.path.abspath(__file__))
LN = {}
RAW = dict(herald='herald15', herald16='herald16', star='star15a', star2='star15b', intel='intel15', gold='gold15', argus='argus15')
def L(item, *ranges):
    if item not in LN: LN[item] = json.load(open(f'{H}/raw/{RAW[item]}.lines.json'))
    out = []
    for r in ranges:
        a, b = (r, r) if isinstance(r, int) else r
        out += [LN[item][i][1:] for i in range(a, b + 1)]
    return out

items = [
 dict(id="trib", kind="paper", src="raw/trib15d.jpg", label="NEW-YORK DAILY TRIBUNE · SAT 15 APR 1865 · P. 4", short="New-York Daily Tribune, 15 April 1865, p. 4", catalog="LCCN sn83030213", row="\"expired at a quarter to twelve\""),
 dict(id="lincoln", kind="print", src="raw/pic_2018672528.tif", crop=[450, 450, 7000, 8400], horizon=6500, nomask=True, inches=7, label="ABRAHAM LINCOLN · 5 FEB 1865 · ALEXANDER GARDNER", short="Abraham Lincoln, 5 February 1865 (Alexander Gardner)", catalog="LC-DIG-ppmsca-19469", credit="Alexander Gardner"),
 dict(id="fords", kind="print", src="raw/pic_2018667098.tif", crop=[150, 200, 7400, 5900], horizon=5350, nomask=True, inches=7, label="FORD'S THEATRE · TENTH STREET · APRIL 1865", short="Ford's Theatre, with crepe on the windows, April 1865", catalog="LC-DIG-cwpb-04202", credit="Civil War glass negative"),
 dict(id="herald", kind="paper", src="raw/herald15.jpg", label="THE NEW YORK HERALD · SAT 15 APR 1865", short="The New York Herald, 15 April 1865", catalog="LCCN sn83030313", row="\"about 9:30 P.M.\""),
 dict(id="box", kind="print", src="raw/pic_2018671198.tif", crop=[150, 200, 7200, 7300], horizon=0, nomask=True, inches=7, label="THE PRESIDENT'S BOX · FORD'S THEATRE · APRIL 1865", short="The President's box at Ford's Theatre, April 1865", catalog="LC-DIG-cwpb-02961", credit="Civil War glass negative"),
 dict(id="herald16", kind="paper", src="raw/herald16.jpg", label="THE NEW YORK HERALD · SUN 16 APR 1865", short="The New York Herald, 16 April 1865", catalog="LCCN sn83030313", row="\"the telegraph… was interrupted\""),
 dict(id="wagon", kind="print", src="raw/pic_2018666639.tif", crop=[200, 250, 7300, 5900], horizon=3100, nomask=True, inches=7, label="U.S. MILITARY TELEGRAPH BATTERY WAGON · PETERSBURG · JUNE 1864", short="U.S. Military Telegraph battery wagon, Petersburg, June 1864", catalog="LC-DIG-cwpb-04330", credit="Civil War glass negative"),
 dict(id="stanton", kind="print", src="raw/pic_2017896364.tif", crop=[400, 700, 5300, 7300], horizon=0, nomask=True, inches=6, label="EDWIN M. STANTON · SECRETARY OF WAR", short="Edwin M. Stanton, Secretary of War (Brady-Handy)", catalog="LC-DIG-cwpbh-00960", credit="Brady-Handy Collection"),
 dict(id="star", kind="paper", src="raw/star15a.jpg", label="EVENING STAR · WASHINGTON · SAT 15 APR 1865", short="Evening Star, 15 April 1865, p. 1", catalog="LCCN sn83045462", row="\"at 10.30 p. m.\""),
 dict(id="intel", kind="paper", src="raw/intel15.jpg", label="DAILY NATIONAL INTELLIGENCER · WASHINGTON · 15 APR 1865", short="Daily National Intelligencer, 15 April 1865, p. 2", catalog="LCCN sn83026172", row="\"Up to this hour—2 A.M.\""),
 dict(id="petersen", kind="print", src="raw/pic_2017648011.tif", crop=[470, 270, 2880, 2700], horizon=2300, nomask=True, inches=6, label="HOUSE IN WHICH LINCOLN DIED · KEYSTONE STEREOGRAPH · c1909", short="House in which Lincoln died (Keystone stereograph, c1909)", catalog="LC-DIG-stereo-1s05874", credit="Keystone View Co., c1909"),
 dict(id="star2", kind="paper", src="raw/star15b.jpg", label="EVENING STAR · EXTRA · SAT 15 APR 1865 · P. 2", short="Evening Star, 15 April 1865, p. 2 (extra)", catalog="LCCN sn83045462", row="\"7.22—Death.\""),
 dict(id="gold", kind="paper", src="raw/gold15.jpg", label="GOLD HILL DAILY NEWS · NEVADA · SAT 15 APR 1865", short="Gold Hill Daily News (Nevada), 15 April 1865, p. 2", catalog="LCCN sn84022046", row="\"Contradictory reports\""),
 dict(id="argus", kind="paper", src="raw/argus15.jpg", label="THE EVENING ARGUS · ROCK ISLAND, ILL. · 15 APR 1865", short="The Evening Argus (Rock Island), 15 April 1865, p. 2", catalog="LCCN sn84038628", row="\"Sec'y Seward died at 9:45\""),
 dict(id="seward", kind="print", src="raw/pic_2018666383.tif", crop=[150, 700, 4700, 7300], horizon=0, nomask=True, inches=6, label="WILLIAM H. SEWARD · SECRETARY OF STATE", short="William H. Seward, Secretary of State (Brady)", catalog="LC-DIG-cwpb-04948", credit="Civil War glass negative"),
 dict(id="reward", kind="print", src="raw/pic_96521960.tif", crop=[950, 330, 3740, 5960], horizon=0, nomask=True, inches=6, label="WAR DEPARTMENT BROADSIDE · 20 APRIL 1865", short="$100,000 reward broadside, War Department, 20 April 1865", catalog="LC-USZC4-5341", credit="Library of Congress, Rare Book & Special Collections"),
 dict(id="funeral", kind="print", src="raw/pic_2018667101.tif", crop=[100, 350, 7400, 3150], horizon=900, nomask=True, inches=8, label="FUNERAL PROCESSION · PENNSYLVANIA AVENUE · 19 APRIL 1865", short="Lincoln's funeral procession on Pennsylvania Avenue, 19 April 1865", catalog="LC-DIG-cwpb-00593", credit="Civil War glass negative"),
]
# Tribune p. 4, column 3: measured boxes (source px of raw/trib15d.jpg)
T = dict(
 head=[[980, 90, 1430, 165], [985, 190, 1430, 268], [985, 300, 1430, 350]],
 d1=[[985, 480, 1425, 512], [985, 513, 1425, 545]],
 d2=[[990, 578, 1425, 610], [980, 612, 1425, 645], [980, 647, 1425, 680], [980, 683, 1100, 710]],
 d3=[[985, 768, 1425, 800], [980, 802, 1425, 832], [980, 833, 1425, 860]],
 d4=[[985, 918, 1425, 950]],
 d5=[[985, 1038, 1425, 1068], [980, 1070, 1425, 1097]],
 d5b=[[975, 1116, 1425, 1145], [975, 1146, 1425, 1175], [990, 1176, 1425, 1205], [990, 1209, 1425, 1238]],
 d6=[[975, 1371, 1425, 1403], [975, 1405, 1425, 1435], [975, 1436, 1425, 1468], [975, 1532, 1425, 1563], [975, 1565, 1425, 1597]],
 d6b=[[975, 1792, 1425, 1822], [975, 1825, 1425, 1855], [975, 1857, 1425, 1887]],
 d7=[[975, 2298, 1425, 2328], [975, 2330, 1425, 2360], [975, 2362, 1425, 2392]],
 d7b=[[975, 2490, 1425, 2520], [975, 2522, 1425, 2552]],
 d8=[[975, 3173, 1425, 3203], [975, 3204, 1425, 3234], [975, 3235, 1425, 3265]],
)
B = dict(
 h_press=L('herald', (241, 243)), h_second=L('herald', (245, 249)),
 h_off=[[249, 2303, 558, 2330], [104, 2356, 580, 2386], [94, 2384, 583, 2411], [107, 2412, 580, 2440]],
 h16_wire=L('herald16', (489, 493)),
 s_head=L('star', (517, 521)), s_1030=L('star', (522, 525)), s_ball=L('star', (533, 536)), s_3am=L('star', (571, 575)),
 s_rally=L('star', 579, 580), s_410=L('star', (596, 601)), s_reward=L('star', (628, 635)),
 i_2am=L('intel', (31, 33)) + L('intel', (37, 40)),
 x_head=L('star2', (7, 10)), x_722=L('star2', (11, 13)), x_min=L('star2', (29, 32)), x_1145=L('star2', 40),
 x_3=L('star2', 59, 61), x_end=L('star2', (66, 68)),
 g_died=L('gold', (347, 351)), g_genoa=L('gold', (394, 398)), g_contra=L('gold', (339, 344)),
 a_died=L('argus', (424, 431)), a_seward=L('argus', (432, 435)),
)
CLOCK = lambda date, v, unit, src: dict(label=f"AS PRINTED · {date}", value=v, unit=unit, source=src)
long = [
 # COLD OPEN (variation: one printed line in close-up; the surprise is a wrong time)
 dict(type="read", item="trib", boxes=T['d4'], card=CLOCK("15 APR 1865", "11:45", "p.m. \"expired\"", "New-York Daily Tribune"),
  say="On Saturday morning, April fifteenth, eighteen sixty five, the New York Tribune told its readers that President Lincoln was dead. The President expired, it said, at a quarter to twelve."),
 # the conflict: he was alive; plant the column of ten telegrams
 dict(type="table", item="trib", zoom=0.75,
  say="At a quarter to twelve, Abraham Lincoln was still breathing. He would live seven and a half more hours. And that line sat in a column of ten telegrams, printed in the order they arrived."),
 # title: the questions, no answer
 dict(type="title", item="trib", title="A Quarter to Twelve", sub="LINCOLN · APRIL 1865 · AS PRINTED", chapterName="A quarter to twelve",
  say="Some were right. Some were wrong. One ordered another stopped. So how did the news that Lincoln had been shot travel that night? And how much of what America read the next morning was true?"),
 dict(type="chapter", kicker="PART 1", title="The first dispatch", chapterName="The first dispatch", item="fords", say="Part one. The first dispatch."),
 # the man, five days before: context (the war is ending)
 dict(type="photo", item="lincoln", focus=[4050, 2700], nf=0.45, zoom=1.05, drift=[0, 0.1], labels=[dict(at=[5300, 3700], text="Abraham Lincoln", sub="5 February 1865 · Alexander Gardner")],
  say="This is Lincoln on February fifth, eighteen sixty five, photographed by Alexander Gardner. Ten weeks later, the war was almost over. Robert E. Lee had surrendered on April ninth."),
 # the place (non-graphic): where it happened
 dict(type="photo", item="fords", focus=[2300, 3300], nf=0.4, drift=[0.15, 0], labels=[dict(at=[2300, 2500], text="Ford's Theatre", sub="Tenth Street, Washington · April 1865")],
  say="Five days later, on Good Friday night, the President and Mrs. Lincoln went to Ford's Theatre, to see a comedy. This photograph was taken that April, with black crepe on the windows. At about a quarter past ten, John Wilkes Booth shot him, in the back of the head."),
 # how New York first saw it: the headline
 dict(type="read", item="trib", boxes=T['head'],
  say="In New York, the Tribune's headline went up in three lines. Highly important. The President shot. Secretary Seward attacked."),
 dict(type="read", item="trib", boxes=T['d1'],
  say="The first dispatch, to the Associated Press. The President was shot in a theater tonight, and perhaps mortally wounded."),
 # the strangest dispatch: the stop order
 dict(type="read", item="trib", boxes=T['d2'],
  say="And right under it, the second. To editors. Our Washington agent orders the dispatch about the President, stopped. Nothing is said about the truth or falsity of that dispatch."),
 dict(type="table", item="trib", zoom=0.8, ring=T['d2'][1],
  say="Stopped. Nobody told the editors why. Was the first report false? Too early? The Tribune didn't know. So it printed both, and left the question to the reader."),
 dict(type="chapter", kicker="PART 2", title="Ten dispatches", chapterName="Ten dispatches", item="trib", say="Part two. Ten dispatches."),
 dict(type="read", item="trib", boxes=T['d3'],
  say="The third, from the Tribune's own correspondent. The President was just shot at Ford's Theater. The ball entered his neck. It is not known whether the wound is mortal."),
 # the place again, closer: the box; correct the 'neck'
 dict(type="photo", item="box", focus=[2950, 4000], nf=0.5, zoom=1.1, drift=[0.1, -0.1], labels=[dict(at=[3280, 4700], text="The President's box", sub="Ford's Theatre · photographed April 1865")],
  say="This is the President's box, photographed that April, with the flags still on it. The ball had not entered his neck. The Secretary of War's own telegram put it in the back of the head."),
 dict(type="read", item="trib", boxes=T['d4'], card=CLOCK("15 APR 1865", "11:45", "p.m. \"expired\"", "New-York Daily Tribune"),
  say="Then the fourth dispatch. The President expired at a quarter to twelve."),
 # contradiction inside one column
 dict(type="read", item="trib", boxes=T['d5'], card=CLOCK("15 APR 1865", "12:30", "a.m. \"perhaps mortally\"", "Associated Press"),
  say="And the fifth, timed half past midnight. Forty five minutes after that death, it said: The President was shot in a theater tonight, and is perhaps mortally wounded."),
 dict(type="read", item="trib", boxes=T['d5b'],
  say="The President is not expected to live through the night. He was shot at a theater. Secretary Seward was also assassinated. No arteries were cut."),
 dict(type="read", item="herald", boxes=B['h_second'],
  say="Assassinated. And no arteries were cut. In two lines, a man is both killed and only wounded. The New York Herald printed the same message, with its hour. One a.m. Thirty minutes after, perhaps mortally wounded."),
  dict(type="read", item="trib", boxes=T['d6'],
  say="The sixth dispatch had an eyewitness. Like a clap of thunder out of a clear sky, spread the announcement that President Lincoln was shot, while sitting in his box at Ford's Theater. At about ten and a half o'clock, in the midst of one of the acts, a pistol shot was heard."),
 dict(type="read", item="trib", boxes=T['d6b'],
  say="So sudden was the whole thing, that most persons in the theater supposed it a part of the play. It was some minutes before the fearful tragedy was comprehended."),
 dict(type="read", item="trib", boxes=T['d7'],
  say="The seventh dispatch put the shot at about ten o'clock. An assassin entered his private box, and shot him in the back of the head."),
 dict(type="read", item="trib", boxes=T['d7b'],
  say="And it carried a name. Laura Keene, the star of the play, claims to have recognized the assassin as the actor, J. Wilkes Booth."),
 dict(type="read", item="trib", boxes=T['d8'],
  say="By the eighth dispatch, the correspondent was describing the confusion itself. Ten thousand rumors are afloat, and the most intense and painful excitement pervades the city."),
 # why: the wire itself failed
 dict(type="read", item="herald16", boxes=B['h16_wire'],
  say="Part of the reason was the wire. The Herald reported it the next day. The telegraph, at the same time with the attack upon the President and Secretary Seward, was interrupted. Couriers were sent in all directions, until the wires were restored."),
 dict(type="photo", item="wagon", focus=[3600, 3300], nf=0.5, zoom=1.05, drift=[-0.15, 0], labels=[dict(at=[3600, 2150], text="U.S. Military Telegraph", sub="battery wagon · Petersburg, Virginia · June 1864")],
  say="By eighteen sixty five, the telegraph ran the war. This is a United States Military Telegraph wagon, near Petersburg, the year before. And that night, the Secretary of War was in a house across the street from the theater, writing telegrams."),
 dict(type="chapter", kicker="PART 3", title="The official telegrams", chapterName="The official telegrams", item="stanton", say="Part three. The official telegrams."),
 dict(type="photo", item="stanton", focus=[3080, 3100], nf=0.45, zoom=1.0, drift=[0, 0.1], labels=[dict(at=[4150, 3000], text="Edwin M. Stanton", sub="Secretary of War")],
  say="Edwin Stanton, Secretary of War. Through the night, he sent telegrams to General John Dix, in New York. The papers printed them under one heading. The official despatch."),
 # THE TURN, part 1: the official time, in New York
 dict(type="read", item="herald", boxes=B['h_off'], card=CLOCK("HERALD · 15 APR 1865", "9:30", "p.m., \"about\"", "E. M. Stanton, 1:30 a.m."),
  say="The first is timed one thirty a.m. This evening, at about nine thirty p.m., at Ford's Theatre, the President, while sitting in his private box with Mrs. Lincoln, Mrs. Harris, and Major Rathburn, was shot by an assassin, who suddenly entered the box, and approached behind the President."),
 # the same telegram, a different time
 dict(type="read", item="star", boxes=B['s_1030'], card=CLOCK("EVENING STAR · 15 APR 1865", "10:30", "p.m.", "E. M. Stanton, same telegram"),
  say="Now the same telegram, as Washington's Evening Star printed it that afternoon. Last evening, at ten thirty p.m., at Ford's Theater. Same message, same sender, one hour apart."),
 dict(type="table", item="star", zoom=0.8, ring=B['s_1030'][3],
  say="Nine thirty, in the Herald. Ten thirty, in the Star. About ten, or ten and a half, in the Tribune. The National Park Service puts it at about ten fifteen. That night, even the time was a guess."),
 dict(type="read", item="star", boxes=B['s_3am'] + B['s_rally'], card=CLOCK("15 APR 1865", "3:00", "a.m. \"still breathes\"", "E. M. Stanton to Grant"),
  say="Three a.m., to General Grant. The President still breathes, but is quite insensible. And this: Mr. Seward has rallied, and it is hoped he may live. Remember that line."),
  dict(type="read", item="intel", boxes=B['i_2am'], card=CLOCK("15 APR 1865", "2:00", "a.m. \"no assurance\"", "National Intelligencer"),
  say="The National Intelligencer, a Washington morning paper, went to press in the middle of it. Up to this hour, two a.m., we have no assurance that the perpetrators of this terrible crime have been arrested. Rumors are so thick and contradictory, that we rely entirely upon our reporters."),
 dict(type="read", item="star", boxes=B['s_410'], card=CLOCK("15 APR 1865", "4:10", "a.m. \"sinking\"", "E. M. Stanton to Dix"),
  say="At ten past four in the morning. The President continues insensible, and is sinking. Secretary Seward remains without change."),
 dict(type="chapter", kicker="PART 4", title="Seven twenty-two", chapterName="Seven twenty-two", item="star2", say="Part four. Seven twenty two."),
 dict(type="photo", item="petersen", focus=[1700, 1400], nf=0.45, drift=[0.15, 0], labels=[dict(at=[1700, 1500], text="The house across the street", sub="Tenth Street · Keystone stereograph, c1909")],
  say="Lincoln had been carried across Tenth Street, to a boarding house owned by William Petersen. This stereograph of it was sold years later, around nineteen oh nine."),
 # THE TURN, part 2: the doctor's minutes
 dict(type="read", item="star2", boxes=B['x_min'],
  say="In that house, a doctor kept minutes, and the Evening Star printed them. The following minutes, taken by Doctor Abbott, show the condition of the President throughout the night. Eleven o'clock. Pulse forty one."),
 dict(type="read", item="star2", boxes=B['x_1145'], card=CLOCK("DR. ABBOTT'S MINUTES", "11:45", "p.m. · pulse 45", "Evening Star, 15 April 1865"),
  say="Eleven forty five. Pulse forty five. Respiration twenty two. That is the minute the Tribune's fourth dispatch said he expired. In the doctor's own minutes, he is breathing."),
 dict(type="table", item="star2", zoom=0.8, ring=B['x_1145'][0],
  say="So where did a quarter to twelve come from? The page doesn't say. It went into type, and out into New York, and nothing came in to stop it."),
 dict(type="read", item="star2", boxes=B['x_end'], card=CLOCK("DR. ABBOTT'S MINUTES", "7:22", "a.m. · death", "Evening Star, 15 April 1865"),
  say="Six thirty. Still failing, and labored breathing. Seven. Symptoms of immediate dissolution. Seven twenty two. Death."),
 dict(type="read", item="gold", boxes=B['g_died'],
  say="Then Stanton sent the telegram the country was waiting for. Abraham Lincoln died this morning, at twenty two minutes past seven o'clock. This copy was printed that same Saturday, in Gold Hill, Nevada, more than two thousand miles from Washington."),
 dict(type="read", item="gold", boxes=B['g_contra'],
  say="The same page carried a note from the Associated Press in Chicago. Contradictory reports are in circulation, in regard to Seward's condition. As soon as we get anything reliable, we will inform you."),
 dict(type="chapter", kicker="PART 5", title="Signed, Stanton", chapterName="Signed, Stanton", item="argus", say="Part five. Signed, Stanton."),
 dict(type="read", item="argus", boxes=B['a_died'],
  say="In Rock Island, Illinois, the Evening Argus printed the death telegram too. Abraham Lincoln died this a.m., at twenty two minutes after seven o'clock. Signed, E. M. Stanton."),
 # the second wrong death, printed under the official name
 dict(type="read", item="argus", boxes=B['a_seward'], card=CLOCK("15 APR 1865", "9:45", "a.m. \"Seward died\"", "The Evening Argus"),
  say="And right under it, another telegram, with the same signature. Washington, April fifteenth. Secretary Seward died at nine forty five this a.m. Signed, E. M. Stanton."),
 dict(type="photo", item="seward", focus=[2800, 2700], nf=0.45, zoom=1.0, drift=[0.1, 0.05], labels=[dict(at=[3750, 2900], text="William H. Seward", sub="Secretary of State")],
  say="William Henry Seward, Secretary of State. On Friday night, a man got into his house claiming to bring a prescription, and stabbed him in his sick bed."),
 dict(type="table", item="argus", zoom=0.8, ring=B['a_seward'][1],
  say="But Seward did not die at nine forty five. Stanton's three a.m. telegram had said he had rallied. William Seward lived seven more years, and died at home in Auburn, New York, in October eighteen seventy two. The page doesn't say who sent that line, or how it got Stanton's name."),
 dict(type="chapter", kicker="PART 6", title="The record", chapterName="The record", item="trib", say="Part six. The record."),
 # VERDICT: printed time of death vs the record, the printed one struck
 dict(type="compare", a=dict(label="NEW-YORK DAILY TRIBUNE · 15 APR 1865", quote="\"The President expired at a quarter to twelve.\"", value="11:45", unit="p.m., 14 April"),
  b=dict(label="THE RECORD · NATIONAL PARK SERVICE", quote="died at 7:22 am on April 15, 1865", value="7:22", unit="a.m., 15 April", source="NPS, Ford's Theatre"), strike="a",
  say="So, the record. The Tribune printed: expired at a quarter to twelve. The National Park Service, and the doctor's own minutes: Lincoln died at seven twenty two, on the morning of April fifteenth, about nine hours after the shot. The Tribune's death came seven and a half hours early."),
 # aftermath: the official word catches up, the hunt
 dict(type="read", item="star", boxes=B['s_reward'],
  say="By Saturday afternoon, the official word had caught up with the rumors, and the hunt had begun. Ten thousand dollars reward, for the murderer of the President, and the assassin of the Secretary of State, and his son."),
 dict(type="photo", item="reward", focus=[2340, 2000], nf=0.5, zoom=1.0, drift=[0, 0.15],
  say="Five days later, the War Department put up a broadside. One hundred thousand dollars. The murderer of our late beloved President, Abraham Lincoln, is still at large."),
 dict(type="photo", item="funeral", focus=[3700, 1800], nf=0.5, drift=[0.2, 0], labels=[dict(at=[3700, 1100], text="Pennsylvania Avenue", sub="funeral procession · 19 April 1865")],
  say="On April nineteenth, the funeral procession moved down Pennsylvania Avenue. By then, every paper had the same facts. But on Saturday morning, the country had read all of them at once. The true ones and the false ones, in the order they came off the wire."),
 # ENDING: answer, one question, one like/subscribe line
 dict(type="read", item="trib", boxes=T['d1'] + T['d4'],
  say="So how did America learn that Lincoln had been shot? One telegram at a time. Each paper printed each piece as it arrived, and left the readers to work out which ones were true. Here's my question for you. If you had read this column on Saturday morning, which dispatch would you have believed? Tell me in the comments."),
 dict(type="end", say="If you like history read from the original pages, like this video, and subscribe to As Printed. What the papers said, and what the archive says."),
]
short = [
 # 0-1 s: the printed line, mid-action
 dict(type="read", item="trib", boxes=T['d4'], card=CLOCK("15 APR 1865", "11:45", "p.m. \"expired\"", "New-York Daily Tribune"),
  say="The President expired, at a quarter to twelve. So said the New York Tribune, in April eighteen sixty five."),
 # 1-5 s: the question
 dict(type="photo", item="lincoln", focus=[4050, 2700], nf=0.5, zoom=1.2, lead=0.5,
  say="But at a quarter to twelve, Abraham Lincoln was alive."),
 dict(type="read", item="trib", boxes=T['d1'], lead=0.4,
  say="The first telegram: perhaps mortally wounded."),
 dict(type="read", item="trib", boxes=T['d2'][:2], lead=0.4,
  say="The second ordered the first one stopped."),
 dict(type="read", item="star2", boxes=B['x_1145'], card=CLOCK("DR. ABBOTT'S MINUTES", "11:45", "p.m. · pulse 45", "Evening Star"), lead=0.4,
  say="The doctor's minutes at eleven forty five: pulse forty five."),
 dict(type="read", item="star2", boxes=B['x_end'][-1:], lead=0.4,
  say="He died at seven twenty two the next morning."),
 dict(type="read", item="argus", boxes=B['a_seward'][1:2], card=CLOCK("15 APR 1865", "9:45", "a.m. \"Seward died\"", "The Evening Argus"), lead=0.4,
  say="Another paper printed that Seward died at nine forty five. He lived seven more years."),
 dict(type="compare", lead=0.4, a=dict(label="NEW-YORK TRIBUNE · 15 APR 1865", quote="\"…expired at a quarter to twelve.\"", value="11:45", unit="p.m."),
  b=dict(label="THE RECORD", quote="died at 7:22 am, April 15", value="7:22", unit="a.m.", source="National Park Service"), strike="a",
  say="The papers printed every telegram, true or not. Which would you have believed? A quarter to twelve?"),
]
ep = dict(slug="quarter-to-twelve", title="A Quarter to Twelve", indexTitle="Lincoln · April 1865", seed=31, items=items,
 end=dict(sub="The night Lincoln was shot, as printed, 14–15 April 1865", credits=["Library of Congress · Chronicling America", "Library of Congress · Prints & Photographs", "Times: National Park Service, Ford's Theatre", "Narration: VibeVoice · Piano: Salamander Grand (CC BY 3.0)"]),
 films=dict(long=dict(size="1920x1080", shots=long), short=dict(size="1080x1920", shots=short)))
json.dump(ep, open(f'{H}/episode.json', 'w'), indent=1, ensure_ascii=False)
w = lambda f: sum(len(s.get('say', '').split()) for s in f)
print('long words', w(long), 'shots', len(long), 'short words', w(short), 'shots', len(short))
