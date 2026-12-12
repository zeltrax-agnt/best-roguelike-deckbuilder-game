// render.js — every screen as legible DOM: combat with a fanned hand
// and intent badges, the branching route map, card rewards, shop,
// rest and events. Big type first: the game must read at a glance.
'use strict';

function esc(s) {
  return String(s).replace(/[&<>"]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[ch]));
}

function hpBar(hp, max, cls) {
  const pct = Math.max(0, Math.min(100, Math.round(100 * hp / max)));
  return `<div class="hpbar ${cls || ''}"><div class="hpfill" style="width:${pct}%"></div>` +
    `<span>${Math.max(0, hp)} / ${max} HP</span></div>`;
}

function relicRow() {
  if (!S.run.relics.length) return '<span class="noreelic">No relics yet — elites drop them</span>';
  return S.run.relics.map(id => {
    const r = relicById(id);
    return `<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">${r.icon}<small>${esc(r.name)}</small></span>`;
  }).join('');
}

function routeStrip() {
  const run = S.run;
  let cells = '';
  for (let f = 0; f <= MAP_FLOORS; f++) {
    const node = run.map[f].find(n => n.id === run.currentNode);
    const visited = run.visitedFloors.includes(f);
    const meta = f === MAP_FLOORS ? ROOM_META.boss : (node ? ROOM_META[node.type] : null);
    const icon = f === MAP_FLOORS ? '🌸' : visited && meta ? meta.icon : '·';
    cells += `<span class="routecell ${f === run.floor ? 'here' : ''} ${visited ? 'done' : ''}" ` +
      `title="Floor ${f + 1}">${icon}</span>${f < MAP_FLOORS ? '<span class="routeline"></span>' : ''}`;
  }
  return `<div class="routestrip"><span class="routelabel">ROUTE</span>${cells}` +
    `<span class="routelabel bosslabel">Mother Gearbloom</span></div>`;
}

function topBar() {
  const run = S.run;
  return `<header class="topbar">
    <div class="brand"><span class="brandmark">⚙🌸</span><div>
      <div class="gametitle">BRASS &amp; BLOOM</div>
      <div class="gamesub">The Clockwork Greenhouse · seed ${esc(run.seed)}</div></div></div>
    <div class="topstats">
      <div class="stat hpstat">❤ ${hpBar(run.hp, run.maxHp)}</div>
      <div class="stat goldstat">🪙 <b>${run.gold}</b> gold</div>
      <button class="stat deckbtn" data-act="deck">🂠 Deck <b>${run.deck.length}</b></button>
      <div class="stat">Floor <b>${run.floor + 1} / ${MAP_FLOORS + 1}</b></div>
    </div>
    <div class="relicrow">${relicRow()}</div>
  </header>${routeStrip()}`;
}

function statusPills(e) {
  const pills = [];
  if (e.block > 0) pills.push(`<span class="pill block">🛡 ${e.block} Block</span>`);
  if (e.str) pills.push(`<span class="pill str">💪 ${e.str} Str</span>`);
  if (e.poison) pills.push(`<span class="pill poison">☠ ${e.poison} Poison</span>`);
  if (e.weak) pills.push(`<span class="pill weak">▼ ${e.weak} Weak</span>`);
  if (e.vuln) pills.push(`<span class="pill vuln">◎ ${e.vuln} Vulnerable</span>`);
  return pills.join('');
}

function enemyHtml(enemy, i) {
  const c = S.combat;
  const badge = intentBadge(enemy);
  const dead = enemy.hp <= 0;
  const floaters = S.floaters.filter(f => f.where === 'enemy' + i)
    .map(f => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('');
  return `<div class="enemy ${dead ? 'dead' : ''} ${c.target === i && !dead ? 'targeted' : ''} ${enemy.boss ? 'boss' : ''}"
      data-act="target" data-i="${i}" title="Click to target">
    <div class="intent" title="Next move: ${esc(enemy.intent ? enemy.intent.label : '')}">
      <span class="intenticon">${badge.icon}</span><span class="intentnum">${esc(badge.text)}</span>
      <span class="intentlabel">${esc(enemy.intent ? enemy.intent.label.replace(/\s*\d+×\d+$/, '').replace(/:.*$/, '') : '')}</span></div>
    <div class="enemyart">${enemyArt(enemy, enemy.boss ? 148 : 114)}${floaters}</div>
    <div class="enemyname">${enemy.elite ? '👑 ' : ''}${esc(enemy.name)}${enemy.boss && enemy.phase === 2 ? ' · OVERBLOOM' : ''}</div>
    ${hpBar(enemy.hp, enemy.maxHp, 'enemyhp')}
    <div class="pills">${statusPills(enemy)}</div>
  </div>`;
}

function cardHtml(entry, opts) {
  opts = opts || {};
  const d = cardDef(entry);
  const c = S.combat;
  const playable = opts.inHand && c && d.cost <= c.energy;
  const angle = opts.fan !== undefined ? (opts.fan - 2) * 4 : 0;
  const lift = opts.fan !== undefined ? Math.abs(opts.fan - 2) * 10 : 0;
  return `<div class="card type-${d.type} rarity-${d.rarity} ${opts.inHand ? (playable ? 'playable' : 'unplayable') : ''} ${opts.big ? 'big' : ''}"
      style="transform:rotate(${angle}deg) translateY(${lift}px)"
      ${opts.act ? `data-act="${opts.act}" data-i="${opts.i}"` : ''} title="${esc(d.name)}">
    <div class="cardcost">${d.cost}</div>
    <div class="cardname">${esc(d.name)}</div>
    <div class="cardart"><span>${d.icon}</span></div>
    <div class="cardtype">${d.type.toUpperCase()} · ${d.rarity.toUpperCase()}${d.exhaust ? ' · EXHAUST' : ''}${d.retain ? ' · RETAIN' : ''}</div>
    <div class="cardtext">${esc(d.text)}</div>
    ${opts.inHand ? `<div class="cardkey">${opts.i + 1}</div>` : ''}
    ${opts.price !== undefined ? `<div class="cardprice">🪙 ${opts.price}</div>` : ''}
  </div>`;
}

function renderCombat() {
  const c = S.combat, run = S.run;
  const playerFloaters = S.floaters.filter(f => f.where === 'player')
    .map(f => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('');
  const playerPills = statusPills({ block:c.block, str:c.str, weak:c.weak, vuln:c.vuln, poison:0 }) +
    (c.thorns ? `<span class="pill thorn">🌵 ${c.thorns} Thorns</span>` : '') +
    c.powers.map(p => `<span class="pill power">${p.icon} ${esc(p.name)}</span>`).join('');
  return `${topBar()}
  <main class="combat">
    <section class="battlefield">
      <div class="hero">
        <div class="heroart">${heroArt()}${playerFloaters}</div>
        <div class="heroname">Wren, Clockwork Gardener</div>
        ${hpBar(run.hp, run.maxHp)}
        <div class="pills">${playerPills || '<span class="pill dim">No statuses</span>'}</div>
        <div class="herohint">Click a card to play it on the targeted pest.<br>Keys 1–5 play · E ends turn</div>
      </div>
      <div class="enemies">${c.enemies.map(enemyHtml).join('')}</div>
      <aside class="combatlog"><h3>Turn ${c.turn} — ${c.kind === 'boss' ? 'BOSS FIGHT' : c.kind === 'elite' ? 'ELITE FIGHT' : 'Battle'}</h3>
        ${c.log.map(l => `<p>${esc(l)}</p>`).join('')}
        <p class="targethint">🎯 Target: <b>${esc(selectedEnemy() ? selectedEnemy().name : '—')}</b></p></aside>
    </section>
    <section class="handzone">
      <div class="pile drawpile" title="Draw pile">🂠<b>${c.drawPile.length}</b><small>Draw</small></div>
      <div class="energyorb" title="Energy"><span class="energynum">${c.energy}<small>/${c.maxEnergy}</small></span><small>ENERGY</small></div>
      <div class="hand">${c.hand.map((e, i) => cardHtml(e, { inHand:true, i, fan:i, act:'play' })).join('') ||
        '<div class="emptyhand">Hand empty — end your turn.</div>'}</div>
      <div class="handright">
        <button class="endturn" data-act="endturn">END TURN ▶<small>Space / E</small></button>
        <div class="pile discardpile" title="Discard pile">♻<b>${c.discard.length}</b><small>Discard</small></div>
        <div class="pile exhaustpile" title="Exhaust pile">🔥<b>${c.exhaust.length}</b><small>Exhaust</small></div>
      </div>
    </section>
  </main>`;
}

function heroArt() {
  return `<svg viewBox="0 0 100 110" width="106" height="117" role="img" aria-label="Wren the clockwork gardener">
    <path d="M28 108 L36 62 L64 62 L72 108 Z" fill="#2e7d6b"/>
    <rect x="34" y="44" width="32" height="26" rx="8" fill="#c98a3d"/>
    <circle cx="50" cy="57" r="9" fill="#f7c948"/><circle cx="50" cy="57" r="9" fill="none" stroke="#7a5514" stroke-width="3" stroke-dasharray="5 4"/>
    <circle cx="50" cy="30" r="17" fill="#f2c99a"/>
    <path d="M31 26 Q50 4 69 26 L74 30 L26 30 Z" fill="#3f9e63"/>
    <circle cx="50" cy="13" r="6" fill="#ff7fa5"/>
    <circle cx="44" cy="31" r="2.6" fill="#1c2430"/><circle cx="56" cy="31" r="2.6" fill="#1c2430"/>
    <path d="M44 39 Q50 43 56 39" stroke="#1c2430" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M34 52 Q14 62 12 82 M66 52 Q84 44 88 28" stroke="#c98a3d" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M88 28 l10 -12 M88 28 l13 -4" stroke="#dfe6ee" stroke-width="5" stroke-linecap="round"/>
    <circle cx="12" cy="86" r="8" fill="#5fd48a"/>
  </svg>`;
}

function renderMap() {
  const run = S.run;
  const open = reachableNodes(run).map(n => n.id);
  let lines = '';
  let nodes = '';
  for (const row of run.map) {
    for (const node of row) {
      const p = nodePosition(node, row.length);
      for (const nextId of node.next) {
        const next = findNode(run.map, nextId);
        const q = nodePosition(next, run.map[next.floor].length);
        const hot = node.id === run.currentNode && open.includes(nextId);
        lines += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="mapline ${hot ? 'hot' : ''}"/>`;
      }
      const meta = ROOM_META[node.type];
      const isOpen = open.includes(node.id);
      const isHere = node.id === run.currentNode;
      nodes += `<button class="mapnode type-${node.type} ${isOpen ? 'open' : ''} ${isHere ? 'here' : ''} ${node.done ? 'done' : ''}"
        style="left:${p.x}%;top:${p.y}%;--node:${meta.color}" ${isOpen ? `data-act="node" data-id="${node.id}"` : 'disabled'}
        title="${meta.label} — floor ${node.floor + 1}">
        <span class="nodeicon">${meta.icon}</span><span class="nodelabel">${meta.label}</span>
        ${isHere ? '<span class="youare">YOU</span>' : ''}</button>`;
    }
  }
  return `${topBar()}
  <main class="screen mapScreen">
    <div class="mapwrap">
      <h2>🌿 Choose your route through the greenhouse</h2>
      <p class="screenhint">Nine floors of pests, then <b>Mother Gearbloom</b> at the top.
        Elites 👑 drop relics · Rest 🔥 heals or upgrades · Shop 🪙 sells cards · Events ❓ gamble.</p>
      <div class="mapboard">
        <svg class="maplines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
        ${nodes}
      </div>
    </div>
    <aside class="sidepanel">
      <h3>Your deck (${run.deck.length})</h3>
      <div class="decklist">${deckSummary()}</div>
      <h3>Relics</h3><div class="relicrow wrap">${relicRow()}</div>
      <p class="screenhint">HP ${run.hp}/${run.maxHp} · 🪙 ${run.gold} · Kills ${run.kills}</p>
    </aside>
  </main>`;
}

function deckSummary() {
  const counts = {};
  for (const e of S.run.deck) {
    const d = cardDef(e);
    counts[d.name] = counts[d.name] || { n:0, d };
    counts[d.name].n += 1;
  }
  return Object.values(counts)
    .sort((a, b) => a.d.cost - b.d.cost || a.d.name.localeCompare(b.d.name))
    .map(({ n, d }) => `<div class="deckrow"><span class="minicost">${d.cost}</span> ${d.icon} ${esc(d.name)} <b>×${n}</b></div>`)
    .join('');
}

function renderReward() {
  const r = S.reward;
  return `${topBar()}
  <main class="screen centerScreen">
    <h2>🏆 ${r.kind === 'boss' ? 'The Gearbloom falls!' : r.kind === 'elite' ? 'Elite pruned!' : 'Victory!'}</h2>
    <p class="screenhint">Spoils: <b>🪙 ${r.gold} gold</b>${r.healed ? ` · healed ${r.healed} HP` : ''}.
      Choose <b>1 of 3 cards</b> to add to your deck — or skip to keep it lean.</p>
    <div class="choiceRow">${r.cards.map((e, i) => cardHtml(e, { big:true, act:'reward', i })).join('')}</div>
    ${r.relics && r.relics.length ? `<h3>…and claim a relic</h3>
      <div class="choiceRow">${r.relics.map((relic, i) =>
        `<button class="relicchoice ${S.reward.relicPicked === i ? 'picked' : ''}" data-act="relic" data-i="${i}">
           <span class="relicicon">${relic.icon}</span><b>${esc(relic.name)}</b><small>${esc(relic.text)}</small></button>`).join('')}</div>` : ''}
    <div class="buttonRow">
      <button class="bigbtn ghost" data-act="skipreward">Skip card</button>
      ${r.relics && r.relics.length ? '<button class="bigbtn" data-act="confirmreward">Take relic &amp; continue ▶</button>' : ''}
    </div>
  </main>`;
}

function renderShop() {
  const shop = S.shop;
  return `${topBar()}
  <main class="screen centerScreen">
    <h2>🪙 The Potting Shed Shop</h2>
    <p class="screenhint">“Mind the bees, mind the prices.” You have <b>🪙 ${S.run.gold}</b>.</p>
    <div class="choiceRow">${shop.cards.map((item, i) => item.sold
      ? '<div class="soldslot">SOLD</div>'
      : cardHtml(item.entry, { big:true, act:'buy', i, price:shopPrice(S.run, item.price) })).join('')}</div>
    <div class="choiceRow">
      ${shop.relic && !shop.relic.sold ? `<button class="relicchoice" data-act="buyrelic">
        <span class="relicicon">${shop.relic.relic.icon}</span><b>${esc(shop.relic.relic.name)}</b>
        <small>${esc(shop.relic.relic.text)}</small><span class="cardprice">🪙 ${shopPrice(S.run, shop.relic.price)}</span></button>`
        : '<div class="soldslot">Relic sold</div>'}
      <button class="relicchoice" data-act="removecard"><span class="relicicon">✂</span>
        <b>Prune a card</b><small>Remove a random starter card from your deck.</small>
        <span class="cardprice">🪙 ${shopPrice(S.run, 75)}</span></button>
      <button class="relicchoice" data-act="shopheal"><span class="relicicon">🍯</span>
        <b>Honey tonic</b><small>Heal 18 HP.</small><span class="cardprice">🪙 ${shopPrice(S.run, 50)}</span></button>
    </div>
    <p class="screenhint">${esc(S.message || '')}</p>
    <button class="bigbtn" data-act="leave">Leave shop ▶</button>
  </main>`;
}

function renderRest() {
  const healAmt = Math.round(S.run.maxHp * (hasRelic(S.run, 'moonwater') ? 0.5 : 0.3));
  return `${topBar()}
  <main class="screen centerScreen">
    <h2>🔥 Rest beneath the warm panes</h2>
    <p class="screenhint">Steam, beeswax and quiet ticking. Choose one:</p>
    <div class="choiceRow">
      <button class="relicchoice tall" data-act="restheal"><span class="relicicon">💤</span>
        <b>Rest</b><small>Heal ${healAmt} HP (${S.run.hp} → ${Math.min(S.run.maxHp, S.run.hp + healAmt)}).</small></button>
      <button class="relicchoice tall" data-act="restupgrade"><span class="relicicon">⚒</span>
        <b>Sharpen</b><small>Upgrade a card in your deck (+damage / +block / +draw).</small></button>
    </div>
    ${S.upgrading ? `<h3>Pick a card to upgrade</h3><div class="upgradeGrid">${
      S.run.deck.map((e, i) => e.up ? '' :
        `<button class="upgraderow" data-act="upgrade" data-i="${i}">${cardDef(e).icon} ${esc(cardDef(e).name)} → <b>${esc(cardDef(e).name)}+</b></button>`).join('')
    }</div>` : ''}
  </main>`;
}

function renderEvent() {
  const ev = S.event;
  return `${topBar()}
  <main class="screen centerScreen eventScreen">
    <div class="eventart">${ev.art}</div>
    <h2>${esc(ev.title)}</h2>
    <p class="eventtext">${esc(ev.text)}</p>
    ${ev.result ? `<p class="eventresult">${esc(ev.result)}</p>
      <button class="bigbtn" data-act="leave">Continue ▶</button>`
    : `<div class="choiceRow">${ev.choices.map((ch, i) =>
        `<button class="relicchoice tall" data-act="event" data-i="${i}">
           <span class="relicicon">${ch.icon}</span><b>${esc(ch.label)}</b><small>${esc(ch.hint)}</small></button>`).join('')}</div>`}
  </main>`;
}

function renderTitle() {
  return `<main class="titleScreen">
    <div class="titleArt">${enemyArt({ name:'Mother Gearbloom', hue:'#ff7fa5', shape:'bloom' }, 210)}</div>
    <h1>BRASS <span>&amp;</span> BLOOM</h1>
    <p class="tagline">A roguelike deckbuilder in a clockwork greenhouse.<br>
      Prune the pests, read their intents, and climb nine floors to Mother Gearbloom.</p>
    <div class="titleCards">
      ${['guillotine','catalyst','mainspring'].map(id => cardHtml(makeCard(id), {})).join('')}
    </div>
    <button class="bigbtn huge" data-act="newrun">🌱 Start a run</button>
    <p class="screenhint">Keyboard + mouse · 1–5 play cards · E / Space ends turn · every run is seeded and different</p>
  </main>`;
}

function renderEnd(won) {
  const run = S.run;
  return `${topBar()}
  <main class="screen centerScreen">
    <div class="eventart">${won ? '🌸⚙🌸' : '🥀'}</div>
    <h2>${won ? 'The greenhouse blooms again!' : 'Wren winds down…'}</h2>
    <p class="eventtext">${won
      ? 'Mother Gearbloom is pruned, the panes clear, and every gear in the glasshouse ticks in time.'
      : 'The pests keep the panes tonight. The seeds remember, though — plant another run.'}</p>
    <div class="endstats">
      <span>Floors climbed <b>${run.floor + 1}</b></span><span>Pests composted <b>${run.kills}</b></span>
      <span>Deck size <b>${run.deck.length}</b></span><span>Relics <b>${run.relics.length}</b></span>
      <span>Gold <b>🪙 ${run.gold}</b></span><span>Seed <b>${esc(run.seed)}</b></span>
    </div>
    <button class="bigbtn huge" data-act="newrun">🌱 New run</button>
  </main>`;
}

function deckModal() {
  if (!S.showDeck) return '';
  return `<div class="modal" data-act="deck"><div class="modalbox">
    <h3>🂠 Your deck (${S.run.deck.length}) — click anywhere to close</h3>
    <div class="decklist cols">${deckSummary()}</div>
    <h3>Relics</h3><div class="relicrow wrap">${relicRow()}</div>
  </div></div>`;
}

function render() {
  const app = document.getElementById('app');
  let html = '';
  if (S.screen === 'title') html = renderTitle();
  else if (S.screen === 'map') html = renderMap();
  else if (S.screen === 'combat') html = renderCombat();
  else if (S.screen === 'reward') html = renderReward();
  else if (S.screen === 'shop') html = renderShop();
  else if (S.screen === 'rest') html = renderRest();
  else if (S.screen === 'event') html = renderEvent();
  else if (S.screen === 'win') html = renderEnd(true);
  else if (S.screen === 'lose') html = renderEnd(false);
  app.innerHTML = html + deckModal();
}
