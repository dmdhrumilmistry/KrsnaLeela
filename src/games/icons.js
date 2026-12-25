// Krsna Leela - painted inline SVG icons for the minigames.
// Every icon is a <symbol> in one hidden sprite added to <body> once, so the
// gradients are defined a single time and any number of copies can come and go.
// icon(name) returns markup: <svg class="kg-ico"><use href="#kgi-NAME"/></svg>
// Names follow the old Godot icon set (item_*, keep_*, aff_*, plain names);
// prefixes are optional and unknown names fall back to a star.

const O = '#3a2418';            // outline ink
const SW = 3.6;                 // outline width
const st = (w = SW) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const hl = (d, w = 4, o = 0.45) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;

const DEFS = `
<linearGradient id="kg-clay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e59a62"/><stop offset=".55" stop-color="#c0643a"/><stop offset="1" stop-color="#8a3e22"/></linearGradient>
<linearGradient id="kg-clayd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a4a2a"/><stop offset="1" stop-color="#6e2e18"/></linearGradient>
<radialGradient id="kg-butter" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fffbe2"/><stop offset=".6" stop-color="#fbe9a0"/><stop offset="1" stop-color="#e8c25a"/></radialGradient>
<linearGradient id="kg-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".45" stop-color="#f3c04e"/><stop offset="1" stop-color="#a8681a"/></linearGradient>
<linearGradient id="kg-goldh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b37520"/><stop offset=".5" stop-color="#ffe79a"/><stop offset="1" stop-color="#b37520"/></linearGradient>
<linearGradient id="kg-petal" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff2f6"/><stop offset=".5" stop-color="#fbb3cc"/><stop offset="1" stop-color="#e45a8c"/></linearGradient>
<linearGradient id="kg-petal2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe4ee"/><stop offset="1" stop-color="#f58bb0"/></linearGradient>
<linearGradient id="kg-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ad46e"/><stop offset="1" stop-color="#2f7a3a"/></linearGradient>
<radialGradient id="kg-pad" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#7cc46a"/><stop offset="1" stop-color="#2c6b34"/></radialGradient>
<radialGradient id="kg-mari" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#ffe066"/><stop offset=".6" stop-color="#ffb21e"/><stop offset="1" stop-color="#ef7a10"/></radialGradient>
<radialGradient id="kg-mari2" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#ffcf4a"/><stop offset="1" stop-color="#e05a0c"/></radialGradient>
<radialGradient id="kg-red" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9a7a"/><stop offset=".5" stop-color="#e3301c"/><stop offset="1" stop-color="#951410"/></radialGradient>
<linearGradient id="kg-bamboo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3a0"/><stop offset=".5" stop-color="#e2b25a"/><stop offset="1" stop-color="#a8742a"/></linearGradient>
<linearGradient id="kg-ivory" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#f1e4cc"/><stop offset="1" stop-color="#cdb48e"/></linearGradient>
<linearGradient id="kg-stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9bfae"/><stop offset=".6" stop-color="#8f8576"/><stop offset="1" stop-color="#5e564c"/></linearGradient>
<linearGradient id="kg-gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb0c0"/><stop offset=".5" stop-color="#e0244a"/><stop offset="1" stop-color="#7a0a24"/></linearGradient>
<linearGradient id="kg-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8f2ff"/><stop offset="1" stop-color="#3a7ad8"/></linearGradient>
<linearGradient id="kg-teal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fd6c4"/><stop offset="1" stop-color="#16706a"/></linearGradient>
<radialGradient id="kg-flame" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd860"/><stop offset=".75" stop-color="#ff8a20"/><stop offset="1" stop-color="#e8401a"/></radialGradient>
<radialGradient id="kg-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffb030" stop-opacity="0"/></radialGradient>
<linearGradient id="kg-silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfe0f0"/><stop offset="1" stop-color="#8aa4c0"/></linearGradient>
<linearGradient id="kg-saffron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc25a"/><stop offset="1" stop-color="#e2641c"/></linearGradient>
<linearGradient id="kg-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5226"/><stop offset=".5" stop-color="#c98a4a"/><stop offset="1" stop-color="#7a4520"/></linearGradient>
<linearGradient id="kg-horn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2a22"/><stop offset=".6" stop-color="#7a5a44"/><stop offset="1" stop-color="#e8d4b0"/></linearGradient>
<radialGradient id="kg-sweet" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".6" stop-color="#f6b23a"/><stop offset="1" stop-color="#c0701a"/></radialGradient>
<linearGradient id="kg-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6cfa0"/><stop offset="1" stop-color="#d0925a"/></linearGradient>
<linearGradient id="kg-cow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#efe2cc"/><stop offset="1" stop-color="#cdb898"/></linearGradient>
<linearGradient id="kg-rope" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efd29a"/><stop offset="1" stop-color="#b0803e"/></linearGradient>
<radialGradient id="kg-kad" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffe680"/><stop offset=".6" stop-color="#ffb428"/><stop offset="1" stop-color="#d9701a"/></radialGradient>
<radialGradient id="kg-moon" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#e6cf8e"/></radialGradient>
<linearGradient id="kg-plum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a8a"/><stop offset="1" stop-color="#3a1e4a"/></linearGradient>
`;

// Each entry: inner SVG for a 128x128 view.
const I = {};

I.butter = `
<ellipse cx="64" cy="116" rx="36" ry="6" fill="#000" opacity=".18"/>
<path d="M40 62c-8 6-16 18-15 30 1 14 10 22 39 22s38-8 39-22c1-12-7-24-15-30z" fill="url(#kg-clay)" ${st()}/>
<path d="M32 88c10 5 21 7 32 7s22-2 32-7" fill="none" stroke="#f3c04e" stroke-width="4"/>
<g fill="#fff3c8"><circle cx="40" cy="96" r="2"/><circle cx="52" cy="99" r="2"/><circle cx="64" cy="100" r="2"/><circle cx="76" cy="99" r="2"/><circle cx="88" cy="96" r="2"/></g>
${hl('M36 78c-3 6-4 12-3 18', 4, .4)}
<ellipse cx="64" cy="62" rx="27" ry="7" fill="url(#kg-clayd)" ${st()}/>
<path d="M37 61c-3-9 4-20 12-25 8-5 20-6 30-1 9 5 16 15 13 25-4 7-17 9-28 9s-23-2-27-8z" fill="url(#kg-butter)" ${st()}/>
<path d="M90 63c4 6 5 13 1 18-3-5-4-10-3-16z" fill="url(#kg-butter)" ${st(2.6)}/>
${hl('M50 42c6-5 14-7 22-4', 4, .8)}
<path d="M56 50c5-3 12-3 17 0" fill="none" stroke="#e5bd56" stroke-width="3" stroke-linecap="round"/>`;

I.pot = `
<ellipse cx="64" cy="118" rx="38" ry="6" fill="#000" opacity=".18"/>
<path d="M44 34c-2 8-20 24-22 44-2 22 14 36 42 36s44-14 42-36c-2-20-20-36-22-44z" fill="url(#kg-clay)" ${st()}/>
<path d="M24 72c12 7 26 10 40 10s28-3 40-10" fill="none" stroke="#f3c04e" stroke-width="5"/>
<path d="M26 82c12 6 25 9 38 9s26-3 38-9" fill="none" stroke="#7a2e16" stroke-width="2.5" opacity=".6"/>
<g fill="#fff0c8"><circle cx="36" cy="80" r="2.2"/><circle cx="50" cy="85" r="2.2"/><circle cx="64" cy="86" r="2.2"/><circle cx="78" cy="85" r="2.2"/><circle cx="92" cy="80" r="2.2"/></g>
${hl('M34 60c-5 8-7 16-6 26', 5, .35)}
<path d="M38 24c4-4 14-6 26-6s22 2 26 6c4 4-2 10-26 10s-30-6-26-10z" fill="url(#kg-clay)" ${st()}/>
<ellipse cx="64" cy="24" rx="20" ry="4.5" fill="#5a2412"/>`;

I.flower = `
<g transform="translate(64 64)">
${Array.from({ length: 14 }, (_, i) => `<ellipse rx="11" ry="27" transform="rotate(${i * 360 / 14}) translate(0 -22)" fill="url(#kg-mari2)" ${st(2.8)}/>`).join('')}
${Array.from({ length: 12 }, (_, i) => `<ellipse rx="9" ry="19" transform="rotate(${i * 30 + 15}) translate(0 -15)" fill="url(#kg-mari)" ${st(2.4)}/>`).join('')}
<circle r="15" fill="url(#kg-mari)" ${st(2.8)}/>
<g fill="#c85a0a" opacity=".7"><circle cx="-5" cy="-4" r="2.2"/><circle cx="5" cy="-5" r="2.2"/><circle cx="0" cy="4" r="2.2"/><circle cx="7" cy="4" r="1.8"/><circle cx="-7" cy="5" r="1.8"/></g>
<circle cx="-5" cy="-7" r="4" fill="#fff6c0" opacity=".7"/>
</g>`;

I.gunja = `
<path d="M24 30c18 4 34 14 40 30" fill="none" stroke="#6a4a2a" stroke-width="4" stroke-linecap="round"/>
<path d="M30 30c-10-8-22-4-24 4 10 4 18 2 24-4z" fill="url(#kg-leaf)" ${st(2.6)}/>
<path d="M40 36c0-12 10-18 18-16-2 10-8 15-18 16z" fill="url(#kg-leaf)" ${st(2.6)}/>
${[[52, 74], [76, 68], [64, 94], [88, 90], [40, 98], [74, 110], [98, 70]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="13" ry="11" fill="url(#kg-red)" ${st(3)}/><path d="M-12 -3c-2-6 3-10 7-9 0 5-3 8-7 9z" fill="#1a0e0a"/><circle cx="3" cy="-4" r="3" fill="#fff" opacity=".7"/></g>`).join('')}`;

I.lotus = `
<ellipse cx="64" cy="104" rx="50" ry="14" fill="url(#kg-pad)" ${st()}/>
<path d="M64 104l30-10" stroke="#1f5a28" stroke-width="2.5" opacity=".6"/>
<path d="M64 96c-22 2-40-8-46-22 16-4 32 2 46 22z" fill="url(#kg-petal2)" ${st()}/>
<path d="M64 96c22 2 40-8 46-22-16-4-32 2-46 22z" fill="url(#kg-petal2)" ${st()}/>
<path d="M64 96c-18-4-30-24-28-46 18 8 28 26 28 46z" fill="url(#kg-petal)" ${st()}/>
<path d="M64 96c18-4 30-24 28-46-18 8-28 26-28 46z" fill="url(#kg-petal)" ${st()}/>
<path d="M64 98c-12-12-14-40 0-62 14 22 12 50 0 62z" fill="url(#kg-petal)" ${st()}/>
${hl('M60 50c-3 10-3 22 0 32', 3.5, .7)}
<path d="M54 92c4-4 6-6 10-6s6 2 10 6" fill="#ffd24a" ${st(2.4)}/>`;

I.feather = `
<path d="M28 118C44 92 58 70 74 46" fill="none" stroke="#e8d8b0" stroke-width="4" stroke-linecap="round"/>
<path d="M74 46C48 66 34 92 30 112M74 46c20-6 32 10 28 28M74 46c-8 22-24 44-40 64" fill="none" stroke="#3f9a5a" stroke-width="2" opacity=".8"/>
<path d="M60 18c22-8 46 4 46 26 0 24-24 36-44 32C42 72 34 52 40 36c4-10 12-16 20-18z" fill="url(#kg-teal)" ${st()}/>
${Array.from({ length: 9 }, (_, i) => { const a = -2.2 + i * 0.42; return `<path d="M72 48l${Math.cos(a) * 44} ${Math.sin(a) * 44}" stroke="#a6e07a" stroke-width="1.6" opacity=".55"/>`; }).join('')}
<ellipse cx="72" cy="46" rx="22" ry="20" fill="#e6b83a" ${st(2.4)}/>
<ellipse cx="72" cy="47" rx="16" ry="14.5" fill="#2a9a7a"/>
<ellipse cx="71" cy="48" rx="10.5" ry="10" fill="#1a3f9a"/>
<ellipse cx="70" cy="50" rx="6" ry="6.5" fill="#0c1a4a"/>
<circle cx="66" cy="42" r="3" fill="#fff" opacity=".6"/>`;

I.flute = `
<g transform="rotate(-32 64 64)">
<rect x="6" y="56" width="116" height="16" rx="8" fill="url(#kg-bamboo)" ${st()}/>
<path d="M28 56v16M92 56v16" stroke="#a8742a" stroke-width="3"/>
${[40, 52, 64, 76].map(x => `<ellipse cx="${x}" cy="64" rx="3.4" ry="3" fill="#3a2418"/>`).join('')}
<ellipse cx="110" cy="64" rx="3" ry="2.6" fill="#3a2418"/>
${hl('M12 60h100', 2.5, .6)}
<path d="M18 72c-2 10-6 18-10 24M22 72c0 12-2 22-4 30" fill="none" stroke="#d9442a" stroke-width="4" stroke-linecap="round"/>
<circle cx="20" cy="74" r="5" fill="#f3c04e" ${st(2.2)}/>
</g>`;

I.conch = `
<path d="M30 92c-12-24 4-58 34-66 28-8 48 10 46 30-2 22-20 34-36 46-10 8-20 14-30 12-6-2-10-12-14-22z" fill="url(#kg-ivory)" ${st()}/>
<path d="M44 104c-18-4-26-18-20-30" fill="none" stroke="${O}" stroke-width="${SW}" stroke-linecap="round"/>
<path d="M96 40c-12-6-30-2-38 10-8 12-4 28 8 30 12 2 18-10 12-18-5-6-14-3-13 3" fill="none" stroke="#b08a5a" stroke-width="4" stroke-linecap="round"/>
<path d="M58 30c10 2 30 0 40 8M44 46c12-2 18 8 30 6" fill="none" stroke="#d8c09a" stroke-width="3" stroke-linecap="round"/>
<path d="M40 102c4 8 8 14 14 16 6 1 10-6 6-12" fill="url(#kg-ivory)" ${st(3)}/>
${hl('M42 50c-6 10-8 22-6 32', 4, .8)}
<path d="M82 76c6 4 14 4 20-2" fill="none" stroke="#e8a0a0" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;

I.bell = `
<path d="M64 8v10" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
<circle cx="64" cy="14" r="7" fill="none" ${st()}/>
<path d="M64 22c-22 0-30 20-30 44 0 14-6 22-14 28 0 6 20 10 44 10s44-4 44-10c-8-6-14-14-14-28 0-24-8-44-30-44z" fill="url(#kg-gold)" ${st()}/>
<path d="M24 92c10 4 24 6 40 6s30-2 40-6" fill="none" stroke="#a8681a" stroke-width="3"/>
<path d="M36 60c8 3 18 4 28 4s20-1 28-4" fill="none" stroke="#b37520" stroke-width="3"/>
${hl('M46 36c-4 8-6 18-6 30', 5, .55)}
<circle cx="64" cy="110" r="9" fill="url(#kg-gold)" ${st()}/>`;

I.ball = `
<circle cx="64" cy="66" r="44" fill="#f3c04e" ${st()}/>
<path d="M64 22c-18 14-18 74 0 88M64 22c18 14 18 74 0 88" fill="none" stroke="${O}" stroke-width="3"/>
<path d="M30 40c20 10 48 10 68 0M24 80c24 10 56 10 80 0" fill="none" stroke="${O}" stroke-width="3"/>
<path d="M64 22c-18 14-18 74 0 88-26-2-42-22-42-44s16-42 42-44z" fill="#d9442a" opacity=".85"/>
<path d="M86 30c10 8 16 20 16 36" fill="none" stroke="#3f9a5a" stroke-width="10" opacity=".7"/>
<circle cx="64" cy="66" r="44" fill="none" ${st()}/>
${hl('M40 38c-6 6-10 14-10 22', 6, .55)}`;

I.horn = `
<path d="M18 92c16 10 40 12 62 0 18-10 28-30 30-56l10-4c2 34-12 62-36 76-24 14-56 12-74 0z" fill="url(#kg-horn)" ${st()}/>
<path d="M110 36c-2-6 2-12 10-10 4 2 4 10-2 12z" fill="#3a2a22" ${st(3)}/>
<path d="M40 100c-2-6-2-12 2-16M62 98c0-6 0-12 4-16M84 86c-2-6 0-12 4-14" fill="none" stroke="url(#kg-goldh)" stroke-width="7"/>
<path d="M14 92c-4 6-2 14 6 16 6-2 6-10 2-14z" fill="url(#kg-gold)" ${st(3)}/>
${hl('M36 92c20 4 40 0 54-14', 3, .4)}`;

I.kadamba = `
<path d="M20 40c14-14 34-10 40 4-14 10-30 8-40-4zM108 40c-14-14-34-10-40 4 14 10 30 8 40-4z" fill="url(#kg-leaf)" ${st(2.8)}/>
<circle cx="64" cy="72" r="36" fill="url(#kg-kad)" ${st()}/>
<g fill="#fffbe8">${Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, r = 6 + (i * 7.3) % 28; return `<circle cx="${(64 + Math.cos(a) * r).toFixed(1)}" cy="${(72 + Math.sin(a) * r).toFixed(1)}" r="2.3"/>`; }).join('')}</g>
<circle cx="64" cy="72" r="36" fill="none" ${st()}/>
${hl('M42 56c-4 6-6 12-6 18', 5, .5)}`;

I.lamp = `
<ellipse cx="64" cy="70" rx="26" ry="34" fill="url(#kg-glow)"/>
<path d="M64 26c-8 12-12 20-12 28 0 8 6 12 12 12s12-4 12-12c0-8-4-16-12-28z" fill="url(#kg-flame)" ${st(2.6)}/>
<path d="M64 44c-3 6-4 9-4 12 0 3 2 5 4 5s4-2 4-5c0-3-1-6-4-12z" fill="#fffbe8"/>
<path d="M18 80c10 22 30 30 46 30s40-6 50-30c-4-4-10-2-16 0H62c-16 0-34-4-44 0z" fill="url(#kg-clay)" ${st()}/>
<path d="M98 80c8-2 16-4 22-12-2 10-8 16-16 18z" fill="url(#kg-clay)" ${st(3)}/>
<ellipse cx="60" cy="80" rx="38" ry="7" fill="url(#kg-clayd)" ${st()}/>
<path d="M60 76v-8" stroke="#3a2418" stroke-width="3"/>
${hl('M28 90c8 8 18 12 30 13', 4, .35)}`;

I.jewel = `
<path d="M64 14l38 30-38 70-38-70z" fill="url(#kg-gem)" ${st()}/>
<path d="M26 44h76M44 44l20-30 20 30M44 44l20 70 20-70" fill="none" stroke="#ffd0dc" stroke-width="2.4" opacity=".7"/>
<path d="M52 24l12 20" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
<path d="M18 44c8-4 14-6 20-6M110 44c-8-4-14-6-20-6" fill="none" stroke="url(#kg-goldh)" stroke-width="6" stroke-linecap="round"/>
<circle cx="64" cy="14" r="6" fill="url(#kg-gold)" ${st(2.6)}/>`;

I.rice = `
<ellipse cx="64" cy="112" rx="44" ry="7" fill="#000" opacity=".18"/>
<path d="M30 56c-6 30 10 50 34 50s40-20 34-50c-14-14-54-14-68 0z" fill="url(#kg-wood)" ${st()}/>
<path d="M18 62c6-16 24-26 46-26s40 10 46 26c-10 6-26 8-46 8s-36-2-46-8z" fill="#fbf1d6" ${st()}/>
<g fill="#e8d2a0">${Array.from({ length: 22 }, (_, i) => `<ellipse cx="${28 + (i * 17) % 72}" cy="${48 + (i * 11) % 16}" rx="4" ry="1.8" transform="rotate(${(i * 47) % 180} ${28 + (i * 17) % 72} ${48 + (i * 11) % 16})"/>`).join('')}</g>
${hl('M36 74c2 10 8 18 16 22', 4, .35)}`;

I.stone = `
<ellipse cx="64" cy="112" rx="48" ry="8" fill="#000" opacity=".2"/>
<path d="M20 92c-6-26 12-56 40-62 30-6 52 12 52 40 0 22-12 40-48 42-26 2-40-6-44-20z" fill="url(#kg-stone)" ${st()}/>
<path d="M44 52c10-8 24-10 34-6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>
<path d="M74 76c8 2 14 8 16 16M36 84l10-6 8 6" fill="none" stroke="#4e463e" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<path d="M30 98c20 8 50 8 70-4" fill="none" stroke="#4e463e" stroke-width="4" opacity=".35"/>`;

I.bangle = `
<ellipse cx="50" cy="66" rx="34" ry="34" fill="none" stroke="${O}" stroke-width="18"/>
<ellipse cx="50" cy="66" rx="34" ry="34" fill="none" stroke="#d9442a" stroke-width="11"/>
<ellipse cx="50" cy="66" rx="34" ry="34" fill="none" stroke="#ff9a7a" stroke-width="3" stroke-dasharray="2 9"/>
<ellipse cx="78" cy="66" rx="34" ry="34" fill="none" stroke="${O}" stroke-width="18"/>
<ellipse cx="78" cy="66" rx="34" ry="34" fill="none" stroke="#2f9a5a" stroke-width="11"/>
<ellipse cx="78" cy="66" rx="34" ry="34" fill="none" stroke="url(#kg-goldh)" stroke-width="3"/>
<path d="M50 32a34 34 0 0 1 24 10" fill="none" stroke="${O}" stroke-width="18"/><path d="M50 32a34 34 0 0 1 24 10" fill="none" stroke="#d9442a" stroke-width="11"/>
${hl('M60 40c12-4 26 0 34 10', 3, .6)}`;

I.sweet = `
<path d="M8 96c20 20 92 20 112 0-12-6-100-6-112 0z" fill="url(#kg-leaf)" ${st()}/>
<path d="M30 102h68" stroke="#1f5a28" stroke-width="2" opacity=".6"/>
${[[42, 80], [86, 80], [64, 52], [64, 84]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="19" fill="url(#kg-sweet)" ${st()}/><g fill="#a8581a" opacity=".55"><circle cx="-6" cy="4" r="1.8"/><circle cx="5" cy="7" r="1.8"/><circle cx="7" cy="-3" r="1.8"/><circle cx="-2" cy="-6" r="1.8"/></g><circle cx="-6" cy="-7" r="4.5" fill="#fff" opacity=".6"/></g>`).join('')}
<path d="M60 36l4-6 4 6" fill="#3f9a5a" ${st(2)}/>`;

I.mirror = `
<rect x="56" y="80" width="16" height="40" rx="6" fill="url(#kg-gold)" ${st()}/>
<path d="M56 96h16M56 106h16" stroke="#a8681a" stroke-width="2.6"/>
<circle cx="64" cy="50" r="40" fill="url(#kg-gold)" ${st()}/>
<circle cx="64" cy="50" r="30" fill="url(#kg-silver)" ${st(3)}/>
<path d="M46 38c6-8 16-12 26-10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>
<path d="M52 68l22-22" stroke="#fff" stroke-width="3" opacity=".5"/>
${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(64 + Math.cos(a) * 35).toFixed(1)}" cy="${(50 + Math.sin(a) * 35).toFixed(1)}" r="2.4" fill="#d9442a"/>`; }).join('')}`;

I.garland = `
<g>${Array.from({ length: 16 }, (_, i) => { const a = -Math.PI / 2 + (i / 16) * Math.PI * 2; const x = 64 + Math.cos(a) * 40, y = 58 + Math.sin(a) * 44; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="10" fill="url(#kg-mari${i % 2 ? '' : '2'})" ${st(2.6)}/><circle r="3.4" fill="#c85a0a"/></g>`; }).join('')}</g>
<path d="M58 102c-4 8-4 16 0 22M70 102c4 8 4 16 0 22" fill="none" stroke="#d9442a" stroke-width="4" stroke-linecap="round"/>
<path d="M54 100l10 6 10-6-10-6z" fill="url(#kg-leaf)" ${st(2.4)}/>`;

I.gunja_mala = `
<g>${Array.from({ length: 22 }, (_, i) => { const a = -Math.PI / 2 + (i / 22) * Math.PI * 2; const x = 64 + Math.cos(a) * 42, y = 62 + Math.sin(a) * 46; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse rx="7" ry="6" fill="url(#kg-red)" ${st(2.4)}/><path d="M-6 -2c-1-3 1-5 4-5 0 3-2 4-4 5z" fill="#1a0e0a"/></g>`; }).join('')}</g>
<circle cx="64" cy="108" r="9" fill="url(#kg-gold)" ${st(2.6)}/>`;

I.rope = `
<ellipse cx="64" cy="84" rx="48" ry="22" fill="none" stroke="${O}" stroke-width="16"/>
<ellipse cx="64" cy="84" rx="48" ry="22" fill="none" stroke="url(#kg-rope)" stroke-width="10"/>
<ellipse cx="64" cy="68" rx="40" ry="18" fill="none" stroke="${O}" stroke-width="16"/>
<ellipse cx="64" cy="68" rx="40" ry="18" fill="none" stroke="url(#kg-rope)" stroke-width="10"/>
<ellipse cx="64" cy="52" rx="32" ry="14" fill="none" stroke="${O}" stroke-width="16"/>
<ellipse cx="64" cy="52" rx="32" ry="14" fill="none" stroke="url(#kg-rope)" stroke-width="10"/>
<ellipse cx="64" cy="52" rx="32" ry="14" fill="none" stroke="#8a5a26" stroke-width="2" stroke-dasharray="3 5"/>
<ellipse cx="64" cy="68" rx="40" ry="18" fill="none" stroke="#8a5a26" stroke-width="2" stroke-dasharray="3 5"/>
<ellipse cx="64" cy="84" rx="48" ry="22" fill="none" stroke="#8a5a26" stroke-width="2" stroke-dasharray="3 5"/>
<path d="M96 52c10-6 16-16 14-28" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/>
<path d="M96 52c10-6 16-16 14-28" fill="none" stroke="url(#kg-rope)" stroke-width="8" stroke-linecap="round"/>`;

I.cow = `
<path d="M30 40c-14-4-22-16-20-30 8 10 16 14 28 16zM98 40c14-4 22-16 20-30-8 10-16 14-28 16z" fill="url(#kg-ivory)" ${st()}/>
<path d="M28 46c-12-2-22 4-24 12 10 4 20 2 28-4zM100 46c12-2 22 4 24 12-10 4-20 2-28-4z" fill="url(#kg-cow)" ${st()}/>
<path d="M64 22c-24 0-36 18-34 42 2 18 6 36 10 46 4 10 14 14 24 14s20-4 24-14c4-10 8-28 10-46 2-24-10-42-34-42z" fill="url(#kg-cow)" ${st()}/>
<path d="M44 98c0-8 8-12 20-12s20 4 20 12-8 18-20 18-20-10-20-18z" fill="#f4b8a8" ${st(3)}/>
<ellipse cx="56" cy="102" rx="3.5" ry="4.5" fill="${O}"/><ellipse cx="72" cy="102" rx="3.5" ry="4.5" fill="${O}"/>
<ellipse cx="48" cy="62" rx="5.5" ry="6.5" fill="${O}"/><ellipse cx="80" cy="62" rx="5.5" ry="6.5" fill="${O}"/>
<circle cx="50" cy="60" r="1.8" fill="#fff"/><circle cx="82" cy="60" r="1.8" fill="#fff"/>
<path d="M64 30v16" stroke="#d9442a" stroke-width="5" stroke-linecap="round"/><circle cx="64" cy="50" r="3" fill="#f3c04e"/>
<path d="M42 118c6 4 14 6 22 6s16-2 22-6" fill="none" stroke="#f3c04e" stroke-width="5"/><circle cx="64" cy="124" r="5" fill="url(#kg-gold)" ${st(2.2)}/>`;

I.calf = `
<path d="M30 52c-14-2-24 4-26 14 12 4 22 0 30-6zM98 52c14-2 24 4 26 14-12 4-22 0-30-6z" fill="#d9b48a" ${st()}/>
<path d="M64 32c-24 0-36 16-34 38 2 16 6 30 10 38 4 8 14 12 24 12s20-4 24-12c4-8 8-22 10-38 2-22-10-38-34-38z" fill="#e8c69a" ${st()}/>
<path d="M50 34c4 10 10 14 14 14s10-4 14-14c-8-4-20-4-28 0z" fill="#fff6e6" opacity=".9"/>
<path d="M46 100c0-8 8-10 18-10s18 2 18 10-8 16-18 16-18-8-18-16z" fill="#f4b8a8" ${st(3)}/>
<ellipse cx="57" cy="103" rx="3" ry="4" fill="${O}"/><ellipse cx="71" cy="103" rx="3" ry="4" fill="${O}"/>
<ellipse cx="48" cy="70" rx="6.5" ry="7.5" fill="${O}"/><ellipse cx="80" cy="70" rx="6.5" ry="7.5" fill="${O}"/>
<circle cx="50.5" cy="67" r="2.2" fill="#fff"/><circle cx="82.5" cy="67" r="2.2" fill="#fff"/>
<path d="M52 34c-2-6 0-10 4-12M76 34c2-6 0-10-4-12" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;

I.sakha = `
<path d="M78 40c6-18 18-30 34-34-4 16-14 30-30 38z" fill="url(#kg-teal)" ${st(3)}/>
<ellipse cx="96" cy="22" rx="8" ry="7" fill="#e6b83a" ${st(2)}/><ellipse cx="96" cy="22" rx="4.5" ry="4" fill="#1a3f9a"/>
<path d="M18 80c-4-26 16-48 46-48s50 22 46 48c-12 10-28 14-46 14s-34-4-46-14z" fill="url(#kg-saffron)" ${st()}/>
<path d="M22 70c14 8 28 10 42 10s28-2 42-10M26 58c12 6 26 8 38 8s26-2 38-8" fill="none" stroke="#a8401a" stroke-width="3" opacity=".7"/>
<path d="M20 82c12 10 28 14 44 14s32-4 44-14l-2 12c-12 8-26 12-42 12s-30-4-42-12z" fill="url(#kg-gold)" ${st(3)}/>
<circle cx="64" cy="64" r="9" fill="url(#kg-gem)" ${st(2.6)}/>
${hl('M34 52c8-8 18-12 28-12', 4, .45)}`;

I.elders = `
<path d="M70 4l-4 72" stroke="url(#kg-wood)" stroke-width="7" stroke-linecap="round"/>
<path d="M70 4l-4 72" fill="none" ${st(2)}/>
<path d="M44 28c10 6 34 6 46 0M46 36c10 6 32 6 44 0" fill="none" stroke="url(#kg-rope)" stroke-width="5" stroke-linecap="round"/>
<path d="M36 58c-12 10-16 26-14 38 2 16 16 24 42 24s40-8 42-24c2-12-2-28-14-38z" fill="url(#kg-clay)" ${st()}/>
<ellipse cx="64" cy="58" rx="28" ry="8" fill="url(#kg-clayd)" ${st()}/>
<ellipse cx="64" cy="58" rx="20" ry="5" fill="url(#kg-butter)"/>
<path d="M26 90c12 6 26 8 38 8s26-2 38-8" fill="none" stroke="#f3c04e" stroke-width="4"/>
${hl('M34 76c-3 6-4 12-3 18', 4, .4)}`;

I.forest = `
<path d="M64 120V50" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/>
<path d="M64 60C40 60 22 44 20 22c22 0 40 14 44 38z" fill="url(#kg-leaf)" ${st()}/>
<path d="M64 76c24 0 42-16 44-38-22 0-40 14-44 38z" fill="url(#kg-leaf)" ${st()}/>
<path d="M64 98c-20 0-34-12-36-30 18 0 32 10 36 30z" fill="url(#kg-leaf)" ${st()}/>
<path d="M64 42C56 30 56 16 64 6c8 10 8 24 0 36z" fill="url(#kg-leaf)" ${st()}/>
<path d="M24 24l38 34M104 40L66 74M30 70l32 26" stroke="#d6f0a8" stroke-width="2" opacity=".6"/>`;

I.gopi = `
<ellipse cx="64" cy="118" rx="34" ry="6" fill="#000" opacity=".18"/>
<path d="M44 50c-14 8-22 22-20 38 2 20 18 28 40 28s38-8 40-28c2-16-6-30-20-38z" fill="url(#kg-gold)" ${st()}/>
<path d="M26 84c12 6 24 8 38 8s26-2 38-8" fill="none" stroke="#a8681a" stroke-width="3"/>
<path d="M30 74c10 5 22 7 34 7s24-2 34-7" fill="none" stroke="#d9442a" stroke-width="4"/>
<path d="M48 40h32l-4 12H52z" fill="url(#kg-gold)" ${st()}/>
<ellipse cx="64" cy="40" rx="20" ry="5" fill="#a8681a" ${st(3)}/>
<path d="M52 36c-10-10-8-24 2-28 4 10 2 20-2 28zM76 36c10-10 8-24-2-28-4 10-2 20 2 28z" fill="url(#kg-leaf)" ${st(2.6)}/>
<circle cx="64" cy="26" r="9" fill="url(#kg-mari)" ${st(2.6)}/>
${hl('M36 64c-4 8-5 16-4 24', 5, .5)}`;

I.hand = `
<path d="M40 120c-6-14-14-28-20-40-4-8 6-14 12-8l12 14V28c0-8 12-8 12 0v34-44c0-8 12-8 12 0v44-38c0-8 12-8 12 0v40-28c0-8 12-8 12 0v50c0 18-6 28-12 34z" fill="url(#kg-skin)" ${st()}/>
<circle cx="62" cy="86" r="11" fill="none" stroke="#b8341a" stroke-width="3"/>
<circle cx="62" cy="86" r="4" fill="#b8341a"/>
${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<circle cx="${(62 + Math.cos(a) * 16).toFixed(1)}" cy="${(86 + Math.sin(a) * 16).toFixed(1)}" r="2" fill="#b8341a"/>`; }).join('')}
<path d="M56 22v8M68 30v6M80 40v6M44 36v6" stroke="#b8341a" stroke-width="3" stroke-linecap="round"/>`;

I.heart = `
<path d="M64 112C30 88 10 66 12 42 14 22 30 12 44 14c10 1 16 7 20 14 4-7 10-13 20-14 14-2 30 8 32 28 2 24-18 46-52 70z" fill="url(#kg-red)" ${st()}/>
${hl('M30 34c-4 6-6 14-4 22', 6, .55)}`;

I.star = `
<path d="M64 8l15 36 38 3-29 25 9 38-33-20-33 20 9-38L11 47l38-3z" fill="url(#kg-gold)" ${st()}/>
${hl('M56 34l8-16', 4, .7)}`;

I.music = `
<path d="M48 30l56-14v66" fill="none" stroke="${O}" stroke-width="9" stroke-linejoin="round"/>
<path d="M48 30l56-14v66" fill="none" stroke="url(#kg-gold)" stroke-width="5" stroke-linejoin="round"/>
<path d="M48 30v68" stroke="${O}" stroke-width="9"/><path d="M48 30v68" stroke="url(#kg-gold)" stroke-width="5"/>
<path d="M48 30l56-14v14l-56 14z" fill="url(#kg-gold)" ${st(3)}/>
<ellipse cx="36" cy="100" rx="16" ry="12" transform="rotate(-20 36 100)" fill="url(#kg-gold)" ${st()}/>
<ellipse cx="92" cy="84" rx="16" ry="12" transform="rotate(-20 92 84)" fill="url(#kg-gold)" ${st()}/>
${hl('M28 96c4-4 8-5 12-5', 3, .7)}`;

I.question = `
<circle cx="64" cy="64" r="50" fill="url(#kg-plum)" ${st()}/>
<circle cx="64" cy="64" r="44" fill="none" stroke="url(#kg-goldh)" stroke-width="3"/>
<path d="M46 50c0-12 8-20 18-20s18 8 18 18c0 14-16 14-16 28" fill="none" stroke="#ffd98a" stroke-width="11" stroke-linecap="round"/>
<circle cx="66" cy="96" r="7" fill="#ffd98a"/>`;

I.talk = `
<path d="M20 26h88c6 0 10 4 10 10v46c0 6-4 10-10 10H58l-24 20 4-20H20c-6 0-10-4-10-10V36c0-6 4-10 10-10z" fill="url(#kg-ivory)" ${st()}/>
<circle cx="44" cy="59" r="6" fill="#c0643a"/><circle cx="64" cy="59" r="6" fill="#c0643a"/><circle cx="84" cy="59" r="6" fill="#c0643a"/>`;

I.sun = `
<g transform="translate(64 64)">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -58l7 16h-14z" transform="rotate(${i * 30})" fill="url(#kg-mari)" ${st(2.6)}/>`).join('')}
<circle r="34" fill="url(#kg-mari)" ${st()}/>
<path d="M-12 -2c3 3 7 3 10 0M2 -2c3 3 7 3 10 0M-8 12c4 4 12 4 16 0" fill="none" stroke="#a8401a" stroke-width="3" stroke-linecap="round"/>
<circle cx="-12" cy="-14" r="6" fill="#fff6c0" opacity=".7"/></g>`;

I.moon = `
<path d="M80 12C54 16 36 38 36 64s18 48 44 52c-34 8-68-18-68-52S46 4 80 12z" fill="url(#kg-moon)" ${st()}/>
<circle cx="34" cy="50" r="5" fill="#d8bc76" opacity=".6"/><circle cx="30" cy="80" r="7" fill="#d8bc76" opacity=".5"/>
<path d="M98 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM104 74l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff3b0"/>`;

I.drum = `
<path d="M14 64c0-18 4-30 8-30h84c4 0 8 12 8 30s-4 30-8 30H22c-4 0-8-12-8-30z" fill="url(#kg-wood)" ${st()}/>
<ellipse cx="20" cy="64" rx="10" ry="30" fill="#f1e4cc" ${st()}/><circle cx="20" cy="64" r="7" fill="#3a2418"/>
<ellipse cx="108" cy="64" rx="8" ry="26" fill="#f1e4cc" ${st()}/>
${[34, 50, 66, 82, 98].map(x => `<path d="M${x} 35v58" stroke="#efd29a" stroke-width="3"/>`).join('')}
<path d="M24 50h80M24 78h80" stroke="#d9442a" stroke-width="4"/>`;

I.kartal = `
<ellipse cx="44" cy="58" rx="32" ry="32" fill="url(#kg-gold)" ${st()}/><circle cx="44" cy="58" r="8" fill="#a8681a" ${st(2.4)}/>
<path d="M44 26v-14" stroke="#d9442a" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="84" cy="74" rx="32" ry="32" fill="url(#kg-gold)" ${st()}/><circle cx="84" cy="74" r="8" fill="#a8681a" ${st(2.4)}/>
<path d="M84 106v14" stroke="#d9442a" stroke-width="5" stroke-linecap="round"/>
${hl('M62 54c6-6 14-8 22-6', 4, .6)}`;

I.peacock = `
<g transform="translate(64 70)">${Array.from({ length: 9 }, (_, i) => { const a = -150 + i * 15; return `<g transform="rotate(${a + 90})"><path d="M0 0L-7 -50 0 -56 7 -50z" fill="url(#kg-teal)" ${st(2)}/><circle cy="-48" r="6" fill="#e6b83a"/><circle cy="-48" r="3.4" fill="#1a3f9a"/></g>`; }).join('')}</g>
<path d="M60 116c-10-14-8-34 2-44-6-10-4-22 4-26 6 4 8 12 4 18 10 8 12 30 4 52z" fill="#1a5ab0" ${st()}/>
<circle cx="68" cy="50" r="2" fill="#fff"/><path d="M73 52l6 2-6 2z" fill="#e6b83a"/>`;

I.stick = `
<path d="M30 118L92 12" stroke="url(#kg-wood)" stroke-width="10" stroke-linecap="round"/>
<path d="M30 118L92 12" fill="none" ${st(2.4)}/>
<path d="M84 26c12-2 20 4 22 12" fill="none" stroke="url(#kg-wood)" stroke-width="7" stroke-linecap="round"/>`;

I.tulasi = `
<path d="M64 122C62 96 60 70 64 40" fill="none" stroke="#6a4a2a" stroke-width="4" stroke-linecap="round"/>
${[[100, -1], [84, 1], [68, -1], [54, 1]].map(([y, s], i) => `<path d="M63 ${y}c${s * 14} -2 ${s * 26} -12 ${s * 30} -24 ${s * -14} -2 ${s * -26} 8 ${s * -30} 24z" fill="url(#kg-leaf)" ${st(2.6)}/><path d="M63 ${y}c${-s * 14} -2 ${-s * 26} -12 ${-s * 30} -24 ${-s * -14} -2 ${-s * -26} 8 ${-s * -30} 24z" fill="url(#kg-leaf)" ${st(2.6)}/>`).join('')}
<path d="M64 44c-4-10-4-22 0-34 4 12 4 24 0 34z" fill="#8a4f9a" ${st(2.4)}/>
${[14, 22, 30, 38].map((y) => `<circle cx="${y % 16 ? 60 : 68}" cy="${y}" r="3" fill="#c890d8"/>`).join('')}`;

I.leaf = I.forest;

// Side-view animals for the counting game (legs are separate groups for the walk cycle).
const ANIMALS = {
  cow: { body: 'url(#kg-cow)', spot: '#cdb898', horn: true, scale: 1 },
  cow_brown: { body: '#b07a4a', spot: '#7a4a26', horn: true, scale: 1 },
  calf: { body: '#e8c69a', spot: '#d9b48a', horn: false, scale: 0.72 },
};

export function animalSVG(kind = 'cow') {
  const a = ANIMALS[kind] || ANIMALS[kind.includes('calf') ? 'calf' : 'cow'];
  const leg = (x, cls) => `<g class="kg-leg ${cls}" style="transform-origin:${x}px 74px"><path d="M${x - 5} 72l-1 38c0 4 3 6 6 6h6c2 0 2-2 1-4l-2-6-1-34z" fill="${a.body}" ${st(3)}/><rect x="${x - 6}" y="108" width="12" height="7" rx="2" fill="#3a2418"/></g>`;
  return `<svg class="kg-animal" viewBox="0 0 200 130" width="200" height="130">
  <ellipse cx="96" cy="120" rx="70" ry="7" fill="#000" opacity=".22"/>
  ${leg(56, 'b1')}${leg(132, 'f1')}
  <path d="M40 54c-4 0-8 6-10 14-2 10 2 16 4 22" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M30 88c-2 4 0 8 4 8" fill="none" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/>
  <path d="M44 46c10-8 36-10 60-10 18 0 30 2 38 8l6-8c6-4 12 0 12 6v10c0 4 2 8 4 12l-4 18c-2 6-10 10-16 10-30 4-70 4-96-6-8-4-12-14-10-24 2-8 2-12 6-16z" fill="${a.body}" ${st()}/>
  ${a.horn ? `<path d="M134 42c6-8 14-10 22-8-4 2-8 6-10 12z" fill="${a.body}" ${st(3)}/>` : ''}
  <path d="M60 52c10-4 22-4 30 2-6 10-20 12-30 6z" fill="${a.spot}" opacity=".7"/>
  <path d="M120 90c6 6 12 10 20 10" fill="none" stroke="${O}" stroke-width="3" opacity=".6"/>
  <g class="kg-head"><path d="M150 46c8-4 20-2 26 8 6 8 8 18 6 26-2 6-8 8-14 6-8-2-14-8-18-16-4-8-6-18 0-24z" fill="${a.body}" ${st()}/>
  ${a.horn ? `<path d="M160 44c-2-10 2-18 10-22 0 8 0 14-4 20zM170 46c4-8 12-12 20-10-4 4-8 10-14 14z" fill="url(#kg-ivory)" ${st(3)}/>` : `<path d="M162 46c-2-4 0-8 4-10M172 48c2-4 6-6 10-6" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`}
  <path d="M154 50c-8-2-16 2-18 8 8 2 14 0 18-4z" fill="${a.body}" ${st(3)}/>
  <circle cx="168" cy="60" r="3.4" fill="${O}"/><circle cx="169" cy="59" r="1.2" fill="#fff"/>
  <path d="M176 78c4 2 8 2 8-2" fill="#f4b8a8" ${st(2.4)}/>
  <path d="M152 80c4 6 6 10 6 14" fill="none" stroke="#f3c04e" stroke-width="4"/><circle cx="158" cy="98" r="4.5" fill="url(#kg-gold)" ${st(2)}/></g>
  ${leg(68, 'b2')}${leg(144, 'f2')}
</svg>`;
}

const ALIAS = {
  item_butter: 'butter', keep_pot: 'pot', item_flower: 'flower', item_gunja: 'gunja', keep_lotus: 'lotus',
  keep_feather: 'feather', keep_flute: 'flute', keep_conch: 'conch', keep_bell: 'bell', keep_ball: 'ball',
  keep_horn: 'horn', keep_kadamba: 'kadamba', keep_lamp: 'lamp', keep_jewel: 'jewel', keep_rice: 'rice',
  keep_stone: 'stone', keep_bangle: 'bangle', keep_sweet: 'sweet', keep_mirror: 'mirror', keep_garland: 'garland',
  keep_gunja_mala: 'gunja_mala', keep_rope: 'rope', aff_cows: 'cow', aff_sakha: 'sakha', aff_elders: 'elders',
  aff_forest: 'forest', aff_gopi: 'gopi', prema: 'heart', rock: 'stone', debris: 'stone', cows: 'cow',
  cow_brown: 'cow', flower: 'flower', marigold: 'flower', laddu: 'sweet', diya: 'lamp', mridanga: 'drum', drum: 'drum',
  turban: 'sakha', tulsi: 'tulasi', keep_tulasi: 'tulasi', churn: 'elders', tree: 'forest', grass: 'forest', thorn: 'forest', notes: 'music', note: 'music',
};

export function iconName(name) {
  const n = String(name || 'star').trim();
  if (I[n]) return n;
  if (ALIAS[n]) return ALIAS[n];
  const bare = n.replace(/^(item_|keep_|aff_)/, '');
  return I[bare] ? bare : 'star';
}

let installed = false;
export function installIcons(doc = document) {
  if (installed && doc.getElementById('kg-sprite')) return;
  installed = true;
  const syms = Object.entries(I).map(([k, v]) => `<symbol id="kgi-${k}" viewBox="0 0 128 128">${v}</symbol>`).join('');
  const wrap = doc.createElement('div');
  wrap.innerHTML = `<svg id="kg-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none"><defs>${DEFS}</defs>${syms}</svg>`;
  doc.body.appendChild(wrap.firstChild);
}

/** Markup for an icon (inline SVG referencing the sprite). */
export function icon(name, cls = '') {
  installIcons();
  return `<svg class="kg-ico ${cls}" viewBox="0 0 128 128" aria-hidden="true"><use href="#kgi-${iconName(name)}"/></svg>`;
}

/** Self-contained SVG text for an icon (for textures: no outside references). */
export function iconSVGText(name, px = 128) {
  const k = iconName(name);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 128 128"><defs>${DEFS}</defs>${I[k]}</svg>`;
}

/** Load an icon into an Image (for canvas drawing or THREE textures). Cached. */
const imgCache = new Map();
export function iconImage(name, px = 128) {
  const key = iconName(name) + '@' + px;
  if (imgCache.has(key)) return imgCache.get(key);
  const p = new Promise((resolve) => {
    const img = new Image(px, px);
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSVGText(name, px));
  });
  imgCache.set(key, p);
  return p;
}

export const ICON_NAMES = Object.keys(I);
