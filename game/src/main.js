// The Ninth Carriage — engine and renderer.
// You are the conductor of a clockwork night train whose crew has mutinied.
// Fight carriage by carriage to the locomotive, draft cards from the
// wreckage, and punch the Engine Heart's ticket before dawn. This file
// owns run state, combat, every screen and input; cards.js, enemies.js,
// art.js, audio.js and map.js hold the data and drawings it renders.

import { CARDS, RELICS, EVENTS, cardById, draftPool, fxOf, costOf, textOf, needsTarget, relicById } from './cards.js';
import { ENEMIES, enemyById, encounterFor, intentLabel } from './enemies.js';
import { carriageScene, conductorSVG, enemySVG, cardArt, trainSVG, NODE_ICONS, NODE_LABELS } from './art.js';
import { sfx, startRailLoop } from './audio.js';
import { mulberry32, generateMap, nodeById, FLOORS } from './map.js';

const $ = (sel) => document.querySelector(sel);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const params = new URLSearchParams(location.search);

let uidSeq = 1;
const entry = (id, up = false) => ({ id, up, uid: uidSeq++ });

let S = null;   // run state
let C = null;   // combat state, null outside combat

function newRun(seed) {
  const rng = mulberry32(seed);
  const deck = [
    ...Array.from({ length: 5 }, () => entry('ticket-punch')),
    ...Array.from({ length: 4 }, () => entry('brass-guard')),
    entry('lantern-swing'),
  ];
  return {
    seed, rng, screen: 'title', hp: 80, maxHp: 80, gold: 99,
    deck, relics: [], rows: generateMap(rng),
    currentId: 0, visited: new Set([0]), floor: 0,
    kills: 0, cardsPlayed: 0, startedAt: Date.now(),
    draft: null, shop: null, event: null, pendingRelic: null,
    message: '', deckReturn: null,
  };
}

const hasRelic = (id) => S.relics.includes(id);
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(S.rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function pickWeightedCard() {
  const pool = draftPool();
  const roll = S.rng();
  const rarity = roll < 0.58 ? 'common' : roll < 0.9 ? 'uncommon' : 'rare';
  const ofRarity = pool.filter((c) => c.rarity === rarity);
  return ofRarity[Math.floor(S.rng() * ofRarity.length)];
}
function gainRelic(specific = null) {
  const unowned = RELICS.filter((r) => !S.relics.includes(r.id));
  if (!unowned.length) { S.gold += 50; return null; }
  const relic = specific ? relicById(specific)
    : unowned[Math.floor(S.rng() * unowned.length)];
  S.relics.push(relic.id);
  if (relic.id === 'coal-heart') { S.maxHp += 8; S.hp = Math.min(S.maxHp, S.hp + 8); }
  return relic;
}
function healPlayer(amount) {
  const before = S.hp;
  S.hp = Math.min(S.maxHp, S.hp + amount);
  return S.hp - before;
}

// ---------- shared rendering ----------
function renderHud() {
  const floorLabel = S.screen === 'title' ? 'DEPARTING MIDNIGHT'
    : `CARRIAGE ${Math.min(S.floor, FLOORS)} OF ${FLOORS}`;
  $('#hud').innerHTML = `
    <div class="hud-title">THE NINTH CARRIAGE<small>${floorLabel} · SEED ${S.seed}</small></div>
    <div class="hud-pill" title="Health">♥
      <span class="hpbar"><div style="width:${Math.max(0, S.hp / S.maxHp * 100)}%"></div></span>
      ${S.hp}/${S.maxHp}</div>
    <div class="hud-pill" title="Brass coins">◉ ${S.gold}<span class="lbl">COINS</span></div>
    <div class="hud-pill" title="Cards in deck">▦ ${S.deck.length}<span class="lbl">DECK</span></div>
    <div class="relic-row">${S.relics.map((id) => {
      const r = relicById(id);
      return `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
    }).join('')}</div>
    <button class="hud-btn" id="hud-deck" title="View deck (D)">Deck</button>
    <button class="hud-btn" id="hud-restart" title="Abandon run, new seed">↻ New run</button>`;
  $('#hud-deck').onclick = () => { if (S.screen !== 'deck') { S.deckReturn = S.screen; S.screen = 'deck'; render(); } };
  $('#hud-restart').onclick = () => { startRun((Math.random() * 1e9) | 0); };
}

function cardHTML(e, opts = {}) {
  const c = cardById(e.id);
  const cost = costOf(e);
  const unaffordable = opts.energy !== undefined && cost > opts.energy;
  const rarityMark = { common: '●', uncommon: '◆', rare: '★', starter: '○' }[c.rarity];
  return `<article class="card ${c.type} ${unaffordable ? 'unaffordable' : ''} ${opts.selected ? 'selected' : ''}"
      ${opts.attrs || ''} style="transform: rotate(${opts.tilt || 0}deg) translateY(${opts.lift || 0}px)"
      title="${esc(c.name)}${e.up ? ' (upgraded)' : ''} — ${esc(textOf(e))}">
    <span class="cost">${cost}</span>
    <span class="rarity-dot" title="${c.rarity}">${rarityMark}</span>
    <div class="card-name">${esc(c.name)}${e.up ? ' +' : ''}</div>
    <div class="card-type">${c.type}</div>
    ${cardArt(c.icon, c.hue)}
    <p class="card-text">${esc(textOf(e))}</p>
    ${opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : ''}
  </article>`;
}

function floater(text, xPct, yPct, cls = '') {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${xPct}%`; el.style.top = `${yPct}%`;
  $('#floaters').appendChild(el);
  setTimeout(() => el.remove(), 1150);
}
function banner(text) {
  const el = document.createElement('div');
  el.className = 'turn-banner'; el.textContent = text;
  $('#floaters').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}
function say(text) { $('#status').textContent = text; }

// ---------- the route map ----------
function reachableIds() {
  const node = nodeById(S.rows, S.currentId);
  return node ? node.next : [];
}

function renderMap() {
  $('#scene').innerHTML = carriageScene(false);
  $('#board').innerHTML = ''; $('#handbar').innerHTML = '';
  const W = 1160, H = 452;
  const pos = (n) => ({
    x: 56 + (n.floor / FLOORS) * (W - 112),
    y: 74 + n.lane * ((H - 140) / 2),
  });
  const reach = new Set(reachableIds());
  let rails = '';
  for (const row of S.rows) for (const n of row) for (const nextId of n.next) {
    const a = pos(n), b = pos(nodeById(S.rows, nextId));
    const live = n.id === S.currentId;
    rails += `<path d="M${a.x} ${a.y} C ${a.x + 44} ${a.y}, ${b.x - 44} ${b.y}, ${b.x} ${b.y}"
      fill="none" stroke="${live ? '#ffd98a' : '#5e6a96'}" stroke-width="${live ? 5 : 3}"
      stroke-dasharray="${live ? '0' : '7 7'}" opacity="${live ? 1 : 0.65}"/>`;
  }
  const nodes = S.rows.flat().map((n) => {
    const p = pos(n);
    const cls = ['map-node',
      S.visited.has(n.id) ? 'done' : '',
      n.id === S.currentId ? 'current' : '',
      reach.has(n.id) ? 'reachable' : '',
      n.kind === 'boss' ? 'boss-node' : ''].join(' ');
    const tip = reach.has(n.id) || n.kind === 'boss'
      ? `<span class="node-tip">${esc(NODE_LABELS[n.kind])}</span>` : '';
    return `<button class="${cls}" style="left:${p.x}px; top:${p.y}px" data-node="${n.id}"
      title="${esc(NODE_LABELS[n.kind])} — carriage ${n.floor}">${NODE_ICONS[n.kind]}${tip}</button>`;
  }).join('');
  $('#overlay').innerHTML = `<section class="screen">
    <h2>THE LINE AHEAD</h2>
    <p class="sub">${esc(S.message || 'Choose the next carriage. Every junction is a gamble: rest, shop, ' +
      'or fight the mutiny for better cards. The Engine Heart waits in the locomotive.')}</p>
    <div class="map-wrap">
      <svg class="map-svg" viewBox="0 0 ${W} ${H}">${rails}</svg>${nodes}
    </div>
    <div class="map-legend">
      <span><b>⚔</b> fight</span><span><b>☠</b> elite (relic)</span><span><b>☾</b> rest / upgrade</span>
      <span><b>⚖</b> trolley shop</span><span><b>?</b> strange carriage</span><span><b>♥</b> the Engine Heart</span>
    </div>
  </section>`;
  document.querySelectorAll('[data-node]').forEach((el) => {
    el.onclick = () => {
      const id = Number(el.dataset.node);
      if (reachableIds().includes(id)) enterNode(id);
    };
  });
  say('Route map. Choose a highlighted carriage.');
}

function enterNode(id) {
  const node = nodeById(S.rows, id);
  S.currentId = id; S.floor = node.floor; S.visited.add(id); S.message = '';
  sfx.unlock(); startRailLoop();
  if (node.kind === 'combat' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(node.kind);
  } else if (node.kind === 'rest') { S.screen = 'rest'; render(); }
  else if (node.kind === 'shop') { openShop(); }
  else if (node.kind === 'event') {
    S.event = EVENTS[Math.floor(S.rng() * EVENTS.length)];
    S.screen = 'event'; render();
  }
}

// ---------- combat setup ----------
function makeEnemy(id, floor, kind) {
  const def = enemyById(id);
  const scale = kind === 'boss' ? 1 : 1 + floor * 0.03 + (kind === 'elite' ? 0.1 : 0);
  const hp = Math.round((def.hp[0] + S.rng() * (def.hp[1] - def.hp[0])) * scale);
  const e = {
    uid: uidSeq++, def, name: def.name, art: def.art, hp, maxHp: hp,
    block: 0, pressure: 0, rust: hasRelic('rusty-bell') ? 3 : 0,
    exposed: hasRelic('signal-lamp') ? 1 : 0, damped: 0,
    patternIdx: Math.floor(S.rng() * def.pattern.length), intent: null, enraged: false,
  };
  rollIntent(e);
  return e;
}

function rollIntent(e) {
  const raw = e.def.pattern[e.patternIdx % e.def.pattern.length];
  e.patternIdx++;
  const bonus = Math.floor(S.floor / 5) + (e.enraged ? 3 : 0);
  e.intent = { ...raw };
  if (e.intent.dmg) e.intent.dmg += bonus;
  if (e.def.id === 'engine-heart' && !e.enraged && e.hp <= e.maxHp / 2) {
    e.enraged = true; e.intent = { kind: 'buff', pressure: 4 };
    log('The Engine Heart cracks open — it is ENRAGED!');
  }
}

function startCombat(kind) {
  const ids = encounterFor(S.floor, S.rng, kind);
  C = {
    kind, turn: 0, energy: 0, busy: false, selected: null,
    draw: shuffle([...S.deck]), hand: [], discard: [], exhaust: [],
    enemies: ids.map((id) => makeEnemy(id, S.floor, kind)),
    block: hasRelic('iron-umbrella') ? 6 : 0,
    pressure: hasRelic('conductor-cap') ? 1 : 0,
    poise: 0, barbs: 0, damped: 0, drawPerTurn: 0, energyPerTurn: 0,
    mend: 0, energyNext: 0, log: [],
  };
  S.screen = 'combat';
  if (kind === 'boss') { sfx.whistle(); log('THE ENGINE HEART. Punch its ticket, conductor.'); }
  else if (kind === 'elite') log('An elite of the mutiny blocks the aisle!');
  else log(`Carriage ${S.floor}: the crew has mutinied. Tickets, please.`);
  beginPlayerTurn(true);
}

function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!C.draw.length) {
      if (!C.discard.length) return;
      C.draw = shuffle(C.discard); C.discard = [];
      log('Discard shuffled back into the deck.');
    }
    if (C.hand.length >= 10) return;
    C.hand.push(C.draw.pop());
  }
}

function beginPlayerTurn(first = false) {
  C.turn++;
  if (!first) C.block = 0;
  C.energy = 3 + C.energyPerTurn + C.energyNext;
  C.energyNext = 0;
  if (first && hasRelic('brass-key')) C.energy += 1;
  if (hasRelic('spare-boiler') && C.turn % 3 === 0) C.energy += 1;
  if (C.mend) healPlayer(C.mend);
  drawCards(5 + C.drawPerTurn + (first && hasRelic('pocket-watch-relic') ? 1 : 0));
  C.selected = null;
  render();
}

function log(text) {
  if (!C) return;
  C.log.unshift(text);
  C.log = C.log.slice(0, 4);
}

// ---------- combat rendering ----------
function statusChips(list) {
  return `<div class="status-row">${list.filter(Boolean).map(
    ([text, cls, title]) => `<span class="status-chip ${cls}" title="${esc(title)}">${esc(text)}</span>`).join('')}</div>`;
}

function renderCombat() {
  $('#scene').innerHTML = carriageScene(C.kind === 'boss');
  $('#overlay').innerHTML = '';
  const heroChips = [
    C.block > 0 && [`⛨ ${C.block} Guard`, 'good', 'Guard absorbs damage this turn'],
    C.pressure > 0 && [`▲ ${C.pressure} Pressure`, 'good', 'Your attacks deal more damage'],
    C.poise > 0 && [`♜ ${C.poise} Poise`, 'good', 'Your Guard cards give more'],
    C.barbs > 0 && [`✜ ${C.barbs} Barbs`, 'good', 'Attackers take damage'],
    C.damped > 0 && [`☾ Damped ${C.damped}`, 'bad', 'Your attacks deal 25% less'],
    C.energyPerTurn > 0 && [`♨ +${C.energyPerTurn} Steam/turn`, 'good', 'Extra Steam every turn'],
    C.drawPerTurn > 0 && [`☰ +${C.drawPerTurn} draw/turn`, 'good', 'Draw extra cards every turn'],
  ];
  const enemies = C.enemies.map((e, i) => {
    const intent = intentLabel(e.intent, e.pressure);
    const targetable = C.selected !== null && e.hp > 0;
    const chips = [
      e.block > 0 && [`⛨ ${e.block}`, 'good', 'Enemy Guard'],
      e.rust > 0 && [`☣ Rust ${e.rust}`, 'bad', 'Takes Rust damage each turn, then Rust fades by 1'],
      e.exposed > 0 && [`✺ Exposed ${e.exposed}`, 'bad', 'Takes 50% more attack damage'],
      e.damped > 0 && [`☾ Damped ${e.damped}`, 'bad', 'Attacks deal 25% less'],
      e.pressure > 0 && [`▲ +${e.pressure}`, 'bad', 'Attacks deal more damage'],
      e.enraged && ['ENRAGED', 'bad', 'The Engine Heart is enraged'],
    ];
    return `<div class="enemy-wrap ${e.def.tier === 'boss' ? 'boss' : ''} ${targetable ? 'targetable' : ''}"
        data-enemy="${e.uid}" id="enemy-${e.uid}">
      <div class="intent" title="${esc(intent.title)}"><span>${intent.icon}</span>${intent.text}
        <span class="intent-word">INTENT</span></div>
      ${enemySVG(e.art)}
      <div><span class="actor-name ${e.def.tier === 'boss' ? 'boss-name' : ''}">${esc(e.name)}</span></div>
      <div class="enemy-hp"><div class="hpbar"><div style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div></div>
      <div class="hp-num">♥ ${Math.max(0, e.hp)} / ${e.maxHp}</div></div>
      ${statusChips(chips)}
    </div>`;
  }).join('');
  $('#board').innerHTML = `
    <div class="combat-log">${C.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="actors">
      <div class="hero-wrap" id="hero">
        ${C.block > 0 ? `<div class="guard-badge">⛨ ${C.block}</div>` : ''}
        ${conductorSVG()}
        <div><span class="actor-name">You · The Conductor</span></div>
        <div class="enemy-hp"><div class="hpbar"><div style="width:${Math.max(0, S.hp / S.maxHp * 100)}%"></div></div>
        <div class="hp-num">♥ ${S.hp} / ${S.maxHp}</div></div>
        ${statusChips(heroChips)}
      </div>
      <div class="enemies">${enemies}</div>
    </div>`;
  document.querySelectorAll('[data-enemy]').forEach((el) => {
    el.onclick = () => {
      if (C.selected !== null && !C.busy) playCard(C.selected, Number(el.dataset.enemy));
    };
  });

  const n = C.hand.length;
  const hand = C.hand.map((e, i) => cardHTML(e, {
    energy: C.energy, selected: C.selected === i, keyHint: i + 1,
    tilt: (i - (n - 1) / 2) * 3.2, lift: Math.abs(i - (n - 1) / 2) * 7,
    attrs: `data-hand="${i}"`,
  })).join('');
  $('#handbar').innerHTML = `
    <div class="steam-gauge">
      <div class="steam-orb"><div><b>${C.energy}</b><br><small>STEAM</small></div></div>
      <div class="pile">Draw pile <b>${C.draw.length}</b></div>
    </div>
    <div class="hand">${hand || '<p class="sub">No cards in hand.</p>'}</div>
    <div class="end-turn">
      <button id="end-turn" ${C.busy ? 'disabled' : ''}>END<br>TURN ➤</button>
      <small>Discard <b>${C.discard.length}</b> · Exhaust <b>${C.exhaust.length}</b><br>Keys 1–${n} play · E ends turn</small>
    </div>`;
  document.querySelectorAll('[data-hand]').forEach((el) => {
    el.onclick = () => { if (!C.busy) clickCard(Number(el.dataset.hand)); };
  });
  $('#end-turn').onclick = () => { if (!C.busy) endPlayerTurn(); };
  say(C.selected !== null ? 'Choose an enemy to target.' :
    `Turn ${C.turn}. ${C.energy} Steam. ${C.hand.length} cards in hand.`);
}

// ---------- playing cards ----------
function clickCard(i) {
  const e = C.hand[i];
  if (!e || costOf(e) > C.energy) { sfx.hurt(); return; }
  sfx.unlock();
  const alive = C.enemies.filter((x) => x.hp > 0);
  if (needsTarget(e) && alive.length > 1 && C.selected !== i) {
    C.selected = i; render(); return;
  }
  playCard(i, alive[0] ? alive[0].uid : null);
}

function damageEnemy(e, raw, isAttack = true) {
  if (e.hp <= 0) return 0;
  let amount = raw;
  if (isAttack && e.exposed > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(e.block, amount);
  e.block -= blocked;
  const dealt = amount - blocked;
  e.hp -= dealt;
  const el = document.getElementById(`enemy-${e.uid}`);
  const rect = el ? el.getBoundingClientRect() : null;
  const stage = $('#stage').getBoundingClientRect();
  const x = rect ? (rect.left + rect.width / 2 - stage.left) / stage.width * 100 : 75;
  const y = rect ? (rect.top + 90 - stage.top) / stage.height * 100 : 35;
  floater(blocked && !dealt ? `⛨ ${blocked}` : `-${dealt}`, x, y, blocked && !dealt ? 'guard' : '');
  if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  if (e.hp <= 0) {
    S.kills++;
    if (el) el.classList.add('dying');
    sfx.death();
    log(`${e.name} is punched out of the mutiny!`);
  }
  return dealt;
}

function damagePlayer(raw, source = null) {
  let amount = raw;
  if (source && source.damped > 0) amount = Math.floor(amount * 0.75);
  const blocked = Math.min(C.block, amount);
  C.block -= blocked;
  const dealt = amount - blocked;
  S.hp -= dealt;
  const hero = $('#hero');
  if (hero) { hero.classList.remove('shake'); void hero.offsetWidth; hero.classList.add('shake'); }
  floater(dealt > 0 ? `-${dealt}` : `⛨ ${blocked}`, 17, 38, dealt > 0 ? 'hurt' : 'guard');
  if (dealt > 0) sfx.hurt(); else sfx.block();
  if (source && C.barbs > 0 && source.hp > 0) damageEnemy(source, C.barbs, false);
  return dealt;
}

function playCard(i, targetUid) {
  const e = C.hand[i];
  if (!e) return;
  const fx = fxOf(e);
  const cost = costOf(e);
  if (cost > C.energy) return;
  C.energy -= cost;
  C.hand.splice(i, 1);
  C.selected = null;
  S.cardsPlayed++;
  const c = cardById(e.id);
  sfx.card();
  log(`You play ${c.name}${e.up ? ' +' : ''}.`);
  const hero = $('#hero');
  if (hero && c.type === 'attack') { hero.classList.add('lunge'); setTimeout(() => hero.classList.remove('lunge'), 420); }

  const alive = () => C.enemies.filter((x) => x.hp > 0);
  const targets = fx.all ? alive()
    : alive().filter((x) => x.uid === targetUid).concat(alive().slice(0, 1)).slice(0, 1);
  let killedAny = false;

  if (fx.loseHp) { S.hp -= fx.loseHp; floater(`-${fx.loseHp}`, 17, 34, 'hurt'); }
  if (fx.blockDmg) {
    const amount = C.block + C.pressure;
    for (const t of targets) { if (damageEnemy(t, amount) && t.hp <= 0) killedAny = true; }
    sfx.hit();
  }
  if (fx.dmg) {
    let dmg = fx.dmg + C.pressure;
    if (C.damped > 0) dmg = Math.floor(dmg * 0.75);
    for (let h = 0; h < (fx.hits || 1); h++) {
      for (const t of (fx.all ? alive() : targets)) {
        if (t.hp > 0 && damageEnemy(t, dmg) >= 0 && t.hp <= 0) killedAny = true;
      }
    }
    sfx.hit();
  }
  for (const t of (fx.all ? alive() : targets)) {
    if (t.hp <= 0) continue;
    if (fx.rust) { t.rust += fx.rust; floater(`☣ ${t.rust}`, 74, 30, 'guard'); }
    if (fx.exposed) t.exposed += fx.exposed;
    if (fx.damped) t.damped += fx.damped;
    if (fx.doubleRust) { t.rust *= 2; log(`${t.name}'s Rust blooms to ${t.rust}.`); }
  }
  if (fx.block) {
    C.block += fx.block + C.poise;
    floater(`⛨ ${C.block}`, 17, 30, 'guard'); sfx.block();
  }
  if (fx.pressure) C.pressure += fx.pressure;
  if (fx.poise) C.poise += fx.poise;
  if (fx.barbs) C.barbs += fx.barbs;
  if (fx.drawPerTurn) C.drawPerTurn += fx.drawPerTurn;
  if (fx.energyPerTurn) C.energyPerTurn += fx.energyPerTurn;
  if (fx.mend) C.mend += fx.mend;
  if (fx.energy) { C.energy += fx.energy; sfx.steam(); }
  if (fx.energyNext) C.energyNext += fx.energyNext;
  if (fx.heal) { const got = healPlayer(fx.heal); floater(`+${got} ♥`, 17, 30, 'heal'); sfx.heal(); }
  if (fx.gold) { S.gold += fx.gold; sfx.coin(); }
  if (fx.goldOnKill && killedAny) { S.gold += fx.goldOnKill; sfx.coin(); log(`Golden stub: +${fx.goldOnKill} coins.`); }
  if (fx.draw) drawCards(fx.draw);

  if (c.type === 'power' || fx.exhaustSelf) C.exhaust.push(e);
  else C.discard.push(e);

  if (checkCombatEnd()) return;
  render();
}

function checkCombatEnd() {
  if (S.hp <= 0) { S.hp = 0; S.screen = 'lose'; sfx.defeat(); render(); return true; }
  if (C && C.enemies.every((e) => e.hp <= 0)) {
    const kind = C.kind;
    C = null;
    if (kind === 'boss') { S.screen = 'win'; sfx.victory(); render(); return true; }
    let gold = kind === 'elite' ? 55 + Math.floor(S.rng() * 30)
      : 16 + Math.floor(S.rng() * 16) + S.floor * 2;
    if (hasRelic('ticket-pouch')) gold = Math.round(gold * 1.3);
    S.gold += gold;
    if (hasRelic('velvet-seat')) healPlayer(4);
    S.pendingRelic = kind === 'elite' ? gainRelic() : null;
    const count = hasRelic('luggage-tag') ? 4 : 3;
    const choices = [];
    const seen = new Set();
    while (choices.length < count) {
      const card = pickWeightedCard();
      if (!seen.has(card.id)) { seen.add(card.id); choices.push(entry(card.id)); }
    }
    S.draft = { choices, gold, elite: kind === 'elite' };
    S.screen = 'draft';
    sfx.coin();
    setTimeout(render, 650);
    return true;
  }
  return false;
}

// ---------- enemy turn ----------
async function endPlayerTurn() {
  if (!C || C.busy) return;
  C.busy = true; C.selected = null;
  C.discard.push(...C.hand); C.hand = [];
  sfx.turn(); render();
  banner('THE MUTINY MOVES');
  await sleep(620);

  // Rust eats first.
  for (const e of C.enemies) {
    if (e.hp > 0 && e.rust > 0) {
      log(`Rust eats ${e.name} for ${e.rust}.`);
      damageEnemy(e, e.rust, false);
      e.rust = Math.max(0, e.rust - 1);
      render(); await sleep(430);
      if (checkCombatEnd()) return;
    }
  }

  for (const e of [...C.enemies]) {
    if (!C || e.hp <= 0) continue;
    e.block = 0;
    const intent = e.intent;
    const el = document.getElementById(`enemy-${e.uid}`);
    if (el && (intent.kind === 'attack' || intent.kind === 'multi')) {
      el.classList.add('enemy-lunge'); setTimeout(() => el.classList.remove('enemy-lunge'), 420);
    }
    if (intent.kind === 'attack') {
      log(`${e.name} attacks for ${intent.dmg + e.pressure}.`);
      damagePlayer(intent.dmg + e.pressure, e); sfx.hit();
    } else if (intent.kind === 'multi') {
      log(`${e.name} strikes ${intent.hits} times!`);
      for (let h = 0; h < intent.hits && S.hp > 0; h++) {
        damagePlayer(intent.dmg + e.pressure, e); sfx.hit(); render(); await sleep(300);
      }
    } else if (intent.kind === 'guard') {
      e.block += intent.block; log(`${e.name} gains ${intent.block} Guard.`);
    } else if (intent.kind === 'buff') {
      e.pressure += intent.pressure; log(`${e.name} builds Pressure (+${intent.pressure}).`);
    } else if (intent.kind === 'hex') {
      C.damped += intent.damped; log(`${e.name} damps your attacks for ${intent.damped} turns.`);
    } else if (intent.kind === 'mend') {
      e.hp = Math.min(e.maxHp, e.hp + intent.heal); log(`${e.name} repairs itself for ${intent.heal}.`);
    } else if (intent.kind === 'summon') {
      const room = 3 - C.enemies.filter((x) => x.hp > 0).length;
      for (let sIdx = 0; sIdx < Math.min(2, room); sIdx++) C.enemies.push(makeEnemy('coal-sprite', S.floor, 'boss'));
      log('The Engine Heart belches out coal sprites!');
      sfx.steam();
    }
    if (e.exposed > 0) e.exposed--;
    if (e.damped > 0) e.damped--;
    rollIntent(e);
    render();
    await sleep(560);
    if (checkCombatEnd()) return;
  }
  if (C.damped > 0) C.damped--;
  C.busy = false;
  banner(`TURN ${C.turn + 1} — YOUR MOVE`);
  beginPlayerTurn();
}

// ---------- draft, shop, rest, event ----------
function renderDraft() {
  $('#scene').innerHTML = carriageScene(false);
  $('#board').innerHTML = ''; $('#handbar').innerHTML = '';
  const d = S.draft;
  const relicLine = S.pendingRelic
    ? `<p class="reward-line">Elite spoils: ${S.pendingRelic.icon} <b>${esc(S.pendingRelic.name)}</b> — ${esc(S.pendingRelic.text)}</p>` : '';
  $('#overlay').innerHTML = `<section class="screen">
    <h2>${d.elite ? 'ELITE CARRIAGE CLEARED' : 'CARRIAGE CLEARED'}</h2>
    <p class="sub">The mutineers scatter into the steam. Draft one card into your deck — every card you
      take shapes the rest of the run, and skipping keeps the deck lean.</p>
    ${relicLine}
    <p class="reward-line">Spoils: <b>◉ +${d.gold} coins</b> · HP <b>${S.hp}/${S.maxHp}</b> · Deck <b>${S.deck.length} cards</b></p>
    <div class="draft-row">${d.choices.map((e, i) =>
      cardHTML(e, { attrs: `data-draft="${i}"`, keyHint: i + 1 })).join('')}</div>
    <div style="margin-top:26px"><button class="ghost-btn" id="draft-skip">Skip — keep the deck lean</button></div>
  </section>`;
  document.querySelectorAll('[data-draft]').forEach((el) => {
    el.onclick = () => {
      const picked = d.choices[Number(el.dataset.draft)];
      S.deck.push(picked);
      S.message = `${cardById(picked.id).name} added to your deck.`;
      S.draft = null; S.pendingRelic = null; S.screen = 'map'; sfx.card(); render();
    };
  });
  $('#draft-skip').onclick = () => {
    S.message = 'You leave the cards in the steam.';
    S.draft = null; S.pendingRelic = null; S.screen = 'map'; render();
  };
}

function openShop() {
  const priceFor = (c) => ({ common: 45, uncommon: 75, rare: 130 }[c.rarity] || 60)
    + Math.floor(S.rng() * 16);
  const cards = [];
  const seen = new Set();
  while (cards.length < 3) {
    const c = pickWeightedCard();
    if (!seen.has(c.id)) { seen.add(c.id); cards.push({ e: entry(c.id), price: priceFor(c), sold: false }); }
  }
  const unowned = RELICS.filter((r) => !S.relics.includes(r.id));
  S.shop = {
    cards,
    relic: unowned.length ? { r: unowned[Math.floor(S.rng() * unowned.length)], price: 150, sold: false } : null,
    removePrice: 75, removeUsed: false, healPrice: 40, healUsed: false,
  };
  S.screen = 'shop'; render();
}

function renderShop() {
  $('#scene').innerHTML = carriageScene(false);
  $('#board').innerHTML = ''; $('#handbar').innerHTML = '';
  const shop = S.shop;
  const cardItems = shop.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : S.gold < item.price ? 'cant' : ''}" data-shop-card="${i}">
      <div class="mini-card">${cardHTML(item.e)}</div>
      <div class="price">${item.sold ? 'SOLD' : `◉ ${item.price} coins`}</div>
    </div>`).join('');
  const relicItem = shop.relic ? `
    <div class="shop-item ${shop.relic.sold ? 'sold' : S.gold < shop.relic.price ? 'cant' : ''}" id="shop-relic">
      <span class="big-icon" style="font-size:52px">${shop.relic.r.icon}</span>
      <h3>${esc(shop.relic.r.name)}</h3><p>${esc(shop.relic.r.text)}</p>
      <div class="price">${shop.relic.sold ? 'SOLD' : `◉ ${shop.relic.price} coins`}</div>
    </div>` : '';
  $('#overlay').innerHTML = `<section class="screen">
    <h2>THE TROLLEY SHOP</h2>
    <p class="sub">A brass trolley rattles up, loaded by no visible hand. You carry <b>◉ ${S.gold} coins</b>.</p>
    <div class="panel-row">${cardItems}${relicItem}</div>
    <div class="panel-row">
      <div class="shop-item ${shop.removeUsed ? 'sold' : S.gold < shop.removePrice ? 'cant' : ''}" id="shop-remove">
        <h3>✂ Ticket Shredder</h3><p>Remove one card from your deck, forever. Lean decks win runs.</p>
        <div class="price">${shop.removeUsed ? 'USED' : `◉ ${shop.removePrice} coins`}</div></div>
      <div class="shop-item ${shop.healUsed ? 'sold' : S.gold < shop.healPrice ? 'cant' : ''}" id="shop-heal">
        <h3>✚ Midnight Cocoa</h3><p>Heal 18 HP, marshmallow included.</p>
        <div class="price">${shop.healUsed ? 'USED' : `◉ ${shop.healPrice} coins`}</div></div>
    </div>
    <div style="margin-top:22px"><button class="big-btn" id="shop-leave">Back to the line ➤</button></div>
  </section>`;
  document.querySelectorAll('[data-shop-card]').forEach((el) => {
    el.onclick = () => {
      const item = shop.cards[Number(el.dataset.shopCard)];
      if (item.sold || S.gold < item.price) return;
      S.gold -= item.price; item.sold = true; S.deck.push(item.e); sfx.coin(); render();
    };
  });
  if (shop.relic) $('#shop-relic').onclick = () => {
    if (shop.relic.sold || S.gold < shop.relic.price) return;
    S.gold -= shop.relic.price; shop.relic.sold = true;
    gainRelic(shop.relic.r.id); sfx.coin(); render();
  };
  $('#shop-remove').onclick = () => {
    if (shop.removeUsed || S.gold < shop.removePrice) return;
    S.screen = 'remove'; render();
  };
  $('#shop-heal').onclick = () => {
    if (shop.healUsed || S.gold < shop.healPrice) return;
    S.gold -= shop.healPrice; shop.healUsed = true; healPlayer(18); sfx.heal(); render();
  };
  $('#shop-leave').onclick = () => { S.screen = 'map'; render(); };
}

function renderRest() {
  $('#scene').innerHTML = carriageScene(false);
  $('#board').innerHTML = ''; $('#handbar').innerHTML = '';
  const healAmount = Math.round(S.maxHp * 0.3 * (hasRelic('dawn-ticket') ? 1.5 : 1));
  $('#overlay').innerHTML = `<section class="screen">
    <h2>THE SLEEPER BERTH</h2>
    <p class="sub">One quiet carriage. Velvet, lamplight, and the rails singing you almost to sleep.
      Rest, or spend the quiet sharpening a card. You cannot do both.</p>
    <div class="panel-row">
      <div class="choice-card" id="rest-heal"><span class="big-icon">☾</span>
        <h3>Sleep</h3><p>Heal ${healAmount} HP (30% of max${hasRelic('dawn-ticket') ? ', Dawn Ticket bonus included' : ''}).</p>
        <p><b>${S.hp} → ${Math.min(S.maxHp, S.hp + healAmount)} HP</b></p></div>
      <div class="choice-card" id="rest-upgrade"><span class="big-icon">⚒</span>
        <h3>Upgrade a card</h3><p>Choose one card in your deck to upgrade permanently — bigger numbers, same cost.</p>
        <p><b>${S.deck.filter((e) => !e.up).length} cards can be upgraded</b></p></div>
    </div>
  </section>`;
  $('#rest-heal').onclick = () => {
    healPlayer(healAmount); sfx.heal();
    S.message = `You wake rested at ${S.hp} HP.`;
    S.screen = 'map'; render();
  };
  $('#rest-upgrade').onclick = () => { S.screen = 'upgrade'; render(); };
}

function renderDeckPicker(mode) {
  // mode: 'upgrade' | 'remove' | 'view'
  $('#scene').innerHTML = carriageScene(false);
  $('#board').innerHTML = ''; $('#handbar').innerHTML = '';
  const titles = {
    upgrade: ['UPGRADE A CARD', 'Click a card to upgrade it permanently.'],
    remove: ['SHRED A CARD', 'Click a card to remove it from your deck forever (◉ 75).'],
    view: ['YOUR DECK', `${S.deck.length} cards. Click anywhere to return.`],
  };
  const sorted = [...S.deck].sort((a, b) =>
    cardById(a.id).name.localeCompare(cardById(b.id).name));
  $('#overlay').innerHTML = `<section class="screen">
    <h2>${titles[mode][0]}</h2><p class="sub">${titles[mode][1]}</p>
    <div class="deck-grid">${sorted.map((e) =>
      cardHTML(e, { attrs: `data-pick="${e.uid}"` })).join('')}</div>
    ${mode === 'view' ? '<button class="big-btn" id="deck-close">Back</button>' : ''}
  </section>`;
  document.querySelectorAll('[data-pick]').forEach((el) => {
    el.onclick = () => {
      const target = S.deck.find((e) => e.uid === Number(el.dataset.pick));
      if (!target) return;
      if (mode === 'upgrade') {
        if (target.up) return;
        target.up = true; sfx.victory();
        S.message = `${cardById(target.id).name} upgraded!`;
        S.screen = 'map'; render();
      } else if (mode === 'remove') {
        S.gold -= S.shop.removePrice; S.shop.removeUsed = true;
        S.deck = S.deck.filter((e) => e.uid !== target.uid);
        sfx.card(); S.screen = 'shop'; render();
      }
    };
  });
  if (mode === 'view') $('#deck-close').onclick = () => { S.screen = S.deckReturn || 'map'; render(); };
}

function applyEventFx(fx) {
  const notes = [];
  if (fx.gold) { S.gold = Math.max(0, S.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} coins`); }
  if (fx.heal) notes.push(`healed ${healPlayer(fx.heal)} HP`);
  if (fx.hurt) { S.hp -= fx.hurt; notes.push(`took ${fx.hurt} damage`); }
  if (fx.maxHp) { S.maxHp += fx.maxHp; S.hp += fx.maxHp; notes.push(`+${fx.maxHp} max HP`); }
  if (fx.card) { const c = pickWeightedCard(); S.deck.push(entry(c.id)); notes.push(`gained ${c.name}`); }
  if (fx.card2) { const c = pickWeightedCard(); S.deck.push(entry(c.id)); notes.push(`gained ${c.name}`); }
  if (fx.relic) { const r = gainRelic(); notes.push(r ? `gained ${r.name}` : '+50 coins'); }
  if (fx.upgradeRandom) {
    const candidates = S.deck.filter((e) => !e.up);
    if (candidates.length) {
      const t = candidates[Math.floor(S.rng() * candidates.length)];
      t.up = true; notes.push(`${cardById(t.id).name} upgraded`);
    }
  }
  if (fx.removeRandom && S.deck.length > 5) {
    const idx = Math.floor(S.rng() * S.deck.length);
    notes.push(`${cardById(S.deck[idx].id).name} removed`);
    S.deck.splice(idx, 1);
  }
  return notes.join(', ');
}

function renderEvent() {
  $('#scene').innerHTML = carriageScene(false);
  $('#board').innerHTML = ''; $('#handbar').innerHTML = '';
  const ev = S.event;
  $('#overlay').innerHTML = `<section class="screen">
    <div style="font-size:64px">${ev.icon}</div>
    <h2>${esc(ev.title).toUpperCase()}</h2>
    <p class="sub" style="font-size:19px">${esc(ev.body)}</p>
    <div class="rule"></div>
    <div class="panel-row">${ev.choices.map((choice, i) => {
      const cantAfford = choice.fx.gold && choice.fx.gold < 0 && S.gold < -choice.fx.gold;
      return `<div class="choice-card ${cantAfford ? 'cant' : ''}" data-choice="${i}"
        style="${cantAfford ? 'opacity:.45;cursor:not-allowed' : ''}">
        <h3>${esc(choice.label)}</h3><p>${esc(choice.note)}</p></div>`;
    }).join('')}</div>
  </section>`;
  document.querySelectorAll('[data-choice]').forEach((el) => {
    el.onclick = () => {
      const choice = ev.choices[Number(el.dataset.choice)];
      if (choice.fx.gold && choice.fx.gold < 0 && S.gold < -choice.fx.gold) return;
      const result = applyEventFx(choice.fx);
      sfx.coin();
      if (S.hp <= 0) { S.hp = 0; S.screen = 'lose'; sfx.defeat(); render(); return; }
      S.message = `${ev.title}: ${result}.`;
      S.event = null; S.screen = 'map'; render();
    };
  });
}

// ---------- title and endings ----------
function renderTitle() {
  $('#scene').innerHTML = carriageScene(false);
  $('#board').innerHTML = ''; $('#handbar').innerHTML = '';
  $('#overlay').innerHTML = `<section class="screen">
    <h1>THE NINTH CARRIAGE</h1>
    <p class="sub">A clockwork-train roguelike deckbuilder. The crew has mutinied, the locomotive
      has grown a heart, and you — the conductor — hold the only ticket punch that still works.
      Fight twelve carriages to the engine. Draft your deck from the wreckage. Arrive by dawn.</p>
    <div class="title-train">${trainSVG()}</div>
    <div class="title-how">
      <div class="how-card"><b>⚔ Read the intents</b>Every automaton shows its next move. Spend Steam on attacks, or Guard before the hit lands.</div>
      <div class="how-card"><b>▦ Draft and prune</b>Win cards after each carriage, buy relics at the trolley, shred weak cards, upgrade at berths.</div>
      <div class="how-card"><b>♥ Punch the Engine Heart</b>Branching route, elites, strange carriages — and a boss that summons, enrages and hexes.</div>
    </div>
    <button class="big-btn" id="start-btn">▶ Board the train — new run</button>
    <p class="seed-line">Mouse + keys 1–9 · E ends turn · D views deck · Seed ${S.seed} · ${CARDS.length} cards · ${RELICS.length} relics · ${ENEMIES.length} mutineers</p>
  </section>`;
  $('#start-btn').onclick = () => { sfx.unlock(); sfx.whistle(); startRailLoop(); S.screen = 'map'; render(); };
}

function renderEnd(won) {
  $('#scene').innerHTML = carriageScene(won ? false : true);
  $('#board').innerHTML = ''; $('#handbar').innerHTML = '';
  const minutes = Math.max(1, Math.round((Date.now() - S.startedAt) / 60000));
  $('#overlay').innerHTML = `<section class="screen">
    <div style="font-size:72px">${won ? '☀' : '☾'}</div>
    <h1>${won ? 'DAWN ARRIVAL' : 'THE LINE ENDS HERE'}</h1>
    <p class="sub">${won
      ? 'The Engine Heart sighs, slows, and stops at a station made of morning. You punch its ticket one last time: ADMIT ONE, it reads. Dawn.'
      : 'The steam takes your cap, your punch, and finally your name from the manifest. The Ninth Carriage rolls on without you — this time.'}</p>
    <div class="title-train">${trainSVG()}</div>
    <div class="end-stats">
      <div class="how-card"><b>${S.floor}</b>carriages reached</div>
      <div class="how-card"><b>${S.kills}</b>mutineers punched out</div>
      <div class="how-card"><b>${S.deck.length}</b>cards in final deck</div>
      <div class="how-card"><b>${S.relics.length}</b>relics collected</div>
      <div class="how-card"><b>${minutes}m</b>on the night line</div>
    </div>
    <button class="big-btn" id="again-btn">↻ New run, new seed</button>
    <p class="seed-line">Seed ${S.seed} · cards played ${S.cardsPlayed} · coins left ◉ ${S.gold}</p>
  </section>`;
  $('#again-btn').onclick = () => startRun((Math.random() * 1e9) | 0);
}

// ---------- dispatch, input, boot ----------
function render() {
  renderHud();
  if (S.screen === 'title') renderTitle();
  else if (S.screen === 'map') renderMap();
  else if (S.screen === 'combat' && C) renderCombat();
  else if (S.screen === 'draft') renderDraft();
  else if (S.screen === 'shop') renderShop();
  else if (S.screen === 'rest') renderRest();
  else if (S.screen === 'event') renderEvent();
  else if (S.screen === 'upgrade') renderDeckPicker('upgrade');
  else if (S.screen === 'remove') renderDeckPicker('remove');
  else if (S.screen === 'deck') renderDeckPicker('view');
  else if (S.screen === 'win') renderEnd(true);
  else if (S.screen === 'lose') renderEnd(false);
}

function startRun(seed) {
  S = newRun(seed);
  C = null;
  S.screen = 'map';
  sfx.unlock(); startRailLoop();
  render();
}

document.addEventListener('keydown', (ev) => {
  if (!S) return;
  const key = ev.key.toLowerCase();
  if (key === 'd' && S.screen !== 'deck') { S.deckReturn = S.screen; S.screen = 'deck'; render(); return; }
  if (key === 'escape') {
    if (S.screen === 'deck') { S.screen = S.deckReturn || 'map'; render(); }
    else if (C && C.selected !== null) { C.selected = null; render(); }
    return;
  }
  if (S.screen === 'title' && (key === 'enter' || key === ' ')) { $('#start-btn')?.click(); return; }
  if (S.screen === 'combat' && C && !C.busy) {
    if (key >= '1' && key <= '9') clickCard(Number(key) - 1);
    else if (key === 'e' || key === ' ') { ev.preventDefault(); endPlayerTurn(); }
  }
  if (S.screen === 'draft' && key >= '1' && key <= '4') {
    document.querySelector(`[data-draft="${Number(key) - 1}"]`)?.click();
  }
});

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  $('#stage').style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);

// Screenshot poses (?shot=combat|map|draft|boss): deterministic mid-run
// states rendered by the real engine, used for the entry screenshots.
function shotPose(name) {
  S = newRun(90210);
  S.relics = ['brass-key', 'signal-lamp', 'velvet-seat'];
  S.gold = 187;
  if (name === 'map') {
    S.floor = 5;
    let node = nodeById(S.rows, 0);
    for (let step = 0; step < 5; step++) {
      S.visited.add(node.id);
      node = nodeById(S.rows, node.next[Math.min(1, node.next.length - 1)]);
    }
    S.currentId = node.id; S.floor = node.floor; S.visited.add(node.id);
    S.hp = 54;
    S.message = 'Five carriages behind you. The elite carriage glitters — a relic for whoever punches through.';
    S.screen = 'map';
  } else if (name === 'draft') {
    S.floor = 6; S.hp = 47;
    S.deck.push(entry('derail'), entry('overpressure'), entry('velvet-curtain', true));
    S.pendingRelic = relicById('spare-boiler');
    S.draft = {
      gold: 74, elite: true,
      choices: [entry('midnight-express'), entry('engine-heart'), entry('corrosion', true)],
    };
    S.screen = 'draft';
  } else if (name === 'boss') {
    S.floor = FLOORS; S.hp = 39; S.gold = 64;
    S.relics.push('conductor-cap', 'iron-umbrella');
    S.deck.push(entry('full-steam', true), entry('pressure-valve'), entry('master-key'));
    startCombat('boss');
    C.enemies[0].hp = 96; C.enemies[0].enraged = true;
    C.enemies[0].intent = { kind: 'multi', dmg: 9, hits: 3 };
    C.enemies[0].rust = 6; C.enemies[0].exposed = 2;
    C.enemies.push(makeEnemy('coal-sprite', FLOORS, 'boss'));
    C.turn = 7; C.energy = 3; C.block = 11; C.pressure = 3; C.poise = 2;
    C.hand = [entry('final-stop'), entry('brass-guard', true), entry('boiler-vent'),
      entry('master-key'), entry('coupler-slam', true)];
    C.log = ['The Engine Heart cracks open — it is ENRAGED!',
      'Rust eats THE ENGINE HEART for 6.', 'You play Overpressure.'];
    S.screen = 'combat';
  } else {
    S.floor = 5; S.hp = 58;
    S.deck.push(entry('derail'), entry('timetable'), entry('rust-bucket'));
    startCombat('combat');
    C.enemies = [makeEnemy('signal-serpent', 5, 'combat'), makeEnemy('brake-hound', 5, 'combat')];
    C.enemies[0].hp = 24; C.enemies[0].exposed = 2; C.enemies[0].rust = 4;
    C.enemies[0].intent = { kind: 'multi', dmg: 6, hits: 2 };
    C.enemies[1].intent = { kind: 'attack', dmg: 11 };
    C.turn = 3; C.energy = 3; C.block = 8; C.pressure = 2;
    C.hand = [entry('coupler-slam'), entry('velvet-curtain'), entry('double-whistle', true),
      entry('boiler-vent'), entry('oil-can')];
    C.log = ['Signal Serpent is Exposed — attacks deal 50% more.',
      'You play Lantern Swing.', 'Brake Hound intends to attack for 11.'];
    S.screen = 'combat';
  }
  render();
}

const shot = params.get('shot');
if (shot) {
  shotPose(shot);
} else {
  S = newRun(Number(params.get('seed')) || ((Math.random() * 1e9) | 0));
  render();
}
fitStage();
