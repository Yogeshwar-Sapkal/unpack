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

// Small pictures for the "where do I go?" bubble.
const HINT_ART = {
  bed: `<path d="M-11 -7v15M11 0v8M-11 3h22" stroke="#7a5238" stroke-width="3" fill="none"/><rect x="-8" y="-4" width="7" height="6" rx="2" fill="#7a5238"/><rect x="0" y="-2" width="11" height="5" fill="#7fa7d0"/>`,
  table: `<path d="M-10 -1h20M-7 0v10M7 0v10" stroke="#7a5238" stroke-width="3"/><path d="M-6 -3q0-9 6-9t6 9z" fill="#f2b632"/>`,
  door: `<rect x="-7" y="-11" width="14" height="21" rx="1" fill="#8fb3a8" stroke="#7a5238" stroke-width="2"/><circle cx="-3" cy="0" r="2" fill="#7a5238"/>`,
};
