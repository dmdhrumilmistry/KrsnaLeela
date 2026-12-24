// Chapter 1-2 vertical slice quest loop:
// 1. Gather the 3 wandering calves in Vrndavana using the flute (F) and lead
//    them back inside Gokula's cow pen.
// 2. Follow the golden rings up Govardhana Hill to the lotus shrine.

import { SHRINE } from '../world/layout.js';

export class QuestTracker {
  constructor() {
    this.stage = 0; // 0 = gather calves, 1 = climb Govardhana, 2 = complete
    this.ringsDone = 0;
    this.dialogue = '';
    this.dialogueTimer = 0;
    this.say('Dawn breaks over Gokula. Three calves have wandered toward the Kadamba grove - press F to call them with your flute.', 8.5);
  }

  say(text, duration = 6.0) {
    this.dialogue = text;
    this.dialogueTimer = duration;
  }

  objectiveText(calves, totalRings) {
    if (this.stage === 0) {
      const home = calves.filter((c) => c.mode === 'home').length;
      const following = calves.filter((c) => c.mode === 'follow').length;
      return `Gather calves in the cow pen (${home}/3 home, ${following} following) - Press F near them`;
    }
    if (this.stage === 1) {
      return `Ascend Govardhana Hill through the golden rings (${this.ringsDone}/${totalRings})`;
    }
    return 'All quests complete - Explore Vraja freely (T: time of day, F: flute)';
  }

  update(dt, playerPos, calves, questRings, audio) {
    if (this.dialogueTimer > 0) {
      this.dialogueTimer = Math.max(0, this.dialogueTimer - dt);
    }

    if (this.stage === 0) {
      const homeCount = calves.filter((c) => c.mode === 'home').length;
      if (homeCount >= calves.length) {
        this.stage = 1;
        audio?.playQuestChime();
        this.say('All three calves are safe in Gokula. Now follow the golden rings up Govardhana Hill to the lotus shrine.', 8.5);
      }
    } else if (this.stage === 1) {
      for (const r of questRings) {
        if (r.done) continue;
        const d = Math.hypot(playerPos.x - r.x, playerPos.z - r.z);
        if (d < 4.2 && Math.abs(playerPos.y + 1.0 - r.y) < 5.5) {
          r.done = true;
          r.mesh.visible = false;
          this.ringsDone++;
          audio?.playCowbell();
        }
      }
      const dShrine = Math.hypot(playerPos.x - SHRINE.x, playerPos.z - SHRINE.z);
      if (this.ringsDone >= questRings.length || dShrine < 5.5) {
        for (const r of questRings) {
          r.done = true;
          r.mesh.visible = false;
        }
        this.ringsDone = questRings.length;
        this.stage = 2;
        audio?.playQuestChime();
        this.say('Govardhana shrine awakened. Peaceful bells echo across Vraja - explore the river, grove, and hills at any hour (T).', 10.0);
      }
    }
  }
}
