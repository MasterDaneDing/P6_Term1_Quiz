// 1920s Pen-and-Ink & Watercolor SVG Art Engine for Mr. Emoji's Storybook Quiz

(function () {
  const DEFS = `
    <defs>
      <radialGradient id="emojiGrad" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#ffe66d" />
        <stop offset="58%" stop-color="#f6c724" />
        <stop offset="100%" stop-color="#d49a12" />
      </radialGradient>
      <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#e55b5b" stop-opacity="0.72" />
        <stop offset="100%" stop-color="#e55b5b" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="skyDay" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#b9d6d8" />
        <stop offset="100%" stop-color="#f4ebd4" />
      </linearGradient>
      <linearGradient id="skyGloom" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#9ca6a3" />
        <stop offset="100%" stop-color="#e2d5b9" />
      </linearGradient>
      <linearGradient id="skyWarm" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#f4d6a0" />
        <stop offset="100%" stop-color="#faf0db" />
      </linearGradient>
      <pattern id="crosshatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#231a14" stroke-width="0.6" stroke-opacity="0.14" />
      </pattern>
    </defs>
  `;

  function frameWrap(inner, bg = 'url(#skyDay)') {
    return `
      <svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
        ${DEFS}
        <rect x="0" y="0" width="240" height="240" fill="${bg}" />
        <rect x="0" y="0" width="240" height="240" fill="url(#crosshatch)" />
        ${inner}
        <rect x="4" y="4" width="232" height="232" fill="none" stroke="#231a14" stroke-width="3.5" />
        <rect x="8" y="8" width="224" height="224" fill="none" stroke="#8c621b" stroke-width="1" stroke-opacity="0.7" />
      </svg>
    `;
  }

  function streetBackdrop() {
    return `
      <path d="M0 170 L240 170 L240 240 L0 240 Z" fill="#cbb999" />
      <path d="M0 170 H240 M15 186 H225 M0 205 H240 M20 224 H220" stroke="#7c684d" stroke-width="1.2" opacity="0.65" />
      <rect x="10" y="46" width="52" height="124" fill="#d9c4a3" stroke="#231a14" stroke-width="2" />
      <rect x="18" y="64" width="14" height="22" fill="#7fa2a3" stroke="#231a14" stroke-width="1.5" />
      <rect x="38" y="64" width="14" height="22" fill="#7fa2a3" stroke="#231a14" stroke-width="1.5" />
      <rect x="18" y="102" width="14" height="24" fill="#7fa2a3" stroke="#231a14" stroke-width="1.5" />
      <rect x="38" y="102" width="14" height="24" fill="#7fa2a3" stroke="#231a14" stroke-width="1.5" />
      <rect x="178" y="54" width="54" height="116" fill="#cfb692" stroke="#231a14" stroke-width="2" />
      <rect x="188" y="74" width="15" height="22" fill="#7fa2a3" stroke="#231a14" stroke-width="1.5" />
      <rect x="208" y="74" width="15" height="22" fill="#7fa2a3" stroke="#231a14" stroke-width="1.5" />
      <path d="M164 170 V86 M158 86 H170 L168 72 H160 Z" fill="#f7dc88" stroke="#231a14" stroke-width="2" />
      <path d="M164 170 V86" stroke="#231a14" stroke-width="3" />
    `;
  }

  function parkBackdrop() {
    return `
      <path d="M0 164 Q120 152 240 164 L240 240 L0 240 Z" fill="#9fb27d" stroke="#231a14" stroke-width="1.5" />
      <path d="M72 164 Q120 185 168 240 L52 240 Q88 188 72 164 Z" fill="#dfd0b2" stroke="#7c684d" stroke-width="1.5" />
      <circle cx="38" cy="96" r="32" fill="#6f8c5e" stroke="#231a14" stroke-width="2" />
      <circle cx="56" cy="84" r="24" fill="#7e9c6b" stroke="#231a14" stroke-width="2" />
      <rect x="39" y="122" width="10" height="44" fill="#6b4b32" stroke="#231a14" stroke-width="2" />
      <ellipse cx="192" cy="158" rx="30" ry="9" fill="#a8c9cb" stroke="#231a14" stroke-width="2" />
      <path d="M192 152 Q184 128 176 138 M192 152 Q200 128 208 138 M192 152 V120" stroke="#f7f4eb" stroke-width="2.2" fill="none" />
      <circle cx="150" cy="44" r="14" fill="#f9e29c" opacity="0.8" />
    `;
  }

  function emojiFaceFeatures(emotion) {
    switch (emotion) {
      case 'happy':
        return `
          <ellipse cx="-11" cy="-6" rx="4" ry="5.8" fill="#231a14" />
          <ellipse cx="11" cy="-6" rx="4" ry="5.8" fill="#231a14" />
          <path d="M-16 8 Q0 22 16 8" fill="none" stroke="#231a14" stroke-width="3.2" stroke-linecap="round" />
        `;
      case 'excited':
        return `
          <path d="M-17 -5 Q-11 -14 -5 -5" fill="none" stroke="#231a14" stroke-width="3" stroke-linecap="round" />
          <path d="M5 -5 Q11 -14 17 -5" fill="none" stroke="#231a14" stroke-width="3" stroke-linecap="round" />
          <circle cx="-11" cy="-3" r="2.2" fill="#231a14" />
          <circle cx="11" cy="-3" r="2.2" fill="#231a14" />
          <circle cx="-20" cy="5" r="7" fill="url(#blushGrad)" />
          <circle cx="20" cy="5" r="7" fill="url(#blushGrad)" />
          <path d="M-17 7 Q0 26 17 7 Z" fill="#872b33" stroke="#231a14" stroke-width="2.6" stroke-linejoin="round" />
          <path d="M-11 9 H11" stroke="#fffdf7" stroke-width="3" stroke-linecap="round" />
        `;
      case 'shy_love':
        return `
          <circle cx="-19" cy="6" r="8.5" fill="url(#blushGrad)" />
          <circle cx="19" cy="6" r="8.5" fill="url(#blushGrad)" />
          <path d="M-16 -7 C-16 -12 -9 -12 -9 -7 C-9 -12 -2 -12 -2 -7 C-2 -1 -9 3 -9 3 C-9 3 -16 -1 -16 -7 Z" fill="#b52b38" stroke="#231a14" stroke-width="1.3" />
          <path d="M2 -7 C2 -12 9 -12 9 -7 C9 -12 16 -12 16 -7 C16 -1 9 3 9 3 C9 3 2 -1 2 -7 Z" fill="#b52b38" stroke="#231a14" stroke-width="1.3" />
          <path d="M-11 10 Q0 19 11 10" fill="none" stroke="#231a14" stroke-width="2.8" stroke-linecap="round" />
        `;
      case 'upset':
        return `
          <path d="M-17 -12 L-5 -7" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <path d="M17 -12 L5 -7" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <ellipse cx="-11" cy="-2" rx="3.8" ry="4.8" fill="#231a14" />
          <ellipse cx="11" cy="-2" rx="3.8" ry="4.8" fill="#231a14" />
          <path d="M-13 15 Q0 5 13 15" fill="none" stroke="#231a14" stroke-width="3" stroke-linecap="round" />
        `;
      case 'angry':
        return `
          <path d="M-19 -14 L-4 -6" stroke="#231a14" stroke-width="3.2" stroke-linecap="round" />
          <path d="M19 -14 L4 -6" stroke="#231a14" stroke-width="3.2" stroke-linecap="round" />
          <circle cx="-11" cy="-3" r="5.2" fill="#fffdf7" stroke="#231a14" stroke-width="2" />
          <circle cx="11" cy="-3" r="5.2" fill="#fffdf7" stroke="#231a14" stroke-width="2" />
          <circle cx="-10" cy="-3" r="2.2" fill="#231a14" />
          <circle cx="10" cy="-3" r="2.2" fill="#231a14" />
          <path d="M-15 14 Q0 6 15 14 Q12 20 0 18 Q-12 20 -15 14 Z" fill="#fffdf7" stroke="#231a14" stroke-width="2.4" />
          <line x1="-6" y1="12" x2="-6" y2="18" stroke="#231a14" stroke-width="1.4" />
          <line x1="0" y1="11" x2="0" y2="18" stroke="#231a14" stroke-width="1.4" />
          <line x1="6" y1="12" x2="6" y2="18" stroke="#231a14" stroke-width="1.4" />
          <path d="M-8 -22 L-5 -18 L-9 -15" fill="none" stroke="#872b33" stroke-width="1.5" />
        `;
      case 'jealous':
        return `
          <path d="M-18 -11 L-5 -8" stroke="#231a14" stroke-width="2.8" stroke-linecap="round" />
          <path d="M18 -11 L5 -8" stroke="#231a14" stroke-width="2.8" stroke-linecap="round" />
          <ellipse cx="-11" cy="-3" rx="4.8" ry="3.8" fill="#fffdf7" stroke="#231a14" stroke-width="1.8" />
          <ellipse cx="11" cy="-3" rx="4.8" ry="3.8" fill="#fffdf7" stroke="#231a14" stroke-width="1.8" />
          <circle cx="-8.5" cy="-3" r="2.1" fill="#231a14" />
          <circle cx="13.5" cy="-3" r="2.1" fill="#231a14" />
          <path d="M-13 13 L12 10" fill="none" stroke="#231a14" stroke-width="3" stroke-linecap="round" />
        `;
      case 'afraid':
        return `
          <path d="M-17 -13 Q-11 -18 -5 -12" fill="none" stroke="#231a14" stroke-width="2.4" stroke-linecap="round" />
          <path d="M5 -12 Q11 -18 17 -13" fill="none" stroke="#231a14" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="-11" cy="-3" r="6" fill="#fffdf7" stroke="#231a14" stroke-width="2" />
          <circle cx="11" cy="-3" r="6" fill="#fffdf7" stroke="#231a14" stroke-width="2" />
          <circle cx="-11" cy="-3" r="2" fill="#231a14" />
          <circle cx="11" cy="-3" r="2" fill="#231a14" />
          <ellipse cx="0" cy="14" rx="7" ry="9" fill="#231a14" />
          <path d="M22 -14 Q26 -7 22 -3 Q18 -7 22 -14 Z" fill="#89c4d7" stroke="#231a14" stroke-width="1.4" />
        `;
      case 'surprised':
      case 'shocked':
        return `
          <path d="M-17 -14 Q-11 -20 -5 -14" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <path d="M5 -14 Q11 -20 17 -14" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <circle cx="-11" cy="-4" r="6.2" fill="#fffdf7" stroke="#231a14" stroke-width="2" />
          <circle cx="11" cy="-4" r="6.2" fill="#fffdf7" stroke="#231a14" stroke-width="2" />
          <circle cx="-11" cy="-4" r="2.2" fill="#231a14" />
          <circle cx="11" cy="-4" r="2.2" fill="#231a14" />
          <ellipse cx="0" cy="13" rx="6.5" ry="8.5" fill="#872b33" stroke="#231a14" stroke-width="2.4" />
        `;
      case 'embarrassed':
        return `
          <circle cx="-18" cy="5" r="8.5" fill="url(#blushGrad)" />
          <circle cx="18" cy="5" r="8.5" fill="url(#blushGrad)" />
          <path d="M-16 -12 Q-11 -16 -6 -10" fill="none" stroke="#231a14" stroke-width="2.2" stroke-linecap="round" />
          <path d="M6 -10 Q11 -16 16 -12" fill="none" stroke="#231a14" stroke-width="2.2" stroke-linecap="round" />
          <circle cx="-11" cy="-3" r="4.8" fill="#fffdf7" stroke="#231a14" stroke-width="1.8" />
          <circle cx="11" cy="-3" r="4.8" fill="#fffdf7" stroke="#231a14" stroke-width="1.8" />
          <circle cx="-9" cy="-3" r="2" fill="#231a14" />
          <circle cx="13" cy="-3" r="2" fill="#231a14" />
          <path d="M-13 12 Q-6 8 0 12 Q6 16 13 11" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <path d="M21 -16 Q25 -9 21 -5 Q17 -9 21 -16 Z" fill="#89c4d7" stroke="#231a14" stroke-width="1.4" />
        `;
      case 'puzzled':
        return `
          <path d="M-17 -14 Q-11 -20 -5 -12" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <path d="M5 -8 L17 -10" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <circle cx="-11" cy="-4" r="5" fill="#fffdf7" stroke="#231a14" stroke-width="1.8" />
          <ellipse cx="11" cy="-3" rx="4.5" ry="3.2" fill="#fffdf7" stroke="#231a14" stroke-width="1.8" />
          <circle cx="-11" cy="-5" r="2.1" fill="#231a14" />
          <circle cx="12" cy="-3" r="2" fill="#231a14" />
          <path d="M-10 13 Q-2 9 8 14" fill="none" stroke="#231a14" stroke-width="2.8" stroke-linecap="round" />
        `;
      case 'nervous':
        return `
          <path d="M-17 -11 L-6 -15" fill="none" stroke="#231a14" stroke-width="2.4" stroke-linecap="round" />
          <path d="M17 -11 L6 -15" fill="none" stroke="#231a14" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="-11" cy="-3" r="5.4" fill="#fffdf7" stroke="#231a14" stroke-width="1.9" />
          <circle cx="11" cy="-3" r="5.4" fill="#fffdf7" stroke="#231a14" stroke-width="1.9" />
          <circle cx="-11" cy="-2" r="2" fill="#231a14" />
          <circle cx="11" cy="-2" r="2" fill="#231a14" />
          <path d="M-14 13 L-8 10 L-3 14 L3 10 L8 14 L14 11" fill="none" stroke="#231a14" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M-23 -10 Q-27 -3 -23 1 Q-19 -3 -23 -10 Z" fill="#89c4d7" stroke="#231a14" stroke-width="1.4" />
          <path d="M22 -14 Q26 -7 22 -3 Q18 -7 22 -14 Z" fill="#89c4d7" stroke="#231a14" stroke-width="1.4" />
        `;
      case 'disappointed':
        return `
          <path d="M-17 -10 L-5 -12" fill="none" stroke="#231a14" stroke-width="2.4" stroke-linecap="round" />
          <path d="M17 -10 L5 -12" fill="none" stroke="#231a14" stroke-width="2.4" stroke-linecap="round" />
          <path d="M-16 -3 Q-11 2 -6 -3" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <path d="M6 -3 Q11 2 16 -3" fill="none" stroke="#231a14" stroke-width="2.6" stroke-linecap="round" />
          <path d="M-14 15 Q0 5 14 15" fill="none" stroke="#231a14" stroke-width="3" stroke-linecap="round" />
        `;
      case 'shout':
        return `
          <path d="M-18 -14 L-4 -7" stroke="#231a14" stroke-width="3" stroke-linecap="round" />
          <path d="M18 -14 L4 -7" stroke="#231a14" stroke-width="3" stroke-linecap="round" />
          <circle cx="-10" cy="-3" r="4.5" fill="#fffdf7" stroke="#231a14" stroke-width="1.8" />
          <circle cx="10" cy="-3" r="4.5" fill="#fffdf7" stroke="#231a14" stroke-width="1.8" />
          <circle cx="-9" cy="-3" r="2" fill="#231a14" />
          <circle cx="11" cy="-3" r="2" fill="#231a14" />
          <ellipse cx="2" cy="13" rx="10" ry="10" fill="#872b33" stroke="#231a14" stroke-width="2.4" />
        `;
      default:
        return emojiFaceFeatures('happy');
    }
  }

  function drawMrEmojiBust(x, y, scale, emotion, suitColor = '#1e3547') {
    return `
      <g transform="translate(${x}, ${y}) scale(${scale})">
        <path d="M-34 86 L-28 42 Q0 32 28 42 L34 86 Z" fill="${suitColor}" stroke="#231a14" stroke-width="2.8" />
        <polygon points="-14,38 0,68 14,38" fill="#faf4e6" stroke="#231a14" stroke-width="2" />
        <path d="M-12 42 L0 48 L12 42 L10 50 L0 48 L-10 50 Z" fill="#231a14" />
        <circle cx="0" cy="0" r="34" fill="url(#emojiGrad)" stroke="#231a14" stroke-width="3" />
        ${emojiFaceFeatures(emotion)}
      </g>
    `;
  }

  function drawFloobyBust(x, y, scale, expr = 'smug') {
    const browL = expr === 'startled' ? 'M-14 -12 Q-9 -17 -4 -12' : 'M-15 -13 L-4 -8';
    const browR = expr === 'startled' ? 'M4 -12 Q9 -17 14 -12' : 'M15 -13 L4 -8';
    const mouth = expr === 'shout'
      ? '<ellipse cx="0" cy="14" rx="7" ry="6" fill="#872b33" stroke="#231a14" stroke-width="2" />'
      : '<path d="M-9 13 Q0 17 10 11" fill="none" stroke="#231a14" stroke-width="2.2" stroke-linecap="round" />';
    return `
      <g transform="translate(${x}, ${y}) scale(${scale})">
        <path d="M-32 86 L-26 42 Q0 32 26 42 L32 86 Z" fill="#1d1b1a" stroke="#231a14" stroke-width="2.8" />
        <polygon points="-13,38 0,68 13,38" fill="#faf4e6" stroke="#231a14" stroke-width="1.8" />
        <path d="M-11 41 L0 47 L11 41 L9 49 L0 47 L-9 49 Z" fill="#872b33" stroke="#231a14" stroke-width="1.3" />
        <ellipse cx="0" cy="0" rx="25" ry="30" fill="#f3ccb0" stroke="#231a14" stroke-width="2.6" />
        <!-- Curly black hair -->
        <path d="M-26 -6 C-30 -28 -12 -38 2 -36 C16 -38 30 -26 25 -6 C21 -18 10 -22 0 -20 C-10 -22 -21 -18 -26 -6 Z" fill="#1b1817" stroke="#231a14" stroke-width="2.2" />
        <path d="${browL}" stroke="#1b1817" stroke-width="2.6" fill="none" stroke-linecap="round" />
        <path d="${browR}" stroke="#1b1817" stroke-width="2.6" fill="none" stroke-linecap="round" />
        <circle cx="-9" cy="-4" r="3" fill="#231a14" />
        <circle cx="9" cy="-4" r="3" fill="#231a14" />
        <!-- Handlebar moustache -->
        <path d="M0 7 C-6 2 -14 11 -21 4 C-17 12 -7 13 0 9 C7 13 17 12 21 4 C14 11 6 2 0 7 Z" fill="#1b1817" stroke="#231a14" stroke-width="1.4" />
        ${mouth}
      </g>
    `;
  }

  function drawMaryBust(x, y, scale, hat = true) {
    return `
      <g transform="translate(${x}, ${y}) scale(${scale})">
        <path d="M-30 86 L-22 40 Q0 33 22 40 L30 86 Z" fill="#d9e5e8" stroke="#231a14" stroke-width="2.5" />
        <path d="M-12 40 Q0 52 12 40" fill="none" stroke="#6f949a" stroke-width="2.4" />
        <!-- Curly brown hair -->
        <circle cx="-18" cy="-2" r="12" fill="#543624" stroke="#231a14" stroke-width="2" />
        <circle cx="18" cy="-2" r="12" fill="#543624" stroke="#231a14" stroke-width="2" />
        <ellipse cx="0" cy="0" rx="22" ry="27" fill="#fae0cc" stroke="#231a14" stroke-width="2.4" />
        <path d="M-22 -5 C-20 -26 20 -26 22 -5 C12 -14 -12 -14 -22 -5 Z" fill="#543624" stroke="#231a14" stroke-width="2" />
        ${hat ? `
          <ellipse cx="0" cy="-20" rx="34" ry="8" fill="#e5c888" stroke="#231a14" stroke-width="2.2" />
          <path d="M-17 -21 Q0 -38 17 -21 Z" fill="#e5c888" stroke="#231a14" stroke-width="2.2" />
          <path d="M-17 -22 H17" stroke="#4f7c84" stroke-width="4" />
        ` : `
          <path d="M-20 -11 Q0 -19 20 -11" fill="none" stroke="#e8dcc4" stroke-width="3.2" stroke-dasharray="3 2" />
        `}
        <circle cx="-8" cy="-2" r="2.8" fill="#231a14" />
        <circle cx="8" cy="-2" r="2.8" fill="#231a14" />
        <circle cx="-13" cy="6" r="4" fill="url(#blushGrad)" />
        <circle cx="13" cy="6" r="4" fill="url(#blushGrad)" />
        <path d="M-6 11 Q0 16 6 11" fill="none" stroke="#872b33" stroke-width="2.2" stroke-linecap="round" />
      </g>
    `;
  }

  function drawCassowary(x, y, scale, flip = false) {
    const sx = flip ? -scale : scale;
    return `
      <g transform="translate(${x}, ${y}) scale(${sx}, ${scale})">
        <!-- Legs -->
        <path d="M-6 44 L-12 78 M-12 78 L-22 80 M-12 78 L-6 82" stroke="#6c5947" stroke-width="4" stroke-linecap="round" />
        <path d="M8 44 L18 76 M18 76 L8 80 M18 76 L24 80" stroke="#6c5947" stroke-width="4" stroke-linecap="round" />
        <!-- Feathered body -->
        <ellipse cx="0" cy="22" rx="32" ry="26" fill="#1d1a18" stroke="#231a14" stroke-width="2.5" />
        <path d="M-26 16 L-36 22 M-28 24 L-38 30 M24 14 L34 20" stroke="#1d1a18" stroke-width="3" stroke-linecap="round" />
        <!-- Blue neck & red wattle -->
        <path d="M-12 4 Q-20 -16 -18 -34 L-4 -34 Q-2 -14 4 4 Z" fill="#2c6fa8" stroke="#231a14" stroke-width="2.2" />
        <ellipse cx="-12" cy="-8" rx="4.5" ry="9" fill="#b72b34" stroke="#231a14" stroke-width="1.6" />
        <!-- Head, beak, casque -->
        <circle cx="-13" cy="-36" r="10" fill="#2c6fa8" stroke="#231a14" stroke-width="2.2" />
        <path d="M-18 -43 Q-11 -66 0 -42 Z" fill="#704a2b" stroke="#231a14" stroke-width="2.2" />
        <polygon points="-22,-36 -40,-31 -21,-28" fill="#3a312b" stroke="#231a14" stroke-width="2" />
        <circle cx="-15" cy="-37" r="2.6" fill="#f7c828" stroke="#231a14" stroke-width="1" />
      </g>
    `;
  }

  function renderComicPanel(artId) {
    switch (artId) {
      case 'p1_walk':
        return frameWrap(`
          ${streetBackdrop()}
          <g transform="translate(116, 152)">
            <line x1="-10" y1="24" x2="-18" y2="56" stroke="#1e3547" stroke-width="11" stroke-linecap="round" />
            <line x1="10" y1="24" x2="20" y2="56" stroke="#1e3547" stroke-width="11" stroke-linecap="round" />
            <ellipse cx="-20" cy="58" rx="8" ry="4.5" fill="#231a14" />
            <ellipse cx="22" cy="58" rx="8" ry="4.5" fill="#231a14" />
            <path d="M-24 2 L-38 22 M24 2 L36 18" stroke="#1e3547" stroke-width="9" stroke-linecap="round" />
            <circle cx="-38" cy="23" r="5" fill="#f6c724" stroke="#231a14" stroke-width="1.8" />
            <circle cx="36" cy="19" r="5" fill="#f6c724" stroke="#231a14" stroke-width="1.8" />
            ${drawMrEmojiBust(0, -34, 0.85, 'happy')}
          </g>
        `);

      case 'p1_car':
        return frameWrap(`
          ${streetBackdrop()}
          <!-- Vintage 1920s green roadster -->
          <g transform="translate(120, 156)">
            <path d="M-76 6 L-64 -20 L10 -20 L28 -36 L68 -34 L76 6 Z" fill="#2f5646" stroke="#231a14" stroke-width="2.8" />
            <rect x="-78" y="-14" width="14" height="22" rx="3" fill="#c49234" stroke="#231a14" stroke-width="2.2" />
            <circle cx="-68" cy="-18" r="8" fill="#ebd18d" stroke="#231a14" stroke-width="2" />
            ${drawMrEmojiBust(8, -42, 0.68, 'happy', '#7c5c39')}
            <!-- Flat cap on Mr. Emoji -->
            <path d="M-16 -66 Q8 -82 32 -66 L36 -60 L-16 -62 Z" fill="#6b4e31" stroke="#231a14" stroke-width="2.2" />
            <circle cx="-46" cy="16" r="22" fill="#3a312a" stroke="#231a14" stroke-width="3" />
            <circle cx="-46" cy="16" r="10" fill="#c49234" stroke="#231a14" stroke-width="2" />
            <circle cx="46" cy="16" r="22" fill="#3a312a" stroke="#231a14" stroke-width="3" />
            <circle cx="46" cy="16" r="10" fill="#c49234" stroke="#231a14" stroke-width="2" />
          </g>
        `);

      case 'p1_park':
        return frameWrap(`
          ${parkBackdrop()}
          <g transform="translate(115, 152)">
            <line x1="-10" y1="24" x2="-15" y2="56" stroke="#1e3547" stroke-width="11" stroke-linecap="round" />
            <line x1="10" y1="24" x2="18" y2="56" stroke="#1e3547" stroke-width="11" stroke-linecap="round" />
            ${drawMrEmojiBust(0, -34, 0.85, 'happy')}
          </g>
        `);

      case 'p2_flooby':
        return frameWrap(`
          ${streetBackdrop()}
          ${drawMrEmojiBust(60, 146, 0.72, 'upset')}
          ${drawFloobyBust(172, 138, 1.02, 'smug')}
        `);

      case 'p2_mary':
        return frameWrap(`
          ${parkBackdrop()}
          ${drawMrEmojiBust(60, 146, 0.74, 'happy')}
          ${drawMaryBust(170, 134, 1.0, true)}
          <!-- Waving hand -->
          <path d="M134 150 Q120 130 128 118" stroke="#fae0cc" stroke-width="7" stroke-linecap="round" fill="none" />
          <circle cx="128" cy="116" r="5" fill="#fae0cc" stroke="#231a14" stroke-width="1.6" />
        `);

      case 'p2_cassowary':
        return frameWrap(`
          ${parkBackdrop()}
          ${drawMrEmojiBust(58, 148, 0.72, 'surprised')}
          ${drawCassowary(170, 138, 1.05, false)}
        `);

      case 'p2_box':
        return frameWrap(`
          ${streetBackdrop()}
          ${drawMrEmojiBust(66, 138, 0.78, 'surprised')}
          <!-- Closed wooden treasure box on ground -->
          <g transform="translate(164, 178)">
            <rect x="-32" y="-18" width="64" height="36" rx="4" fill="#7c4f28" stroke="#231a14" stroke-width="2.6" />
            <path d="M-32 -6 H32" stroke="#c49234" stroke-width="5" />
            <rect x="-6" y="-10" width="12" height="14" rx="2" fill="#ebd18d" stroke="#231a14" stroke-width="2" />
            <circle cx="0" cy="-3" r="2.2" fill="#231a14" />
          </g>
        `);

      case 'p2_talking':
        return frameWrap(`
          ${streetBackdrop()}
          ${drawFloobyBust(98, 134, 0.86, 'smug')}
          ${drawMaryBust(178, 136, 0.86, false)}
          <path d="M122 86 Q138 74 154 86 Q138 96 122 86 Z" fill="#faf4e6" stroke="#231a14" stroke-width="1.8" />
          ${drawMrEmojiBust(36, 166, 0.54, 'jealous')}
        `);

      case 'p3_upset':
        return frameWrap(`
          ${drawMrEmojiBust(120, 126, 1.5, 'upset')}
          <path d="M36 42 Q48 26 62 34 Q72 22 86 36 Q78 52 44 50 Z" fill="#8b9491" stroke="#231a14" stroke-width="1.8" />
        `, 'url(#skyGloom)');

      case 'p3_shy':
        return frameWrap(`
          ${drawMrEmojiBust(120, 128, 1.5, 'shy_love')}
          <path d="M48 64 C48 56 58 56 58 64 C58 56 68 56 68 64 C68 74 58 80 58 80 C58 80 48 74 48 64 Z" fill="#d94452" stroke="#231a14" stroke-width="1.6" />
          <path d="M174 52 C174 46 182 46 182 52 C182 46 190 46 190 52 C190 60 182 65 182 65 C182 65 174 60 174 52 Z" fill="#d94452" stroke="#231a14" stroke-width="1.6" />
        `, 'url(#skyWarm)');

      case 'p3_afraid':
        return frameWrap(`
          ${drawMrEmojiBust(120, 128, 1.48, 'afraid')}
          <path d="M24 90 Q18 110 24 130 M216 90 Q222 110 216 130" stroke="#231a14" stroke-width="2.5" fill="none" stroke-linecap="round" />
        `, 'url(#skyGloom)');

      case 'p3_surprised':
        return frameWrap(`
          ${drawMrEmojiBust(120, 128, 1.48, 'surprised')}
          <path d="M36 52 L54 66 M204 52 L186 66 M120 22 L120 42" stroke="#c49234" stroke-width="4" stroke-linecap="round" />
        `, 'url(#skyWarm)');

      case 'p3_jealous':
        return frameWrap(`
          ${drawMrEmojiBust(120, 128, 1.48, 'jealous')}
          <path d="M176 48 Q186 38 194 48 Q202 38 208 48" stroke="#872b33" stroke-width="3" fill="none" stroke-linecap="round" />
        `, 'url(#skyGloom)');

      case 'p4_quarrel':
        return frameWrap(`
          ${streetBackdrop()}
          ${drawMrEmojiBust(64, 138, 0.85, 'angry')}
          ${drawFloobyBust(176, 138, 0.9, 'shout')}
          <polygon points="120,58 128,74 144,68 134,84 148,96 130,94 122,110 112,94 94,96 108,84 98,68 114,74" fill="#f7c828" stroke="#231a14" stroke-width="2" />
        `, 'url(#skyWarm)');

      case 'p4_kiss':
        return frameWrap(`
          ${parkBackdrop()}
          ${drawMrEmojiBust(84, 140, 0.9, 'shy_love')}
          ${drawMaryBust(162, 136, 0.92, false)}
          <path d="M114 114 C114 107 122 107 122 114 C122 107 130 107 130 114 C130 122 122 128 122 128 C122 128 114 122 114 114 Z" fill="#d94452" stroke="#231a14" stroke-width="1.6" />
        `, 'url(#skyWarm)');

      case 'p4_chase':
        return frameWrap(`
          ${parkBackdrop()}
          ${drawCassowary(72, 136, 1.0, true)}
          <g transform="translate(174, 146)">
            <line x1="-8" y1="20" x2="-24" y2="48" stroke="#1e3547" stroke-width="9" stroke-linecap="round" />
            <line x1="8" y1="20" x2="26" y2="44" stroke="#1e3547" stroke-width="9" stroke-linecap="round" />
            ${drawMrEmojiBust(0, -24, 0.72, 'afraid')}
          </g>
          <path d="M22 174 Q32 162 44 174 M112 184 Q122 174 134 184" stroke="#8c7a62" stroke-width="2.5" fill="none" />
        `);

      case 'p4_gold':
        return frameWrap(`
          ${streetBackdrop()}
          <g transform="translate(120, 152)">
            <!-- Light beams -->
            <polygon points="-34,-12 -74,-96 74,-96 34,-12" fill="#ffe985" opacity="0.55" />
            <!-- Open chest lid -->
            <path d="M-46 -12 L-56 -56 Q0 -74 56 -56 L46 -12 Z" fill="#7c4f28" stroke="#231a14" stroke-width="2.8" />
            <!-- Gold coins mound -->
            <ellipse cx="0" cy="-12" rx="40" ry="18" fill="#f7c828" stroke="#231a14" stroke-width="2" />
            <circle cx="-18" cy="-16" r="8" fill="#ffe66d" stroke="#8c621b" stroke-width="1.6" />
            <circle cx="0" cy="-22" r="9" fill="#ffe66d" stroke="#8c621b" stroke-width="1.6" />
            <circle cx="18" cy="-16" r="8" fill="#ffe66d" stroke="#8c621b" stroke-width="1.6" />
            <!-- Chest base -->
            <rect x="-46" y="-12" width="92" height="52" rx="4" fill="#8b5a2b" stroke="#231a14" stroke-width="2.8" />
            <rect x="-8" y="-12" width="16" height="22" fill="#ebd18d" stroke="#231a14" stroke-width="2" />
          </g>
        `, 'url(#skyWarm)');

      case 'p4_shout':
        return frameWrap(`
          ${streetBackdrop()}
          ${drawMrEmojiBust(70, 138, 0.88, 'shout')}
          ${drawFloobyBust(180, 142, 0.86, 'startled')}
          <path d="M112 126 L138 118 M114 136 L142 136 M112 146 L138 154" stroke="#872b33" stroke-width="3" stroke-linecap="round" />
        `, 'url(#skyWarm)');

      case 'p5_embarrassed':
        return frameWrap(`
          ${drawMrEmojiBust(120, 128, 1.48, 'embarrassed')}
        `, 'url(#skyWarm)');

      case 'p5_overjoyed':
        return frameWrap(`
          ${drawMrEmojiBust(120, 128, 1.48, 'excited')}
          <!-- Red kiss mark on cheek -->
          <path d="M148 134 Q156 128 164 134 Q156 142 148 134 Z" fill="#c93142" stroke="#231a14" stroke-width="1.2" />
          <path d="M46 52 L52 64 L64 66 L54 74 L56 86 L46 80 L36 86 L38 74 L28 66 L40 64 Z" fill="#f7c828" stroke="#231a14" stroke-width="1.4" />
        `, 'url(#skyWarm)');

      case 'p5_terrified':
        return frameWrap(`
          ${parkBackdrop()}
          <rect x="108" y="34" width="14" height="176" fill="#2e2a26" stroke="#231a14" stroke-width="2" />
          ${drawMrEmojiBust(144, 134, 0.86, 'afraid')}
        `, 'url(#skyGloom)');

      case 'p5_shocked':
        return frameWrap(`
          ${drawMrEmojiBust(120, 128, 1.48, 'shocked')}
          <circle cx="46" cy="56" r="5" fill="#f7c828" stroke="#231a14" stroke-width="1.5" />
          <circle cx="192" cy="52" r="6" fill="#f7c828" stroke="#231a14" stroke-width="1.5" />
          <path d="M188 186 L196 170 L204 186 Z" fill="#f7c828" stroke="#231a14" stroke-width="1.5" />
        `, 'url(#skyWarm)');

      case 'p5_upset_end':
        return frameWrap(`
          ${streetBackdrop()}
          ${drawMrEmojiBust(120, 134, 1.25, 'upset')}
          <path d="M56 38 L52 52 M80 34 L76 48 M164 36 L160 50" stroke="#4f7c84" stroke-width="2.2" stroke-linecap="round" />
        `, 'url(#skyGloom)');

      default:
        return frameWrap(`${drawMrEmojiBust(120, 128, 1.35, 'happy')}`);
    }
  }

  function renderPartBCharacter(emotion) {
    return `
      <svg viewBox="0 0 220 230" xmlns="http://www.w3.org/2000/svg" aria-label="Mr. Emoji expression">
        ${DEFS}
        <rect x="0" y="0" width="220" height="230" fill="none" />
        ${drawMrEmojiBust(110, 108, 1.65, emotion, '#1e3547')}
      </svg>
    `;
  }

  function renderPartCFallback(questionId) {
    if (questionId === 'c_angrily') {
      return frameWrap(`
        ${streetBackdrop()}
        <g transform="translate(120, 148)">
          <line x1="-12" y1="22" x2="-22" y2="56" stroke="#1e3547" stroke-width="12" stroke-linecap="round" />
          <line x1="12" y1="22" x2="24" y2="56" stroke="#1e3547" stroke-width="12" stroke-linecap="round" />
          ${drawMrEmojiBust(0, -32, 0.92, 'angry')}
        </g>
      `, 'url(#skyWarm)');
    }
    if (questionId === 'c_quickly') {
      return frameWrap(`
        ${streetBackdrop()}
        <g transform="translate(126, 148)">
          <line x1="-14" y1="22" x2="-30" y2="52" stroke="#6b4e31" stroke-width="11" stroke-linecap="round" />
          <line x1="10" y1="22" x2="28" y2="48" stroke="#6b4e31" stroke-width="11" stroke-linecap="round" />
          ${drawMrEmojiBust(0, -28, 0.88, 'nervous', '#6b4e31')}
          <!-- Report card with red F -->
          <g transform="translate(36, 4) rotate(12)">
            <rect x="-13" y="-17" width="26" height="34" fill="#fffdf7" stroke="#231a14" stroke-width="2" />
            <text x="0" y="7" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="bold" fill="#b72b34">F</text>
          </g>
        </g>
        <path d="M18 118 H52 M14 138 H46" stroke="#231a14" stroke-width="3" stroke-linecap="round" />
      `, 'url(#skyDay)');
    }
    return frameWrap(`${drawMrEmojiBust(120, 128, 1.35, 'happy')}`);
  }

  window.SVG_ART = {
    renderComicPanel,
    renderPartBCharacter,
    renderPartCFallback
  };
})();
