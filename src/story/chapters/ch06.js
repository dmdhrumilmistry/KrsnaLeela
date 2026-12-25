// src/story/chapters/ch06.js - generated from the Godot story script by tools/gd2js.py, then checked by hand.
// SB 10.6 - The Killing of the Demon Pūtanā.
// Read: https://vedabase.io/en/library/sb/10/6/
import { Leela, C, V } from '../leela.js';

export const INFO = {
  remembrance: "She came to poison Him and He gave her a mother's place. Even her smoke smelled of incense.",
};

export default class Ch06 extends Leela {
  async play() {
    await this.open_card('While Nanda Bābā is away in Mathurā, a dazzling stranger walks into Gokula, and nobody thinks to stop her.');
    await this.scene('pasture', { time: 'afternoon', music: 'story', mood: 'sorrow' });
    let n = this.actor('nanda', 'path_west+3,0.5', { face: 1 });
    await this.cam(n, 6.0, 0.01);
    await this.walk(n, 'center+-3,1');
    await this.say(n, '"Trouble in Gokula," he said. What did Vasudeva mean? O Lord, protect my little son until I get home.', 'worried');
    await this.narrate("Nanda was right to worry. On Kaṁsa's orders, the witch Pūtanā was flying from village to village, and wherever she stopped, little babies did not wake up again.");

    // --- a quiet morning in Gokula
    await this.scene('gokula', { time: 'morning', music: 'vraja_morning', mood: 'warm' });
    const y = this.actor('yasoda', 'door+0.2,0.8', { face: 1 });
    const ro = this.actor('rohini', 'churn', { state: 'churn', face: -1 });
    let kb = this.actor('krsna_baby', 'door+1.2,0.9', { state: 'lie', face: -1 });
    const g1 = this.actor('gopi_a', 'neighbour', { state: 'carry', face: -1 });
    let p = this.me('courtyard+1.8,1.4');
    await this.cam('door', 7.0, 0.01);
    await this.say(y, '{name}, rock Him for me while I fetch water? He fights His sleep like a little warrior.', 'smile');
    if (this.flag('guard_gokula')) {
      await this.think("I promised Nanda Bābā I'd guard Him. This is guarding. Sort of.");
    }
    await this.walk(p, 'door+2,1.2');
    this.face(p, kb);
    const r = await this.play_game('tap', { title: 'Rock the cradle', hint: 'Rock gently and steadily - tap, tap - until the baby sleeps.', icon: 'heart', taps: 16, seconds: 9.0, sound: 'chime' });
    if (r.won) {
      this.pose(kb, 'sleep');
      await this.think("His eyes have closed. He's smiling in His sleep.");
    } else {
      await this.think("He's watching me with one eye open, as if He's the one who decides when to sleep.");
      this.pose(kb, 'sleep');
    }

    // --- the stranger
    this.music('');
    const pu = this.actor('putana', 'path_east', { face: -1 });
    pu.set_glow(true, C(1, 0.85, 0.9));
    await this.cam('courtyard+3,0', 9.0, 1.0);
    this.music('story');
    await this.narrate("Down the village path comes a woman so beautiful that people stop what they're doing to stare: jasmine in her hair, earrings flashing, a smile like honey. The gopīs whisper that she must be the goddess of fortune herself, come to visit the new baby.");
    await this.say(g1, "Look at her! Lakṣmī, come to bless Yaśodā's son!", 'surprised');
    await this.walk(pu, 'courtyard+3,1');
    this.face(pu, p);
    await this.say(pu, "Little one, which is the house of Nanda? I've come such a long way to bless his darling boy.", 'smile');
    const c = await this.ask(pu, '', [
      { text: 'Point to the door. "Right there!"', aff: { gopi: 1 }, reply: 'Sweet child. Thank you.', reply_expr: 'smile' },
      { text: '"Who are you? You\'re not from Vraja."', aff: { elders: 1 }, flag: 'putana_doubt', reply: 'Just a friend of every mother, darling. Every… single… one.', reply_expr: 'smile' },
      { text: 'Run ahead to warn Yaśodā a stranger is coming.', aff: { elders: 1 }, reply: "Run along. I'll be right behind you.", reply_expr: 'smile' },
    ]);
    if (c === 1) {
      await this.think("Her smile is lovely, but her eyes don't smile at all. And her hands are so cold-looking.");
    }
    if (c === 2) {
      await this.walk(p, 'door+2.4,1.4', true);
      await this.say(y, 'A visitor? How lovely! Let her in, let her in!', 'happy');
    }
    await this.walk(pu, 'door+1.8,0.9');
    await this.narrate("Nobody stops her. She walks straight into Nanda's house, to the bed where the baby lies - His great power hidden like fire under ash.");
    this.expr(kb, 'worried');
    await this.narrate('The baby knows exactly who she is. He squeezes His eyes shut, as if afraid.');
    this.pose(pu, 'sit');
    this.pose(kb, 'idle');
    kb.teleport('door+1.4,0.9');
    await this.narrate("She lifts Him onto her lap like someone picking up a sleeping snake, thinking it's a rope. Yaśodā and Rohiṇī watch, charmed. Such a kind lady.");
    await this.think('Something smells wrong. Bitter - like crushed poison-leaves. Why does nobody else notice?');
    const c2 = await this.ask('', 'The lady is lifting the baby to feed Him.', [
      { text: "Tug at Yaśodā's sari.", aff: { elders: 1 } },
      { text: 'Reach out for the baby.', prema: 1 },
      { text: 'Stay quiet. Grown-ups know best.', aff: { gopi: 1 } },
    ]);
    if (c2 === 0) {
      await this.say(y, "Shh, {name}. Don't be rude - she's being so kind.", 'smile');
    } else if (c2 === 1) {
      await this.say(pu, "Ah-ah. Not yet, child. He's mine for now.", 'smile');
    }
    await this.narrate('She was like a sharp sword in a soft velvet sheath. She offered Him her milk - and she had smeared it with a deadly poison.');

    // --- He drinks her life away
    this.music('danger');
    this.mood('crimson');
    await this.wait(0.6);
    this.pose(pu, 'scared');
    this.expr(pu, 'cry');
    await this.narrate('The baby grips her with both little hands - and drinks. He drinks the poison. Then He keeps drinking, and draws out her very life.');
    await this.say(pu, 'Let go! Let me go! LET ME GO!', 'cry');
    this.shake(0.4);
    this.sfx('rumble');
    await this.walk(pu, 'path_east+-3,0.6', true);
    await this.narrate('She runs out screaming, sweating, arms and legs thrashing. Her scream shakes the mountains and the sky; all over Vraja people fall to the ground, thinking thunderbolts are striking.');
    this.pose(g1, 'scared');
    this.pose(p, 'scared');
    this.sfx('thunder');
    this.shake(0.7);
    this.flash(C(0.9, 0.5, 0.4));
    pu.set_glow(false);
    pu.set_tint(C(0.55, 0.45, 0.5), 0.8);
    this.pose(pu, 'lie');
    await pu.grow(4.0, 1.2);
    this.remove(kb);
    kb = this.actor('krsna_baby', 'path_east+-3.4,1.2', { state: 'crawl', face: -1 });
    await this.cam('path_east+-3,0.5', 13.0, 1.5);
    await this.narrate('And she falls - not as a lovely lady, but in her true shape: a monstrous body that flattens the trees for twelve miles around. Teeth like ploughshares. Nostrils like mountain caves. Hair the colour of copper.');
    this.pose(g1, 'idle');
    this.pose(p, 'idle');
    await this.narrate('And right on top of her chest, crawling about as if it were a little hill, perfectly happy and not the least bit afraid - the baby.');
    const lt = this.fx('light', pu.head_position(), { from: pu.head_position(), to: kb.head_position() });
    this.sfx('chime');
    await this.wait(1.2);
    this.stop(lt);
    this.fx('sparkle', kb.head_position(), { amount: 30 });
    this.emote(kb, 'star');
    await this.walk(p, 'path_east+-4.6,1.8', true);
    this.face(p, kb);
    await this.say(kb, 'Ā! Ā-ā!', 'happy');
    await this.ask('', "He giggles and stretches His arms up to you, as if asking: wasn't that fun?", [
      { text: 'Scoop Him up and run to Yaśodā.', aff: { elders: 1 } },
      { text: "Laugh with Him - He's safe!", aff: { sakha: 1 }, prema: 1 },
      { text: 'Shout for the gopīs to come.', aff: { gopi: 1 } },
    ]);
    await this.walk_all([[y, 'path_east+-4,1.4'], [ro, 'path_east+-5,0.8']], true);
    this.remove(kb);
    this.pose(y, 'hold');
    await this.narrate("The gopīs rush in and lift Him off the demon's body, kissing Him and crying all at once.");

    // --- protections
    const nani = this.actor('gopi_elder', 'path_east+-6,1.8', { name: 'Nānī', face: 1 });
    await this.say(nani, "Quick - bring the cows' tails, the cow-dust, the cow-dung! We'll protect Him the old way.", 'worried');
    await this.narrate("The elder gopīs wave cows' tails all around Him. They wash Him, dust Him with earth from the cows' hooves, and mark twelve places on His little body with sacred clay, as tilaka.");
    await this.say(nani, '{name}, steady hands. Help me draw the protecting mark on His forehead.', 'calm');
    const t = await this.play_game('trace', { title: 'The protecting tilaka', hint: 'Trace the mark slowly, the way Nānī shows you.', shape: 'tilak', seconds: 30 });
    if (t.score >= 0.6) {
      await this.say(nani, 'Perfect. Straight as a lotus stem.', 'smile');
      this.affinity('elders', 1);
    }
    await this.say(nani, 'May Aja guard His feet, Yajña His thighs, Keśava His heart, Viṣṇu His arms, Urukrama His face - and may the Lord guard Him in front, behind, sleeping, waking, sitting and running!', 'bliss');
    await this.narrate('The old gopīs are praying to the Lord to protect… the Lord. He listens to it all very seriously. Then Yaśodā feeds Him and lays Him down to sleep.');

    // --- Nanda comes home
    await this.scene('gokula', { time: 'dusk', music: 'story', mood: 'warm' });
    n = this.actor('nanda', 'path_east', { face: -1 });
    const upa = this.actor('gopa_elder', 'path_east+1.2,0.6', { name: 'Upananda', face: -1 });
    const body = this.actor('putana', 'path_east+-3,0.6', { state: 'lie', scale: 4.0 });
    body.set_tint(C(0.55, 0.45, 0.5));
    p = this.me('path_east+-6,1.8', { face: 1 });
    await this.cam('path_east+-3,0.5', 13.0, 0.01);
    await this.say(n, 'What… what is this?! Is everyone safe? My son?', 'surprised');
    await this.say(upa, 'Safe, brother. Safe and sleeping. This came for Him - and He finished it.', 'calm');
    await this.say(n, 'Vasudeva knew. He saw it coming all the way from Mathurā. He must be a great seer.', 'surprised');
    if (this.flag('guard_gokula')) {
      const c3 = await this.ask(n, '{name}! Were you guarding Gokula, as you promised?', [
        { text: 'I tried, Bābā. But I think He was guarding us.', prema: 1, reply: '…Ha. Maybe so, child. Maybe so.', reply_expr: 'bliss' },
        { text: 'I rocked His cradle! That counts.', aff: { elders: 1 }, reply: 'That counts most of all.', reply_expr: 'happy' },
      ]);
    }
    await this.narrate('The men cut the huge body to pieces with axes, cover it with wood, and burn it far from the houses.');
    const fire = this.fx('fire', body, { amount: 40 });
    this.fx('smoke', body.global_position.clone().add(V(0, 1.5, 0)), { duration: 6.0 });
    await this.vanish(body, 2.0);
    this.stop(fire);
    const c4 = await this.ask('', 'The smoke drifts over the village. You sniff - and blink in surprise.', [
      { text: 'It smells like temple incense!', prema: 1 },
      { text: 'It smells like sandalwood.', aff: { forest: 1 } },
      { text: 'It smells… sweet? How?', aff: { elders: 1 } },
    ]);
    await this.say(upa, 'Like aguru incense. She came to kill Him - but she offered Him milk, like a mother. Even that much, offered to Him, made her pure.', 'calm');
    await this.narrate('Pūtanā wanted to kill the Lord, yet He gave her the place of a mother. Then what will He give to those who love Him truly, like Yaśodā, like the cows, like the gopīs?');
    const kb2 = this.actor('krsna_baby', 'door+1,0.8', { state: 'lie' });
    await this.walk(n, 'door+1.8,1');
    this.pose(n, 'hold');
    this.remove(kb2);
    await this.narrate('People from far villages come, following the sweet smell, and hear the story and bless the child. Nanda takes his son onto his lap and smells His head again and again, as if He had come back from death.');
    this.set_flag('putana_seen');
    this.remember("She came to poison Him and He gave her a mother's place. Even her smoke smelled of incense.");
    await this.close_card();
  }
}
