// All pictures in MOONSOUP are drawn here as inline SVG shapes: card icons,
// chef portraits, market spirits, intent badges and the stall scenery.
// No image files, no fonts, no network: shapes only.

const G = {
  bowl: '<path d="M12 44h76a38 30 0 0 1-76 0z" fill="#2e6fd8"/><path d="M12 44h76" stroke="#fff3b0" stroke-width="6"/><path d="M34 32c-4-8 4-10 0-18M52 32c-4-8 4-10 0-18M70 32c-4-8 4-10 0-18" stroke="#ffb3d9" stroke-width="5" fill="none" stroke-linecap="round"/>',
  chili: '<path d="M28 30c34-6 52 16 46 40C69 88 44 94 26 84c16-2 30-12 34-28 3-14-8-26-32-26z" fill="#e63b2e"/><path d="M28 30c-2-10 6-18 16-18-4 6-4 12 0 18z" fill="#3f9e2c"/><path d="M40 44c10 2 16 10 15 20" stroke="#ffb3a0" stroke-width="5" fill="none" stroke-linecap="round"/>',
  flame: '<path d="M50 6c6 20 26 28 26 50a26 26 0 0 1-52 0c0-14 10-22 14-34 4 8 8 10 12 12-2-10-2-19 0-28z" fill="#ff7b2f"/><path d="M50 44c4 10 13 14 13 24a13 13 0 0 1-26 0c0-9 8-13 13-24z" fill="#ffd76a"/>',
  leaf: '<path d="M82 18C46 20 22 42 20 80c38-2 60-26 62-62z" fill="#2fbf71"/><path d="M26 74C40 52 56 36 76 26" stroke="#0c6b3c" stroke-width="5" fill="none" stroke-linecap="round"/>',
  star: '<path d="M50 6l12 30 32 3-24 21 7 32-27-17-27 17 7-32L6 39l32-3z" fill="#ffb03a" stroke="#b3541e" stroke-width="4" stroke-linejoin="round"/>',
  drop: '<path d="M50 8c14 22 26 36 26 52a26 26 0 0 1-52 0c0-16 12-30 26-52z" fill="#4da3ff"/><ellipse cx="40" cy="60" rx="7" ry="11" fill="#bdefff"/>',
  shield: '<path d="M50 6l34 12v30c0 22-15 34-34 42C31 82 16 70 16 48V18z" fill="#4da3ff" stroke="#d8f6ff" stroke-width="5"/><path d="M50 20v52M28 34h44" stroke="#d8f6ff" stroke-width="5"/>',
  sword: '<path d="M74 8l14 14-44 44-14-14z" fill="#e8f2ff" stroke="#8aa4c8" stroke-width="3"/><path d="M30 60l10 10M22 78l14-14 10 10-14 14z" fill="#ffb03a"/><circle cx="18" cy="86" r="7" fill="#b3541e"/>',
  mushroom: '<path d="M14 52a36 30 0 0 1 72 0z" fill="#e63b2e"/><circle cx="36" cy="36" r="7" fill="#fff3b0"/><circle cx="62" cy="30" r="9" fill="#fff3b0"/><path d="M38 52h24l5 34H33z" fill="#ffe3b3"/>',
  moon: '<circle cx="50" cy="50" r="40" fill="#ffe9a8"/><circle cx="36" cy="40" r="7" fill="#e8c268"/><circle cx="62" cy="62" r="9" fill="#e8c268"/><circle cx="64" cy="34" r="5" fill="#e8c268"/>',
  cake: '<rect x="16" y="48" width="68" height="38" rx="8" fill="#ff9ecb"/><path d="M16 58c10 10 16-6 26 2s14 8 24 0 12-6 18 0v-12H16z" fill="#fff7e6"/><circle cx="50" cy="36" r="11" fill="#e63b2e"/><path d="M50 26c2-8 8-12 14-12" stroke="#3f9e2c" stroke-width="4" fill="none"/>',
  coin: '<circle cx="50" cy="50" r="40" fill="#ffd76a" stroke="#b3541e" stroke-width="6"/><circle cx="50" cy="50" r="27" fill="none" stroke="#e88f2a" stroke-width="4"/><path d="M50 34v32M40 42c0-6 20-6 20 2s-20 6-20 12 20 8 20 2" stroke="#b3541e" stroke-width="5" fill="none" stroke-linecap="round"/>',
  spoon: '<ellipse cx="36" cy="32" rx="20" ry="25" fill="#d8e6f5" stroke="#8aa4c8" stroke-width="4"/><path d="M48 52L84 88" stroke="#8aa4c8" stroke-width="11" stroke-linecap="round"/>',
  mask: '<path d="M14 30c24-14 48-14 72 0-2 30-16 52-36 60C30 82 16 60 14 30z" fill="#fff7e6"/><path d="M22 26l14 12M78 26L64 38" stroke="#e63b2e" stroke-width="6" stroke-linecap="round"/><circle cx="36" cy="52" r="6" fill="#2b1503"/><circle cx="64" cy="52" r="6" fill="#2b1503"/><path d="M40 72c6 5 14 5 20 0" stroke="#e63b2e" stroke-width="5" fill="none" stroke-linecap="round"/>',
  umbrella: '<path d="M8 54a42 36 0 0 1 84 0c-9-8-17-8-21 0-5-8-16-8-21 0-5-8-16-8-21 0-4-8-12-8-21 0z" fill="#ff5d8f"/><path d="M50 18v52a10 10 0 0 0 20 0" stroke="#7a3c00" stroke-width="6" fill="none" stroke-linecap="round"/>',
  wok: '<path d="M10 42h80a40 34 0 0 1-80 0z" fill="#3b4a63"/><path d="M10 42h80" stroke="#ffd76a" stroke-width="6"/><path d="M30 30c-4-8 4-10 0-18M52 30c-4-8 4-10 0-18M72 30c-4-8 4-10 0-18" stroke="#ffb3d9" stroke-width="5" fill="none" stroke-linecap="round"/>',
  noodle: '<circle cx="50" cy="50" r="36" fill="none" stroke="#f5c95c" stroke-width="8"/><circle cx="50" cy="50" r="23" fill="none" stroke="#ffd76a" stroke-width="8"/><circle cx="50" cy="50" r="10" fill="none" stroke="#f5c95c" stroke-width="7"/><path d="M66 22L92 6M76 32L96 20" stroke="#b3541e" stroke-width="6" stroke-linecap="round"/>',
  lime: '<circle cx="50" cy="52" r="38" fill="#7fae1d"/><circle cx="50" cy="52" r="30" fill="#e6f7b0"/><path d="M50 24v56M24 40l52 24M76 40L24 64" stroke="#b8d96a" stroke-width="5"/><path d="M58 16c8-8 18-8 24-4-4 8-12 12-24 4z" fill="#2fbf71"/>',
  honey: '<path d="M30 34h40l6 52H24z" fill="#ffb03a"/><rect x="26" y="22" width="48" height="14" rx="6" fill="#b3541e"/><path d="M34 52c8 8 12-6 20 0s12 6 16-2v16H30z" fill="#ffd76a"/>',
  ghost: '<path d="M22 88V48a28 30 0 0 1 56 0v40l-11-10-11 10-11-10-11 10z" fill="#e8f6ff"/><circle cx="39" cy="48" r="6" fill="#2b3a5c"/><circle cx="61" cy="48" r="6" fill="#2b3a5c"/><ellipse cx="50" cy="64" rx="7" ry="9" fill="#2b3a5c"/>',
  crown: '<path d="M12 78l-4-44 26 18L50 24l16 28 26-18-4 44z" fill="#ffd76a" stroke="#b3541e" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="62" r="8" fill="#e63b2e"/><circle cx="28" cy="66" r="6" fill="#4da3ff"/><circle cx="72" cy="66" r="6" fill="#2fbf71"/>',
  chain: '<rect x="12" y="36" width="44" height="28" rx="14" fill="none" stroke="#ff7b2f" stroke-width="9"/><rect x="44" y="36" width="44" height="28" rx="14" fill="none" stroke="#ff3d7e" stroke-width="9"/>',
  wave: '<path d="M6 62c14-22 30-22 44 0s30 22 44 0v26H6z" fill="#ff7b2f"/><path d="M6 40c14-20 30-20 44 0s30 20 44 0" stroke="#ffd76a" stroke-width="8" fill="none" stroke-linecap="round"/>',
  rain: '<ellipse cx="50" cy="34" rx="34" ry="20" fill="#8aa4c8"/><path d="M28 62l-6 16M50 62l-6 16M72 62l-6 16" stroke="#4da3ff" stroke-width="7" stroke-linecap="round"/>',
  plum: '<circle cx="48" cy="58" r="34" fill="#8a2be2"/><ellipse cx="36" cy="46" rx="10" ry="14" fill="#c99aff"/><path d="M50 26c0-10 6-16 14-18" stroke="#5c3a1e" stroke-width="6" fill="none"/><path d="M58 14c10-6 20-4 26 2-6 8-16 10-26-2z" fill="#2fbf71"/>',
  oil: '<path d="M38 14h24l4 18 8 14v42H26V46l8-14z" fill="#e88f2a"/><rect x="36" y="6" width="28" height="12" rx="4" fill="#a81e00"/><path d="M50 44c8 12 14 18 14 26a14 14 0 0 1-28 0c0-8 6-14 14-26z" fill="#ff5d3a"/>',
  pan: '<circle cx="42" cy="54" r="34" fill="#3b4a63"/><circle cx="42" cy="54" r="25" fill="#ff9a5c"/><circle cx="34" cy="48" r="8" fill="#ffd76a"/><circle cx="52" cy="60" r="7" fill="#e63b2e"/><path d="M70 38L94 18" stroke="#2b1503" stroke-width="11" stroke-linecap="round"/>',
  veil: '<path d="M50 8c22 14 34 30 34 52a34 30 0 0 1-68 0c0-22 12-38 34-52z" fill="#b8d96a" opacity=".9"/><path d="M34 44c-4 14 2 26 12 32" stroke="#e6f7b0" stroke-width="6" fill="none" stroke-linecap="round"/>',
  pickle: '<path d="M34 88C20 60 26 26 52 12c20 12 22 44 8 70-8 12-20 14-26 6z" fill="#3f9e2c"/><circle cx="44" cy="38" r="5" fill="#b8d96a"/><circle cx="56" cy="58" r="5" fill="#b8d96a"/><circle cx="42" cy="68" r="4" fill="#b8d96a"/>',
  toss: '<circle cx="42" cy="58" r="28" fill="#a85a2b"/><path d="M62 38c10-14 24-18 32-16-2 12-12 22-26 24z" fill="#2fbf71"/><path d="M24 44c6-8 16-12 26-10" stroke="#d89a5c" stroke-width="6" fill="none" stroke-linecap="round"/>',
  yuzu: '<circle cx="50" cy="56" r="34" fill="#ffd93a"/><circle cx="38" cy="44" r="8" fill="#fff3b0"/><path d="M50 24c2-10 10-16 20-16-2 10-8 16-20 16z" fill="#2fbf71"/>',
  surge: '<path d="M56 6L22 56h22l-8 38 38-54H50z" fill="#ffd93a" stroke="#b3541e" stroke-width="4" stroke-linejoin="round"/>',
  mochi: '<ellipse cx="50" cy="60" rx="38" ry="28" fill="#fff0f6"/><ellipse cx="38" cy="48" rx="13" ry="9" fill="#ffd1ec"/><circle cx="64" cy="44" r="7" fill="#ff9ecb"/>',
  caramel: '<rect x="24" y="30" width="52" height="44" rx="10" fill="#c97a2b"/><path d="M24 44c10 10 16-6 26 2s16 8 26 0V30H24z" fill="#ffd76a"/><path d="M38 74v10M62 74v8" stroke="#c97a2b" stroke-width="8" stroke-linecap="round"/>',
  sugar: '<path d="M30 88l10-56h20l10 56z" fill="#fff7e6"/><path d="M40 32c4-12 16-12 20 0" fill="#ffb3d9"/><path d="M36 58h28" stroke="#e2549e" stroke-width="6"/>',
  syrup: '<path d="M36 16h28v18l10 12v42H26V46l10-12z" fill="#e88f2a"/><path d="M26 58c10 10 16-6 24 2s14 6 24-2v30H26z" fill="#ffd76a"/>',
  ginger: '<path d="M36 78a20 18 0 1 1 12-34 18 16 0 1 1 22 8 16 15 0 1 1-6 26z" fill="#e8c268"/><path d="M40 52c6 4 14 4 20 0M44 70c5 3 11 3 16 0" stroke="#b88a3a" stroke-width="4" fill="none"/>',
  miso: '<path d="M12 46h76a38 30 0 0 1-76 0z" fill="#8a5a2b"/><ellipse cx="50" cy="46" rx="38" ry="9" fill="#f5deb0"/><circle cx="38" cy="45" r="6" fill="#fff7e6"/><circle cx="60" cy="47" r="5" fill="#2fbf71"/>',
  soy: '<path d="M40 12h20v20l12 16v40H28V48l12-16z" fill="#3a2410"/><rect x="34" y="50" width="32" height="24" rx="4" fill="#ffd76a"/><circle cx="50" cy="62" r="7" fill="#a81e00"/>',
  anise: '<path d="M50 8l8 28 28-12-18 24 26 14-30 4 8 28-22-20-22 20 8-28-30-4 26-14L14 24l28 12z" fill="#8a5a2b"/><circle cx="50" cy="50" r="10" fill="#c98a5a"/>',
  dashi: '<path d="M14 40h72a36 38 0 0 1-72 0z" fill="#2456c8"/><path d="M28 30c-4-9 4-11 0-20M50 30c-4-9 4-11 0-20M72 30c-4-9 4-11 0-20" stroke="#bdefff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="50" cy="58" r="9" fill="#ffd76a"/>',
  truffle: '<circle cx="50" cy="56" r="34" fill="#4a2e1c"/><circle cx="36" cy="44" r="8" fill="#6b4630"/><circle cx="62" cy="66" r="9" fill="#6b4630"/><path d="M62 26c4-10 14-14 22-12" stroke="#ffd76a" stroke-width="5" fill="none"/><path d="M86 8l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffd93a"/>',
  herb: '<path d="M50 92V34" stroke="#0c6b3c" stroke-width="6"/><path d="M50 50C34 52 24 42 22 26c16-2 26 8 28 24zM50 40c16 2 26-8 28-24-16-2-26 8-28 24zM50 68C36 70 27 61 25 47c14-2 23 7 25 21zM50 62c14 2 23-7 25-21-14-2-23 7-25 21z" fill="#2fbf71"/>',
  mint: '<path d="M50 90c0-30 0-52 0-74" stroke="#0c6b3c" stroke-width="6"/><ellipse cx="34" cy="40" rx="16" ry="24" fill="#3fd4a7" transform="rotate(-28 34 40)"/><ellipse cx="66" cy="40" rx="16" ry="24" fill="#149e8c" transform="rotate(28 66 40)"/>',
  basil: '<path d="M84 14C50 16 24 40 20 78l-6 8 10-4c36-6 58-32 60-68z" fill="#2fbf71"/><path d="M28 72C42 50 58 34 78 24" stroke="#0c6b3c" stroke-width="5" fill="none"/>',
  rolls: '<rect x="14" y="38" width="58" height="26" rx="13" fill="#f5deb0" transform="rotate(-14 43 51)"/><rect x="28" y="58" width="58" height="26" rx="13" fill="#ffe9c4" transform="rotate(-14 57 71)"/><circle cx="26" cy="52" r="8" fill="#ff9a5c"/><circle cx="40" cy="74" r="8" fill="#2fbf71"/>',
  garden: '<path d="M18 88V50a32 30 0 0 1 64 0v38z" fill="#2fbf71"/><path d="M38 88V64a12 12 0 0 1 24 0v24z" fill="#5c3a1e"/><circle cx="30" cy="44" r="6" fill="#ff5d8f"/><circle cx="68" cy="40" r="6" fill="#ffd93a"/><circle cx="50" cy="30" r="6" fill="#ff9ecb"/>',
  dew: '<path d="M50 10c13 20 24 33 24 48a24 24 0 0 1-48 0c0-15 11-28 24-48z" fill="#7fe3ff"/><ellipse cx="41" cy="58" rx="6" ry="10" fill="#e6fbff"/>',
  whisk: '<path d="M50 92V58" stroke="#8aa4c8" stroke-width="9" stroke-linecap="round"/><path d="M50 58C30 48 28 22 50 8c22 14 20 40 0 50zM50 58C40 44 40 24 50 8c10 16 10 36 0 50z" fill="none" stroke="#c8d8ee" stroke-width="5"/>',
  jade: '<path d="M14 44h72a36 30 0 0 1-72 0z" fill="#149e8c"/><ellipse cx="50" cy="44" rx="36" ry="9" fill="#b8f0e0"/><circle cx="36" cy="42" r="7" fill="#2fbf71"/><circle cx="56" cy="45" r="6" fill="#ff9ecb"/><circle cx="68" cy="41" r="5" fill="#ffd93a"/>',
  ramen: '<path d="M10 46h80a40 32 0 0 1-80 0z" fill="#c81e3a"/><ellipse cx="50" cy="46" rx="40" ry="10" fill="#f5c95c"/><circle cx="36" cy="45" r="9" fill="#fff7e6"/><circle cx="36" cy="45" r="4" fill="#ffb03a"/><path d="M58 40c8-4 16 0 20 6M62 30L90 12M72 38L96 24" stroke="#b3541e" stroke-width="5" fill="none" stroke-linecap="round"/>',
  comet: '<circle cx="66" cy="62" r="24" fill="#ff7b2f"/><circle cx="58" cy="54" r="8" fill="#ffd76a"/><path d="M50 46L10 14M56 38L26 6M44 56L8 40" stroke="#ff3d7e" stroke-width="8" stroke-linecap="round"/>',
  feast: '<circle cx="50" cy="54" r="36" fill="#ffe9a8"/><circle cx="38" cy="44" r="6" fill="#e8c268"/><circle cx="62" cy="64" r="7" fill="#e8c268"/><path d="M28 30c-6-12 2-20 10-22M72 30c6-12-2-20-10-22" stroke="#ffb3d9" stroke-width="6" fill="none" stroke-linecap="round"/>',
  pepper: '<circle cx="50" cy="58" r="30" fill="#e63b2e"/><path d="M50 30c0-12 8-18 18-18-2 10-8 16-18 18z" fill="#3f9e2c"/><ellipse cx="38" cy="48" rx="9" ry="13" fill="#ff9a8a"/>',
  slap: '<path d="M34 90V44a10 10 0 0 1 20 0V30a9 9 0 0 1 18 0v26c10-4 18 2 16 12-3 16-16 24-30 24z" fill="#f5c49a"/><path d="M14 30l-8-8M20 16l-4-10" stroke="#ffd93a" stroke-width="6" stroke-linecap="round"/>',
  ladle: '<path d="M22 44h52a26 24 0 0 1-52 0z" fill="#d8e6f5" stroke="#8aa4c8" stroke-width="4"/><path d="M70 40L92 12" stroke="#8aa4c8" stroke-width="10" stroke-linecap="round"/><ellipse cx="48" cy="44" rx="26" ry="7" fill="#ffb03a"/>',
  sticks: '<path d="M30 92L72 10M52 92L88 16" stroke="#b3541e" stroke-width="8" stroke-linecap="round"/><circle cx="40" cy="40" r="13" fill="#fff7e6"/><circle cx="40" cy="40" r="6" fill="#ffb03a"/>',
  salt: '<path d="M34 30h32l6 58H28z" fill="#e8f6ff"/><rect x="32" y="16" width="36" height="16" rx="5" fill="#8aa4c8"/><path d="M50 44l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="#ffb03a"/>',
  steam: '<path d="M30 88c-10-16 10-22 0-38s10-22 2-36M56 88c-10-16 10-22 0-38s10-22 2-36M80 88c-8-14 8-20 0-34" stroke="#bdefff" stroke-width="9" fill="none" stroke-linecap="round"/>',
  heart: '<path d="M50 88C20 64 12 46 12 32a19 19 0 0 1 38-6 19 19 0 0 1 38 6c0 14-8 32-38 56z" fill="#ff5d73"/>',
  up: '<path d="M50 10l26 30H60v44H40V40H24z" fill="#fff"/>',
  plus: '<path d="M42 14h16v28h28v16H58v28H42V58H14V42h28z" fill="#fff"/>',
  skull: '<circle cx="50" cy="44" r="32" fill="#fff7e6"/><rect x="34" y="66" width="32" height="20" rx="6" fill="#fff7e6"/><circle cx="38" cy="46" r="8" fill="#2b1503"/><circle cx="62" cy="46" r="8" fill="#2b1503"/><path d="M42 86v-10M50 86v-10M58 86v-10" stroke="#2b1503" stroke-width="4"/>',
  rest: '<path d="M78 14a38 38 0 1 0 8 52A44 44 0 0 1 78 14z" fill="#ffe9a8"/>',
  shop: '<path d="M16 42l8-26h52l8 26c-8 8-16 8-24 0-8 8-16 8-24 0-8 8-16 8-20 0z" fill="#ff5d8f"/><path d="M24 56v32h52V56" fill="#ffe3b3"/><rect x="42" y="64" width="16" height="24" fill="#8a5a2b"/>',
  event: '<path d="M50 8l9 26 28 2-22 17 7 27-22-15-22 15 7-27L13 36l28-2z" fill="#ffd93a"/>',
  elite: '<path d="M50 6l12 30 32 3-24 21 7 32-27-17-27 17 7-32L6 39l32-3z" fill="#ff5d73" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>',
  treasure: '<rect x="14" y="40" width="72" height="44" rx="8" fill="#8a5a2b"/><path d="M14 52a36 24 0 0 1 72 0z" fill="#a86a35"/><rect x="42" y="48" width="16" height="22" rx="4" fill="#ffd76a"/>',
  fight: '<path d="M70 10l16 16-42 42-16-16z" fill="#e8f2ff"/><path d="M30 10L14 26l42 42 16-16z" fill="#ffd76a"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${G[name] || G.bowl}</svg>`;
}

export function chefPortrait(hero, mood = 'happy') {
  const mouth = mood === 'hurt' ? '<path d="M88 118c6-5 14-5 20 0" stroke="#7a3c00" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : '<path d="M86 114c7 7 17 7 24 0" stroke="#7a3c00" stroke-width="4" fill="none" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <path d="M52 200c2-44 20-66 46-66s44 22 46 66z" fill="${hero.coat}"/>
    <path d="M78 140h40l-6 60H84z" fill="#fff7e6"/>
    <path d="M84 148h28M86 166h24" stroke="#ffb3d9" stroke-width="5" stroke-linecap="round"/>
    <circle cx="98" cy="104" r="36" fill="#ffd9b0"/>
    <circle cx="62" cy="108" r="10" fill="#ffb3a0"/><circle cx="134" cy="108" r="10" fill="#ffb3a0"/>
    <path d="M52 84L98 8l46 76c-30-12-62-12-92 0z" fill="${hero.hat}"/>
    <ellipse cx="98" cy="86" rx="58" ry="13" fill="${hero.hat}"/>
    <circle cx="98" cy="14" r="10" fill="#ffd76a"/>
    <path d="M70 66l14 10M126 66l-14 10" stroke="#ffd76a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="84" cy="104" r="5" fill="#2b1503"/><circle cx="112" cy="104" r="5" fill="#2b1503"/>
    ${mouth}
    <path d="M140 150c18-6 30-20 34-40" stroke="#ffd9b0" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g transform="translate(150,58) scale(.62)">${G.ladle}</g>
    <path d="M30 196h74a37 26 0 0 1-74 0z" fill="#3b4a63"/><ellipse cx="67" cy="196" rx="37" ry="8" fill="#ffb03a"/>
    <path d="M48 184c-4-9 4-11 0-20M72 184c-4-9 4-11 0-20" stroke="#ffb3d9" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function enemyPortrait(enemy) {
  const { kind, hue, accent } = enemy;
  const eyes = (x1, x2, y, angry) => angry
    ? `<path d="M${x1 - 12} ${y - 16}l24 10M${x2 + 12} ${y - 16}l-24 10" stroke="#2b1503" stroke-width="7" stroke-linecap="round"/><circle cx="${x1}" cy="${y}" r="7" fill="#2b1503"/><circle cx="${x2}" cy="${y}" r="7" fill="#2b1503"/>`
    : `<circle cx="${x1}" cy="${y}" r="7" fill="#2b1503"/><circle cx="${x2}" cy="${y}" r="7" fill="#2b1503"/><circle cx="${x1 + 2}" cy="${y - 2}" r="2.4" fill="#fff"/><circle cx="${x2 + 2}" cy="${y - 2}" r="2.4" fill="#fff"/>`;
  const cheeks = `<circle cx="62" cy="118" r="11" fill="#ff9ecb" opacity=".75"/><circle cx="138" cy="118" r="11" fill="#ff9ecb" opacity=".75"/>`;
  switch (kind) {
    case 'moon': return `<svg viewBox="0 0 200 200"><circle cx="100" cy="98" r="82" fill="${enemy.phase2 ? '#ffd76a' : hue}"/><circle cx="62" cy="66" r="13" fill="#e8c268"/><circle cx="142" cy="128" r="16" fill="#e8c268"/><circle cx="140" cy="52" r="9" fill="#e8c268"/>${eyes(74, 126, 92, enemy.phase2)}${cheeks}<path d="${enemy.phase2 ? 'M66 140c20-14 48-14 68 0l-8 16H74z' : 'M72 134c16 12 40 12 56 0'}" fill="${enemy.phase2 ? '#7a1c00' : 'none'}" stroke="#7a3c00" stroke-width="6" stroke-linecap="round"/>${enemy.phase2 ? '<path d="M82 132l6 14 7-13M112 132l6 14 7-13" fill="#fff"/>' : ''}</svg>`;
    case 'dumpling': return `<svg viewBox="0 0 200 200"><path d="M24 158c-8-58 30-104 76-104s84 46 76 104c-24 14-52 8-76 8s-52 6-76-8z" fill="${hue}"/><path d="M52 66c8-14 20-20 30-18M84 54c6-12 18-18 30-16M116 58c10-10 22-12 32-8" stroke="${accent}" stroke-width="7" fill="none" stroke-linecap="round"/>${eyes(76, 124, 108)}${cheeks}<ellipse cx="100" cy="130" rx="10" ry="13" fill="#5c2a6b"/></svg>`;
    case 'lantern': return `<svg viewBox="0 0 200 200"><rect x="72" y="8" width="56" height="16" rx="6" fill="#7a3c00"/><ellipse cx="100" cy="102" rx="66" ry="80" fill="${hue}"/><path d="M62 34c-14 44-14 92 0 136M100 24v156M138 34c14 44 14 92 0 136" stroke="${accent}" stroke-width="5" fill="none" opacity=".55"/>${eyes(78, 122, 96, true)}<path d="M76 134c14-10 34-10 48 0l-6 14H82z" fill="#7a1c00"/><path d="M88 130l5 12 6-11M106 130l5 12 6-11" fill="#fff"/><path d="M86 182h28l-6 16h-16z" fill="#e63b2e"/></svg>`;
    case 'serpent': return `<svg viewBox="0 0 200 200"><path d="M34 172c40-26 92-26 132 0-14 14-38 20-66 20s-52-6-66-20z" fill="${accent}"/><path d="M52 148c32-20 64-20 96 0-12 12-30 17-48 17s-36-5-48-17z" fill="${hue}"/><path d="M100 148c-6-40 2-78 26-104" stroke="${hue}" stroke-width="34" fill="none" stroke-linecap="round"/><circle cx="132" cy="42" r="30" fill="${hue}"/><path d="M104 30c8-16 24-24 40-22-4 14-16 24-32 26z" fill="${accent}"/>${eyes(122, 148, 42, true)}<path d="M150 58l24 6-22 8" stroke="#e63b2e" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
    case 'tanuki': return `<svg viewBox="0 0 200 200"><path d="M48 62l-14-34 40 16M152 62l14-34-40 16" fill="${hue}"/><circle cx="100" cy="104" r="66" fill="${hue}"/><ellipse cx="100" cy="122" rx="42" ry="34" fill="#f5deb0"/>${eyes(76, 124, 94)}<ellipse cx="100" cy="112" rx="11" ry="8" fill="#2b1503"/><path d="M84 134c10 8 22 8 32 0" stroke="#5c3a1e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 168h96a48 26 0 0 1-96 0z" fill="${accent}"/><path d="M148 150c22-4 30-20 26-36" stroke="${accent}" stroke-width="13" fill="none" stroke-linecap="round"/></svg>`;
    case 'moth': return `<svg viewBox="0 0 200 200"><ellipse cx="44" cy="86" rx="42" ry="64" fill="${hue}" transform="rotate(-24 44 86)"/><ellipse cx="156" cy="86" rx="42" ry="64" fill="${hue}" transform="rotate(24 156 86)"/><circle cx="44" cy="76" r="15" fill="${accent}"/><circle cx="156" cy="76" r="15" fill="${accent}"/><ellipse cx="100" cy="112" rx="34" ry="62" fill="#5c2a6b"/><circle cx="100" cy="58" r="28" fill="#ffe3f2"/><path d="M84 36c-10-18-26-24-40-22M116 36c10-18 26-24 40-22" stroke="${accent}" stroke-width="6" fill="none" stroke-linecap="round"/>${eyes(88, 112, 58)}<path d="M90 74c6 5 14 5 20 0" stroke="#7a1c4e" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
    case 'crab': return `<svg viewBox="0 0 200 200"><circle cx="34" cy="66" r="30" fill="${hue}"/><circle cx="166" cy="66" r="30" fill="${hue}"/><path d="M34 66l28-24M166 66l-28-24" stroke="${accent}" stroke-width="10" stroke-linecap="round"/><ellipse cx="100" cy="122" rx="64" ry="48" fill="${hue}"/><path d="M44 158l-26 22M66 168l-14 24M156 158l26 22M134 168l14 24" stroke="${accent}" stroke-width="10" stroke-linecap="round"/><path d="M82 84V56M118 84V56" stroke="${accent}" stroke-width="7"/><circle cx="82" cy="50" r="13" fill="#fff"/><circle cx="118" cy="50" r="13" fill="#fff"/><circle cx="82" cy="50" r="6" fill="#2b1503"/><circle cx="118" cy="50" r="6" fill="#2b1503"/><path d="M76 132c14 10 34 10 48 0" stroke="#7a1c00" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
    case 'fox': return `<svg viewBox="0 0 200 200"><path d="M44 74L30 14l52 34M156 74l14-60-52 34" fill="${hue}"/><path d="M46 66l-8-34 32 20M154 66l8-34-32 20" fill="#e6fbff"/><path d="M36 92c0-40 28-64 64-64s64 24 64 64c0 46-30 82-64 96C66 174 36 138 36 92z" fill="${hue}"/><path d="M64 132c10 26 24 40 36 48 12-8 26-22 36-48-12 8-24 12-36 12s-24-4-36-12z" fill="#e6fbff"/>${eyes(74, 126, 98, true)}<ellipse cx="100" cy="140" rx="10" ry="7" fill="#123"/><circle cx="160" cy="150" r="17" fill="#7fe3ff" opacity=".85"/><circle cx="40" cy="164" r="12" fill="#7fe3ff" opacity=".7"/></svg>`;
    case 'lion': return `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="84" fill="${accent}"/><circle cx="100" cy="100" r="66" fill="${hue}"/><path d="M40 60a70 70 0 0 1 30-28M160 60a70 70 0 0 0-30-28M34 130a72 72 0 0 0 24 34M166 130a72 72 0 0 1-24 34" stroke="${accent}" stroke-width="16" fill="none" stroke-linecap="round"/>${eyes(76, 124, 92, true)}<ellipse cx="100" cy="118" rx="16" ry="11" fill="#5c6b82"/><path d="M70 146h60l-8 22H78z" fill="#fff"/><path d="M84 146l5 16 6-15M106 146l5 16 6-15" fill="#d8e6f5"/></svg>`;
    default: return `<svg viewBox="0 0 200 200"><circle cx="100" cy="104" r="72" fill="${hue}"/>${eyes(76, 124, 100)}${cheeks}</svg>`;
  }
}

export function stallsScenery() {
  const stall = (x, w, c1, c2) => `
    <g transform="translate(${x},0)">
      <rect x="6" y="86" width="${w - 12}" height="104" fill="#241243"/>
      <path d="M0 92L14 40h${w - 28}l14 52c-${w / 6} 12-${w / 6} 12-${w / 3} 0c-${w / 6} 12-${w / 6} 12-${w / 3} 0c-${w / 6} 12-${w / 6} 12-${w / 3} 0z" fill="${c1}"/>
      <path d="M${w / 3} 40l6 56M${(2 * w) / 3} 40l-6 56" stroke="${c2}" stroke-width="13"/>
      <rect x="18" y="128" width="${w - 36}" height="12" fill="#8a5a2b"/>
      <circle cx="${w / 3}" cy="116" r="13" fill="#ffd76a" opacity=".9"/><circle cx="${(2 * w) / 3}" cy="116" r="13" fill="#ff9ecb" opacity=".9"/>
      <rect x="30" y="150" width="34" height="26" rx="5" fill="#3b2478"/><rect x="${w - 64}" y="150" width="34" height="26" rx="5" fill="#57254e"/>
    </g>`;
  return `<svg viewBox="0 0 1280 190" preserveAspectRatio="none" style="width:100%;height:100%">
    ${stall(-30, 300, '#c81e5a', '#ff9ecb')}${stall(250, 280, '#2456c8', '#7fe3ff')}
    ${stall(510, 300, '#e06a06', '#ffd76a')}${stall(790, 280, '#0c8a68', '#b8f0e0')}
    ${stall(1050, 300, '#7b2ff7', '#ffb3d9')}
  </svg>`;
}

export function lanternRow() {
  const cols = ['#ff5d5d', '#ffb03a', '#ff5d8f', '#ffd93a', '#2fd4a7', '#b06bff', '#ff7b2f', '#4da3ff'];
  let out = '';
  for (let i = 0; i < 11; i += 1) {
    const x = 46 + i * 118;
    const y = 26 + (i % 2) * 20;
    out += `<div class="lant" style="left:${x}px;top:${y}px;background:radial-gradient(circle at 38% 32%,#fff3b0,${cols[i % cols.length]} 68%);animation-delay:${(i * 0.37).toFixed(2)}s"></div>`;
  }
  return out;
}
