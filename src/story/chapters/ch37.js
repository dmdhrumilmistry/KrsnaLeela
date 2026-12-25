// src/story/chapters/ch37.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.37 - The killing of the demons Keśī and Vyoma; Nārada's prayers.
// Read: https://vedabase.io/en/library/sb/10/37/
import { Leela, C, V } from '../leela.js';
import * as gd from '../gd.js';

export const INFO = {
  remembrance: 'We played thieves and shepherds, and one of the thieves was real.',
};

export default class Ch37 extends Leela {
  async play() {
    await this.open_card('A horse runs at the speed of thought toward Vraja - and a game on the hillside goes very wrong.');
    await this.scene('pasture', { time: 'morning', music: 'vraja_day', mood: 'warm' });
    const k = this.actor('krsna', 'meadow+-1,0.2', { face: 1 });
    const b = this.actor('balarama', 'meadow+-2.4,-0.4', { face: 1 });
    const sd = this.actor('sridama', 'meadow+1,1', { face: -1 });
    const st = this.actor('stoka', 'meadow+0.2,1.8', { face: -1 });
    for (let i = 0; i < 4; i++) {
      this.actor(i % 2 === 0 ? 'cow' : 'cow_brown', `herd+${i * 2 - 2},${i % 2 * 2 - 1}`, { state: 'graze' });
    }
    let p = this.me('meadow+-0.4,2.2');
    await this.cam('meadow', 9.0, 0.01);
    await this.narrate('A neigh splits the morning - so loud the birds fall silent. Dust boils up on the horizon.');
    this.music('danger');
    this.mood('crimson');
    this.sfx('whoosh');
    this.shake(0.4);
    const ke = this.actor('kesi', 'path_east', { face: -1, scale: 1.8, name: 'Keśī' });
    this.fx('dust', 'path_east', { amount: 60, radius: 3.0 });
    await this.narrate('It is Keśī, a demon in the shape of a gigantic horse, sent by Kaṁsa. He runs as fast as thought. His hooves tear holes in the ground; his flying mane scatters the clouds and the airplanes of the gods.');
    this.pose(st, 'scared');
    await this.say(st, "Kṛṣṇa! Where's Kṛṣṇa?!", 'cry');
    const c = await this.ask('', 'The horse is coming straight across the meadow!', [
      { text: 'Grab Stoka and pull him behind the kadamba.', aff: { sakha: 2 } },
      { text: 'Stand your ground next to Kṛṣṇa.', prema: 1, aff: { sakha: 1 } },
      { text: "Drive the cows out of the horse's path.", aff: { cows: 2 } },
    ]);
    if (c === 0) {
      await this.walk_all([[p, 'kadamba+0.6,0.6'], [st, 'kadamba+1.2,0.8']], true);
    } else if (c === 2) {
      await this.play_game('herd', { animal: 'calf', count: 2, pen: 'far_left', objective: "Get the calves out of Keśī's path" });
    }
    await this.walk(k, 'meadow+2,0.4');
    await this.say(k, 'Here, horse! Over here! Come on!', 'mischief');
    this.pose(ke, 'charge');
    await this.walk(ke, k.global_position.clone().add(V(2.0, 0, 0)), true);
    await this.narrate('Keśī charges with his mouth gaping wide enough to swallow the sky, and lashes out with his front hooves. Kṛṣṇa slips aside, catches the legs, whirls the huge horse around and around in the air - and flings him a hundred bow-lengths away.');
    this.pose(k, 'throw');
    this.sfx('whoosh');
    this.shake(0.5);
    ke.teleport(this.stage.resolve('far_right'));
    await this.wait(0.6);
    await this.narrate('Keśī lies dazed. Then he rises, eyes rolling, and charges again, jaws wide open.');
    await this.play_game('dodge', { hazard: 'debris', seconds: 7.0, density: 0.5 });
    await this.walk(ke, k.global_position.clone().add(V(1.6, 0, 0)), true);
    this.pose(k, 'fight');
    await this.narrate("This time Kṛṣṇa smiles - and pushes His left arm straight into the horse's mouth, as easily as you'd put a stick into a hole.");
    this.shake(0.6);
    this.sfx('rumble');
    await this.narrate("The horse's teeth break on that arm as if they had bitten red-hot iron. And inside, the arm grows, and grows, until the demon cannot breathe. He thrashes - and then lies still.");
    await this.liberate(ke, k);
    this.mood('warm');
    this.music('victory');
    this.flower_rain(5.0);
    this.pose(k, 'idle');
    await this.narrate('Kṛṣṇa pulls His arm free without a trace of pride, as if He had only lifted a calf over a stream. The gods shower flowers.');

    // Nārada
    await this.say(k, "Take the cows to the shade, everyone. I'll be along.", 'calm');
    this.walk_all([[sd, 'far_left'], [st, 'far_left+1,1'], [b, 'far_left+-1,0.4']]);
    const na = this.actor('narada', 'rock+1,0.6', { face: -1 });
    na.set_alpha(0.0);
    await this.appear(na, 1.0);
    this.sfx('chime');
    await this.narrate("You stay behind to fetch Stoka's lost sandal - and so you see a sage with a vīṇā step out of thin air and fall at Kṛṣṇa's feet. Nārada Muni.");
    await this.say(na, 'Lord of the universe! You live in every heart, as fire lives hidden in wood. You have come down to destroy the demon-kings and protect the good.', 'bliss');
    await this.say(na, 'In two days I will see Cāṇūra and Muṣṭika fall, and the elephant Kuvalayāpīḍa, and Kaṁsa himself. Then Kālayavana, and Mura, and Naraka. You will carry off the pārijāta tree from heaven. You will win princesses by Your valour, in a city by the sea called Dvārakā…', 'bliss');
    await this.say(na, "…and at last You will drive Arjuna's chariot, as Time itself, and lift the burden of the whole earth.", 'calm');
    await this.narrate('Nārada bows, and is gone. You stand very still behind the rock, a little sandal in your hand.');
    const w = await this.ask('', "Names you've never heard. Cities you've never seen. Kṛṣṇa turns and sees you.", [
      { text: '"What\'s Dvārakā?"', aff: { sakha: 1 } },
      { text: '"In two days? What happens in two days?"', prema: 1 },
      { text: "Say nothing. Hold out Stoka's sandal.", aff: { sakha: 1 }, prema: 1 },
    ]);
    await this.walk(k, p.global_position.clone().add(V(1.0, 0, 0.4)));
    this.face(k, p);
    await this.say(k, ['Oh - Nārada says a lot of things. He likes stories. Come on - I know a better game than listening to old sages.', "Nārada likes to see the future. I like to see what's right in front of Me. And right in front of Me is a {sakha} holding a sandal. Come and play!", "You found it! Stoka will love you forever. Come on - let's play before the day gets old."][w], 'smile');
    this.set_flag('heard_narada');

    // Thieves and shepherds
    await this.scene('govardhana', { time: 'afternoon', music: 'vraja_day', mood: 'warm' });
    const k2 = this.actor('krsna', 'foot+-1,1.6', { face: 1 });
    const b2 = this.actor('balarama', 'foot+-2,1', { face: 1 });
    const sd2 = this.actor('sridama', 'foot+1.4,1.2', { face: -1 });
    let st2 = this.actor('stoka', 'foot+2.4,1.8', { face: -1 });
    const sb2 = this.actor('subala', 'foot+3,0.8', { face: -1 });
    const vy = this.actor('sudama', 'right+-3,1', { face: -1, name: 'Boy with a strange smile' });
    vy.set_tint(C(0.9, 0.88, 0.8));
    p = this.me('foot+0.4,2.4');
    await this.cam('foot+0.5,1.4', 9.0, 0.01);
    await this.narrate('On the slopes of Govardhana the boys play a favourite game: some are thieves, some are shepherds, and some are the sheep the thieves try to steal.');
    await this.say(k2, 'Teams! Who wants to be what?', 'happy');
    const role = await this.ask(k2, '{name}, choose!', [
      { text: 'A sheep. Baa!', aff: { sakha: 1 }, reply: 'A very loud sheep. Perfect.', reply_expr: 'laugh' },
      { text: "A shepherd - I'll guard the flock!", aff: { cows: 1 }, reply: 'Good. Keep your eyes open. Thieves are sneaky.', reply_expr: 'mischief' },
      { text: 'A thief!', aff: { forest: 1 }, reply: 'A thief like Me! Ha! Steal as many as you can.', reply_expr: 'mischief' },
    ]);
    this.set_flag('vyoma_role', role);
    await this.narrate("A boy nobody quite remembers joins the thieves. He smiles a lot. He is very good at the game - too good. It is Vyoma, son of the demon Maya, wearing a cowherd's face.");
    if (role === 0) {
      await this.narrate("You crouch with the other 'sheep' in the long grass, baa-ing. The strange boy creeps up behind you.");
      await this.say(vy, 'Gotcha, little sheep. Come along - quietly.', 'mischief');
      await this.narrate('His hand on your arm is cold and much too strong. He carries you off with two others, up the hill, into a cave - and rolls a boulder across the entrance.');
      await this.scene('cave', { time: 'afternoon', music: 'danger', mood: 'storm', ambience: [] });
      const a1 = this.actor('stoka', 'back+-1,0', { face: 1, state: 'sit' });
      const a2 = this.actor('subala', 'back+1,0.4', { face: -1, state: 'sit' });
      p = this.me('center+0,0.6');
      this.pose(p, 'sit');
      await this.cam('center', 5.0, 0.01);
      await this.narrate('It is dark. More boys are pushed in, a few at a time. The boulder grinds shut each time. You can hear the game still going on outside, fainter and fainter.');
      await this.say(a1, "{name}? Is that you? This isn't the game anymore, is it?", 'cry');
      const cc = await this.ask('', 'Stoka is shaking.', [
        { text: '"Kṛṣṇa will come. He always comes."', prema: 2 },
        { text: 'Hold his hand and sing the cow-call softly.', aff: { sakha: 2 } },
        { text: 'Push at the boulder with all your might.', aff: { sakha: 1 } },
      ]);
      if (cc === 2) {
        await this.play_game('tap', { title: 'Push the boulder!', hint: 'Push! Push!', icon: 'keep_stone', taps: 30, seconds: 7.0, sound: 'rumble' });
        await this.narrate("It doesn't move a finger's breadth. Only one hand in the world could move it.");
      }
      if (this.flag('has_flute_from_krsna')) {
        await this.narrate('You take out the little bamboo flute. It squeaks in the dark - and every boy in the cave laughs, just for a moment.');
      }
      await this.narrate('Then - outside - a roar, a crash, a shout. And light pours in as the boulder splits in two.');
      this.sfx('thunder');
      this.flash();
      this.shake(0.6);
      const k3 = this.actor('krsna', 'front+0,0.4', { face: -1 });
      await this.say(k3, 'Out, out, all My little sheep! The real thief is finished.', 'happy');
      await this.narrate('Kṛṣṇa saw through the trick. When Vyoma came back for more, Kṛṣṇa pounced on him like a lion on a wolf. The demon swelled into his huge true form - but in that grip his strength was gone, and Kṛṣṇa threw him down and finished him.');
      await this.walk(p, k3.global_position.clone().add(V(-0.8, 0, -0.2)), true);
      this.pose(k3, 'hug');
      await this.say(k3, 'Were you scared? You were singing in there. I heard you.', 'calm');
    } else {
      await this.narrate('The game goes on. But every time you look, there are fewer sheep. Two gone. Then three more. The strange boy keeps winning.');
      const cnt = await this.play_game('count', { animal: 'calf', total: 5, question: "How many 'sheep' are still left in the meadow?" });
      await this.say(sd2, '{name}… where did everyone GO? There should be twenty of us!', 'worried');
      await this.narrate("Only four or five boys are left. You look at the strange boy - and for an instant you see his shadow on the rock, and it is not a boy's shadow.");
      this.remove(st2);
      await this.play_game('seek', { who: 'stoka', spots: ['hill', 'foot+-4,0', 'left+2,0', 'right+-2,0'], hint_lines: ['The grass is flattened, as if something heavy was dragged.', 'Faint knocking from inside the hill…', 'Behind a boulder - voices!'] });
      st2 = this._found('stoka');
      if (st2) {
        st2.set_alpha(1.0);
        this.cast.stoka = st2;
      } else {
        delete this.cast.stoka;
      }
      await this.say(st2 ? st2 : 'Stoka-kṛṣṇa', "{name}! In here! He's got us in the cave behind this rock!", 'cry');
      await this.walk(p, 'foot+-3,0.2', true);
      await this.say(k2, 'I see him, {name}. Stay behind Me.', 'calm');
      await this.walk(vy, 'foot+1,0.6');
      this.music('danger');
      this.mood('crimson');
      await this.narrate("When Vyoma comes back for more 'sheep', Kṛṣṇa springs on him like a lion on a wolf. The demon swells into his true, mountain-like form - but in Kṛṣṇa's grip all his strength drains away.");
      const vx = vy.global_position;
      this.remove(vy);
      const vd = this.actor('vyomasura', vx, { face: -1, scale: 2.0, state: 'roar' });
      this.pose(k2, 'fight');
      this.shake(0.7);
      this.sfx('thunder');
      await this.liberate(vd, k2);
      this.mood('warm');
      await this.narrate('Kṛṣṇa smashes the boulder at the cave mouth with one blow, and out tumble all the stolen boys, blinking in the sunlight.');
      this.sfx('rumble');
      this.fx('dust', 'hill', { amount: 40 });
      this.walk_all([[st2, 'foot+-1,2'], [sb2, 'foot+0,2.4']]);
    }
    this.music('victory');
    this.flower_rain(4.0);
    await this.scene('govardhana', { time: 'dusk', music: 'vraja_evening', mood: 'gold' });
    const k4 = this.actor('krsna', 'foot+0,1.6', { face: 1 });
    this.actor('sridama', 'foot+1.6,1.2', { face: -1, state: 'cheer' });
    this.actor('stoka', 'foot+2.2,2', { face: -1 });
    p = this.me('foot+1,2.4');
    this.face(k4, p);
    await this.cam('foot+0.6,1.6', 7.5, 0.01);
    await this.narrate('They walk home to Gokula at sunset, the gods singing in the sky and the boys singing louder.');
    await this.quiz(k4, '{name}, tell Me - how do you spot a fake cowherd?', ["He doesn't know the cows' names", "He's too good at stealing", 'His shadow is wrong', 'All of these'], 3, 'All of these! And one more: he never shares his lunch.', 'Ha! All of them, really. And one more: a fake cowherd never shares his lunch.');
    this.remember(this.g("Keśī the horse broke his teeth on Kṛṣṇa's arm. Nārada spoke of cities I'd never heard of. And when we played thieves and shepherds, one of the thieves was real.", "Keśī the horse broke his teeth on Kṛṣṇa's arm. Nārada spoke of cities I'd never heard of. And when the boys played thieves and shepherds, one of the thieves was real."));
    await this.close_card();
  }

  // The figure a seek game left behind (the hider it spawned), if any.
  _found(rig) {
    let best = null;
    for (const c of [...this.stage.actors]) {
      if (gd.is_figure(c) && c.rig_id === rig && !c.is_queued_for_deletion()) {
        best = c;
      }
    }
    return best;
  }
}
