import type { LevelId } from './levels';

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

export const ARC_ORDER: readonly Arc[] = [
  'Advent',
  'Vrindavan',
  'Mathura',
  'Dvaraka',
  'Kuru',
  'Summary',
] as const;

export const CHAPTERS: readonly Chapter[] = [
  {
    n: 1,
    title: 'The Advent of Lord Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/1/',
    arc: 'Advent',
    place: 'Mathura',
    figures: ['Kamsa', 'Devaki', 'Vasudeva'],
    kind: 'lila',
    synopsis:
      'A voice out of the sky tells Kamsa that his sister\'s eighth child will be his death, so he jails Devaki and Vasudeva and waits.',
  },
  {
    n: 2,
    title: 'Prayers by the Demigods for Lord Kṛṣṇa in the Womb',
    url: 'https://vedabase.io/en/library/kb/2/',
    arc: 'Advent',
    place: 'Mathura',
    figures: ['Brahma', 'Siva', 'Devaki'],
    kind: 'prayer',
    synopsis:
      'With the child still unborn, the demigods gather at the prison and offer prayers to the one about to appear.',
  },
  {
    n: 3,
    title: 'The Birth of Lord Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/3/',
    arc: 'Advent',
    place: 'Mathura',
    figures: ['Vasudeva', 'Devaki'],
    kind: 'lila',
    synopsis:
      'At midnight the guards sleep, the chains fall open, and Vasudeva carries the newborn out of Mathura to Gokula.',
  },
  {
    n: 4,
    title: 'Kaṁsa Begins His Persecutions',
    url: 'https://vedabase.io/en/library/kb/4/',
    arc: 'Advent',
    place: 'Mathura',
    figures: ['Kamsa', 'Yogamaya'],
    kind: 'lila',
    synopsis:
      'The child Kamsa seizes slips out of his hands into the sky, and he turns his fury on every infant in the kingdom.',
  },
  {
    n: 5,
    title: 'The Meeting of Nanda and Vasudeva',
    url: 'https://vedabase.io/en/library/kb/5/',
    arc: 'Advent',
    place: 'Gokula',
    figures: ['Nanda', 'Vasudeva', 'Yasoda'],
    kind: 'travel',
    synopsis:
      'Nanda travels to Mathura to pay his taxes, and Vasudeva quietly warns him to take the children home and stay away.',
  },
  {
    n: 6,
    title: 'Pūtanā Killed',
    url: 'https://vedabase.io/en/library/kb/6/',
    arc: 'Vrindavan',
    place: 'Gokula',
    figures: ['Putana', 'Yasoda'],
    kind: 'demon',
    synopsis:
      'A witch arrives in the shape of a kind nurse with poison on her breast, and does not survive being trusted with the baby.',
    levelId: 'putana',
  },
  {
    n: 7,
    title: 'The Salvation of Tṛṇāvarta',
    url: 'https://vedabase.io/en/library/kb/7/',
    arc: 'Vrindavan',
    place: 'Gokula',
    figures: ['Trnavarta'],
    kind: 'demon',
    synopsis:
      'A demon in the form of a whirlwind lifts the child out of the courtyard and then cannot put him back down.',
    levelId: 'trnavarta',
  },
  {
    n: 8,
    title: 'Vision of the Universal Form',
    url: 'https://vedabase.io/en/library/kb/8/',
    arc: 'Vrindavan',
    place: 'Gokula',
    figures: ['Gargamuni', 'Yasoda'],
    kind: 'lila',
    synopsis:
      'Gargamuni comes to name the boy. Later, told he has been eating dirt, Yasoda looks into his mouth and finds the universe in there.',
  },
  {
    n: 9,
    title: 'Mother Yaśodā Binds Lord Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/9/',
    arc: 'Vrindavan',
    place: 'Gokula',
    figures: ['Yasoda'],
    kind: 'lila',
    synopsis:
      'Caught breaking the yogurt pots, he is chased and tied up with a rope that stays short no matter how much is added to it.',
    levelId: 'damodara',
  },
  {
    n: 10,
    title: 'The Deliverance of Nalakūvara and Maṇigrīva',
    url: 'https://vedabase.io/en/library/kb/10/',
    arc: 'Vrindavan',
    place: 'Gokula',
    figures: ['Nalakuvara', 'Manigriva'],
    kind: 'lila',
    synopsis:
      'Dragging the mortar he was tied to, he pulls down twin arjuna trees and releases the two cursed brothers standing inside them.',
    levelId: 'damodara',
  },
  {
    n: 11,
    title: 'Killing the Demons Vatsāsura and Bakāsura',
    url: 'https://vedabase.io/en/library/kb/11/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['Vatsasura', 'Bakasura'],
    kind: 'demon',
    synopsis:
      'One demon hides among the calves and another comes as a giant crane; the herd ends the day missing neither a calf nor a boy.',
    levelId: 'vatsa-baka',
  },
  {
    n: 12,
    title: 'The Killing of the Aghāsura Demon',
    url: 'https://vedabase.io/en/library/kb/12/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['Aghasura'],
    kind: 'demon',
    synopsis:
      'A serpent stretches himself into the shape of a hillside cave and waits with his mouth open for the cowherd boys to wander in.',
    levelId: 'aghasura',
  },
  {
    n: 13,
    title: 'The Stealing of the Boys and Calves by Brahmā',
    url: 'https://vedabase.io/en/library/kb/13/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['Brahma'],
    kind: 'lila',
    synopsis:
      'Brahma hides the boys and the calves to see what will happen, and for a full year nobody in Vrindavan notices anything missing.',
  },
  {
    n: 14,
    title: 'Prayers Offered by Lord Brahmā to Lord Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/14/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['Brahma'],
    kind: 'prayer',
    synopsis:
      'Shown what it was he had been testing, Brahma abandons the experiment and offers prayers instead.',
  },
  {
    n: 15,
    title: 'The Killing of Dhenukāsura',
    url: 'https://vedabase.io/en/library/kb/15/',
    arc: 'Vrindavan',
    place: 'Talavana',
    figures: ['Dhenukasura', 'Balarama'],
    kind: 'demon',
    synopsis:
      'The palm grove at Talavana is held by an ass-demon and his herd, and Balarama clears it so the fruit can be eaten.',
  },
  {
    n: 16,
    title: 'Subduing Kāliya',
    url: 'https://vedabase.io/en/library/kb/16/',
    arc: 'Vrindavan',
    place: 'The Yamuna',
    figures: ['Kaliya'],
    kind: 'demon',
    synopsis:
      'A serpent has poisoned a bend of the Yamuna. He is beaten, pleaded for by his wives, and sent away to the ocean alive.',
    levelId: 'kaliya',
  },
  {
    n: 17,
    title: 'Extinguishing the Forest Fire',
    url: 'https://vedabase.io/en/library/kb/17/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['Kaliya'],
    kind: 'lila',
    synopsis:
      'With Kaliya gone the river runs sweet again, but a forest fire closes on the sleeping villagers and has to be put out.',
    levelId: 'forest-fire',
  },
  {
    n: 18,
    title: 'Killing the Demon Pralambāsura',
    url: 'https://vedabase.io/en/library/kb/18/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['Pralambasura'],
    kind: 'demon',
    synopsis:
      'A demon joins the boys\' carrying game hoping to make off with Krsna, and gets Balarama on his shoulders instead.',
  },
  {
    n: 19,
    title: 'Devouring the Forest Fire',
    url: 'https://vedabase.io/en/library/kb/19/',
    arc: 'Vrindavan',
    place: 'Munja forest',
    figures: ['cowherd boys'],
    kind: 'lila',
    synopsis:
      'The boys follow the cows into the dry Munja thicket, the thicket catches, and the fire is swallowed whole.',
    levelId: 'forest-fire',
  },
  {
    n: 20,
    title: 'Description of Autumn',
    url: 'https://vedabase.io/en/library/kb/20/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: [],
    kind: 'lila',
    synopsis:
      'The rains break and pass, and autumn settles over Vrindavan -- the season the pastimes that follow are all set in.',
  },
  {
    n: 21,
    title: 'The Gopīs Attracted by the Flute',
    url: 'https://vedabase.io/en/library/kb/21/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['gopis'],
    kind: 'lila',
    synopsis:
      'He plays the flute, and cows, birds, rivers and gopis all stop what they were doing; the women of Vraja describe what it does to them.',
    levelId: 'flute-rasa',
  },
  {
    n: 22,
    title: 'Stealing the Garments of the Unmarried Gopī Girls',
    url: 'https://vedabase.io/en/library/kb/22/',
    arc: 'Vrindavan',
    place: 'The Yamuna',
    figures: ['gopis'],
    kind: 'lila',
    synopsis:
      'The young gopis worship Katyayani for a month, and he takes their clothes from the riverbank and makes them come and ask properly.',
  },
  {
    n: 23,
    title: 'Delivering the Wives of the Brāhmaṇas Who Performed Sacrifices',
    url: 'https://vedabase.io/en/library/kb/23/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['brahmanas\' wives'],
    kind: 'lila',
    synopsis:
      'Hungry, the boys are refused food by brahmanas busy with sacrifice; the wives bring it anyway and come out of it the wiser.',
  },
  {
    n: 24,
    title: 'Worshiping Govardhana Hill',
    url: 'https://vedabase.io/en/library/kb/24/',
    arc: 'Vrindavan',
    place: 'Govardhana',
    figures: ['Nanda', 'Indra'],
    kind: 'lila',
    synopsis:
      'He argues the village out of sacrificing to Indra and has them feed the hill and the cows instead.',
    levelId: 'govardhana',
  },
  {
    n: 25,
    title: 'Devastating Rainfall in Vṛndāvana',
    url: 'https://vedabase.io/en/library/kb/25/',
    arc: 'Vrindavan',
    place: 'Govardhana',
    figures: ['Indra'],
    kind: 'lila',
    synopsis:
      'Indra sends a week of storm to punish the slight, and the hill goes up like an umbrella over everyone standing under it.',
    levelId: 'govardhana',
  },
  {
    n: 26,
    title: 'Wonderful Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/26/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['Nanda'],
    kind: 'teaching',
    synopsis:
      'The cowherd men ask Nanda plainly what kind of child this is, and he tells them what Gargamuni once said about him.',
  },
  {
    n: 27,
    title: 'Prayers by Indra, the King of Heaven',
    url: 'https://vedabase.io/en/library/kb/27/',
    arc: 'Vrindavan',
    place: 'Govardhana',
    figures: ['Indra', 'Surabhi'],
    kind: 'prayer',
    synopsis:
      'Indra comes down beaten and apologises, and the mother of the cows has him bathe the boy as king of the cows.',
  },
  {
    n: 28,
    title: 'Releasing Nanda Mahārāja from the Clutches of Varuṇa',
    url: 'https://vedabase.io/en/library/kb/28/',
    arc: 'Vrindavan',
    place: 'The Yamuna',
    figures: ['Varuna', 'Nanda'],
    kind: 'lila',
    synopsis:
      'Nanda bathes at the wrong hour and is taken by Varuna\'s men, and his son goes down after him and brings him back.',
  },
  {
    n: 29,
    title: 'The Rāsa Dance: Introduction',
    url: 'https://vedabase.io/en/library/kb/29/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['gopis'],
    kind: 'lila',
    synopsis:
      'On an autumn full-moon night the flute calls, the gopis leave their houses, and the first thing he does is tell them to go home.',
  },
  {
    n: 30,
    title: 'Kṛṣṇa’s Hiding from the Gopīs',
    url: 'https://vedabase.io/en/library/kb/30/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['gopis', 'Radharani'],
    kind: 'lila',
    synopsis:
      'He disappears in the middle of the dance. The gopis search the forest, question the plants, and act out his pastimes to bear it.',
  },
  {
    n: 31,
    title: 'Songs by the Gopīs',
    url: 'https://vedabase.io/en/library/kb/31/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['gopis'],
    kind: 'prayer',
    synopsis:
      'Unable to find him, they sing -- the songs of the gopis, which are less a search than a complaint made beautiful.',
  },
  {
    n: 32,
    title: 'Kṛṣṇa Returns to the Gopīs',
    url: 'https://vedabase.io/en/library/kb/32/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['gopis'],
    kind: 'lila',
    synopsis:
      'He comes back. They ask him to explain himself, and he does, in terms of what love is actually for.',
  },
  {
    n: 33,
    title: 'Description of the Rāsa Dance',
    url: 'https://vedabase.io/en/library/kb/33/',
    arc: 'Vrindavan',
    place: 'The Yamuna',
    figures: ['gopis'],
    kind: 'lila',
    synopsis:
      'The rasa dance itself: a circle turning on the riverbank, and one night stretched out far enough to hold it.',
    levelId: 'flute-rasa',
  },
  {
    n: 34,
    title: 'Vidyādhara Liberated and the Demon Śaṅkhacūḍa Killed',
    url: 'https://vedabase.io/en/library/kb/34/',
    arc: 'Vrindavan',
    place: 'Ambikavana',
    figures: ['Sankhacuda', 'Vidyadhara'],
    kind: 'demon',
    synopsis:
      'A snake takes Nanda on pilgrimage and is freed of that form; later Sankhacuda tries to carry off the gopis and loses his jewel.',
  },
  {
    n: 35,
    title: 'The Gopīs’ Feelings of Separation',
    url: 'https://vedabase.io/en/library/kb/35/',
    arc: 'Vrindavan',
    place: 'Vrindavan',
    figures: ['gopis'],
    kind: 'lila',
    synopsis:
      'While he is out with the cows the gopis pass the day describing him to each other, which is its own kind of company.',
  },
  {
    n: 36,
    title: 'Kaṁsa Sends Akrūra for Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/36/',
    arc: 'Mathura',
    place: 'Mathura',
    figures: ['Kamsa', 'Akrura', 'Aristasura'],
    kind: 'travel',
    synopsis:
      'A bull-demon is killed in Vraja, and Kamsa, told at last where the boys have been, sends Akrura to fetch them to a rigged festival.',
  },
  {
    n: 37,
    title: 'Killing the Keśī Demon and Vyomāsura',
    url: 'https://vedabase.io/en/library/kb/37/',
    arc: 'Mathura',
    place: 'Vrindavan',
    figures: ['Kesi', 'Vyomasura'],
    kind: 'demon',
    synopsis:
      'A horse-demon charges into Vrindavan, and a cave-dwelling demon steals the boys mid-game; neither of them lasts long.',
  },
  {
    n: 38,
    title: 'Akrūra’s Arrival in Vṛndāvana',
    url: 'https://vedabase.io/en/library/kb/38/',
    arc: 'Mathura',
    place: 'Vrindavan',
    figures: ['Akrura'],
    kind: 'travel',
    synopsis:
      'Akrura rides to Vrindavan overcome by what he is about to see, and is received there as family.',
  },
  {
    n: 39,
    title: 'Akrūra’s Return Journey and His Vision of Viṣṇuloka Within the Yamunā River',
    url: 'https://vedabase.io/en/library/kb/39/',
    arc: 'Mathura',
    place: 'The Yamuna',
    figures: ['Akrura'],
    kind: 'travel',
    synopsis:
      'Carrying the brothers towards Mathura, Akrura stops to bathe and sees them again inside the river.',
  },
  {
    n: 40,
    title: 'Prayers by Akrūra',
    url: 'https://vedabase.io/en/library/kb/40/',
    arc: 'Mathura',
    place: 'The Yamuna',
    figures: ['Akrura'],
    kind: 'prayer',
    synopsis:
      'Standing in the water with the vision in front of him, Akrura prays.',
  },
  {
    n: 41,
    title: 'Kṛṣṇa Enters Mathurā',
    url: 'https://vedabase.io/en/library/kb/41/',
    arc: 'Mathura',
    place: 'Mathura',
    figures: ['Trivakra', 'Sudama'],
    kind: 'lila',
    synopsis:
      'They walk into Mathura, break a laundryman who will not share, straighten a hunchbacked girl, and take garlands from a florist.',
  },
  {
    n: 42,
    title: 'The Breaking of the Bow in the Sacrificial Arena',
    url: 'https://vedabase.io/en/library/kb/42/',
    arc: 'Mathura',
    place: 'Mathura',
    figures: ['Kamsa'],
    kind: 'lila',
    synopsis:
      'In the sacrificial arena the great bow nobody was meant to string is picked up, drawn, and broken across the knee.',
  },
  {
    n: 43,
    title: 'The Killing of the Elephant Kuvalayāpīḍa',
    url: 'https://vedabase.io/en/library/kb/43/',
    arc: 'Mathura',
    place: 'Mathura',
    figures: ['Kuvalayapida'],
    kind: 'battle',
    synopsis:
      'Kamsa posts a mad elephant at the gate of the wrestling arena, and it arrives inside without its driver.',
  },
  {
    n: 44,
    title: 'The Killing of Kaṁsa',
    url: 'https://vedabase.io/en/library/kb/44/',
    arc: 'Mathura',
    place: 'Mathura',
    figures: ['Kamsa', 'Canura', 'Mustika'],
    kind: 'battle',
    synopsis:
      'The wrestlers Canura and Mustika are matched against two boys and lose, and then Kamsa is pulled off his throne and killed.',
  },
  {
    n: 45,
    title: 'Kṛṣṇa Recovers the Son of His Teacher',
    url: 'https://vedabase.io/en/library/kb/45/',
    arc: 'Mathura',
    place: 'Avantipura',
    figures: ['Sandipani Muni', 'Pancajana'],
    kind: 'lila',
    synopsis:
      'Grandparents comforted and Ugrasena crowned, he goes to school -- and repays his teacher by recovering his drowned son.',
  },
  {
    n: 46,
    title: 'Uddhava Visits Vṛndāvana',
    url: 'https://vedabase.io/en/library/kb/46/',
    arc: 'Mathura',
    place: 'Vrindavan',
    figures: ['Uddhava', 'Nanda', 'Yasoda'],
    kind: 'travel',
    synopsis:
      'Uddhava is sent to Vrindavan to carry word, and finds Nanda and Yasoda able to talk about nothing else.',
  },
  {
    n: 47,
    title: 'Delivery of the Message of Kṛṣṇa to the Gopīs',
    url: 'https://vedabase.io/en/library/kb/47/',
    arc: 'Mathura',
    place: 'Vrindavan',
    figures: ['Uddhava', 'gopis'],
    kind: 'teaching',
    synopsis:
      'Uddhava delivers the message to the gopis, hears them out, and leaves convinced he was the one being taught.',
  },
  {
    n: 48,
    title: 'Kṛṣṇa Pleases His Devotees',
    url: 'https://vedabase.io/en/library/kb/48/',
    arc: 'Mathura',
    place: 'Mathura',
    figures: ['Trivakra', 'Akrura'],
    kind: 'lila',
    synopsis:
      'He keeps a promise made to Trivakra, then sends Akrura to Hastinapura to see how the Pandavas are being treated.',
  },
  {
    n: 49,
    title: 'Ill-motivated Dhṛtarāṣṭra',
    url: 'https://vedabase.io/en/library/kb/49/',
    arc: 'Mathura',
    place: 'Hastinapura',
    figures: ['Dhrtarastra', 'Akrura'],
    kind: 'travel',
    synopsis:
      'Akrura finds Dhrtarastra unwilling to cross his own sons, and reports back that the Pandavas are in danger.',
  },
  {
    n: 50,
    title: 'Kṛṣṇa Erects the Dvārakā Fort',
    url: 'https://vedabase.io/en/library/kb/50/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Jarasandha', 'Kalayavana'],
    kind: 'battle',
    synopsis:
      'Jarasandha comes at Mathura seventeen times over, so a fortified island city is raised in the sea and the citizens moved into it.',
  },
  {
    n: 51,
    title: 'The Deliverance of Mucukunda',
    url: 'https://vedabase.io/en/library/kb/51/',
    arc: 'Dvaraka',
    place: 'A mountain cave',
    figures: ['Mucukunda', 'Kalayavana'],
    kind: 'lila',
    synopsis:
      'Kalayavana is led on a long chase into a cave where a king has been asleep for ages, and wakes him the hard way.',
  },
  {
    n: 52,
    title: 'Kṛṣṇa, the Raṇacora',
    url: 'https://vedabase.io/en/library/kb/52/',
    arc: 'Dvaraka',
    place: 'Pravarsana Hill',
    figures: ['Jarasandha', 'Rukmini'],
    kind: 'battle',
    synopsis:
      'He walks off a battlefield on purpose and is mocked for it; meanwhile a letter arrives from a princess in Vidarbha.',
  },
  {
    n: 53,
    title: 'Kṛṣṇa Kidnaps Rukmiṇī',
    url: 'https://vedabase.io/en/library/kb/53/',
    arc: 'Dvaraka',
    place: 'Vidarbha',
    figures: ['Rukmini', 'Sisupala'],
    kind: 'marriage',
    synopsis:
      'Rukmini is hours from being given to Sisupala, and is taken from the temple steps in front of everyone.',
  },
  {
    n: 54,
    title: 'Kṛṣṇa Defeats All the Princes and Takes Rukmiṇī Home to Dvārakā',
    url: 'https://vedabase.io/en/library/kb/54/',
    arc: 'Dvaraka',
    place: 'Vidarbha',
    figures: ['Rukmi', 'Balarama'],
    kind: 'battle',
    synopsis:
      'The assembled princes give chase and are beaten; Rukmi is spared at his sister\'s expense and Rukmini reaches Dvaraka.',
  },
  {
    n: 55,
    title: 'Pradyumna Born to Kṛṣṇa and Rukmiṇī',
    url: 'https://vedabase.io/en/library/kb/55/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Pradyumna', 'Sambara'],
    kind: 'lila',
    synopsis:
      'A son is born, stolen at six days old, raised by the enemy who took him, and comes home having settled the matter himself.',
  },
  {
    n: 56,
    title: 'The Story of the Syamantaka Jewel',
    url: 'https://vedabase.io/en/library/kb/56/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Satrajita', 'Jambavan', 'Jambavati'],
    kind: 'lila',
    synopsis:
      'A famous jewel goes missing and he is blamed for it, so he tracks it to a bear\'s cave and comes out with the jewel and a wife.',
  },
  {
    n: 57,
    title: 'The Killing of Satrājit and Śatadhanvā',
    url: 'https://vedabase.io/en/library/kb/57/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Satadhanva', 'Akrura'],
    kind: 'battle',
    synopsis:
      'Satrajita is murdered in his sleep for the jewel, and the men who arranged it are run down one after another.',
  },
  {
    n: 58,
    title: 'Five Queens Married by Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/58/',
    arc: 'Dvaraka',
    place: 'Indraprastha',
    figures: ['Kalindi', 'Mitravinda', 'Satya', 'Bhadra', 'Laksmana'],
    kind: 'marriage',
    synopsis:
      'Visiting the Pandavas, he meets and marries five more queens, each of them on her own terms.',
  },
  {
    n: 59,
    title: 'The Deliverance of the Demon Bhaumāsura',
    url: 'https://vedabase.io/en/library/kb/59/',
    arc: 'Dvaraka',
    place: 'Pragjyotisa',
    figures: ['Bhaumasura', 'Indra'],
    kind: 'demon',
    synopsis:
      'Bhaumasura has stolen Indra\'s canopy and locked up sixteen thousand princesses; he is killed and every one of them is married.',
  },
  {
    n: 60,
    title: 'Talks Between Kṛṣṇa and Rukmiṇī',
    url: 'https://vedabase.io/en/library/kb/60/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Rukmini'],
    kind: 'teaching',
    synopsis:
      'Alone with Rukmini he teases her about the better matches she turned down, until the joke stops being funny.',
  },
  {
    n: 61,
    title: 'The Genealogy of the Family of Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/61/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Rukmi', 'Balarama'],
    kind: 'teaching',
    synopsis:
      'The family line is recounted, and a rigged dice game insults Balarama and costs Rukmi his life.',
  },
  {
    n: 62,
    title: 'The Meeting of Ūṣā and Aniruddha',
    url: 'https://vedabase.io/en/library/kb/62/',
    arc: 'Dvaraka',
    place: 'Sonitapura',
    figures: ['Usa', 'Aniruddha', 'Banasura'],
    kind: 'lila',
    synopsis:
      'Usa dreams of Aniruddha, has him brought to her room by mystic means, and her father catches him in there.',
  },
  {
    n: 63,
    title: 'Lord Kṛṣṇa Fights with Bāṇāsura',
    url: 'https://vedabase.io/en/library/kb/63/',
    arc: 'Dvaraka',
    place: 'Sonitapura',
    figures: ['Banasura', 'Siva'],
    kind: 'battle',
    synopsis:
      'Banasura\'s thousand arms and Siva\'s protection are both tested at Sonitapura, and Aniruddha goes home married.',
  },
  {
    n: 64,
    title: 'The Story of King Nṛga',
    url: 'https://vedabase.io/en/library/kb/64/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Nrga'],
    kind: 'teaching',
    synopsis:
      'A king who once gave away a cow that was not entirely his to give tells the Yadus what the mistake cost him.',
  },
  {
    n: 65,
    title: 'Lord Balarāma Visits Vṛndāvana',
    url: 'https://vedabase.io/en/library/kb/65/',
    arc: 'Dvaraka',
    place: 'Vrindavan',
    figures: ['Balarama', 'gopis'],
    kind: 'lila',
    synopsis:
      'Balarama goes back to Vrindavan on his own, stays two months, and explains his brother\'s absence as best he can.',
  },
  {
    n: 66,
    title: 'The Deliverance of Pauṇḍraka and the King of Kāśī',
    url: 'https://vedabase.io/en/library/kb/66/',
    arc: 'Dvaraka',
    place: 'Kasi',
    figures: ['Paundraka', 'King of Kasi'],
    kind: 'battle',
    synopsis:
      'Paundraka dresses himself as Krsna and demands the name, and both he and his ally in Kasi are corrected.',
  },
  {
    n: 67,
    title: 'The Deliverance of Dvivida Gorilla',
    url: 'https://vedabase.io/en/library/kb/67/',
    arc: 'Dvaraka',
    place: 'Raivataka',
    figures: ['Dvivida', 'Balarama'],
    kind: 'demon',
    synopsis:
      'An ape-demon wrecks villages up and down the coast and interrupts Balarama\'s company for the last time.',
  },
  {
    n: 68,
    title: 'The Marriage of Sāmba',
    url: 'https://vedabase.io/en/library/kb/68/',
    arc: 'Dvaraka',
    place: 'Hastinapura',
    figures: ['Samba', 'Duryodhana', 'Balarama'],
    kind: 'marriage',
    synopsis:
      'Samba carries off Duryodhana\'s daughter and is captured, and Balarama arrives to negotiate and ends up shaking the city.',
  },
  {
    n: 69,
    title: 'The Great Sage Nārada Visits the Different Homes of Lord Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/69/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Narada'],
    kind: 'lila',
    synopsis:
      'Narada goes house to house through Dvaraka to see how one person manages to be present in every palace at once.',
  },
  {
    n: 70,
    title: 'Lord Kṛṣṇa’s Daily Activities',
    url: 'https://vedabase.io/en/library/kb/70/',
    arc: 'Dvaraka',
    place: 'Dvaraka',
    figures: ['Narada', 'Jarasandha'],
    kind: 'lila',
    synopsis:
      'An ordinary day in Dvaraka from waking to evening, ending with envoys from the kings Jarasandha is holding prisoner.',
  },
  {
    n: 71,
    title: 'Lord Kṛṣṇa in Indraprastha City',
    url: 'https://vedabase.io/en/library/kb/71/',
    arc: 'Kuru',
    place: 'Indraprastha',
    figures: ['Yudhisthira', 'Pandavas'],
    kind: 'travel',
    synopsis:
      'He goes to Indraprastha to help with the Rajasuya sacrifice, and the city empties into the streets to look at him.',
  },
  {
    n: 72,
    title: 'The Liberation of King Jarāsandha',
    url: 'https://vedabase.io/en/library/kb/72/',
    arc: 'Kuru',
    place: 'Girivraja',
    figures: ['Jarasandha', 'Bhima'],
    kind: 'battle',
    synopsis:
      'Jarasandha is challenged to single combat, and Bhima is shown the one way a body like that can be finished.',
  },
  {
    n: 73,
    title: 'Lord Kṛṣṇa Returns to the City of Hastināpura',
    url: 'https://vedabase.io/en/library/kb/73/',
    arc: 'Kuru',
    place: 'Hastinapura',
    figures: ['freed kings'],
    kind: 'travel',
    synopsis:
      'The released kings are put back on their thrones, and he returns to Hastinapura with the Pandavas.',
  },
  {
    n: 74,
    title: 'The Deliverance of Śiśupāla',
    url: 'https://vedabase.io/en/library/kb/74/',
    arc: 'Kuru',
    place: 'Indraprastha',
    figures: ['Sisupala'],
    kind: 'battle',
    synopsis:
      'At the sacrifice Sisupala takes the floor to insult him one time too many.',
  },
  {
    n: 75,
    title: 'Why Duryodhana Felt Insulted at the End of the Rājasūya Sacrifice',
    url: 'https://vedabase.io/en/library/kb/75/',
    arc: 'Kuru',
    place: 'Indraprastha',
    figures: ['Duryodhana', 'Draupadi'],
    kind: 'lila',
    synopsis:
      'The sacrifice ends well for everyone except Duryodhana, who trips in Maya\'s palace and never lets it go.',
  },
  {
    n: 76,
    title: 'The Battle Between Śālva and Members of the Yadu Dynasty',
    url: 'https://vedabase.io/en/library/kb/76/',
    arc: 'Kuru',
    place: 'Dvaraka',
    figures: ['Salva', 'Pradyumna'],
    kind: 'battle',
    synopsis:
      'Salva brings an aerial fortress against Dvaraka, and Pradyumna holds the city for as long as it takes.',
  },
  {
    n: 77,
    title: 'The Deliverance of Śālva',
    url: 'https://vedabase.io/en/library/kb/77/',
    arc: 'Kuru',
    place: 'Dvaraka',
    figures: ['Salva'],
    kind: 'battle',
    synopsis:
      'Salva\'s illusions run out, and shortly after that so does he.',
  },
  {
    n: 78,
    title: 'The Killing of Dantavakra, Vidūratha and Romaharṣaṇa',
    url: 'https://vedabase.io/en/library/kb/78/',
    arc: 'Kuru',
    place: 'Dvaraka',
    figures: ['Dantavakra', 'Viduratha', 'Romaharsana'],
    kind: 'battle',
    synopsis:
      'Sisupala\'s friends come for revenge one at a time, and Balarama settles the last account at Naimisaranya.',
  },
  {
    n: 79,
    title: 'The Liberation of Balvala, and Lord Balarāma’s Touring the Sacred Places',
    url: 'https://vedabase.io/en/library/kb/79/',
    arc: 'Kuru',
    place: 'Holy places',
    figures: ['Balvala', 'Balarama'],
    kind: 'travel',
    synopsis:
      'Balarama rids Naimisaranya of a demon who had been fouling the sacrifices, then tours the sacred places.',
  },
  {
    n: 80,
    title: 'The Meeting of Lord Kṛṣṇa with Sudāmā Brāhmaṇa',
    url: 'https://vedabase.io/en/library/kb/80/',
    arc: 'Kuru',
    place: 'Dvaraka',
    figures: ['Sudama'],
    kind: 'lila',
    synopsis:
      'A poor schoolmate is pushed by his wife into going to ask for help, and then cannot bring himself to ask.',
  },
  {
    n: 81,
    title: 'The Brāhmaṇa Sudāmā Blessed by Lord Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/81/',
    arc: 'Kuru',
    place: 'Sudama\'s home',
    figures: ['Sudama'],
    kind: 'lila',
    synopsis:
      'Sudama goes home with nothing he asked for and finds his house has become a palace.',
  },
  {
    n: 82,
    title: 'Lord Kṛṣṇa and Balarāma Meet the Inhabitants of Vṛndāvana',
    url: 'https://vedabase.io/en/library/kb/82/',
    arc: 'Kuru',
    place: 'Kuruksetra',
    figures: ['Nanda', 'gopis', 'Yasoda'],
    kind: 'lila',
    synopsis:
      'At a gathering for a solar eclipse, Vrindavan and Dvaraka stand in the same field and the old life meets the new one.',
  },
  {
    n: 83,
    title: 'Draupadī Meets the Queens of Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/83/',
    arc: 'Kuru',
    place: 'Kuruksetra',
    figures: ['Draupadi', 'the queens'],
    kind: 'teaching',
    synopsis:
      'Draupadi asks each of the queens how she came to be married, and each of them tells her.',
  },
  {
    n: 84,
    title: 'Sacrificial Ceremonies Performed by Vasudeva',
    url: 'https://vedabase.io/en/library/kb/84/',
    arc: 'Kuru',
    place: 'Kuruksetra',
    figures: ['Vasudeva', 'sages'],
    kind: 'teaching',
    synopsis:
      'Vasudeva asks the assembled sages what a householder is actually supposed to do, and performs the sacrifices they prescribe.',
  },
  {
    n: 85,
    title: 'Spiritual Instruction for Vasudeva, and the Return of the Six Dead Sons of Devakī by Lord Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/85/',
    arc: 'Kuru',
    place: 'Dvaraka',
    figures: ['Vasudeva', 'Devaki'],
    kind: 'teaching',
    synopsis:
      'Vasudeva is instructed by his own sons, and Devaki\'s six killed children are brought back to be seen once.',
  },
  {
    n: 86,
    title: 'The Kidnapping of Subhadrā, and Lord Kṛṣṇa’s Visiting Śrutadeva and Bahulāśva',
    url: 'https://vedabase.io/en/library/kb/86/',
    arc: 'Kuru',
    place: 'Dvaraka',
    figures: ['Subhadra', 'Arjuna', 'Srutadeva', 'Bahulasva'],
    kind: 'marriage',
    synopsis:
      'Arjuna carries off Subhadra with the family\'s quiet approval, and two very different devotees are visited on the same day.',
  },
  {
    n: 87,
    title: 'Prayers by the Personified Vedas',
    url: 'https://vedabase.io/en/library/kb/87/',
    arc: 'Summary',
    place: 'Beyond',
    figures: ['the Vedas', 'Narayana Rsi'],
    kind: 'prayer',
    synopsis:
      'The Vedas, personified, describe the one they were composed about.',
  },
  {
    n: 88,
    title: 'The Deliverance of Lord Śiva',
    url: 'https://vedabase.io/en/library/kb/88/',
    arc: 'Summary',
    place: 'Kailasa',
    figures: ['Vrkasura', 'Siva'],
    kind: 'teaching',
    synopsis:
      'Vrkasura wins a benediction out of Siva and immediately turns it on him, and the fix turns out not to be force.',
  },
  {
    n: 89,
    title: 'The Superexcellent Power of Kṛṣṇa',
    url: 'https://vedabase.io/en/library/kb/89/',
    arc: 'Summary',
    place: 'Dvaraka',
    figures: ['Bhrgu Muni', 'Arjuna'],
    kind: 'teaching',
    synopsis:
      'Bhrgu tests the three chief gods to settle which is greatest, and Arjuna learns his bow is not the reason he wins.',
  },
  {
    n: 90,
    title: 'Summary Description of Lord Kṛṣṇa’s Pastimes',
    url: 'https://vedabase.io/en/library/kb/90/',
    arc: 'Summary',
    place: 'Dvaraka',
    figures: [],
    kind: 'lila',
    synopsis:
      'A closing survey of the pastimes and of daily life in Dvaraka, and of what hearing any of it is for.',
  },
] as const;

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
