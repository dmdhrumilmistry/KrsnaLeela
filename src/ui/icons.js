// Small drawn icons for the interface: bonds, things carried, emotes and
// markers. Inline SVG, so they are crisp at any size and need no font.

const S = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  prema: S('<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.6 4.5c2.2 0 3.6 1.3 5.4 3.4 1.8-2.1 3.2-3.4 5.4-3.4 3.6 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21z" fill="#ff6f91" stroke="#ffd2dc" stroke-width="1"/>'),
  love: S('<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.6 4.5c2.2 0 3.6 1.3 5.4 3.4 1.8-2.1 3.2-3.4 5.4-3.4 3.6 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21z" fill="#ff6f91" stroke="#fff" stroke-width="1"/>'),
  sakha: S('<rect x="2" y="10.5" width="20" height="3" rx="1.5" fill="#d9a35b" stroke="#6b3a12" stroke-width=".8"/><circle cx="8" cy="12" r=".9" fill="#4a2508"/><circle cx="11" cy="12" r=".9" fill="#4a2508"/><circle cx="14" cy="12" r=".9" fill="#4a2508"/><circle cx="17" cy="12" r=".9" fill="#4a2508"/><path d="M19 9c1.5-3 3.5-3 3.5-3" stroke="#3aa0ff" stroke-width="1.6" fill="none"/>'),
  gopi: S('<path d="M12 3c2 3 2 7 0 10-2-3-2-7 0-10z" fill="#ff9ec4"/><path d="M12 13c-3-1-6-4-6.5-7 3 0 6 3 6.5 7z" fill="#ff7fb0"/><path d="M12 13c3-1 6-4 6.5-7-3 0-6 3-6.5 7z" fill="#ff7fb0"/><path d="M4 14c3 0 6 1 8 3 2-2 5-3 8-3-2 4-5 6-8 6s-6-2-8-6z" fill="#ffb7d4"/>'),
  elders: S('<path d="M4 15h16c-1 4-4 5-8 5s-7-1-8-5z" fill="#c8702a" stroke="#6b3412" stroke-width=".8"/><path d="M12 4c2 3 3 5 3 7a3 3 0 0 1-6 0c0-2 1-4 3-7z" fill="#ffcf4a"/><path d="M12 8c1 1.5 1.4 2.5 1.4 3.4a1.4 1.4 0 0 1-2.8 0c0-.9.4-1.9 1.4-3.4z" fill="#fff4c0"/>'),
  cows: S('<path d="M7 6h10l2 9a7 7 0 0 1-14 0z" fill="#e0b44a" stroke="#7a5212" stroke-width="1"/><rect x="10.5" y="2.5" width="3" height="4" rx="1" fill="#7a5212"/><circle cx="12" cy="19.5" r="2" fill="#7a5212"/>'),
  forest: S('<path d="M12 2c6 4 8 10 3 16-1 1-2 1.5-3 1.5S10 19 9 18C4 12 6 6 12 2z" fill="#5cbf5a" stroke="#1f6b22" stroke-width=".8"/><path d="M12 6v16" stroke="#1f6b22" stroke-width="1.2"/>'),
  butter: S('<path d="M5 10h14l-1.4 9.5a2 2 0 0 1-2 1.5H8.4a2 2 0 0 1-2-1.5z" fill="#b8622a" stroke="#5e2a0e" stroke-width=".8"/><path d="M4 10c0-2 3.5-3 8-3s8 1 8 3" fill="#fff3c0" stroke="#e8c86a" stroke-width=".8"/><ellipse cx="12" cy="7" rx="4" ry="2.4" fill="#fff8d8"/>'),
  flower: S('<g fill="#ffb02e"><circle cx="12" cy="6" r="3.4"/><circle cx="17.7" cy="10.2" r="3.4"/><circle cx="15.5" cy="17" r="3.4"/><circle cx="8.5" cy="17" r="3.4"/><circle cx="6.3" cy="10.2" r="3.4"/></g><circle cx="12" cy="12" r="2.8" fill="#d9442a"/>'),
  gunja: S('<ellipse cx="9" cy="13" rx="5" ry="4" fill="#d6202a"/><path d="M4.5 12c0-1.5 1-3 2.5-3.5-.3 1.6.5 3 .8 3.5z" fill="#111"/><ellipse cx="16.5" cy="11" rx="4.2" ry="3.4" fill="#e0262e"/><path d="M12.6 10c.2-1.3 1.2-2.4 2.4-2.7-.2 1.4.3 2.5.6 2.9z" fill="#111"/>'),
  book: S('<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z" fill="#f4e2bc" stroke="#7a4a1a" stroke-width="1"/><path d="M12 6v14" stroke="#7a4a1a" stroke-width="1"/>'),
  talk: S('<path d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" fill="#fff4dc" stroke="#7a4a1a" stroke-width="1"/><circle cx="8" cy="10.5" r="1.2" fill="#7a4a1a"/><circle cx="12" cy="10.5" r="1.2" fill="#7a4a1a"/><circle cx="16" cy="10.5" r="1.2" fill="#7a4a1a"/>'),
  hand: S('<path d="M8 21c-2-2-4-5-4-8l1-1 3 2V5a1.3 1.3 0 0 1 2.6 0v6-8a1.3 1.3 0 0 1 2.6 0v8-7a1.3 1.3 0 0 1 2.6 0v7-5a1.3 1.3 0 0 1 2.6 0v9c0 4-2 7-4 7z" fill="#ffe2b8" stroke="#7a4a1a" stroke-width="1"/>'),
  star: S('<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill="#ffd34a" stroke="#fff4c0" stroke-width="1"/>'),
  music: S('<path d="M9 18V6l11-2v12" stroke="#bfe3ff" stroke-width="2" fill="none"/><circle cx="6.5" cy="18" r="2.6" fill="#bfe3ff"/><circle cx="17.5" cy="16" r="2.6" fill="#bfe3ff"/>'),
  sad: S('<path d="M12 3c3 5 5 8 5 11a5 5 0 0 1-10 0c0-3 2-6 5-11z" fill="#8fc8ff" stroke="#e8f4ff" stroke-width="1"/>'),
  '!': S('<circle cx="12" cy="12" r="10" fill="#ffcf4a" stroke="#7a4a1a" stroke-width="1"/><rect x="10.6" y="5" width="2.8" height="9" rx="1.4" fill="#3a200a"/><circle cx="12" cy="17.5" r="1.7" fill="#3a200a"/>'),
  '?': S('<circle cx="12" cy="12" r="10" fill="#9fd4ff" stroke="#1a3a5a" stroke-width="1"/><path d="M8.6 9a3.4 3.4 0 1 1 4.6 3.2c-.9.4-1.2.9-1.2 2v.6" stroke="#0e2238" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="12" cy="18" r="1.5" fill="#0e2238"/>'),
  feather: S('<path d="M5 21C8 13 13 6 20 3c-1 7-6 13-13 16z" fill="#1aa0a0"/><circle cx="15" cy="9" r="2.6" fill="#1a3aa0"/><circle cx="15" cy="9" r="1.2" fill="#ffd34a"/>'),
  eye: S('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="#fff4dc" stroke="#7a4a1a" stroke-width="1"/><circle cx="12" cy="12" r="3.4" fill="#3a200a"/>'),
  go: S('<path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z" fill="#ffcf4a" stroke="#7a4a1a" stroke-width="1"/><circle cx="12" cy="9" r="2.6" fill="#7a4a1a"/>'),
  jump: S('<path d="M12 3l7 8h-4v9H9v-9H5z" fill="#fff4dc" stroke="#7a4a1a" stroke-width="1"/>'),
  run: S('<path d="M13 4a2 2 0 1 1 0 .1zM8 21l2.5-6 2.5 2v4M10.5 15l1-5-3 1-2 3M11.5 10l3 3 3-1" stroke="#fff4dc" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  pause: S('<rect x="6" y="5" width="4" height="14" rx="1" fill="#fff4dc"/><rect x="14" y="5" width="4" height="14" rx="1" fill="#fff4dc"/>'),
  map: S('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#f4e2bc" stroke="#7a4a1a" stroke-width="1"/><path d="M9 4v14M15 6v14" stroke="#7a4a1a" stroke-width="1"/>'),
  lotus: S('<path d="M12 4c2 3 2 7 0 10-2-3-2-7 0-10z" fill="#ffd0e4"/><path d="M12 14c-3-1-6-4-6.5-7 3 0 6 3 6.5 7zM12 14c3-1 6-4 6.5-7-3 0-6 3-6.5 7z" fill="#ffa8cc"/><path d="M3 15c3 0 6 1 9 3 3-2 6-3 9-3-2 3-5 5-9 5s-7-2-9-5z" fill="#ff86b8"/>'),
};

export const icon = (name) => ICONS[name] ?? ICONS.star;
