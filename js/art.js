'use strict';
// All art is SVG drawn here. Items are anchored at their bottom centre (0, 0).
const ROOM_ART = `
<rect x="-10" y="-10" width="380" height="540" fill="#f6dfc0"/>
<g fill="#eecfa8">${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 44 - 4}" y="-10" width="14" height="530"/>`).join('')}</g>
<rect x="-10" y="520" width="380" height="210" fill="#c8946a"/>
<g stroke="#b47f57" stroke-width="2">${[555, 595, 640, 688].map(y => `<path d="M-10 ${y}H370"/>`).join('')}</g>
<rect x="-10" y="514" width="380" height="10" fill="#fff3df"/>
<!-- window -->
<rect x="36" y="86" width="108" height="112" rx="8" fill="#fff6e6"/>
<rect x="44" y="94" width="92" height="96" fill="#bfe3f2"/>
<circle cx="116" cy="118" r="12" fill="#ffd86b"/>
<path d="M44 190q24-34 50-10 18-20 42 0v10z" fill="#9cc98a"/>
<path d="M90 94v96M44 142h92" stroke="#fff6e6" stroke-width="6"/>
<path d="M30 80q22 60 4 124h-14V80zM150 80q-22 60-4 124h14V80z" fill="#e58f7b"/>
<rect x="14" y="76" width="152" height="8" rx="4" fill="#a8744f"/>
<!-- shelves -->
<g fill="#a8744f"><rect x="180" y="190" width="170" height="10" rx="3"/><rect x="180" y="290" width="170" height="10" rx="3"/>
<path d="M194 200v18l18-18zM336 200v18l-18-18zM194 300v18l18-18zM336 300v18l-18-18z"/></g>
<!-- door -->
<rect x="294" y="340" width="62" height="180" rx="4" fill="#fff3df"/>
<rect x="300" y="346" width="50" height="174" fill="#8fb3a8"/>
<circle cx="309" cy="436" r="5" fill="#ffd86b"/>
<!-- bed -->
<rect x="4" y="428" width="16" height="122" rx="7" fill="#a8744f"/>
<rect x="138" y="462" width="12" height="88" rx="5" fill="#a8744f"/>
<rect x="14" y="488" width="132" height="34" rx="6" fill="#a8744f"/>
<rect x="16" y="468" width="128" height="26" rx="10" fill="#fdfaf2"/>
<rect x="20" y="454" width="34" height="20" rx="10" fill="#fff" stroke="#e3d7c4" stroke-width="2"/>
<path d="M62 468h72q10 0 10 10v22H62z" fill="#7fa7d0"/>
<!-- bedside table -->
<rect x="154" y="488" width="40" height="10" rx="3" fill="#a8744f"/>
<rect x="158" y="498" width="32" height="34" fill="#c99a6b"/><circle cx="174" cy="512" r="3" fill="#fff3df"/>
<path d="M160 532v16M188 532v16" stroke="#a8744f" stroke-width="5"/>
<!-- desk -->
<rect x="200" y="462" width="90" height="10" rx="3" fill="#a8744f"/>
<path d="M208 472v76M282 472v76" stroke="#a8744f" stroke-width="8"/>
<rect x="214" y="472" width="62" height="20" fill="#c99a6b"/><circle cx="245" cy="482" r="3" fill="#fff3df"/>
<!-- rug -->
<ellipse cx="180" cy="588" rx="120" ry="34" fill="#e9b872" opacity=".7"/>
<ellipse cx="180" cy="588" rx="92" ry="24" fill="none" stroke="#fff3df" stroke-width="4" opacity=".8"/>
`;

const eyes = (x1, x2, y, r = 2.4) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="#3b2f2a"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#3b2f2a"/>`;

const ITEM_ART = {
  rabbit: `<g fill="#cbb6a6"><ellipse cx="-8" cy="-48" rx="6" ry="15" transform="rotate(-12 -8 -48)"/><ellipse cx="9" cy="-46" rx="6" ry="15" transform="rotate(30 9 -46)"/><ellipse cx="0" cy="-13" rx="15" ry="14"/><circle cx="0" cy="-31" r="13"/><ellipse cx="-12" cy="-4" rx="9" ry="5"/><ellipse cx="12" cy="-4" rx="9" ry="5"/></g><ellipse cx="0" cy="-12" rx="8" ry="9" fill="#f1e6da"/>${eyes(-5, 5, -33)}<path d="M-2 -28h4l-2 3z" fill="#c9706a"/><path d="M-9 -20h18l-4 4h-10z" fill="#e0604f"/>`,
  pyjamas: `<rect x="-24" y="-24" width="48" height="24" rx="5" fill="#6f8fc9"/><path d="M-24 -11h48" stroke="#fdfaf2" stroke-width="3"/><path d="M-9 -24l9 10 9-10z" fill="#fdfaf2"/><g fill="#ffd86b"><circle cx="-15" cy="-18" r="2.5"/><circle cx="15" cy="-17" r="2.5"/><circle cx="-12" cy="-5" r="2.5"/><circle cx="12" cy="-5" r="2.5"/></g>`,
  nightlight: `<path d="M-11 0h22l-4-8h-14z" fill="#8a6a9e"/><path d="M-17 -8q0-32 17-32t17 32z" fill="#ffe59a" stroke="#e9b84e" stroke-width="2"/>${eyes(-5, 5, -20, 2)}<path d="M-4 -15q4 4 8 0" fill="none" stroke="#3b2f2a" stroke-width="1.8"/>`,
  boots: `<g fill="#f2b632"><path d="M-23 -34h15v22q9 2 9 8v4h-24z"/><path d="M4 -34h15v22q9 2 9 8v4h-24z"/></g><g fill="#c8891b"><rect x="-23" y="-4" width="24" height="4"/><rect x="4" y="-4" width="24" height="4"/><rect x="-24" y="-38" width="17" height="6" rx="3"/><rect x="3" y="-38" width="17" height="6" rx="3"/></g>`,
  trex: `<g fill="#6fae72"><path d="M-6 -16q-14 2-22 12 16 2 26-2z"/><ellipse cx="0" cy="-17" rx="13" ry="14"/><path d="M0 -26q2-20 20-18 10 4 6 14l-16 4z"/><rect x="-9" y="-9" width="7" height="9" rx="2"/><rect x="4" y="-9" width="7" height="9" rx="2"/></g><path d="M10 -20l9 3-3 4" fill="none" stroke="#4f8a55" stroke-width="3" stroke-linecap="round"/><path d="M13 -30h13" stroke="#3f6b45" stroke-width="2"/><circle cx="14" cy="-37" r="2.4" fill="#3b2f2a"/><g fill="#e9c46a"><path d="M-12 -27l-2-8 8 4zM-4 -31l2-8 6 7z"/></g>`,
  poster: `<rect x="-32" y="-84" width="64" height="84" rx="3" fill="#fdfaf2"/><rect x="-27" y="-79" width="54" height="74" fill="#f4a261"/><circle cx="12" cy="-65" r="8" fill="#ffe59a"/><path d="M-27 -5l22-30 14 18 8-10 10 22z" fill="#8a6a9e"/><g fill="#3f6b45"><ellipse cx="-4" cy="-28" rx="14" ry="9"/><path d="M4 -30q2-24 14-26l5 4q-10 4-10 24z"/><path d="M-14 -30l-12 8 14 0z"/><path d="M-10 -22v14M2 -22v14" stroke="#3f6b45" stroke-width="5"/></g><circle cx="0" cy="-82" r="3" fill="#e0604f"/>`,
  rocket: `<path d="M-9 -12v-30q9-20 18 0v30z" fill="#fdfaf2" stroke="#cbbda8" stroke-width="1.5"/><path d="M-9 -42q9-20 18 0z" fill="#e0604f"/><path d="M-9 -24l-10 24 10-8zM9 -24l10 24-10-8zM-3 -12h6v12h-6z" fill="#e0604f"/><circle cx="0" cy="-32" r="5" fill="#7fc3e0" stroke="#4d7f9c" stroke-width="2"/>`,
  books: `<rect x="-23" y="-11" width="46" height="11" rx="2" fill="#e0604f"/><rect x="-20" y="-21" width="42" height="10" rx="2" fill="#6f8fc9"/><rect x="-22" y="-30" width="40" height="9" rx="2" fill="#6fae72"/><path d="M-17 -5h30M-14 -16h28M-16 -25h26" stroke="#fdfaf2" stroke-width="2"/>`,
  crayons: `${[['#e0604f', -14], ['#f2b632', -7], ['#6fae72', 0], ['#6f8fc9', 7], ['#8a6a9e', 14]].map(([c, x]) => `<path d="M${x - 3} -18v-14l3-7 3 7v14z" fill="${c}"/>`).join('')}<path d="M-19 -24h38l-3 24h-32z" fill="#f08a5d"/><circle cx="0" cy="-11" r="6" fill="#ffe59a"/>`,
  blocks: `<g stroke="#8a5a3a" stroke-width="1.5"><rect x="-23" y="-20" width="21" height="20" rx="3" fill="#e0604f"/><rect x="2" y="-20" width="21" height="20" rx="3" fill="#6f8fc9"/><rect x="-10" y="-40" width="21" height="20" rx="3" fill="#f2b632"/></g><g fill="#fdfaf2" font-size="13" font-weight="700" text-anchor="middle" font-family="sans-serif"><text x="-12.5" y="-5">O</text><text x="12.5" y="-5">L</text><text x="0.5" y="-25">6</text></g>`,
  telescope: `<path d="M0 -40L-20 0M0 -40L20 0M0 -40V0" stroke="#7a5238" stroke-width="5" stroke-linecap="round"/><g transform="rotate(-32 0 -52)"><rect x="-27" y="-61" width="48" height="18" rx="4" fill="#4d6c9c"/><rect x="18" y="-64" width="11" height="24" rx="3" fill="#e9b84e"/><rect x="-33" y="-56" width="8" height="8" fill="#3b2f2a"/></g><circle cx="0" cy="-42" r="6" fill="#e9b84e"/>`,
  globe: `<path d="M-14 0h28l-6-7h-16z" fill="#8a5a3a"/><path d="M14 -46q14 20-4 34h-10v6" fill="none" stroke="#e9b84e" stroke-width="3"/><circle cx="-1" cy="-29" r="17" fill="#6fb4d8"/><path d="M-13 -37q10-9 14 1t-8 10zM4 -27q12-3 11 6t-9 7z" fill="#6fae72"/>`,
  spacebooks: `<rect x="-22" y="-12" width="44" height="12" rx="2" fill="#3f4a7a"/><rect x="-20" y="-23" width="40" height="11" rx="2" fill="#8a6a9e"/><rect x="-18" y="-33" width="38" height="10" rx="2" fill="#2f7f86"/><g fill="#ffe59a"><circle cx="-12" cy="-6" r="2.5"/><circle cx="6" cy="-17.500" r="2.5"/><circle cx="-6" cy="-28" r="2.5"/></g><path d="M2 -6h14M-14 -17.500h12M2 -28h12" stroke="#fdfaf2" stroke-width="2"/>`,
  planets: `<path d="M-26 -58h52M-18 -58v26M0 -58v40M20 -58v20" stroke="#7a5238" stroke-width="2"/><circle cx="-18" cy="-26" r="9" fill="#e0604f"/><circle cx="0" cy="-12" r="11" fill="#f2b632"/><ellipse cx="0" cy="-12" rx="19" ry="4" fill="none" stroke="#c8891b" stroke-width="2"/><circle cx="20" cy="-30" r="8" fill="#6f8fc9"/>`,
  lamp: `<ellipse cx="6" cy="-4" rx="12" ry="4" fill="#3f6b75"/><path d="M6 -5l8-20-16-16" fill="none" stroke="#3f6b75" stroke-width="4" stroke-linejoin="round"/><path d="M-4 -50l14 12-20 8q-8-12 6-20z" fill="#4f93a0"/><circle cx="-1" cy="-33" r="4" fill="#ffe59a"/>`,
  walkies: `<g fill="#6fae72" stroke="#3f6b45" stroke-width="1.5"><rect x="-20" y="-28" width="17" height="28" rx="4"/><rect x="3" y="-28" width="17" height="28" rx="4"/></g><path d="M-15 -28v-12M8 -28v-12" stroke="#3b2f2a" stroke-width="3"/><g fill="#3b2f2a"><rect x="-17" y="-23" width="11" height="7"/><rect x="6" y="-23" width="11" height="7"/></g><g fill="#ffe59a"><circle cx="-11.5" cy="-8" r="3"/><circle cx="11.500" cy="-8" r="3"/></g>`,
  starchart: `<rect x="-35" y="-56" width="70" height="56" rx="3" fill="#fdfaf2"/><rect x="-30" y="-51" width="60" height="46" fill="#2b3566"/><path d="M-20 -38l12-6 8 12 16-4 6 16-18 6z" fill="none" stroke="#8fa0d8" stroke-width="1.5"/><g fill="#fff6c8"><circle cx="-20" cy="-38" r="3"/><circle cx="-8" cy="-44" r="2"/><circle cx="0" cy="-32" r="2.5"/><circle cx="16" cy="-36" r="3"/><circle cx="22" cy="-20" r="2"/><circle cx="4" cy="-14" r="2.5"/></g>`,
  lander: `<path d="M-13 -16l-8 16M13 -16l8 16" stroke="#8d8a86" stroke-width="3"/><path d="M-23 0h8M15 0h8" stroke="#8d8a86" stroke-width="3"/><rect x="-16" y="-22" width="32" height="13" rx="2" fill="#e9b84e"/><path d="M-11 -22l4-16h14l4 16z" fill="#d8d5cf"/><circle cx="0" cy="-29" r="4" fill="#4d6c9c"/><path d="M5 -38l6-7" stroke="#8d8a86" stroke-width="2"/>`,
  bag: `<path d="M-9 -40q0-10 9-10t9 10" fill="none" stroke="#8a3f36" stroke-width="4"/><rect x="-19" y="-42" width="38" height="42" rx="11" fill="#c9554a"/><rect x="-13" y="-22" width="26" height="17" rx="5" fill="#e0776b"/><path d="M-13 -16h26" stroke="#8a3f36" stroke-width="2"/><circle cx="0" cy="-32" r="6" fill="#3f4a7a"/><path d="M0 -36l1.500 3h3l-2.500 2 1 3-3-2-3 2 1-3-2.500-2h3z" fill="#ffe59a"/>`,
};

const BOX_ART = `
<g class="box-body">
  <g class="peek"><circle cx="164" cy="650" r="13" fill="#cbb6a6"/><rect x="178" y="636" width="18" height="24" rx="3" fill="#e0604f" transform="rotate(12 187 648)"/><rect x="200" y="642" width="12" height="20" rx="3" fill="#6fae72"/></g>
  <rect x="130" y="654" width="100" height="56" rx="4" fill="#d9a86c" stroke="#a8744f" stroke-width="2"/>
  <path d="M130 654l-18-12 44-4 8 16zM230 654l18-12-44-4-8 16z" fill="#e8bd85" stroke="#a8744f" stroke-width="2"/>
  <rect x="172" y="654" width="16" height="56" fill="#efd9b4"/>
  <path d="M142 694h18M142 700h26" stroke="#a8744f" stroke-width="2"/>
</g>`;

const FLAT_BOX_ART = `<path d="M128 700l20-16h66l18 16z" fill="#d9a86c" stroke="#a8744f" stroke-width="2"/><path d="M180 684v16" stroke="#efd9b4" stroke-width="8"/>`;

const ROOM_11_ART = `
<rect x="-10" y="-10" width="380" height="540" fill="#cfdde8"/>
<g fill="#c0d0df">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i % 5) * 80 + (Math.floor(i / 5) % 2) * 40 + 10}" cy="${Math.floor(i / 5) * 68 + 30}" r="5"/>`).join('')}</g>
<rect x="-10" y="520" width="380" height="210" fill="#a97c5c"/>
<g stroke="#94694b" stroke-width="2">${[555, 595, 640, 688].map(y => `<path d="M-10 ${y}H370"/>`).join('')}</g>
<rect x="-10" y="514" width="380" height="10" fill="#f4f7fa"/>
<rect x="24" y="84" width="152" height="134" rx="8" fill="#f4f7fa"/>
<rect x="32" y="92" width="136" height="118" fill="#aee0f0"/>
<path d="M32 210q34-52 70-12 30-30 66 0v12z" fill="#8cbd8a"/>
<path d="M100 92v118M32 150h136" stroke="#f4f7fa" stroke-width="6"/>
<rect x="18" y="214" width="164" height="9" rx="4" fill="#5f7390"/>
<g fill="#5f7390"><rect x="204" y="190" width="152" height="10" rx="3"/><rect x="204" y="285" width="152" height="10" rx="3"/><rect x="12" y="340" width="160" height="10" rx="3"/>
<path d="M216 200v17l17-17zM344 200v17l-17-17zM216 295v17l17-17zM344 295v17l-17-17zM24 350v17l17-17zM160 350v17l-17-17z"/></g>
<rect x="296" y="340" width="62" height="180" rx="4" fill="#f4f7fa"/>
<rect x="302" y="346" width="50" height="174" fill="#d98c6f"/>
<circle cx="311" cy="436" r="5" fill="#ffd86b"/>
<rect x="0" y="430" width="12" height="120" rx="6" fill="#5f7390"/>
<rect x="6" y="486" width="126" height="32" rx="6" fill="#5f7390"/>
<rect x="8" y="468" width="120" height="24" rx="9" fill="#fdfaf2"/>
<rect x="12" y="455" width="32" height="19" rx="9" fill="#fff" stroke="#dfe4ea" stroke-width="2"/>
<path d="M52 468h66q10 0 10 10v20H52z" fill="#3f4a7a"/>
<path d="M14 518v30M122 518v30" stroke="#5f7390" stroke-width="7"/>
<rect x="138" y="455" width="150" height="10" rx="3" fill="#8a5a3a"/>
<path d="M146 465v83M280 465v83" stroke="#8a5a3a" stroke-width="8"/>
<rect x="232" y="465" width="44" height="42" fill="#a8744f"/><path d="M246 476h16M246 496h16" stroke="#f4f7fa" stroke-width="4"/>
<ellipse cx="180" cy="592" rx="126" ry="32" fill="#4f6090" opacity=".55"/>
`;

// What the window shows at night, per room.
const NIGHT_ART = {
  6: `<rect x="44" y="94" width="92" height="96" fill="#2b3566"/><circle cx="112" cy="116" r="11"/><circle cx="62" cy="110" r="2"/><circle cx="78" cy="152" r="2"/><circle cx="124" cy="164" r="1.6"/><circle cx="96" cy="126" r="1.6"/><path d="M90 94v96M44 142h92" stroke="#cfc4b4" stroke-width="6"/>`,
  11: `<rect x="32" y="92" width="136" height="118" fill="#1f2752"/><circle cx="135" cy="120" r="13"/><circle cx="50" cy="112" r="2"/><circle cx="70" cy="140" r="1.6"/><circle cx="86" cy="104" r="2.4"/><circle cx="58" cy="184" r="1.6"/><circle cx="120" cy="178" r="2"/><circle cx="152" cy="196" r="1.6"/><path d="M100 92v118M32 150h136" stroke="#c5cbd4" stroke-width="6"/>`,
};

// Small pictures for the "where do I go?" bubble.
const HINT_ART = {
  bed: `<path d="M-11 -7v15M11 0v8M-11 3h22" stroke="#7a5238" stroke-width="3" fill="none"/><rect x="-8" y="-4" width="7" height="6" rx="2" fill="#7a5238"/><rect x="0" y="-2" width="11" height="5" fill="#7fa7d0"/>`,
  table: `<path d="M-10 -1h20M-7 0v10M7 0v10" stroke="#7a5238" stroke-width="3"/><path d="M-6 -3q0-9 6-9t6 9z" fill="#f2b632"/>`,
  window: `<rect x="-10" y="-10" width="20" height="20" rx="2" fill="#aee0f0" stroke="#7a5238" stroke-width="2"/><path d="M0 -10v20M-10 0h20" stroke="#7a5238" stroke-width="2"/>`,
  desk: `<path d="M-12 -2h24M-9 -1v11M9 -1v11" stroke="#7a5238" stroke-width="3"/><rect x="1" y="-1" width="8" height="6" fill="#7a5238"/>`,
  shelf: `<path d="M-12 2h24M-8 3v7l7-7M8 3v7l-7-7" stroke="#7a5238" stroke-width="3" fill="none"/><rect x="-6" y="-9" width="5" height="10" fill="#e0604f"/><rect x="1" y="-6" width="5" height="7" fill="#6f8fc9"/>`,
  door: `<rect x="-7" y="-11" width="14" height="21" rx="1" fill="#8fb3a8" stroke="#7a5238" stroke-width="2"/><circle cx="-3" cy="0" r="2" fill="#7a5238"/>`,
};
