// The mutinous crew of the Ninth Carriage. Each enemy is data: hit points,
// an intent pattern the engine walks (with a little seeded jitter), and an
// art key that art.js turns into an inline SVG portrait.
// Intent kinds: attack (dmg), multi (dmg x hits), guard (block self),
// buff (gain Pressure), hex (Damp the conductor), mend (heal self),
// summon (boss calls coal sprites), enrage (boss phase change).

export const ENEMIES = [
  { id:'coal-sprite', name:'Coal Sprite', art:'sprite', tier:'normal', hp:[15,19],
    pattern:[{kind:'attack',dmg:5},{kind:'attack',dmg:6},{kind:'guard',block:6}] },
  { id:'porter-bot', name:'Luggage Porter', art:'porter', tier:'normal', hp:[27,33],
    pattern:[{kind:'attack',dmg:8},{kind:'guard',block:9},{kind:'attack',dmg:10}] },
  { id:'ticket-wraith', name:'Ticket Wraith', art:'wraith', tier:'normal', hp:[23,28],
    pattern:[{kind:'hex',damped:1},{kind:'attack',dmg:7},{kind:'attack',dmg:9}] },
  { id:'brake-hound', name:'Brake Hound', art:'hound', tier:'normal', hp:[29,35],
    pattern:[{kind:'multi',dmg:3,hits:3},{kind:'attack',dmg:9},{kind:'multi',dmg:4,hits:2}] },
  { id:'signal-serpent', name:'Signal Serpent', art:'serpent', tier:'normal', hp:[33,39],
    pattern:[{kind:'attack',dmg:10},{kind:'hex',damped:1},{kind:'multi',dmg:5,hits:2}] },
  { id:'chef-automaton', name:'Chef Automaton', art:'chef', tier:'normal', hp:[36,43],
    pattern:[{kind:'attack',dmg:9},{kind:'mend',heal:10},{kind:'attack',dmg:12}] },
  { id:'chandelier-spider', name:'Chandelier Spider', art:'spider', tier:'normal', hp:[31,37],
    pattern:[{kind:'multi',dmg:4,hits:3},{kind:'guard',block:10},{kind:'attack',dmg:11}] },
  { id:'sleeping-matron', name:'Sleeping-Car Matron', art:'matron', tier:'normal', hp:[40,47],
    pattern:[{kind:'attack',dmg:11},{kind:'hex',damped:2},{kind:'mend',heal:8},{kind:'attack',dmg:13}] },
  { id:'stoker-golem', name:'Stoker Golem', art:'golem', tier:'normal', hp:[44,52],
    pattern:[{kind:'buff',pressure:2},{kind:'attack',dmg:13},{kind:'attack',dmg:15},{kind:'guard',block:12}] },
  { id:'mirror-inspector', name:'The Mirror Inspector', art:'inspector', tier:'elite', hp:[82,92],
    pattern:[{kind:'hex',damped:2},{kind:'multi',dmg:6,hits:3},{kind:'attack',dmg:16},{kind:'guard',block:16}] },
  { id:'maitre-rust', name:'Maître d\u2019 of Rust', art:'maitre', tier:'elite', hp:[92,104],
    pattern:[{kind:'attack',dmg:14},{kind:'buff',pressure:3},{kind:'multi',dmg:7,hits:2},{kind:'mend',heal:14}] },
  { id:'engine-heart', name:'THE ENGINE HEART', art:'boss', tier:'boss', hp:[168,168],
    pattern:[{kind:'attack',dmg:15},{kind:'multi',dmg:6,hits:3},{kind:'guard',block:20},
             {kind:'summon'},{kind:'attack',dmg:19},{kind:'hex',damped:2}] },
];

export const enemyById = (id) => ENEMIES.find((e) => e.id === id);

// Encounter tables by carriage depth. Early cars are gentle; the mutiny
// thickens toward the locomotive. Returns enemy ids for one fight.
export function encounterFor(floor, rng, kind) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['engine-heart'];
  if (kind === 'elite') return [pick(['mirror-inspector', 'maitre-rust'])];
  if (floor <= 2) return [pick([['porter-bot'], ['coal-sprite', 'coal-sprite'], ['ticket-wraith'], ['brake-hound']])].flat();
  if (floor <= 5) return pick([
    ['porter-bot', 'coal-sprite'], ['signal-serpent'], ['chef-automaton'],
    ['brake-hound', 'ticket-wraith'], ['chandelier-spider']]);
  if (floor <= 8) return pick([
    ['stoker-golem'], ['sleeping-matron', 'coal-sprite'], ['signal-serpent', 'brake-hound'],
    ['chef-automaton', 'porter-bot'], ['chandelier-spider', 'ticket-wraith']]);
  return pick([
    ['stoker-golem', 'coal-sprite'], ['sleeping-matron', 'signal-serpent'],
    ['chef-automaton', 'chandelier-spider'], ['stoker-golem', 'brake-hound']]);
}

// Human-readable intent, shown in the bubble above each enemy so the
// player can plan Guard before the hit lands.
export function intentLabel(intent, pressure = 0) {
  switch (intent.kind) {
    case 'attack': return { icon:'⚔', text:String(intent.dmg + pressure), title:`Attacks for ${intent.dmg + pressure}` };
    case 'multi': return { icon:'⚔', text:`${intent.dmg + pressure}×${intent.hits}`, title:`Attacks ${intent.hits} times for ${intent.dmg + pressure}` };
    case 'guard': return { icon:'⛨', text:String(intent.block), title:`Gains ${intent.block} Guard` };
    case 'buff': return { icon:'▲', text:`+${intent.pressure}`, title:`Gains ${intent.pressure} Pressure` };
    case 'hex': return { icon:'☾', text:String(intent.damped), title:`Damps you for ${intent.damped} turns` };
    case 'mend': return { icon:'✚', text:String(intent.heal), title:`Heals ${intent.heal} HP` };
    case 'summon': return { icon:'♨', text:'CALL', title:'Summons coal sprites' };
    default: return { icon:'?', text:'', title:'Unknown intent' };
  }
}
