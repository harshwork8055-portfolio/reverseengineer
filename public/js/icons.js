// Crisp Apple-style SVG icons & rich vector artwork

export const ICONS = {
  photobooth: `<svg viewBox="0 0 80 80" width="84" height="84">
    <defs>
      <linearGradient id="pb-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ff5e57"/>
        <stop offset="100%" stop-color="#d92b24"/>
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="18" fill="url(#pb-bg)"/>
    <rect x="16" y="22" width="32" height="24" rx="3" fill="#fff" opacity="0.85" transform="rotate(-8 32 34)"/>
    <rect x="26" y="22" width="32" height="26" rx="3" fill="#fff"/>
    <circle cx="42" cy="31" r="4.5" fill="#e13b33"/>
    <path d="M33 44c0-4.5 4-7.5 9-7.5s9 3 9 7.5" fill="#e13b33"/>
    <circle cx="56" cy="54" r="14" fill="#1c1c1e" stroke="#fff" stroke-width="2"/>
    <circle cx="56" cy="54" r="8" fill="#2c2c30"/>
    <circle cx="56" cy="54" r="4" fill="#0a84ff" opacity="0.85"/>
    <circle cx="53.5" cy="51.5" r="1.5" fill="#fff" opacity="0.8"/>
  </svg>`,

  photoboothMini: `<svg viewBox="0 0 24 24" width="20" height="20">
    <rect width="24" height="24" rx="6" fill="#e63b33"/>
    <rect x="6" y="7" width="10" height="8" rx="1.5" fill="#fff"/>
    <circle cx="16.5" cy="16.5" r="4.5" fill="#1c1c1e" stroke="#fff" stroke-width="1"/>
  </svg>`,

  photosFlower: `<svg viewBox="0 0 40 40" width="28" height="28">
    <g transform="translate(20,20)">
      <rect x="-3.2" y="-15" width="6.4" height="12" rx="3.2" fill="#ff9500" transform="rotate(0)"/>
      <rect x="-3.2" y="-15" width="6.4" height="12" rx="3.2" fill="#ffcc00" transform="rotate(45)"/>
      <rect x="-3.2" y="-15" width="6.4" height="12" rx="3.2" fill="#34c759" transform="rotate(90)"/>
      <rect x="-3.2" y="-15" width="6.4" height="12" rx="3.2" fill="#30b0c7" transform="rotate(135)"/>
      <rect x="-3.2" y="-15" width="6.4" height="12" rx="3.2" fill="#007aff" transform="rotate(180)"/>
      <rect x="-3.2" y="-15" width="6.4" height="12" rx="3.2" fill="#af52de" transform="rotate(225)"/>
      <rect x="-3.2" y="-15" width="6.4" height="12" rx="3.2" fill="#ff2d55" transform="rotate(270)"/>
      <rect x="-3.2" y="-15" width="6.4" height="12" rx="3.2" fill="#ff3b30" transform="rotate(315)"/>
    </g>
  </svg>`,

  spotify: `<svg viewBox="0 0 24 24" width="18" height="18" fill="#1db954">
    <circle cx="12" cy="12" r="11" fill="#1db954"/>
    <path d="M7 9.5c3.5-1 7.5-.7 10.5.9M7.8 12.5c2.9-.8 6.1-.5 8.6.8M8.6 15.3c2.2-.6 4.7-.4 6.7.6" stroke="#111" stroke-width="1.7" stroke-linecap="round" fill="none"/>
  </svg>`,

  mail: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A2.01 2.01 0 0 0 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.4 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z"/></svg>`,
  x: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  download: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>`,
  arrowUpRight: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>`,
};

export const AVATAR_PIXEL_SVG = `<svg viewBox="0 0 200 200" width="190" height="190" style="image-rendering:pixelated">
  <rect width="200" height="200" fill="none"/>
  <!-- Hair -->
  <rect x="64" y="34" width="72" height="16" fill="#2c221e"/>
  <rect x="56" y="46" width="88" height="20" fill="#2c221e"/>
  <rect x="56" y="66" width="12" height="22" fill="#2c221e"/>
  <rect x="132" y="66" width="12" height="22" fill="#2c221e"/>
  <!-- Face -->
  <rect x="68" y="62" width="64" height="58" fill="#f7c8a0"/>
  <rect x="52" y="80" width="12" height="18" fill="#eab082"/>
  <rect x="136" y="80" width="12" height="18" fill="#eab082"/>
  <!-- Eyes & Glasses -->
  <rect x="74" y="78" width="22" height="16" fill="none" stroke="#1d1d22" stroke-width="4"/>
  <rect x="104" y="78" width="22" height="16" fill="none" stroke="#1d1d22" stroke-width="4"/>
  <rect x="96" y="84" width="8" height="4" fill="#1d1d22"/>
  <rect x="82" y="84" width="6" height="6" fill="#1d1d22"/>
  <rect x="112" y="84" width="6" height="6" fill="#1d1d22"/>
  <!-- Smile -->
  <rect x="90" y="104" width="20" height="5" fill="#c96b59"/>
  <!-- Neck & Hoodie -->
  <rect x="86" y="120" width="28" height="14" fill="#eab082"/>
  <rect x="44" y="134" width="112" height="56" rx="16" fill="#0a84ff"/>
  <rect x="78" y="134" width="44" height="22" fill="#0066cc"/>
</svg>`;

export const AVATAR_MEMOJI_SVG = `<svg viewBox="0 0 200 200" width="190" height="190">
  <defs>
    <radialGradient id="faceGrad" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#ffe0c2"/>
      <stop offset="100%" stop-color="#f2b88a"/>
    </radialGradient>
    <linearGradient id="hoodieGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2fd08a"/>
      <stop offset="100%" stop-color="#0b875b"/>
    </linearGradient>
  </defs>
  <path d="M38 188c4-36 28-54 62-54s58 18 62 54H38z" fill="url(#hoodieGrad)"/>
  <rect x="84" y="114" width="32" height="26" rx="12" fill="#ebb082"/>
  <circle cx="54" cy="92" r="10" fill="#ebb082"/>
  <circle cx="146" cy="92" r="10" fill="#ebb082"/>
  <rect x="58" y="42" width="84" height="86" rx="40" fill="url(#faceGrad)"/>
  <path d="M54 74c0-26 20-44 46-44s46 18 46 44c-10-12-26-18-46-18s-36 6-46 18z" fill="#2c221e"/>
  <circle cx="82" cy="88" r="5" fill="#1d1d22"/>
  <circle cx="118" cy="88" r="5" fill="#1d1d22"/>
  <circle cx="83.5" cy="86.5" r="1.6" fill="#fff"/>
  <circle cx="119.5" cy="86.5" r="1.6" fill="#fff"/>
  <path d="M88 106c6 6 18 6 24 0" stroke="#b5594a" stroke-width="4" stroke-linecap="round" fill="none"/>
</svg>`;

export function getPhotoScene(index) {
  const scenes = [
    `<svg viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
      <defs>
        <linearGradient id="sky0" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4e89ae"/><stop offset="60%" stop-color="#a8dadc"/><stop offset="100%" stop-color="#f4a261"/></linearGradient>
      </defs>
      <rect width="320" height="320" fill="url(#sky0)"/>
      <circle cx="245" cy="86" r="28" fill="#ffe8b6" opacity="0.9"/>
      <path d="M0 220 L85 145 L165 205 L245 130 L320 195 L320 320 L0 320 Z" fill="#2b4c65"/>
      <path d="M0 250 L110 190 L215 245 L320 205 L320 320 L0 320 Z" fill="#1d3557"/>
    </svg>`,
    `<svg viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
      <defs><linearGradient id="sky1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#141e30"/><stop offset="100%" stop-color="#243b55"/></linearGradient></defs>
      <rect width="320" height="320" fill="url(#sky1)"/>
      <circle cx="70" cy="70" r="2" fill="#fff" opacity="0.8"/><circle cx="180" cy="45" r="1.5" fill="#fff" opacity="0.6"/><circle cx="250" cy="90" r="2" fill="#fff" opacity="0.7"/>
      <rect x="40" y="185" width="240" height="10" rx="5" fill="#3a4f6b"/>
      <rect x="85" y="120" width="150" height="65" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <rect x="98" y="134" width="60" height="6" rx="3" fill="#38bdf8" opacity="0.7"/>
      <rect x="98" y="148" width="90" height="6" rx="3" fill="#2fd08a" opacity="0.7"/>
    </svg>`,
    `<svg viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
      <defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a7bd5"/><stop offset="100%" stop-color="#00d2ff"/></linearGradient></defs>
      <rect width="320" height="320" fill="url(#sky2)"/>
      <ellipse cx="90" cy="80" rx="45" ry="16" fill="#fff" opacity="0.75"/>
      <ellipse cx="220" cy="65" rx="55" ry="18" fill="#fff" opacity="0.65"/>
      <path d="M0 210 Q160 185 320 220 L320 320 L0 320 Z" fill="#1b4965"/>
      <path d="M0 250 Q140 225 320 265 L320 320 L0 320 Z" fill="#cae9ff" opacity="0.3"/>
    </svg>`,
    `<svg viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
      <defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3c2a21"/><stop offset="100%" stop-color="#1a120b"/></linearGradient></defs>
      <rect width="320" height="320" fill="url(#sky3)"/>
      <circle cx="160" cy="175" r="64" fill="#e5e5cb"/>
      <circle cx="160" cy="175" r="46" fill="#3c2a21"/>
      <circle cx="160" cy="175" r="38" fill="#1a120b"/>
    </svg>`,
  ];
  return scenes[index % scenes.length];
}
