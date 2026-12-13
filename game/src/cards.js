// Card pool, relics and carriage events for The Ninth Carriage.
// A card is data: cost, type, an effect bundle (fx) and an upgrade (up)
// that shallow-merges over fx. The combat engine in main.js reads fx keys:
// dmg/hits/all, block, draw, energy, rust, exposed, damped, pressure,
// poise, barbs, mend, heal, gold, blockDmg (damage equal to your Guard),
// exhaustSelf, loseHp, strengthDown. No card carries code of its own.

export const CARDS = [
  // ---- starter deck ----
  { id:'ticket-punch', name:'Ticket Punch', cost:1, type:'attack', rarity:'starter', icon:'✂', hue:38,
    text:'Deal 6 damage.', fx:{dmg:6}, up:{dmg:9}, upText:'Deal 9 damage.' },
  { id:'brass-guard', name:'Brass Guard', cost:1, type:'skill', rarity:'starter', icon:'⛨', hue:45,
    text:'Gain 5 Guard.', fx:{block:5}, up:{block:8}, upText:'Gain 8 Guard.' },
  { id:'lantern-swing', name:'Lantern Swing', cost:1, type:'attack', rarity:'starter', icon:'✦', hue:52,
    text:'Deal 4 damage. Apply 1 Exposed.', fx:{dmg:4, exposed:1}, up:{dmg:6, exposed:2},
    upText:'Deal 6 damage. Apply 2 Exposed.' },

  // ---- common attacks ----
  { id:'coupler-slam', name:'Coupler Slam', cost:2, type:'attack', rarity:'common', icon:'⚒', hue:18,
    text:'Deal 14 damage.', fx:{dmg:14}, up:{dmg:19}, upText:'Deal 19 damage.' },
  { id:'wrench-throw', name:'Wrench Throw', cost:0, type:'attack', rarity:'common', icon:'🔧', hue:200,
    text:'Deal 4 damage.', fx:{dmg:4}, up:{dmg:6}, upText:'Deal 6 damage.' },
  { id:'boiler-vent', name:'Boiler Vent', cost:1, type:'attack', rarity:'common', icon:'♨', hue:8,
    text:'Deal 5 damage to ALL enemies.', fx:{dmg:5, all:true}, up:{dmg:8},
    upText:'Deal 8 damage to ALL enemies.' },
  { id:'rust-bucket', name:'Rust Bucket', cost:1, type:'attack', rarity:'common', icon:'☣', hue:96,
    text:'Apply 5 Rust.', fx:{rust:5}, up:{rust:8}, upText:'Apply 8 Rust.' },
  { id:'brake-check', name:'Brake Check', cost:1, type:'attack', rarity:'common', icon:'◉', hue:262,
    text:'Deal 7 damage. Apply 1 Damped.', fx:{dmg:7, damped:1}, up:{dmg:10, damped:2},
    upText:'Deal 10 damage. Apply 2 Damped.' },
  { id:'shovel-coal', name:'Shovel Coal', cost:1, type:'attack', rarity:'common', icon:'♠', hue:24,
    text:'Deal 8 damage. Gain 1 Steam next turn.', fx:{dmg:8, energyNext:1}, up:{dmg:12},
    upText:'Deal 12 damage. Gain 1 Steam next turn.' },
  { id:'double-whistle', name:'Double Whistle', cost:1, type:'attack', rarity:'common', icon:'♫', hue:190,
    text:'Deal 4 damage twice.', fx:{dmg:4, hits:2}, up:{dmg:6}, upText:'Deal 6 damage twice.' },

  // ---- common skills ----
  { id:'timetable', name:'Timetable', cost:1, type:'skill', rarity:'common', icon:'☰', hue:210,
    text:'Draw 2 cards.', fx:{draw:2}, up:{draw:3}, upText:'Draw 3 cards.' },
  { id:'velvet-curtain', name:'Velvet Curtain', cost:1, type:'skill', rarity:'common', icon:'❧', hue:338,
    text:'Gain 7 Guard. Draw 1 card.', fx:{block:7, draw:1}, up:{block:10},
    upText:'Gain 10 Guard. Draw 1 card.' },
  { id:'signal-flare', name:'Signal Flare', cost:0, type:'skill', rarity:'common', icon:'✺', hue:4,
    text:'Apply 2 Exposed to ALL enemies. Exhaust.', fx:{exposed:2, all:true, exhaustSelf:true},
    up:{exposed:3}, upText:'Apply 3 Exposed to ALL enemies. Exhaust.' },
  { id:'oil-can', name:'Oil Can', cost:0, type:'skill', rarity:'common', icon:'⚱', hue:44,
    text:'Gain 1 Steam. Exhaust.', fx:{energy:1, exhaustSelf:true}, up:{energy:2},
    upText:'Gain 2 Steam. Exhaust.' },
  { id:'first-aid', name:'First-Aid Kit', cost:1, type:'skill', rarity:'common', icon:'✚', hue:140,
    text:'Heal 4 HP. Exhaust.', fx:{heal:4, exhaustSelf:true}, up:{heal:7},
    upText:'Heal 7 HP. Exhaust.' },
  { id:'sandbag', name:'Sandbag Wall', cost:2, type:'skill', rarity:'common', icon:'▦', hue:36,
    text:'Gain 14 Guard.', fx:{block:14}, up:{block:19}, upText:'Gain 19 Guard.' },
  { id:'pocket-watch', name:'Pocket Watch', cost:1, type:'skill', rarity:'common', icon:'◷', hue:48,
    text:'Gain 4 Guard. Draw 2 cards. Exhaust.', fx:{block:4, draw:2, exhaustSelf:true},
    up:{block:7}, upText:'Gain 7 Guard. Draw 2 cards. Exhaust.' },

  // ---- uncommon ----
  { id:'derail', name:'Derail!', cost:2, type:'attack', rarity:'uncommon', icon:'⚡', hue:280,
    text:'Deal 10 damage to ALL enemies. Apply 1 Damped to ALL.', fx:{dmg:10, all:true, damped:1},
    up:{dmg:14}, upText:'Deal 14 damage to ALL enemies. Apply 1 Damped to ALL.' },
  { id:'full-steam', name:'Full Steam Ahead', cost:2, type:'attack', rarity:'uncommon', icon:'➤', hue:12,
    text:'Deal 9 damage 3 times.', fx:{dmg:9, hits:3, loseHp:2}, up:{dmg:12, loseHp:0},
    upText:'Deal 12 damage 3 times.' },
  { id:'pressure-valve', name:'Pressure Valve', cost:1, type:'attack', rarity:'uncommon', icon:'◎', hue:170,
    text:'Deal damage equal to your Guard.', fx:{blockDmg:true}, up:{blockDmg:true, draw:1},
    upText:'Deal damage equal to your Guard. Draw 1.' },
  { id:'corrosion', name:'Corrosion Bloom', cost:1, type:'skill', rarity:'uncommon', icon:'❀', hue:110,
    text:'Double an enemy\u2019s Rust. Exhaust.', fx:{doubleRust:true, exhaustSelf:true},
    up:{doubleRust:true, draw:1}, upText:'Double an enemy\u2019s Rust. Draw 1. Exhaust.' },
  { id:'overpressure', name:'Overpressure', cost:1, type:'power', rarity:'uncommon', icon:'▲', hue:16,
    text:'Gain 2 Pressure (attacks deal +2).', fx:{pressure:2}, up:{pressure:3},
    upText:'Gain 3 Pressure (attacks deal +3).' },
  { id:'poise', name:'Conductor\u2019s Poise', cost:1, type:'power', rarity:'uncommon', icon:'♜', hue:222,
    text:'Gain 2 Poise (Guard cards give +2).', fx:{poise:2}, up:{poise:3},
    upText:'Gain 3 Poise (Guard cards give +3).' },
  { id:'barbed-wire', name:'Barbed Luggage Rack', cost:1, type:'power', rarity:'uncommon', icon:'✜', hue:300,
    text:'Gain 3 Barbs (attackers take 3).', fx:{barbs:3}, up:{barbs:5},
    upText:'Gain 5 Barbs (attackers take 5).' },
  { id:'night-schedule', name:'Night Schedule', cost:2, type:'power', rarity:'uncommon', icon:'☾', hue:248,
    text:'At the start of your turn, draw 1 extra card.', fx:{drawPerTurn:1}, up:{costDown:1},
    upText:'Costs 1. At the start of your turn, draw 1 extra card.' },
  { id:'ghost-conductor', name:'Ghost Conductor', cost:2, type:'skill', rarity:'uncommon', icon:'☽', hue:196,
    text:'Gain 8 Guard. Apply 2 Damped and 2 Exposed.', fx:{block:8, damped:2, exposed:2},
    up:{block:12}, upText:'Gain 12 Guard. Apply 2 Damped and 2 Exposed.' },
  { id:'ticket-stub', name:'Golden Ticket Stub', cost:0, type:'skill', rarity:'uncommon', icon:'★', hue:50,
    text:'Gain 12 coins. Draw 1. Exhaust.', fx:{gold:12, draw:1, exhaustSelf:true},
    up:{gold:20}, upText:'Gain 20 coins. Draw 1. Exhaust.' },

  // ---- rare ----
  { id:'engine-heart', name:'Borrowed Engine Heart', cost:3, type:'power', rarity:'rare', icon:'♥', hue:352,
    text:'Gain 1 Steam every turn. Heal 1 each turn.', fx:{energyPerTurn:1, mend:1},
    up:{mend:2}, upText:'Gain 1 Steam every turn. Heal 2 each turn.' },
  { id:'midnight-express', name:'Midnight Express', cost:3, type:'attack', rarity:'rare', icon:'🚂', hue:230,
    text:'Deal 16 damage to ALL enemies. Draw 2.', fx:{dmg:16, all:true, draw:2},
    up:{dmg:22}, upText:'Deal 22 damage to ALL enemies. Draw 2.' },
  { id:'final-stop', name:'The Final Stop', cost:2, type:'attack', rarity:'rare', icon:'⬢', hue:0,
    text:'Deal 20 damage. If it kills, gain 25 coins.', fx:{dmg:20, goldOnKill:25},
    up:{dmg:28}, upText:'Deal 28 damage. If it kills, gain 25 coins.' },
  { id:'dawn-arrival', name:'Dawn Arrival', cost:2, type:'skill', rarity:'rare', icon:'☀', hue:42,
    text:'Heal 10 HP. Gain 10 Guard. Exhaust.', fx:{heal:10, block:10, exhaustSelf:true},
    up:{heal:14, block:14}, upText:'Heal 14 HP. Gain 14 Guard. Exhaust.' },
  { id:'master-key', name:'Master Key', cost:1, type:'skill', rarity:'rare', icon:'⚷', hue:46,
    text:'Draw 3 cards. Gain 1 Steam. Exhaust.', fx:{draw:3, energy:1, exhaustSelf:true},
    up:{draw:4}, upText:'Draw 4 cards. Gain 1 Steam. Exhaust.' },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);
export const draftPool = () => CARDS.filter((c) => c.rarity !== 'starter');

// A deck entry is {id, up}. fxOf resolves the live effect bundle.
export function fxOf(entry) {
  const c = cardById(entry.id);
  return entry.up ? { ...c.fx, ...c.up } : { ...c.fx };
}
export function costOf(entry) {
  const c = cardById(entry.id);
  const fx = fxOf(entry);
  return Math.max(0, c.cost - (fx.costDown || 0));
}
export function textOf(entry) {
  const c = cardById(entry.id);
  return entry.up && c.upText ? c.upText : c.text;
}
export function needsTarget(entry) {
  const fx = fxOf(entry);
  return !fx.all && (fx.dmg || fx.rust || fx.exposed || fx.damped || fx.doubleRust);
}

// Relics: passive brass charms. hook ids are checked by the engine.
export const RELICS = [
  { id:'brass-key',   icon:'⚷', name:'Brass Master Key', text:'Start each combat with 1 extra Steam.' },
  { id:'pocket-watch-relic', icon:'◷', name:'Stopped Pocket Watch', text:'Draw 1 extra card on turn 1.' },
  { id:'velvet-seat', icon:'❧', name:'Velvet Seat Cushion', text:'Heal 4 HP after each combat.' },
  { id:'signal-lamp', icon:'✦', name:'Signal Lamp', text:'Enemies start combat with 1 Exposed.' },
  { id:'coal-heart',  icon:'♥', name:'Coal Heart', text:'+8 max HP, heal 8, right now.' },
  { id:'ticket-pouch', icon:'★', name:'Ticket Pouch', text:'Gain 30% more coins from combat.' },
  { id:'iron-umbrella', icon:'☂', name:'Iron Umbrella', text:'Start each combat with 6 Guard.' },
  { id:'rusty-bell',  icon:'♫', name:'Rusty Dinner Bell', text:'Enemies start combat with 3 Rust.' },
  { id:'spare-boiler', icon:'♨', name:'Spare Boiler', text:'Every 3rd turn, gain 1 extra Steam.' },
  { id:'conductor-cap', icon:'♜', name:'Conductor\u2019s Cap', text:'Start each combat with 1 Pressure.' },
  { id:'luggage-tag', icon:'✜', name:'Luggage Tag No. 9', text:'Draft choices offer 4 cards instead of 3.' },
  { id:'dawn-ticket', icon:'☀', name:'Dawn Ticket', text:'Resting heals 50% more.' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);

// Carriage events: a small story, two or three priced choices.
// fx keys understood by the engine: heal, hurt, gold, card (random draft),
// relic, upgradeRandom, maxHp, removeRandom.
export const EVENTS = [
  { id:'sleeping-passenger', title:'The Sleeping Passenger', icon:'☾',
    body:'A passenger sleeps through the mutiny, ticket clutched in a porcelain hand. The ticket is punched for a station that does not exist.',
    choices:[
      { label:'Take the impossible ticket', fx:{relic:true}, note:'Gain a random relic' },
      { label:'Wake her gently', fx:{heal:12}, note:'Heal 12 HP' },
      { label:'Search her luggage', fx:{gold:45, hurt:6}, note:'+45 coins, take 6 damage' } ] },
  { id:'dining-car', title:'The Dining Car', icon:'♨',
    body:'Soup still steams in silver tureens. The chef-automaton bows, one eye a ladle, and waits for your order.',
    choices:[
      { label:'Eat the midnight soup', fx:{heal:18}, note:'Heal 18 HP' },
      { label:'Ask for the recipe', fx:{card:true}, note:'Add a random card to your deck' },
      { label:'Tip the chef', fx:{gold:-30, maxHp:6}, note:'Pay 30 coins, +6 max HP' } ] },
  { id:'lost-luggage', title:'Lost Luggage', icon:'▦',
    body:'A trunk labelled FRAGILE — DO NOT SHAKE rattles in time with the rails. Something inside is counting down, or up.',
    choices:[
      { label:'Open it carefully', fx:{gold:60, hurt:8}, note:'+60 coins, take 8 damage' },
      { label:'Throw it off the train', fx:{upgradeRandom:true}, note:'Upgrade a random card' },
      { label:'Leave it rattling', fx:{heal:6}, note:'Heal 6 HP' } ] },
  { id:'signal-box', title:'The Signal Box', icon:'✺',
    body:'Levers for every junction on the line, and one extra lever, painted gold, labelled simply: DAWN.',
    choices:[
      { label:'Pull the gold lever', fx:{hurt:10, relic:true}, note:'Take 10 damage, gain a relic' },
      { label:'Study the timetable wall', fx:{card:true, card2:true}, note:'Add 2 random cards' },
      { label:'Rest by the stove', fx:{heal:14}, note:'Heal 14 HP' } ] },
  { id:'ticket-inspector', title:'The Other Inspector', icon:'✂',
    body:'Your double steps from the steam, punch raised. \u201cTickets, please,\u201d it says, in your own voice.',
    choices:[
      { label:'Show your deck', fx:{removeRandom:true}, note:'Remove a random card from your deck' },
      { label:'Bribe yourself', fx:{gold:-40, heal:20}, note:'Pay 40 coins, heal 20 HP' },
      { label:'Punch its ticket', fx:{hurt:7, gold:50}, note:'Take 7 damage, +50 coins' } ] },
];
