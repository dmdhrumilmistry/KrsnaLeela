# -*- coding: utf-8 -*-
"""Regenerates src/data/chapters.ts.

    python tools/generate-chapters.py

Chapter numbers and titles are read from chapter-titles.tsv next to this file,
which was taken from the <h1> of each https://vedabase.io/en/library/kb/<n>/
page. Reading them from a file rather than retyping them is the point: the
titles in the generated module then match the source exactly.

Everything else in the table below -- arc, place, figures, kind, synopsis -- is
written for this project. The source text is copyrighted and none of it is
reproduced, here or in the generated file.

To re-scrape the titles (they change rarely, if ever):

    for i in $(seq 1 90); do
      curl -sS --compressed -A "Mozilla/5.0" "https://vedabase.io/en/library/kb/$i/"         | grep -oE '<h1[^>]*>[^<]*</h1>' | head -1 | sed -E 's/<[^>]*>//g'         | sed "s/^/$i	/"
    done > tools/chapter-titles.tsv
"""
import io
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
TSV = os.path.join(HERE, "chapter-titles.tsv")

titles = {}
for line in io.open(TSV, encoding="utf-8"):
    line = line.rstrip("\n")
    if not line.strip():
        continue
    num, title = line.split("\t", 1)
    # ch.51's heading carries a stray tab inside it on the source page
    titles[int(num)] = re.sub(r"\s+", " ", title).strip()

assert len(titles) == 90 and set(titles) == set(range(1, 91)), sorted(titles)

# n: (arc, place, figures, kind, synopsis, levelId)
M = {
    1: ("Advent", "Mathura", ["Kamsa", "Devaki", "Vasudeva"], "lila",
        "A voice out of the sky tells Kamsa that his sister's eighth child will be his death, so he jails Devaki and Vasudeva and waits.", None),
    2: ("Advent", "Mathura", ["Brahma", "Siva", "Devaki"], "prayer",
        "With the child still unborn, the demigods gather at the prison and offer prayers to the one about to appear.", None),
    3: ("Advent", "Mathura", ["Vasudeva", "Devaki"], "lila",
        "At midnight the guards sleep, the chains fall open, and Vasudeva carries the newborn out of Mathura to Gokula.", None),
    4: ("Advent", "Mathura", ["Kamsa", "Yogamaya"], "lila",
        "The child Kamsa seizes slips out of his hands into the sky, and he turns his fury on every infant in the kingdom.", None),
    5: ("Advent", "Gokula", ["Nanda", "Vasudeva", "Yasoda"], "travel",
        "Nanda travels to Mathura to pay his taxes, and Vasudeva quietly warns him to take the children home and stay away.", None),
    6: ("Vrindavan", "Gokula", ["Putana", "Yasoda"], "demon",
        "A witch arrives in the shape of a kind nurse with poison on her breast, and does not survive being trusted with the baby.", "putana"),
    7: ("Vrindavan", "Gokula", ["Trnavarta"], "demon",
        "A demon in the form of a whirlwind lifts the child out of the courtyard and then cannot put him back down.", "trnavarta"),
    8: ("Vrindavan", "Gokula", ["Gargamuni", "Yasoda"], "lila",
        "Gargamuni comes to name the boy. Later, told he has been eating dirt, Yasoda looks into his mouth and finds the universe in there.", None),
    9: ("Vrindavan", "Gokula", ["Yasoda"], "lila",
        "Caught breaking the yogurt pots, he is chased and tied up with a rope that stays short no matter how much is added to it.", "damodara"),
    10: ("Vrindavan", "Gokula", ["Nalakuvara", "Manigriva"], "lila",
         "Dragging the mortar he was tied to, he pulls down twin arjuna trees and releases the two cursed brothers standing inside them.", "damodara"),
    11: ("Vrindavan", "Vrindavan", ["Vatsasura", "Bakasura"], "demon",
         "One demon hides among the calves and another comes as a giant crane; the herd ends the day missing neither a calf nor a boy.", "vatsa-baka"),
    12: ("Vrindavan", "Vrindavan", ["Aghasura"], "demon",
         "A serpent stretches himself into the shape of a hillside cave and waits with his mouth open for the cowherd boys to wander in.", "aghasura"),
    13: ("Vrindavan", "Vrindavan", ["Brahma"], "lila",
         "Brahma hides the boys and the calves to see what will happen, and for a full year nobody in Vrindavan notices anything missing.", None),
    14: ("Vrindavan", "Vrindavan", ["Brahma"], "prayer",
         "Shown what it was he had been testing, Brahma abandons the experiment and offers prayers instead.", None),
    15: ("Vrindavan", "Talavana", ["Dhenukasura", "Balarama"], "demon",
         "The palm grove at Talavana is held by an ass-demon and his herd, and Balarama clears it so the fruit can be eaten.", None),
    16: ("Vrindavan", "The Yamuna", ["Kaliya"], "demon",
         "A serpent has poisoned a bend of the Yamuna. He is beaten, pleaded for by his wives, and sent away to the ocean alive.", "kaliya"),
    17: ("Vrindavan", "Vrindavan", ["Kaliya"], "lila",
         "With Kaliya gone the river runs sweet again, but a forest fire closes on the sleeping villagers and has to be put out.", "forest-fire"),
    18: ("Vrindavan", "Vrindavan", ["Pralambasura"], "demon",
         "A demon joins the boys' carrying game hoping to make off with Krsna, and gets Balarama on his shoulders instead.", None),
    19: ("Vrindavan", "Munja forest", ["cowherd boys"], "lila",
         "The boys follow the cows into the dry Munja thicket, the thicket catches, and the fire is swallowed whole.", "forest-fire"),
    20: ("Vrindavan", "Vrindavan", [], "lila",
         "The rains break and pass, and autumn settles over Vrindavan -- the season the pastimes that follow are all set in.", None),
    21: ("Vrindavan", "Vrindavan", ["gopis"], "lila",
         "He plays the flute, and cows, birds, rivers and gopis all stop what they were doing; the women of Vraja describe what it does to them.", "flute-rasa"),
    22: ("Vrindavan", "The Yamuna", ["gopis"], "lila",
         "The young gopis worship Katyayani for a month, and he takes their clothes from the riverbank and makes them come and ask properly.", None),
    23: ("Vrindavan", "Vrindavan", ["brahmanas' wives"], "lila",
         "Hungry, the boys are refused food by brahmanas busy with sacrifice; the wives bring it anyway and come out of it the wiser.", None),
    24: ("Vrindavan", "Govardhana", ["Nanda", "Indra"], "lila",
         "He argues the village out of sacrificing to Indra and has them feed the hill and the cows instead.", "govardhana"),
    25: ("Vrindavan", "Govardhana", ["Indra"], "lila",
         "Indra sends a week of storm to punish the slight, and the hill goes up like an umbrella over everyone standing under it.", "govardhana"),
    26: ("Vrindavan", "Vrindavan", ["Nanda"], "teaching",
         "The cowherd men ask Nanda plainly what kind of child this is, and he tells them what Gargamuni once said about him.", None),
    27: ("Vrindavan", "Govardhana", ["Indra", "Surabhi"], "prayer",
         "Indra comes down beaten and apologises, and the mother of the cows has him bathe the boy as king of the cows.", None),
    28: ("Vrindavan", "The Yamuna", ["Varuna", "Nanda"], "lila",
         "Nanda bathes at the wrong hour and is taken by Varuna's men, and his son goes down after him and brings him back.", None),
    29: ("Vrindavan", "Vrindavan", ["gopis"], "lila",
         "On an autumn full-moon night the flute calls, the gopis leave their houses, and the first thing he does is tell them to go home.", None),
    30: ("Vrindavan", "Vrindavan", ["gopis", "Radharani"], "lila",
         "He disappears in the middle of the dance. The gopis search the forest, question the plants, and act out his pastimes to bear it.", None),
    31: ("Vrindavan", "Vrindavan", ["gopis"], "prayer",
         "Unable to find him, they sing -- the songs of the gopis, which are less a search than a complaint made beautiful.", None),
    32: ("Vrindavan", "Vrindavan", ["gopis"], "lila",
         "He comes back. They ask him to explain himself, and he does, in terms of what love is actually for.", None),
    33: ("Vrindavan", "The Yamuna", ["gopis"], "lila",
         "The rasa dance itself: a circle turning on the riverbank, and one night stretched out far enough to hold it.", "flute-rasa"),
    34: ("Vrindavan", "Ambikavana", ["Sankhacuda", "Vidyadhara"], "demon",
         "A snake takes Nanda on pilgrimage and is freed of that form; later Sankhacuda tries to carry off the gopis and loses his jewel.", None),
    35: ("Vrindavan", "Vrindavan", ["gopis"], "lila",
         "While he is out with the cows the gopis pass the day describing him to each other, which is its own kind of company.", None),
    36: ("Mathura", "Mathura", ["Kamsa", "Akrura", "Aristasura"], "travel",
         "A bull-demon is killed in Vraja, and Kamsa, told at last where the boys have been, sends Akrura to fetch them to a rigged festival.", None),
    37: ("Mathura", "Vrindavan", ["Kesi", "Vyomasura"], "demon",
         "A horse-demon charges into Vrindavan, and a cave-dwelling demon steals the boys mid-game; neither of them lasts long.", None),
    38: ("Mathura", "Vrindavan", ["Akrura"], "travel",
         "Akrura rides to Vrindavan overcome by what he is about to see, and is received there as family.", None),
    39: ("Mathura", "The Yamuna", ["Akrura"], "travel",
         "Carrying the brothers towards Mathura, Akrura stops to bathe and sees them again inside the river.", None),
    40: ("Mathura", "The Yamuna", ["Akrura"], "prayer",
         "Standing in the water with the vision in front of him, Akrura prays.", None),
    41: ("Mathura", "Mathura", ["Trivakra", "Sudama"], "lila",
         "They walk into Mathura, break a laundryman who will not share, straighten a hunchbacked girl, and take garlands from a florist.", None),
    42: ("Mathura", "Mathura", ["Kamsa"], "lila",
         "In the sacrificial arena the great bow nobody was meant to string is picked up, drawn, and broken across the knee.", None),
    43: ("Mathura", "Mathura", ["Kuvalayapida"], "battle",
         "Kamsa posts a mad elephant at the gate of the wrestling arena, and it arrives inside without its driver.", None),
    44: ("Mathura", "Mathura", ["Kamsa", "Canura", "Mustika"], "battle",
         "The wrestlers Canura and Mustika are matched against two boys and lose, and then Kamsa is pulled off his throne and killed.", None),
    45: ("Mathura", "Avantipura", ["Sandipani Muni", "Pancajana"], "lila",
         "Grandparents comforted and Ugrasena crowned, he goes to school -- and repays his teacher by recovering his drowned son.", None),
    46: ("Mathura", "Vrindavan", ["Uddhava", "Nanda", "Yasoda"], "travel",
         "Uddhava is sent to Vrindavan to carry word, and finds Nanda and Yasoda able to talk about nothing else.", None),
    47: ("Mathura", "Vrindavan", ["Uddhava", "gopis"], "teaching",
         "Uddhava delivers the message to the gopis, hears them out, and leaves convinced he was the one being taught.", None),
    48: ("Mathura", "Mathura", ["Trivakra", "Akrura"], "lila",
         "He keeps a promise made to Trivakra, then sends Akrura to Hastinapura to see how the Pandavas are being treated.", None),
    49: ("Mathura", "Hastinapura", ["Dhrtarastra", "Akrura"], "travel",
         "Akrura finds Dhrtarastra unwilling to cross his own sons, and reports back that the Pandavas are in danger.", None),
    50: ("Dvaraka", "Dvaraka", ["Jarasandha", "Kalayavana"], "battle",
         "Jarasandha comes at Mathura seventeen times over, so a fortified island city is raised in the sea and the citizens moved into it.", None),
    51: ("Dvaraka", "A mountain cave", ["Mucukunda", "Kalayavana"], "lila",
         "Kalayavana is led on a long chase into a cave where a king has been asleep for ages, and wakes him the hard way.", None),
    52: ("Dvaraka", "Pravarsana Hill", ["Jarasandha", "Rukmini"], "battle",
         "He walks off a battlefield on purpose and is mocked for it; meanwhile a letter arrives from a princess in Vidarbha.", None),
    53: ("Dvaraka", "Vidarbha", ["Rukmini", "Sisupala"], "marriage",
         "Rukmini is hours from being given to Sisupala, and is taken from the temple steps in front of everyone.", None),
    54: ("Dvaraka", "Vidarbha", ["Rukmi", "Balarama"], "battle",
         "The assembled princes give chase and are beaten; Rukmi is spared at his sister's expense and Rukmini reaches Dvaraka.", None),
    55: ("Dvaraka", "Dvaraka", ["Pradyumna", "Sambara"], "lila",
         "A son is born, stolen at six days old, raised by the enemy who took him, and comes home having settled the matter himself.", None),
    56: ("Dvaraka", "Dvaraka", ["Satrajita", "Jambavan", "Jambavati"], "lila",
         "A famous jewel goes missing and he is blamed for it, so he tracks it to a bear's cave and comes out with the jewel and a wife.", None),
    57: ("Dvaraka", "Dvaraka", ["Satadhanva", "Akrura"], "battle",
         "Satrajita is murdered in his sleep for the jewel, and the men who arranged it are run down one after another.", None),
    58: ("Dvaraka", "Indraprastha", ["Kalindi", "Mitravinda", "Satya", "Bhadra", "Laksmana"], "marriage",
         "Visiting the Pandavas, he meets and marries five more queens, each of them on her own terms.", None),
    59: ("Dvaraka", "Pragjyotisa", ["Bhaumasura", "Indra"], "demon",
         "Bhaumasura has stolen Indra's canopy and locked up sixteen thousand princesses; he is killed and every one of them is married.", None),
    60: ("Dvaraka", "Dvaraka", ["Rukmini"], "teaching",
         "Alone with Rukmini he teases her about the better matches she turned down, until the joke stops being funny.", None),
    61: ("Dvaraka", "Dvaraka", ["Rukmi", "Balarama"], "teaching",
         "The family line is recounted, and a rigged dice game insults Balarama and costs Rukmi his life.", None),
    62: ("Dvaraka", "Sonitapura", ["Usa", "Aniruddha", "Banasura"], "lila",
         "Usa dreams of Aniruddha, has him brought to her room by mystic means, and her father catches him in there.", None),
    63: ("Dvaraka", "Sonitapura", ["Banasura", "Siva"], "battle",
         "Banasura's thousand arms and Siva's protection are both tested at Sonitapura, and Aniruddha goes home married.", None),
    64: ("Dvaraka", "Dvaraka", ["Nrga"], "teaching",
         "A king who once gave away a cow that was not entirely his to give tells the Yadus what the mistake cost him.", None),
    65: ("Dvaraka", "Vrindavan", ["Balarama", "gopis"], "lila",
         "Balarama goes back to Vrindavan on his own, stays two months, and explains his brother's absence as best he can.", None),
    66: ("Dvaraka", "Kasi", ["Paundraka", "King of Kasi"], "battle",
         "Paundraka dresses himself as Krsna and demands the name, and both he and his ally in Kasi are corrected.", None),
    67: ("Dvaraka", "Raivataka", ["Dvivida", "Balarama"], "demon",
         "An ape-demon wrecks villages up and down the coast and interrupts Balarama's company for the last time.", None),
    68: ("Dvaraka", "Hastinapura", ["Samba", "Duryodhana", "Balarama"], "marriage",
         "Samba carries off Duryodhana's daughter and is captured, and Balarama arrives to negotiate and ends up shaking the city.", None),
    69: ("Dvaraka", "Dvaraka", ["Narada"], "lila",
         "Narada goes house to house through Dvaraka to see how one person manages to be present in every palace at once.", None),
    70: ("Dvaraka", "Dvaraka", ["Narada", "Jarasandha"], "lila",
         "An ordinary day in Dvaraka from waking to evening, ending with envoys from the kings Jarasandha is holding prisoner.", None),
    71: ("Kuru", "Indraprastha", ["Yudhisthira", "Pandavas"], "travel",
         "He goes to Indraprastha to help with the Rajasuya sacrifice, and the city empties into the streets to look at him.", None),
    72: ("Kuru", "Girivraja", ["Jarasandha", "Bhima"], "battle",
         "Jarasandha is challenged to single combat, and Bhima is shown the one way a body like that can be finished.", None),
    73: ("Kuru", "Hastinapura", ["freed kings"], "travel",
         "The released kings are put back on their thrones, and he returns to Hastinapura with the Pandavas.", None),
    74: ("Kuru", "Indraprastha", ["Sisupala"], "battle",
         "At the sacrifice Sisupala takes the floor to insult him one time too many.", None),
    75: ("Kuru", "Indraprastha", ["Duryodhana", "Draupadi"], "lila",
         "The sacrifice ends well for everyone except Duryodhana, who trips in Maya's palace and never lets it go.", None),
    76: ("Kuru", "Dvaraka", ["Salva", "Pradyumna"], "battle",
         "Salva brings an aerial fortress against Dvaraka, and Pradyumna holds the city for as long as it takes.", None),
    77: ("Kuru", "Dvaraka", ["Salva"], "battle",
         "Salva's illusions run out, and shortly after that so does he.", None),
    78: ("Kuru", "Dvaraka", ["Dantavakra", "Viduratha", "Romaharsana"], "battle",
         "Sisupala's friends come for revenge one at a time, and Balarama settles the last account at Naimisaranya.", None),
    79: ("Kuru", "Holy places", ["Balvala", "Balarama"], "travel",
         "Balarama rids Naimisaranya of a demon who had been fouling the sacrifices, then tours the sacred places.", None),
    80: ("Kuru", "Dvaraka", ["Sudama"], "lila",
         "A poor schoolmate is pushed by his wife into going to ask for help, and then cannot bring himself to ask.", None),
    81: ("Kuru", "Sudama's home", ["Sudama"], "lila",
         "Sudama goes home with nothing he asked for and finds his house has become a palace.", None),
    82: ("Kuru", "Kuruksetra", ["Nanda", "gopis", "Yasoda"], "lila",
         "At a gathering for a solar eclipse, Vrindavan and Dvaraka stand in the same field and the old life meets the new one.", None),
    83: ("Kuru", "Kuruksetra", ["Draupadi", "the queens"], "teaching",
         "Draupadi asks each of the queens how she came to be married, and each of them tells her.", None),
    84: ("Kuru", "Kuruksetra", ["Vasudeva", "sages"], "teaching",
         "Vasudeva asks the assembled sages what a householder is actually supposed to do, and performs the sacrifices they prescribe.", None),
    85: ("Kuru", "Dvaraka", ["Vasudeva", "Devaki"], "teaching",
         "Vasudeva is instructed by his own sons, and Devaki's six killed children are brought back to be seen once.", None),
    86: ("Kuru", "Dvaraka", ["Subhadra", "Arjuna", "Srutadeva", "Bahulasva"], "marriage",
         "Arjuna carries off Subhadra with the family's quiet approval, and two very different devotees are visited on the same day.", None),
    87: ("Summary", "Beyond", ["the Vedas", "Narayana Rsi"], "prayer",
         "The Vedas, personified, describe the one they were composed about.", None),
    88: ("Summary", "Kailasa", ["Vrkasura", "Siva"], "teaching",
         "Vrkasura wins a benediction out of Siva and immediately turns it on him, and the fix turns out not to be force.", None),
    89: ("Summary", "Dvaraka", ["Bhrgu Muni", "Arjuna"], "teaching",
         "Bhrgu tests the three chief gods to settle which is greatest, and Arjuna learns his bow is not the reason he wins.", None),
    90: ("Summary", "Dvaraka", [], "lila",
         "A closing survey of the pastimes and of daily life in Dvaraka, and of what hearing any of it is for.", None),
}
assert set(M) == set(range(1, 91))

ARCS = ["Advent", "Vrindavan", "Mathura", "Dvaraka", "Kuru", "Summary"]

HEADER = """import type { LevelId } from './levels';

/**
 * Every chapter of the Krsna book, in order, as this game's event catalogue.
 *
 * Chapter numbering and titles come from the source text:
 *   https://vedabase.io/en/library/kb/
 *
 * The book is copyrighted, so none of it is reproduced here. `title` is the
 * source's own short heading, kept verbatim so a reader can match an entry to
 * the chapter it points at. Every `synopsis` is written for this project, and
 * every entry carries the `url` of the chapter it stands for, so the actual
 * text is read at the source rather than copied into the repo.
 *
 * `arc` groups the chapters into the six movements the codex is organised by
 * and is kept contiguous so the codex reads in order. `place` carries the
 * precise setting, which sometimes lags the arc -- Kesi in ch.37 happens in
 * Vrindavan, but by then the story has already turned towards Mathura.
 */
export type Arc = 'Advent' | 'Vrindavan' | 'Mathura' | 'Dvaraka' | 'Kuru' | 'Summary';

export type ChapterKind =
  | 'demon'
  | 'lila'
  | 'prayer'
  | 'teaching'
  | 'marriage'
  | 'battle'
  | 'travel';

export interface Chapter {
  /** 1-90, matching the source's chapter numbering. */
  n: number;
  /** The source's chapter heading, verbatim. */
  title: string;
  /** Where to read the chapter itself. */
  url: string;
  arc: Arc;
  /** Precise setting of the events. */
  place: string;
  /** Who the chapter turns on, besides Krsna. */
  figures: readonly string[];
  kind: ChapterKind;
  /** Written for this project -- not an excerpt. */
  synopsis: string;
  /** Present only on the chapters that are playable in this build. */
  levelId?: LevelId;
}

/** How each arc is introduced in the codex. */
export const ARC_BLURBS: Readonly<Record<Arc, string>> = {
  Advent: 'A prophecy, a prison in Mathura, and a midnight walk out to Gokula.',
  Vrindavan: 'The pastimes proper: the cowherd years, the demons sent to end them, and the flute.',
  Mathura: 'Vrindavan is left behind for the city, the arena, and the king who started all of it.',
  Dvaraka: 'A city raised in the sea, and the wars, marriages and jewels that follow it.',
  Kuru: 'Sacrifices, old enemies, old schoolmates, and one field where both lives meet.',
  Summary: 'Prayers, tests, and a closing account of what the whole telling was for.',
};

"""


def esc(s):
    return s.replace("\\", "\\\\").replace("'", "\\'")


out = io.StringIO()
out.write(HEADER)

out.write("export const ARC_ORDER: readonly Arc[] = [\n")
for a in ARCS:
    out.write("  '%s',\n" % a)
out.write("] as const;\n\nexport const CHAPTERS: readonly Chapter[] = [\n")

for n in range(1, 91):
    arc, place, figures, kind, syn, lid = M[n]
    out.write("  {\n")
    out.write("    n: %d,\n" % n)
    out.write("    title: '%s',\n" % esc(titles[n]))
    out.write("    url: 'https://vedabase.io/en/library/kb/%d/',\n" % n)
    out.write("    arc: '%s',\n" % arc)
    out.write("    place: '%s',\n" % esc(place))
    if figures:
        out.write("    figures: [%s],\n" % ", ".join("'%s'" % esc(f) for f in figures))
    else:
        out.write("    figures: [],\n")
    out.write("    kind: '%s',\n" % kind)
    out.write("    synopsis:\n      '%s',\n" % esc(syn))
    if lid:
        out.write("    levelId: '%s',\n" % lid)
    out.write("  },\n")

out.write("""] as const;

const BY_NUMBER = new Map<number, Chapter>(CHAPTERS.map((c) => [c.n, c]));

export function getChapter(n: number): Chapter | undefined {
  return BY_NUMBER.get(n);
}

export function chaptersByArc(arc: Arc): readonly Chapter[] {
  return CHAPTERS.filter((c) => c.arc === arc);
}

/** The chapters that are playable in this build, in chapter order. */
export const PLAYABLE_CHAPTERS: readonly Chapter[] = CHAPTERS.filter(
  (c) => c.levelId !== undefined,
);
""")

dest = os.path.join(HERE, os.pardir, "src", "data", "chapters.ts")
io.open(dest, "w", encoding="utf-8", newline="\n").write(out.getvalue())
print("wrote " + os.path.normpath(dest))
