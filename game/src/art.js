// All art is inline SVG drawn by this file: the midnight carriage, the
// conductor, the mutinous automata and the train itself. No image files,
// no network. Functions return SVG strings the renderer drops into the DOM.

const stars = Array.from({ length: 70 }, (_, i) => {
  const x = (i * 173) % 1280, y = (i * 97) % 300, r = (i % 3) * 0.7 + 0.8;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9b8" opacity="${0.35 + (i % 5) * 0.13}"/>`;
}).join('');

function windowArch(x, w = 190) {
  return `<g>
    <path d="M${x} 330 L${x} 150 Q${x + w / 2} 58 ${x + w} 150 L${x + w} 330 Z"
      fill="url(#nightSky)" stroke="#8a5a24" stroke-width="10"/>
    <path d="M${x} 330 L${x} 150 Q${x + w / 2} 58 ${x + w} 150 L${x + w} 330"
      fill="none" stroke="#e8b45a" stroke-width="3" opacity="0.8"/>
    <path d="M${x + 4} 330 L${x + 52} 262 L${x + 96} 306 L${x + 140} 252 L${x + w - 4} 312 L${x + w - 4} 330 Z" fill="#1d2c58" opacity="0.9"/>
    <circle cx="${x + w - 38}" cy="128" r="15" fill="#f6e3ae" opacity="0.95"/>
    <line x1="${x + w / 2}" y1="86" x2="${x + w / 2}" y2="330" stroke="#8a5a24" stroke-width="7"/>
    <line x1="${x + 6}" y1="238" x2="${x + w - 6}" y2="238" stroke="#8a5a24" stroke-width="7"/>
    <path d="M${x - 14} 118 q26 90 6 212 l-30 0 q14 -120 -2 -212 Z" fill="#6d1f30"/>
    <path d="M${x + w + 14} 118 q-26 90 -6 212 l30 0 q-14 -120 2 -212 Z" fill="#6d1f30"/>
    <path d="M${x - 14} 118 q26 90 6 212" fill="none" stroke="#c9973f" stroke-width="4"/>
    <path d="M${x + w + 14} 118 q-26 90 -6 212" fill="none" stroke="#c9973f" stroke-width="4"/>
  </g>`;
}

function lamp(x) {
  return `<g class="lamp">
    <line x1="${x}" y1="0" x2="${x}" y2="66" stroke="#3a2a16" stroke-width="5"/>
    <circle cx="${x}" cy="92" r="46" fill="url(#lampGlow)"/>
    <path d="M${x - 26} 78 L${x + 26} 78 L${x + 15} 116 L${x - 15} 116 Z" fill="#2b1c0e" stroke="#d9a441" stroke-width="3"/>
    <circle cx="${x}" cy="97" r="11" fill="#ffd98a"/>
  </g>`;
}

// The carriage interior behind every combat. The boss car swaps the
// windows for a riveted boiler wall and a furnace glow.
export function carriageScene(boss = false) {
  const windows = boss
    ? `<rect x="60" y="70" width="1160" height="300" rx="26" fill="#241a20" stroke="#6e4a22" stroke-width="8"/>
       ${Array.from({ length: 12 }, (_, i) => `<circle cx="${110 + i * 100}" cy="96" r="6" fill="#a9742f"/><circle cx="${110 + i * 100}" cy="344" r="6" fill="#a9742f"/>`).join('')}
       <circle cx="640" cy="215" r="150" fill="url(#furnaceGlow)"/>
       <path d="M120 370 q60 -90 130 -30 M1160 370 q-60 -90 -130 -30" stroke="#4c3a26" stroke-width="16" fill="none"/>`
    : `<circle cx="1055" cy="118" r="44" fill="#f6e3ae"/><circle cx="1038" cy="104" r="40" fill="#16204a" opacity="0.55"/>
       <path d="M0 330 L180 205 L340 300 L520 180 L700 305 L880 195 L1060 300 L1280 215 L1280 360 L0 360 Z" fill="#1d2c58"/>
       <path d="M0 360 L240 268 L470 345 L720 255 L960 350 L1280 275 L1280 380 L0 380 Z" fill="#121c3d"/>
       ${windowArch(96)}${windowArch(368)}${windowArch(640)}${windowArch(912)}`;
  return `<svg class="scene-svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d173f"/><stop offset="0.7" stop-color="#24356e"/><stop offset="1" stop-color="#3b4a86"/>
      </linearGradient>
      <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffca6a" stop-opacity="0.75"/><stop offset="1" stop-color="#ffca6a" stop-opacity="0"/></radialGradient>
      <radialGradient id="furnaceGlow"><stop offset="0" stop-color="#ff7a2a" stop-opacity="0.8"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient>
      <linearGradient id="wallWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3d2417"/><stop offset="0.55" stop-color="#54331d"/><stop offset="1" stop-color="#2c190e"/>
      </linearGradient>
      <linearGradient id="carpet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7c2438"/><stop offset="1" stop-color="#47111f"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#wallWood)"/>
    ${stars}
    ${windows}
    <rect y="356" width="1280" height="26" fill="#201207"/>
    <rect y="356" width="1280" height="5" fill="#c9973f"/>
    ${Array.from({ length: 8 }, (_, i) => `<rect x="${30 + i * 160}" y="392" width="128" height="86" rx="8" fill="#452a17" stroke="#8a5a24" stroke-width="3"/>`).join('')}
    <path d="M0 720 L300 492 L980 492 L1280 720 Z" fill="url(#carpet)"/>
    <path d="M300 492 L980 492 L1280 720 L0 720" fill="none" stroke="#c9973f" stroke-width="4" opacity="0.65"/>
    <path d="M470 492 L330 720 M810 492 L950 720 M640 492 L640 720" stroke="#e8b45a" stroke-width="3" opacity="0.35"/>
    <ellipse cx="640" cy="600" rx="150" ry="34" fill="none" stroke="#e8b45a" stroke-width="3" opacity="0.4"/>
    ${lamp(368)}${lamp(640)}${lamp(912)}
    <rect width="1280" height="720" fill="url(#lampGlow)" opacity="0.16"/>
  </svg>`;
}

// The conductor: navy coat, brass buttons, cap, lantern and ticket punch.
export function conductorSVG() {
  return `<svg viewBox="0 0 200 260" class="actor-svg" aria-label="The conductor">
    <ellipse cx="100" cy="246" rx="58" ry="11" fill="#000" opacity="0.4"/>
    <path d="M62 246 L70 150 L92 150 L92 246 Z M108 246 L108 150 L130 150 L138 246 Z" fill="#1c2340"/>
    <path d="M58 248 h40 v9 h-46 Z M102 248 h40 l6 9 h-46 Z" fill="#14100c"/>
    <path d="M58 158 Q50 84 76 62 L124 62 Q150 84 142 158 L128 168 L72 168 Z" fill="#232f5c"/>
    <path d="M58 158 Q50 84 76 62 L100 62 L100 168 L72 168 Z" fill="#2c3a70"/>
    <path d="M84 62 L100 96 L116 62 L108 58 L100 74 L92 58 Z" fill="#f3e5c3"/>
    <path d="M96 74 h8 l3 34 h-14 Z" fill="#7c2438"/>
    ${[104, 124, 144].map((y) => `<circle cx="84" cy="${y}" r="4" fill="#e8b45a"/><circle cx="116" cy="${y}" r="4" fill="#e8b45a"/>`).join('')}
    <path d="M60 78 Q30 110 34 152 L52 156 Q52 118 70 96 Z" fill="#232f5c"/>
    <path d="M140 78 Q172 104 178 138 L160 146 Q152 112 132 94 Z" fill="#232f5c"/>
    <circle cx="42" cy="160" r="10" fill="#e8b98a"/><circle cx="168" cy="148" r="10" fill="#e8b98a"/>
    <g><rect x="152" y="152" width="34" height="44" rx="6" fill="#2b1c0e" stroke="#d9a441" stroke-width="3"/>
    <circle cx="169" cy="174" r="13" fill="#ffd98a"/><circle cx="169" cy="174" r="24" fill="url(#lampGlow)"/>
    <path d="M158 152 q11 -14 22 0" fill="none" stroke="#d9a441" stroke-width="3"/></g>
    <circle cx="100" cy="42" r="25" fill="#eebf92"/>
    <path d="M80 47 q20 20 40 0 q-3 19 -20 19 q-17 0 -20 -19" fill="#5a3a20"/>
    <circle cx="91" cy="40" r="3.2" fill="#1c1408"/><circle cx="109" cy="40" r="3.2" fill="#1c1408"/>
    <path d="M92 52 q8 5 16 0" stroke="#7a4a26" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M70 30 Q100 2 130 30 L130 36 L70 36 Z" fill="#1c2340"/>
    <rect x="66" y="32" width="68" height="8" rx="4" fill="#d9a441"/>
    <circle cx="100" cy="20" r="7" fill="#d9a441"/><text x="100" y="25" text-anchor="middle" font-size="11" fill="#2b1c0e" font-weight="bold">9</text>
    <path d="M28 128 l20 -8 6 16 -20 8 Z" fill="#c9973f"/><circle cx="42" cy="128" r="4" fill="#2b1c0e"/>
  </svg>`;
}

const eye = (x, y, r = 5, c = '#ffb02e') =>
  `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="${c}" opacity="0.25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const gear = (x, y, r, c = '#a9742f') =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="none" stroke="${c}" stroke-width="${r * 0.42}" stroke-dasharray="${r * 0.62} ${r * 0.4}"/><circle r="${r * 0.34}" fill="${c}"/></g>`;

// One portrait per automaton. Big silhouettes, glowing eyes, brass and iron.
export function enemySVG(art) {
  const shadow = '<ellipse cx="100" cy="246" rx="62" ry="11" fill="#000" opacity="0.42"/>';
  const bodies = {
    sprite: `${shadow}<path d="M55 240 Q38 150 70 108 Q100 76 132 108 Q164 150 146 240 Z" fill="#241d22"/>
      <path d="M66 226 Q58 160 82 128 Q100 108 120 128 Q142 160 134 226 Z" fill="#3a2c26"/>
      <path d="M78 108 q-6 -34 14 -48 q4 22 16 30 q14 -16 12 -38 q24 18 14 56" fill="#ff7a2a"/>
      <path d="M88 104 q0 -22 12 -32 q10 14 10 32" fill="#ffd98a"/>
      ${eye(84, 158, 6)}${eye(118, 158, 6)}<path d="M82 192 q18 12 36 0 l-6 12 h-24 Z" fill="#ffb02e"/>
      ${gear(52, 196, 13)}${gear(150, 196, 13)}`,
    porter: `${shadow}<rect x="58" y="96" width="84" height="118" rx="18" fill="#4a3520"/>
      <rect x="58" y="96" width="84" height="118" rx="18" fill="none" stroke="#a9742f" stroke-width="4"/>
      <circle cx="100" cy="66" r="34" fill="#6e4a22"/><path d="M62 52 h76 l-8 -22 h-60 Z" fill="#7c2438"/>
      <rect x="60" y="48" width="80" height="9" fill="#d9a441"/>${eye(86, 66)}${eye(114, 66)}
      <rect x="82" y="84" width="36" height="7" rx="3" fill="#241708"/>
      <rect x="72" y="128" width="56" height="42" rx="6" fill="#2b1c0e" stroke="#d9a441" stroke-width="3"/>
      <circle cx="100" cy="149" r="13" fill="#ff7a2a"/>${gear(100, 149, 17, '#e8b45a')}
      <path d="M58 118 Q24 140 26 196 L46 200 Q48 156 66 140 Z M142 118 Q176 140 174 196 L154 200 Q152 156 134 140 Z" fill="#4a3520"/>
      <rect x="8" y="192" width="44" height="52" rx="6" fill="#6d1f30" stroke="#c9973f" stroke-width="3"/>
      <rect x="148" y="192" width="44" height="52" rx="6" fill="#23405c" stroke="#c9973f" stroke-width="3"/>
      <path d="M70 214 h24 v32 h-24 Z M106 214 h24 v32 h-24 Z" fill="#33241a"/>`,
    wraith: `${shadow}<path d="M100 22 Q152 60 146 150 Q142 214 158 244 L126 228 L108 248 L92 228 L70 248 L56 226 Q48 150 56 96 Q66 40 100 22Z" fill="#cfd8e8" opacity="0.92"/>
      <path d="M100 22 Q152 60 146 150 Q142 214 158 244 L126 228 L108 248 L92 228 L70 248 L56 226 Q48 150 56 96 Q66 40 100 22Z" fill="none" stroke="#7f95b8" stroke-width="3"/>
      <ellipse cx="100" cy="74" rx="30" ry="36" fill="#eef3fb"/>
      ${eye(88, 70, 5, '#5ad2e6')}${eye(112, 70, 5, '#5ad2e6')}
      <ellipse cx="100" cy="94" rx="8" ry="13" fill="#22304f"/>
      <path d="M62 138 q38 18 76 0 l-4 44 q-34 14 -68 0 Z" fill="#f3e5c3" stroke="#a9742f" stroke-width="3"/>
      <text x="100" y="160" text-anchor="middle" font-size="13" fill="#6d1f30" font-weight="bold">NO RETURN</text>
      <circle cx="70" cy="146" r="6" fill="none" stroke="#6d1f30" stroke-width="3"/><circle cx="130" cy="146" r="6" fill="none" stroke="#6d1f30" stroke-width="3"/>
      <path d="M56 120 Q22 140 18 176 M144 120 Q178 140 182 176" stroke="#cfd8e8" stroke-width="15" fill="none" stroke-linecap="round"/>`,
    hound: `${shadow}<path d="M30 168 Q34 112 92 104 L150 112 Q178 122 176 156 Q172 196 140 202 L64 202 Q34 198 30 168Z" fill="#3a2c22"/>
      <path d="M138 108 L188 84 L196 112 L162 140 Z" fill="#4a3520"/>
      <path d="M150 92 l-12 -34 30 14 Z M172 96 l8 -32 18 26 Z" fill="#2b1c0e"/>
      ${eye(168, 108, 5, '#ff4a3a')}<path d="M176 122 l16 4 -14 10 Z" fill="#e8e2d2"/>
      <path d="M158 128 q14 10 30 4" stroke="#14100c" stroke-width="5" fill="none"/>
      ${[0,1,2,3].map((i) => `<path d="M${52 + i * 24} 108 q6 -26 18 -34 q2 20 -4 36 Z" fill="#a9742f"/>`).join('')}
      <rect x="52" y="196" width="17" height="48" fill="#2b1c0e"/><rect x="128" y="196" width="17" height="48" fill="#2b1c0e"/>
      <path d="M34 140 Q4 128 2 96" stroke="#3a2c22" stroke-width="13" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="156" r="24" fill="#241708" stroke="#d9a441" stroke-width="4"/>${gear(100, 156, 15, '#e8b45a')}
      <path d="M126 116 q22 20 12 48" stroke="#7c2438" stroke-width="12" fill="none"/>`,
    serpent: `${shadow}<path d="M46 244 Q30 176 78 168 Q132 160 118 118 Q106 82 148 66" fill="none" stroke="#1f5c57" stroke-width="42" stroke-linecap="round"/>
      <path d="M46 244 Q30 176 78 168 Q132 160 118 118 Q106 82 148 66" fill="none" stroke="#2e7f86" stroke-width="30" stroke-linecap="round"/>
      ${[0,1,2,3,4].map((i) => `<circle cx="${58 + i * 18}" cy="${212 - i * 30}" r="7" fill="#ffd98a"/>`).join('')}
      <ellipse cx="156" cy="62" rx="34" ry="25" fill="#2e7f86" transform="rotate(-18 156 62)"/>
      <path d="M128 40 q28 -30 58 -8 q-26 4 -34 18 Z" fill="#7c2438"/>
      ${eye(150, 54, 6, '#ffe14a')}<path d="M176 72 q18 4 24 -8 M200 64 l10 -8 M200 64 l12 2" stroke="#ff4a6a" stroke-width="4" fill="none"/>
      <path d="M168 78 l6 14 8 -12 Z" fill="#f3e5c3"/>
      <rect x="96" y="26" width="14" height="44" fill="#2b1c0e"/><circle cx="103" cy="24" r="13" fill="#ff4a3a"/><circle cx="103" cy="24" r="22" fill="#ff4a3a" opacity="0.25"/>`,
    chef: `${shadow}<path d="M56 244 L64 132 Q100 112 136 132 L144 244 Z" fill="#e8e2d2"/>
      <path d="M64 132 Q100 112 136 132 L138 168 Q100 150 62 168 Z" fill="#7c2438"/>
      <circle cx="100" cy="82" r="36" fill="#c9a06a"/>
      <path d="M62 62 Q52 18 84 16 Q92 -2 108 8 Q140 4 138 40 Q146 62 128 66 L72 66 Q58 66 62 62Z" fill="#f6f1e2"/>
      ${eye(86, 82)}${eye(114, 82)}<path d="M78 102 q22 14 44 0 q-6 18 -22 18 q-16 0 -22 -18" fill="#3a2c22"/>
      ${[150, 176, 202].map((y) => `<circle cx="88" cy="${y}" r="4" fill="#2b1c0e"/><circle cx="112" cy="${y}" r="4" fill="#2b1c0e"/>`).join('')}
      <path d="M60 146 Q24 160 20 198 M140 146 Q176 132 184 96" stroke="#e8e2d2" stroke-width="19" fill="none" stroke-linecap="round"/>
      <ellipse cx="184" cy="88" rx="17" ry="23" fill="#b8c4cc" transform="rotate(24 184 88)"/>
      <path d="M22 198 h34 M39 198 v22" stroke="#8a97a3" stroke-width="6"/>
      <circle cx="39" cy="228" r="15" fill="none" stroke="#b8c4cc" stroke-width="5"/>`,
    spider: `${shadow}${[0,1,2].map((i) => `<path d="M66 ${130 + i * 26} Q14 ${104 + i * 44} 8 ${196 + i * 22} M134 ${130 + i * 26} Q186 ${104 + i * 44} 192 ${196 + i * 22}" stroke="#4a3520" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}
      <line x1="100" y1="0" x2="100" y2="58" stroke="#c9973f" stroke-width="4"/>
      <ellipse cx="100" cy="146" rx="52" ry="62" fill="#33241a"/>
      <path d="M52 128 Q100 92 148 128 L140 158 Q100 132 60 158 Z" fill="#d9a441"/>
      ${[64, 84, 100, 116, 136].map((x) => `<circle cx="${x}" cy="${x === 100 ? 116 : 128}" r="7" fill="#ffd98a"/>`).join('')}
      ${eye(82, 162, 6, '#ff4a6a')}${eye(100, 170, 7, '#ff4a6a')}${eye(118, 162, 6, '#ff4a6a')}
      <path d="M82 192 l8 18 10 -14 10 14 8 -18" fill="#e8e2d2"/>
      ${gear(100, 96, 16)}`,
    matron: `${shadow}<path d="M48 246 Q56 150 78 116 L122 116 Q144 150 152 246 Z" fill="#4b2358"/>
      <path d="M48 246 Q56 150 78 116 L100 116 L100 246 Z" fill="#5d2d6e"/>
      <path d="M72 128 q28 20 56 0 l-6 34 q-22 12 -44 0 Z" fill="#f3e5c3"/>
      <circle cx="100" cy="78" r="34" fill="#e3d3e8"/>
      <path d="M64 72 Q66 30 100 28 Q134 30 136 72 Q118 52 100 54 Q82 52 64 72Z" fill="#cfc4d8"/>
      <circle cx="100" cy="30" r="15" fill="#cfc4d8"/>
      <path d="M76 78 q8 -6 16 0 M108 78 q8 -6 16 0" stroke="#4b2358" stroke-width="4" fill="none"/>
      ${eye(84, 86, 4, '#b45ae6')}${eye(116, 86, 4, '#b45ae6')}
      <path d="M88 104 q12 8 24 0" stroke="#7c2438" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M66 140 Q34 168 38 212 M134 140 Q166 168 162 212" stroke="#4b2358" stroke-width="20" fill="none" stroke-linecap="round"/>
      <rect x="24" y="206" width="34" height="24" rx="5" fill="#f3e5c3" stroke="#a9742f" stroke-width="3"/>
      <text x="41" y="223" text-anchor="middle" font-size="12" fill="#6d1f30" font-weight="bold">9B</text>
      ${gear(100, 196, 18, '#c9973f')}`,
    golem: `${shadow}<path d="M42 246 L52 128 Q100 104 148 128 L158 246 Z" fill="#3d3230"/>
      <path d="M52 128 Q100 104 148 128 L152 176 Q100 154 48 176 Z" fill="#57453e"/>
      <rect x="70" y="52" width="60" height="58" rx="14" fill="#4a3a34"/>
      <rect x="82" y="22" width="36" height="36" fill="#2b1c0e"/><ellipse cx="100" cy="20" rx="30" ry="10" fill="#8a97a3" opacity="0.7"/>
      ${eye(86, 80, 6, '#ff7a2a')}${eye(114, 80, 6, '#ff7a2a')}
      <path d="M78 98 h44 M84 98 v10 M96 98 v10 M108 98 v10" stroke="#14100c" stroke-width="5"/>
      <circle cx="100" cy="196" r="34" fill="#1c1210" stroke="#a9742f" stroke-width="5"/>
      <path d="M78 210 q10 -30 22 -34 q14 8 20 34 q-20 12 -42 0" fill="#ff7a2a"/>
      <path d="M88 208 q6 -18 12 -20 q8 6 10 20 q-10 6 -22 0" fill="#ffd98a"/>
      <path d="M50 140 Q12 168 16 224 L44 228 Q46 182 62 160 Z M150 140 Q188 168 184 224 L156 228 Q154 182 138 160 Z" fill="#3d3230"/>
      <path d="M150 120 l34 -44 12 10 -30 46 Z" fill="#6e4a22"/><path d="M182 70 q26 -8 30 14 q-16 14 -34 4 Z" fill="#8a97a3"/>`,
    inspector: `${shadow}<path d="M58 246 L66 148 Q100 128 134 148 L142 246 Z" fill="#d8dde6"/>
      <path d="M58 246 L66 148 Q100 128 134 148 L142 246 Z" fill="none" stroke="#7f95b8" stroke-width="4"/>
      <path d="M84 140 L100 176 L116 140 L108 134 L100 150 L92 134 Z" fill="#22304f"/>
      ${[188, 210, 232].map((y) => `<circle cx="86" cy="${y}" r="4" fill="#5ad2e6"/><circle cx="114" cy="${y}" r="4" fill="#5ad2e6"/>`).join('')}
      <circle cx="100" cy="88" r="40" fill="#eef3fb" stroke="#7f95b8" stroke-width="4"/>
      <path d="M62 76 Q100 40 138 76 L138 84 L62 84 Z" fill="#22304f"/><rect x="58" y="80" width="84" height="9" rx="4" fill="#5ad2e6"/>
      ${eye(84, 100, 6, '#5ad2e6')}${eye(116, 100, 6, '#5ad2e6')}
      <path d="M84 124 q16 -10 32 0" stroke="#22304f" stroke-width="5" fill="none"/>
      <path d="M64 156 Q30 182 34 224 M136 156 Q170 132 178 92" stroke="#d8dde6" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M164 78 l26 -10 8 20 -26 10 Z" fill="#5ad2e6"/><circle cx="180" cy="88" r="5" fill="#22304f"/>`,
    maitre: `${shadow}<path d="M52 246 L62 140 Q100 118 138 140 L148 246 Z" fill="#1c1c26"/>
      <path d="M78 132 L100 190 L122 132 L100 122 Z" fill="#f6f1e2"/>
      <path d="M84 138 l16 10 16 -10 -4 18 h-24 Z" fill="#7c2438"/>
      <circle cx="100" cy="82" r="36" fill="#b08a5a"/>
      <path d="M64 70 Q100 34 136 70 Q118 56 100 58 Q82 56 64 70Z" fill="#8a6a3a"/>
      ${eye(86, 82, 5, '#ff4a3a')}${eye(114, 82, 5, '#ff4a3a')}
      <path d="M74 100 q26 -14 52 0 q-4 16 -26 16 q-22 0 -26 -16" fill="#2b1c0e"/>
      <path d="M58 152 Q20 140 12 104 M142 152 Q180 166 186 204" stroke="#1c1c26" stroke-width="20" fill="none" stroke-linecap="round"/>
      <ellipse cx="16" cy="96" rx="26" ry="9" fill="#b8c4cc"/><path d="M-6 96 q22 -30 44 0" fill="#d8dde6"/>
      <rect x="164" y="198" width="36" height="46" rx="4" fill="#f3e5c3" stroke="#a9742f" stroke-width="3"/>
      <text x="182" y="218" text-anchor="middle" font-size="11" fill="#6d1f30" font-weight="bold">MENU</text>
      ${gear(100, 216, 15)}`,
    boss: `${shadow}<path d="M22 246 L44 150 L156 150 L178 246 Z" fill="#241a20"/>
      <circle cx="100" cy="118" r="76" fill="#33262c" stroke="#a9742f" stroke-width="7"/>
      <circle cx="100" cy="118" r="58" fill="#1c1210" stroke="#6e4a22" stroke-width="4"/>
      <path d="M62 150 q8 -52 38 -62 q32 12 38 62 q-38 22 -76 0" fill="#ff5a1e"/>
      <path d="M76 148 q6 -34 24 -42 q20 10 24 42 q-24 14 -48 0" fill="#ffb02e"/>
      <path d="M88 146 q4 -20 12 -26 q10 8 12 26 q-12 8 -24 0" fill="#fff0b8"/>
      ${eye(52, 74, 7, '#ff3a2a')}${eye(148, 74, 7, '#ff3a2a')}
      <path d="M38 58 q14 -16 30 -6 M162 58 q-14 -16 -30 -6" stroke="#a9742f" stroke-width="7" fill="none"/>
      <rect x="82" y="6" width="36" height="44" fill="#241a20" stroke="#a9742f" stroke-width="4"/>
      <ellipse cx="100" cy="6" rx="34" ry="11" fill="#8a97a3" opacity="0.75"/>
      <path d="M30 168 L6 246 M170 168 L194 246" stroke="#a9742f" stroke-width="10"/>
      ${[52, 82, 112, 142].map((x) => `<path d="M${x} 196 l-10 50 M${x} 196 l10 50" stroke="#6e4a22" stroke-width="6"/>`).join('')}
      <circle cx="34" cy="214" r="24" fill="none" stroke="#a9742f" stroke-width="8"/>
      <circle cx="166" cy="214" r="24" fill="none" stroke="#a9742f" stroke-width="8"/>
      ${gear(34, 214, 13)}${gear(166, 214, 13)}
      <path d="M24 108 Q-6 140 8 188 M176 108 Q206 140 192 188" stroke="#4c3a26" stroke-width="17" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 200 260" class="actor-svg" aria-hidden="true">${bodies[art] || bodies.porter}</svg>`;
}

// Card face art: a brass-framed window onto the night line, glyph centre.
export function cardArt(icon, hue) {
  return `<svg viewBox="0 0 160 104" class="card-art" aria-hidden="true">
    <defs><linearGradient id="cg${hue}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 62% 30%)"/><stop offset="1" stop-color="hsl(${hue} 70% 13%)"/>
    </linearGradient></defs>
    <rect width="160" height="104" fill="url(#cg${hue})"/>
    <circle cx="132" cy="20" r="12" fill="#f6e3ae" opacity="0.9"/>
    <path d="M0 84 L34 58 L62 78 L96 52 L126 76 L160 60 L160 104 L0 104Z" fill="#0d173f" opacity="0.75"/>
    <path d="M0 96 h160 M14 104 l18 -8 M52 104 l18 -8 M90 104 l18 -8 M128 104 l18 -8" stroke="#c9973f" stroke-width="3"/>
    ${gear(24, 26, 12, 'rgba(232,180,90,0.55)')}${gear(140, 78, 9, 'rgba(232,180,90,0.45)')}
    <text x="80" y="70" text-anchor="middle" font-size="46" fill="#ffe9b8"
      style="text-shadow:none" font-family="Georgia, serif">${icon}</text>
  </svg>`;
}

// The whole train in profile, for the map and title screens.
export function trainSVG() {
  const car = (x, label, lit) => `<g>
    <rect x="${x}" y="66" width="150" height="74" rx="12" fill="#232f5c" stroke="#c9973f" stroke-width="3"/>
    <path d="M${x} 78 Q${x + 75} 48 ${x + 150} 78" fill="#1c2340" stroke="#c9973f" stroke-width="3"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${x + 16 + i * 34}" y="88" width="24" height="30" rx="11" fill="${lit ? '#ffd98a' : '#31457e'}"/>`).join('')}
    <text x="${x + 75}" y="134" text-anchor="middle" font-size="13" fill="#f3e5c3" font-family="Georgia, serif">${label}</text>
    <circle cx="${x + 34}" cy="152" r="15" fill="#14100c" stroke="#a9742f" stroke-width="5"/>
    <circle cx="${x + 116}" cy="152" r="15" fill="#14100c" stroke="#a9742f" stroke-width="5"/>
  </g>`;
  return `<svg viewBox="0 0 980 190" class="train-svg" aria-hidden="true">
    <path d="M0 172 h980 M30 186 l26 -14 M130 186 l26 -14 M230 186 l26 -14 M330 186 l26 -14 M430 186 l26 -14 M530 186 l26 -14 M630 186 l26 -14 M730 186 l26 -14 M830 186 l26 -14" stroke="#8a5a24" stroke-width="5"/>
    ${car(16, 'IX · YOU ARE HERE', true)}${car(182, 'VIII', true)}${car(348, 'VII', false)}${car(514, 'VI', true)}
    <g>
      <rect x="692" y="58" width="196" height="82" rx="14" fill="#33262c" stroke="#a9742f" stroke-width="4"/>
      <rect x="838" y="22" width="52" height="62" fill="#241a20" stroke="#a9742f" stroke-width="4"/>
      <ellipse cx="864" cy="18" rx="40" ry="12" fill="#8a97a3" opacity="0.7"/>
      <circle cx="742" cy="100" r="27" fill="#1c1210" stroke="#d9a441" stroke-width="4"/>
      <path d="M724 112 q6 -24 18 -28 q13 6 17 28 q-17 9 -35 0" fill="#ff7a2a"/>
      ${eye(716, 76, 5, '#ff3a2a')}
      <path d="M888 140 L956 172 L888 172Z" fill="#6e4a22"/>
      <circle cx="730" cy="152" r="19" fill="#14100c" stroke="#a9742f" stroke-width="6"/>
      <circle cx="820" cy="152" r="19" fill="#14100c" stroke="#a9742f" stroke-width="6"/>
      <text x="790" y="134" text-anchor="middle" font-size="13" fill="#ffb02e" font-family="Georgia, serif">THE ENGINE</text>
    </g>
  </svg>`;
}

export const NODE_ICONS = {
  combat: '⚔', elite: '☠', rest: '☾', shop: '⚖', event: '?', boss: '♥', start: '✂',
};
export const NODE_LABELS = {
  combat: 'Mutinous carriage', elite: 'Elite carriage', rest: 'Sleeper berth (rest)',
  shop: 'Trolley shop', event: 'Strange carriage', boss: 'THE ENGINE HEART', start: 'Your carriage',
};
