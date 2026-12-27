// Whether to play by touch: the stick, the buttons and the touch wording.
// The CSS query `(pointer: coarse)` alone is not to be trusted: some phones
// and their web views call their main pointer "fine" (a stylus, a keyboard or
// mouse once paired, some makers' builds), and then no touch controls would
// be made at all. So a touch screen without a hovering pointer, or a phone's
// browser, counts from the start; and whatever the device said, the first
// real touch on the screen turns touch play on.

const mq = (q) => typeof matchMedia !== 'undefined' && matchMedia(q).matches;
const nav = typeof navigator !== 'undefined' ? navigator : {};
const points = nav.maxTouchPoints || 0;
const phone = /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent || '');

export const TOUCH = {
  on: mq('(pointer: coarse)') || (points > 0 && (phone || !mq('(hover: hover)'))),
};

/** Elements a touch belongs to, not the game's thumbs: buttons, panels, choices, the dialogue box. */
export const UI_TOUCH = 'button, a, input, select, textarea, label, .btn, .icon-btn, .tb, .chip, .tab, .ch, .role, .choice, '
  + '.dialogue.show, .panel-wrap, .card.show, .gamelayer:not(.world), .kg-btn, .kg-prompt, .kg-pausebtn, .bigmap.show, .credits, .hudbtns, .rotate, .loading, .prompt, .minimap';

/** Did this event land on the game (the picture, or a layer lying over it) rather than on a control? */
export function onGame(target) {
  const el = target && target.closest ? target : target?.parentElement;
  return !el?.closest?.(UI_TOUCH);
}

const waiting = [];
/** Call fn now if touch play is on, else the moment it comes on. */
export function whenTouch(fn) {
  if (TOUCH.on) fn();
  else waiting.push(fn);
}

if (typeof addEventListener !== 'undefined') {
  addEventListener('touchstart', () => {
    if (TOUCH.on) return;
    TOUCH.on = true;
    for (const fn of waiting.splice(0)) {
      try { fn(); } catch (e) { console.warn('touch:', e); }
    }
  }, { capture: true, passive: true });
}
