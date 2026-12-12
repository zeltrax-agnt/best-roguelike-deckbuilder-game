// enemies.js — greenhouse pests with telegraphed intents. Each enemy
// cycles a readable move list so the player plans around the badge
// above its head: attack, multi-hit, block, buff, or debuff.
'use strict';

const ENEMY_TYPES = {
  aphid:   { name:'Aphid Baron',    hp:[26,32], hue:'#8fd14f', shape:'beetle',
    moves:[{kind:'attack',amt:5,label:'Bite'},{kind:'buff',amt:2,label:'Sap Feast +2 Str'},{kind:'attack',amt:8,label:'Baron’s Chomp'}] },
  mite:    { name:'Rust Mite',      hp:[18,23], hue:'#e07a3f', shape:'mite',
    moves:[{kind:'multi',amt:3,hits:3,label:'Gnaw 3×3'},{kind:'attack',amt:4,label:'Rust Nip'},{kind:'debuff',amt:1,label:'Dust: Weak'}] },
  snail:   { name:'Thorn Snail',    hp:[36,44], hue:'#c9a0dc', shape:'snail',
    moves:[{kind:'block',amt:12,label:'Shell Up +12'},{kind:'attack',amt:7,label:'Thorn Ram'},{kind:'attack',amt:11,label:'Slow Crush'}] },
  moth:    { name:'Pollen Wraith',  hp:[24,30], hue:'#f2d16b', shape:'moth',
    moves:[{kind:'debuff',amt:1,label:'Pollen: Vulnerable'},{kind:'attack',amt:9,label:'Wing Slash'},{kind:'multi',amt:3,hits:2,label:'Flutter 4×2'}] },
  beetle:  { name:'Cinder Beetle',  hp:[32,40], hue:'#e05252', shape:'beetle',
    moves:[{kind:'attack',amt:10,label:'Ember Horn'},{kind:'block',amt:9,label:'Ash Carapace +9'},{kind:'attack',amt:6,label:'Spark Bite'}] },
  mantis:  { name:'Glass Mantis',   hp:[28,35], hue:'#5fd4c4', shape:'mantis',
    moves:[{kind:'multi',amt:3,hits:2,label:'Scissor 5×2'},{kind:'buff',amt:2,label:'Sharpen +2 Str'},{kind:'attack',amt:13,label:'Execution Snip'}] },
  toad:    { name:'Spore Toad',     hp:[40,48], hue:'#6fbf73', shape:'toad',
    moves:[{kind:'debuff',amt:2,label:'Spores: 2 Weak'},{kind:'attack',amt:8,label:'Tongue Lash'},{kind:'block',amt:10,label:'Bloat +10'}] },
  viper:   { name:'Wire Viper',     hp:[26,32], hue:'#7f9fe0', shape:'viper',
    moves:[{kind:'attack',amt:7,label:'Copper Fangs'},{kind:'multi',amt:3,hits:4,label:'Coil Lash 3×4'},{kind:'debuff',amt:1,label:'Static: Weak'}] },
  golem:   { name:'Sap Golem',      hp:[50,60], hue:'#d9a441', shape:'golem',
    moves:[{kind:'attack',amt:12,label:'Sap Fist'},{kind:'block',amt:14,label:'Harden +14'},{kind:'attack',amt:16,label:'Amber Slam'}] },
  bat:     { name:'Night Pollinator', hp:[22,28], hue:'#9a7fe0', shape:'moth',
    moves:[{kind:'attack',amt:6,label:'Dusk Dive'},{kind:'buff',amt:2,label:'Nectar +2 Str'},{kind:'multi',amt:3,hits:3,label:'Wingbeat 4×3'}] },
  duchess: { name:'Duchess of Mildew', hp:[82,92], hue:'#b8e6c9', shape:'moth', elite:true,
    moves:[{kind:'debuff',amt:2,label:'Mildew Court: 2 Vuln'},{kind:'multi',amt:4,hits:2,label:'Fan Blades 6×2'},{kind:'block',amt:16,label:'Powdered Guard +16'},{kind:'attack',amt:17,label:'Off With the Bud'}] },
  warden:  { name:'The Pruning Warden', hp:[94,106], hue:'#e08a5f', shape:'golem', elite:true,
    moves:[{kind:'attack',amt:14,label:'Shear Arc'},{kind:'buff',amt:3,label:'Overclock +3 Str'},{kind:'multi',amt:5,hits:2,label:'Twin Shears 7×2'},{kind:'block',amt:18,label:'Iron Apron +18'}] },
  boss:    { name:'Mother Gearbloom', hp:[195,195], hue:'#ff7fa5', shape:'bloom', boss:true,
    moves:[{kind:'attack',amt:13,label:'Petal Guillotine'},{kind:'debuff',amt:2,label:'Choking Pollen: 2 Weak'},{kind:'multi',amt:4,hits:3,label:'Gear Petals 6×3'},{kind:'block',amt:22,label:'Brass Calyx +22'}],
    phase2Moves:[{kind:'attack',amt:19,label:'OVERBLOOM SLAM'},{kind:'multi',amt:5,hits:3,label:'Razor Pollen 7×3'},{kind:'buff',amt:3,label:'Second Spring +3 Str'},{kind:'debuff',amt:2,label:'Thorn Curse: 2 Vuln'}] },
};

function spawnEnemy(typeId, rng, floor) {
  const t = ENEMY_TYPES[typeId];
  const hp = Math.round(t.hp[0] + rng() * (t.hp[1] - t.hp[0]) + floor * 1.6);
  return {
    typeId, name:t.name, hue:t.hue, shape:t.shape,
    hp, maxHp:hp, block:0, str:0, weak:0, vuln:0, poison:0,
    moveIndex: Math.floor(rng() * t.moves.length),
    intent:null, elite:!!t.elite, boss:!!t.boss, phase:1, flash:0,
  };
}

function enemyMoves(enemy) {
  const t = ENEMY_TYPES[enemy.typeId];
  if (enemy.boss && enemy.phase === 2 && t.phase2Moves) return t.phase2Moves;
  return t.moves;
}

function rollIntent(enemy) {
  const moves = enemyMoves(enemy);
  enemy.intent = moves[enemy.moveIndex % moves.length];
  enemy.moveIndex += 1;
  return enemy.intent;
}

function intentBadge(enemy) {
  const m = enemy.intent;
  if (!m) return { icon:'?', text:'…' };
  if (m.kind === 'attack') return { icon:'⚔', text:String(m.amt + enemy.str) };
  if (m.kind === 'multi') return { icon:'⚔', text:(m.amt + enemy.str) + '×' + m.hits };
  if (m.kind === 'block') return { icon:'🛡', text:String(m.amt) };
  if (m.kind === 'buff') return { icon:'⬆', text:'+' + m.amt + ' Str' };
  return { icon:'☠', text:m.amt + (/Vuln/.test(m.label) ? ' Vuln' : ' Weak') };
}

function encounterForFloor(rng, floor, kind) {
  if (kind === 'boss') return ['boss'];
  if (kind === 'elite') return [rng() < 0.5 ? 'duchess' : 'warden'];
  const early = ['aphid','mite','snail','moth','beetle'];
  const late = ['mantis','toad','viper','golem','bat','beetle','snail'];
  const pool = floor <= 3 ? early : early.concat(late);
  const count = floor <= 2 ? 2 : (rng() < 0.38 ? 3 : 2);
  const picks = [];
  while (picks.length < count) {
    const id = pool[Math.floor(rng() * pool.length)];
    if (picks.filter(p => p === id).length < 2) picks.push(id);
  }
  return picks;
}

// Original inline-SVG pest portraits: one silhouette family per shape,
// tinted per species, with big readable eyes for the contact sheet.
function enemyArt(enemy, size) {
  const c = enemy.hue, s = size || 150;
  const eyeAt = { beetle:[42,58,35], moth:[43,57,34], mantis:[43,57,30], viper:[74,86,35],
    bloom:[42,58,50], golem:[43,57,26], mite:[43,57,26] }[enemy.shape] || [42,58,46];
  const eyes = `<circle cx="${eyeAt[0]}" cy="${eyeAt[2]}" r="6.4" fill="#fff"/><circle cx="${eyeAt[1]}" cy="${eyeAt[2]}" r="6.4" fill="#fff"/>` +
    `<circle cx="${eyeAt[0]}" cy="${eyeAt[2] + 1}" r="3.1" fill="#1c2430"/><circle cx="${eyeAt[1]}" cy="${eyeAt[2] + 1}" r="3.1" fill="#1c2430"/>`;
  let body = '';
  if (enemy.shape === 'beetle') body =
    `<ellipse cx="50" cy="58" rx="30" ry="34" fill="${c}"/><path d="M50 26 V92" stroke="#1c2430" stroke-width="3"/>` +
    `<path d="M24 44 L6 30 M24 62 L4 62 M26 80 L10 94 M76 44 L94 30 M76 62 L96 62 M74 80 L90 94" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` +
    `<circle cx="50" cy="34" r="15" fill="${c}"/><path d="M40 22 Q32 6 20 6 M60 22 Q68 6 80 6" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  else if (enemy.shape === 'moth') body =
    `<ellipse cx="22" cy="52" rx="22" ry="34" fill="${c}" opacity=".85" transform="rotate(-24 22 52)"/>` +
    `<ellipse cx="78" cy="52" rx="22" ry="34" fill="${c}" opacity=".85" transform="rotate(24 78 52)"/>` +
    `<ellipse cx="50" cy="58" rx="13" ry="32" fill="#2b3444"/><circle cx="50" cy="34" r="14" fill="${c}"/>` +
    `<path d="M42 22 Q30 4 16 8 M58 22 Q70 4 84 8" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<circle cx="20" cy="48" r="6" fill="#1c2430" opacity=".55"/><circle cx="80" cy="48" r="6" fill="#1c2430" opacity=".55"/>`;
  else if (enemy.shape === 'snail') body =
    `<path d="M14 88 Q50 66 88 88 L88 96 L14 96 Z" fill="${c}"/>` +
    `<circle cx="46" cy="52" r="34" fill="${c}"/><circle cx="46" cy="52" r="23" fill="none" stroke="#1c2430" stroke-width="4" opacity=".5"/>` +
    `<circle cx="46" cy="52" r="12" fill="none" stroke="#1c2430" stroke-width="4" opacity=".5"/>` +
    `<path d="M78 78 Q92 58 88 40 M70 80 Q78 60 70 44" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<circle cx="88" cy="38" r="7" fill="#fff"/><circle cx="70" cy="42" r="7" fill="#fff"/><circle cx="88" cy="39" r="3.4" fill="#1c2430"/><circle cx="70" cy="43" r="3.4" fill="#1c2430"/>`;
  else if (enemy.shape === 'toad') body =
    `<ellipse cx="50" cy="66" rx="38" ry="28" fill="${c}"/><circle cx="30" cy="40" r="12" fill="${c}"/><circle cx="70" cy="40" r="12" fill="${c}"/>` +
    `<circle cx="30" cy="40" r="6" fill="#fff"/><circle cx="70" cy="40" r="6" fill="#fff"/><circle cx="30" cy="41" r="3" fill="#1c2430"/><circle cx="70" cy="41" r="3" fill="#1c2430"/>` +
    `<path d="M32 74 Q50 84 68 74" stroke="#1c2430" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    `<circle cx="24" cy="60" r="5" fill="#1c2430" opacity=".35"/><circle cx="76" cy="58" r="6" fill="#1c2430" opacity=".35"/><circle cx="52" cy="54" r="4" fill="#1c2430" opacity=".35"/>`;
  else if (enemy.shape === 'viper') body =
    `<path d="M18 92 Q50 70 30 52 Q12 36 38 26 Q66 16 78 34" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round"/>` +
    `<circle cx="80" cy="36" r="15" fill="${c}"/><path d="M92 40 L104 36 M92 44 L102 50" stroke="#e05252" stroke-width="3.4" stroke-linecap="round"/>`;
  else if (enemy.shape === 'mantis') body =
    `<ellipse cx="50" cy="78" rx="17" ry="24" fill="${c}"/>` +
    `<path d="M50 62 L50 40" stroke="${c}" stroke-width="13" stroke-linecap="round"/>` +
    `<path d="M46 52 Q20 52 14 30 L26 26 Q30 42 44 44 M54 52 Q80 52 86 30 L74 26 Q70 42 56 44" fill="${c}"/>` +
    `<path d="M14 30 L6 16 M86 30 L94 16" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M42 88 L22 100 M58 88 L78 100" stroke="${c}" stroke-width="7" stroke-linecap="round"/>` +
    `<circle cx="50" cy="30" r="16" fill="${c}"/>` +
    `<path d="M40 18 Q34 4 24 4 M60 18 Q66 4 76 4" stroke="${c}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  else if (enemy.shape === 'bloom') body =
    [0,45,90,135,180,225,270,315].map(a =>
      `<ellipse cx="50" cy="22" rx="13" ry="24" fill="${c}" transform="rotate(${a} 50 52)"/>`).join('') +
    `<circle cx="50" cy="52" r="24" fill="#f7c948"/><circle cx="50" cy="52" r="24" fill="none" stroke="#b8860b" stroke-width="4" stroke-dasharray="7 6"/>`;
  else body = // golem / mite: chunky clockwork body
    `<rect x="24" y="34" width="52" height="52" rx="14" fill="${c}"/>` +
    `<circle cx="50" cy="62" r="15" fill="#f7c948"/><circle cx="50" cy="62" r="15" fill="none" stroke="#1c2430" stroke-width="3" stroke-dasharray="6 5"/>` +
    `<path d="M24 52 L6 66 M76 52 L94 66 M36 86 L30 98 M64 86 L70 98" stroke="${c}" stroke-width="9" stroke-linecap="round"/>` +
    `<circle cx="50" cy="26" r="14" fill="${c}"/>`;
  const face = (enemy.shape === 'snail' || enemy.shape === 'toad') ? '' : eyes;
  return `<svg viewBox="0 0 100 104" width="${s}" height="${Math.round(s * 1.04)}" role="img" aria-label="${enemy.name}">${body}${face}</svg>`;
}
