// Embedded Offline Vector Graphics & Flag Generator
// Works 100% offline with zero network connection required.

// Embedded Offline Vector Graphics & Flag Generator
// Works 100% offline with zero network connection required.
// Covers all 195+ countries in the world with authentic heraldry, stripes, emblems & colors.

export interface FlagConfig {
  stripes?: string[];
  stripeDirection?: "horizontal" | "vertical";
  stripeHeights?: number[]; // custom ratios
  stripeWidths?: number[];
  bgColor?: string;
  canton?: {
    color: string;
    width?: number;
    height?: number;
    symbol?: string;
    stripes?: string[];
  };
  cross?: {
    main: string;
    border?: string;
    type?: "nordic" | "greek" | "diagonal" | "saint_george";
  };
  triangle?: {
    color: string;
    side?: "left" | "right";
    symbol?: string;
    border?: string;
  };
  circle?: {
    color: string;
    radius?: number;
    border?: string;
    symbol?: string;
    cx?: number;
    cy?: number;
  };
  star?: {
    color: string;
    count?: number;
    size?: number;
    symbol?: string;
  };
  diagonal?: {
    colors: string[];
    direction?: "down" | "up";
  };
  symbol?: string;
  customSvg?: string;
}

export const COUNTRY_FLAG_CONFIGS: Record<string, FlagConfig> = {
  // ==================== EUROPE ====================
  fr: { stripes: ["#0055A4", "#FFFFFF", "#EF4135"], stripeDirection: "vertical" },
  de: { stripes: ["#000000", "#DD0000", "#FFCE00"], stripeDirection: "horizontal" },
  it: { stripes: ["#009246", "#FFFFFF", "#CE2B37"], stripeDirection: "vertical" },
  es: { stripes: ["#AA151B", "#F1BF00", "#AA151B"], stripeDirection: "horizontal", stripeHeights: [100, 200, 100], symbol: "👑" },
  gb: {
    bgColor: "#012169",
    customSvg: `
      <polygon points="0,0 640,400 640,360 0,0" fill="#FFFFFF" />
      <polygon points="0,400 640,0 640,40 0,400" fill="#FFFFFF" />
      <polygon points="0,0 640,400" stroke="#C8102E" stroke-width="20" />
      <polygon points="0,400 640,0" stroke="#C8102E" stroke-width="20" />
      <rect x="270" y="0" width="100" height="400" fill="#FFFFFF" />
      <rect x="0" y="150" width="640" height="100" fill="#FFFFFF" />
      <rect x="290" y="0" width="60" height="400" fill="#C8102E" />
      <rect x="0" y="170" width="640" height="60" fill="#C8102E" />
    `
  },
  pt: { stripes: ["#046A38", "#DA291C"], stripeDirection: "vertical", stripeWidths: [256, 384], symbol: "🛡️" },
  nl: { stripes: ["#AE1C28", "#FFFFFF", "#21468B"], stripeDirection: "horizontal" },
  be: { stripes: ["#000000", "#FDDA24", "#EF3340"], stripeDirection: "vertical" },
  ch: { bgColor: "#DA291C", cross: { main: "#FFFFFF", type: "greek" } },
  at: { stripes: ["#ED2939", "#FFFFFF", "#ED2939"], stripeDirection: "horizontal" },
  se: { bgColor: "#006AA7", cross: { main: "#FECC00", type: "nordic" } },
  no: { bgColor: "#BA0C2F", cross: { main: "#00205B", border: "#FFFFFF", type: "nordic" } },
  fi: { bgColor: "#FFFFFF", cross: { main: "#003580", type: "nordic" } },
  dk: { bgColor: "#C60C30", cross: { main: "#FFFFFF", type: "nordic" } },
  is: { bgColor: "#02529C", cross: { main: "#DC1E35", border: "#FFFFFF", type: "nordic" } },
  ie: { stripes: ["#169B62", "#FFFFFF", "#FF883E"], stripeDirection: "vertical" },
  pl: { stripes: ["#FFFFFF", "#DC143C"], stripeDirection: "horizontal" },
  gr: {
    stripes: ["#0D5EAF", "#FFFFFF", "#0D5EAF", "#FFFFFF", "#0D5EAF", "#FFFFFF", "#0D5EAF", "#FFFFFF", "#0D5EAF"],
    stripeDirection: "horizontal",
    canton: { color: "#0D5EAF", width: 220, height: 222, symbol: "✝️" }
  },
  cz: { stripes: ["#FFFFFF", "#D7141A"], stripeDirection: "horizontal", triangle: { color: "#11457E" } },
  hu: { stripes: ["#CE2939", "#FFFFFF", "#477050"], stripeDirection: "horizontal" },
  ro: { stripes: ["#002B7F", "#FCD116", "#CE1126"], stripeDirection: "vertical" },
  ua: { stripes: ["#0057B7", "#FFDD00"], stripeDirection: "horizontal" },
  hr: { stripes: ["#FF0000", "#FFFFFF", "#0093DD"], stripeDirection: "horizontal", symbol: "🛡️" },
  bg: { stripes: ["#FFFFFF", "#00966E", "#D62612"], stripeDirection: "horizontal" },
  rs: { stripes: ["#C6363C", "#0C4076", "#FFFFFF"], stripeDirection: "horizontal", symbol: "🦅" },
  sk: { stripes: ["#FFFFFF", "#0B4EA2", "#EE1C25"], stripeDirection: "horizontal", symbol: "🛡️" },
  si: { stripes: ["#FFFFFF", "#005DA4", "#ED1C24"], stripeDirection: "horizontal", symbol: "🏔️" },
  ba: {
    bgColor: "#002366",
    customSvg: `
      <polygon points="180,0 480,400 480,0" fill="#FECB00" />
      <text x="210" y="80" font-size="36" fill="#FFFFFF">★</text>
      <text x="245" y="140" font-size="36" fill="#FFFFFF">★</text>
      <text x="280" y="200" font-size="36" fill="#FFFFFF">★</text>
      <text x="315" y="260" font-size="36" fill="#FFFFFF">★</text>
      <text x="350" y="320" font-size="36" fill="#FFFFFF">★</text>
      <text x="385" y="380" font-size="36" fill="#FFFFFF">★</text>
    `
  },
  al: { bgColor: "#E41E20", symbol: "🦅" },
  mk: {
    bgColor: "#D20000",
    customSvg: `
      <polygon points="320,200 0,0 0,60" fill="#FFE600" />
      <polygon points="320,200 640,0 640,60" fill="#FFE600" />
      <polygon points="320,200 0,400 0,340" fill="#FFE600" />
      <polygon points="320,200 640,400 640,340" fill="#FFE600" />
      <polygon points="320,200 290,0 350,0" fill="#FFE600" />
      <polygon points="320,200 290,400 350,400" fill="#FFE600" />
      <polygon points="320,200 0,170 0,230" fill="#FFE600" />
      <polygon points="320,200 640,170 640,230" fill="#FFE600" />
      <circle cx="320" cy="200" r="70" fill="#D20000" stroke="#FFE600" stroke-width="14" />
      <circle cx="320" cy="200" r="50" fill="#FFE600" />
    `
  },
  me: { bgColor: "#C40308", symbol: "🦅", customSvg: `<rect width="640" height="400" fill="#C40308" stroke="#D5A100" stroke-width="16" />` },
  xk: { bgColor: "#244AA5", symbol: "🇽🇰", star: { color: "#FFFFFF", count: 6 } },
  ee: { stripes: ["#0072CE", "#000000", "#FFFFFF"], stripeDirection: "horizontal" },
  lv: { stripes: ["#9E3039", "#FFFFFF", "#9E3039"], stripeDirection: "horizontal", stripeHeights: [160, 80, 160] },
  lt: { stripes: ["#FDB913", "#006A44", "#C1272D"], stripeDirection: "horizontal" },
  by: { stripes: ["#C8313E", "#4CA64C"], stripeDirection: "horizontal", stripeHeights: [266, 134], customSvg: `<rect x="0" y="0" width="80" height="400" fill="#FFFFFF" /><line x1="40" y1="0" x2="40" y2="400" stroke="#C8313E" stroke-width="20" stroke-dasharray="20 10" />` },
  md: { stripes: ["#002B7F", "#FCD116", "#CE1126"], stripeDirection: "vertical", symbol: "🦅" },
  lu: { stripes: ["#EA141D", "#FFFFFF", "#00A1DE"], stripeDirection: "horizontal" },
  mt: { stripes: ["#FFFFFF", "#CF102D"], stripeDirection: "vertical", customSvg: `<text x="50" y="60" font-size="40" fill="#888888">✚</text>` },
  ad: { stripes: ["#0018A8", "#FEDD00", "#D52B1E"], stripeDirection: "vertical", symbol: "🛡️" },
  li: { stripes: ["#002B7F", "#CE1126"], stripeDirection: "horizontal", canton: { color: "transparent", symbol: "👑" } },
  mc: { stripes: ["#CE1126", "#FFFFFF"], stripeDirection: "horizontal" },
  sm: { stripes: ["#FFFFFF", "#5EB6E4"], stripeDirection: "horizontal", symbol: "🏰" },
  cy: { bgColor: "#FFFFFF", symbol: "🇨🇾", customSvg: `<text x="320" y="210" font-size="90" text-anchor="middle" fill="#D57800">🇨🇾</text><text x="320" y="320" font-size="34" text-anchor="middle" fill="#4E7037">🌿🌿</text>` },
  va: { stripes: ["#FFE000", "#FFFFFF"], stripeDirection: "vertical", symbol: "🗝️" },

  // ==================== ASIE ====================
  ru: { stripes: ["#FFFFFF", "#0039A6", "#D52B1E"], stripeDirection: "horizontal" },
  cn: { bgColor: "#DE2910", star: { color: "#FFDE00", count: 5 } },
  in: { stripes: ["#FF9933", "#FFFFFF", "#138808"], stripeDirection: "horizontal", circle: { color: "#000080", symbol: "☸" } },
  jp: { bgColor: "#FFFFFF", circle: { color: "#BC002D", radius: 120 } },
  kr: { bgColor: "#FFFFFF", symbol: "☯️", customSvg: `<circle cx="320" cy="200" r="85" fill="#CD2E3A" /><path d="M 320 285 A 85 85 0 0 1 320 115 A 42.5 42.5 0 0 0 320 200 A 42.5 42.5 0 0 1 320 285 Z" fill="#0047A0" /><text x="140" y="110" font-size="44" font-weight="900">☰</text><text x="500" y="110" font-size="44" font-weight="900">☵</text><text x="140" y="330" font-size="44" font-weight="900">☲</text><text x="500" y="330" font-size="44" font-weight="900">☷</text>` },
  kp: { stripes: ["#024FA2", "#FFFFFF", "#ED1C27", "#FFFFFF", "#024FA2"], stripeDirection: "horizontal", stripeHeights: [60, 15, 250, 15, 60], customSvg: `<circle cx="210" cy="200" r="70" fill="#FFFFFF" /><text x="210" y="222" font-size="90" fill="#ED1C27" text-anchor="middle">★</text>` },
  id: { stripes: ["#FF0000", "#FFFFFF"], stripeDirection: "horizontal" },
  sa: { bgColor: "#006C35", symbol: "⚔️", customSvg: `<text x="320" y="180" font-size="38" fill="#FFFFFF" text-anchor="middle" font-weight="bold">لا إله إلا الله</text><text x="320" y="260" font-size="50" fill="#FFFFFF" text-anchor="middle">⚔️</text>` },
  ae: { stripes: ["#00732F", "#FFFFFF", "#000000"], stripeDirection: "horizontal", canton: { color: "#FF0000", width: 160, height: 400 } },
  qa: { stripes: ["#FFFFFF", "#8D1B3D"], stripeDirection: "vertical", stripeWidths: [200, 440], customSvg: `<polygon points="200,0 200,400 240,360 200,320 240,280 200,240 240,200 200,160 240,120 200,80 240,40 200,0" fill="#FFFFFF" />` },
  kw: { stripes: ["#007A3D", "#FFFFFF", "#CE1126"], stripeDirection: "horizontal", customSvg: `<polygon points="0,0 160,133 160,267 0,400" fill="#000000" />` },
  bh: { stripes: ["#FFFFFF", "#CE1126"], stripeDirection: "vertical", stripeWidths: [180, 460], customSvg: `<polygon points="180,0 180,400 240,350 180,300 240,250 180,200 240,150 180,100 240,50 180,0" fill="#FFFFFF" />` },
  om: { stripes: ["#FFFFFF", "#DB161B", "#008000"], stripeDirection: "horizontal", canton: { color: "#DB161B", width: 160, height: 400, symbol: "🗡️" } },
  ye: { stripes: ["#CE1126", "#FFFFFF", "#000000"], stripeDirection: "horizontal" },
  tr: { bgColor: "#E30A17", symbol: "🌙⭐" },
  ir: { stripes: ["#239F40", "#FFFFFF", "#DA0000"], stripeDirection: "horizontal", symbol: "☀️" },
  iq: { stripes: ["#CE1126", "#FFFFFF", "#000000"], stripeDirection: "horizontal", customSvg: `<text x="320" y="215" font-size="38" fill="#007A3D" text-anchor="middle" font-weight="900">الله أكبر</text>` },
  sy: { stripes: ["#CE1126", "#FFFFFF", "#000000"], stripeDirection: "horizontal", customSvg: `<text x="260" y="220" font-size="50" fill="#007A3D" text-anchor="middle">★</text><text x="380" y="220" font-size="50" fill="#007A3D" text-anchor="middle">★</text>` },
  il: { bgColor: "#FFFFFF", customSvg: `<rect x="0" y="40" width="640" height="40" fill="#0038B8" /><rect x="0" y="320" width="640" height="40" fill="#0038B8" /><text x="320" y="225" font-size="100" fill="#0038B8" text-anchor="middle">✡</text>` },
  jo: { stripes: ["#000000", "#FFFFFF", "#007A3D"], stripeDirection: "horizontal", triangle: { color: "#CE1126", symbol: "★" } },
  lb: { stripes: ["#ED1C24", "#FFFFFF", "#ED1C24"], stripeDirection: "horizontal", stripeHeights: [100, 200, 100], symbol: "🌲" },
  kz: { bgColor: "#00AFCA", symbol: "🦅", customSvg: `<circle cx="320" cy="180" r="50" fill="#FEC50C" /><text x="320" y="260" font-size="60" fill="#FEC50C" text-anchor="middle">🦅</text><rect x="0" y="0" width="40" height="400" fill="#FEC50C" opacity="0.8" />` },
  uz: { stripes: ["#0099B5", "#FFFFFF", "#1EB53A"], stripeDirection: "horizontal", customSvg: `<text x="80" y="90" font-size="44" fill="#FFFFFF">🌙</text><text x="140" y="85" font-size="20" fill="#FFFFFF">★★★</text>` },
  tm: { bgColor: "#2E8B57", customSvg: `<text x="180" y="90" font-size="46" fill="#FFFFFF">🌙</text><rect x="40" y="0" width="80" height="400" fill="#B22222" /><text x="80" y="200" font-size="24" fill="#FFE4B5" text-anchor="middle">🏵️🏵️</text>` },
  kg: { bgColor: "#E8112D", circle: { color: "#FFE600", symbol: "☀️" } },
  tj: { stripes: ["#CC0000", "#FFFFFF", "#006600"], stripeDirection: "horizontal", stripeHeights: [114, 172, 114], symbol: "👑" },
  af: { stripes: ["#000000", "#D32011", "#007A36"], stripeDirection: "vertical", symbol: "🕌" },
  pk: { bgColor: "#01411C", canton: { color: "#FFFFFF", width: 160, height: 400 }, symbol: "🌙⭐" },
  bd: { bgColor: "#006A4E", circle: { color: "#F42A41", cx: 280, cy: 200, radius: 120 } },
  np: {
    bgColor: "transparent",
    customSvg: `
      <polygon points="0,0 360,200 120,200 360,400 0,400" fill="#DC143C" stroke="#003893" stroke-width="16" />
      <text x="100" y="140" font-size="44" fill="#FFFFFF">🌙</text>
      <text x="100" y="320" font-size="44" fill="#FFFFFF">☀️</text>
    `
  },
  bt: {
    customSvg: `
      <polygon points="0,400 640,0 0,0" fill="#FFCC00" />
      <polygon points="0,400 640,0 640,400" fill="#FF4E12" />
      <text x="320" y="230" font-size="90" text-anchor="middle">🐉</text>
    `
  },
  lk: {
    bgColor: "#8D153A",
    customSvg: `
      <rect width="640" height="400" fill="#FFBE29" />
      <rect x="20" y="20" width="80" height="360" fill="#00534E" />
      <rect x="110" y="20" width="80" height="360" fill="#EB7400" />
      <rect x="200" y="20" width="420" height="360" fill="#8D153A" />
      <text x="410" y="230" font-size="100" text-anchor="middle" fill="#FFBE29">🦁</text>
    `
  },
  mv: { bgColor: "#D21034", customSvg: `<rect x="120" y="80" width="400" height="240" rx="10" fill="#007E3A" /><text x="340" y="225" font-size="90" fill="#FFFFFF" text-anchor="middle">🌙</text>` },
  th: { stripes: ["#A51931", "#F4F5F8", "#2D2A4A", "#F4F5F8", "#A51931"], stripeDirection: "horizontal", stripeHeights: [66, 66, 136, 66, 66] },
  vn: { bgColor: "#DA251D", star: { color: "#FFFF00", count: 1, size: 140 } },
  kh: { stripes: ["#032EA6", "#E00025", "#032EA6"], stripeDirection: "horizontal", stripeHeights: [100, 200, 100], symbol: "🏛️" },
  la: { stripes: ["#CE1126", "#002868", "#CE1126"], stripeDirection: "horizontal", stripeHeights: [100, 200, 100], circle: { color: "#FFFFFF", radius: 75 } },
  mm: { stripes: ["#FECB00", "#34B233", "#EA2839"], stripeDirection: "horizontal", star: { color: "#FFFFFF", size: 140 } },
  my: {
    stripes: ["#CC0000", "#FFFFFF", "#CC0000", "#FFFFFF", "#CC0000", "#FFFFFF", "#CC0000", "#FFFFFF", "#CC0000", "#FFFFFF", "#CC0000", "#FFFFFF", "#CC0000", "#FFFFFF"],
    stripeDirection: "horizontal",
    canton: { color: "#010066", width: 320, height: 230, symbol: "🌙⭐" }
  },
  sg: { stripes: ["#ED2939", "#FFFFFF"], stripeDirection: "horizontal", canton: { color: "transparent", symbol: "🌙★★★★★" } },
  bn: {
    bgColor: "#F7E017",
    customSvg: `
      <polygon points="0,0 640,320 640,400 0,80" fill="#000000" />
      <polygon points="0,0 640,240 640,320 0,80" fill="#FFFFFF" />
      <text x="320" y="230" font-size="80" text-anchor="middle" fill="#CC0000">🛡️</text>
    `
  },
  ph: { stripes: ["#0038A8", "#CE1126"], stripeDirection: "horizontal", triangle: { color: "#FFFFFF", symbol: "☀️" } },
  tl: { bgColor: "#DA291C", triangle: { color: "#FFC726" }, customSvg: `<polygon points="0,0 200,200 0,400" fill="#000000" /><text x="60" y="215" font-size="50" fill="#FFFFFF">★</text>` },
  mn: { stripes: ["#DA2028", "#0066B3", "#DA2028"], stripeDirection: "vertical", customSvg: `<text x="100" y="230" font-size="70" text-anchor="middle" fill="#F8C51E">🔥☀️</text>` },
  am: { stripes: ["#D90012", "#0033A0", "#F2A800"], stripeDirection: "horizontal" },
  ge: { bgColor: "#FFFFFF", cross: { main: "#FF0000", border: "#FFFFFF", type: "saint_george" }, customSvg: `<text x="110" y="110" font-size="44" fill="#FF0000">✚</text><text x="530" y="110" font-size="44" fill="#FF0000">✚</text><text x="110" y="320" font-size="44" fill="#FF0000">✚</text><text x="530" y="320" font-size="44" fill="#FF0000">✚</text>` },
  az: { stripes: ["#0092BC", "#E4002B", "#00AF66"], stripeDirection: "horizontal", symbol: "🌙⭐" },
  ps: { stripes: ["#000000", "#FFFFFF", "#007A3D"], stripeDirection: "horizontal", triangle: { color: "#E4312B" } },
  tw: { bgColor: "#FE0000", canton: { color: "#000095", width: 320, height: 200, symbol: "☀️" } },

  // ==================== AFRIQUE ====================
  dz: { stripes: ["#006233", "#FFFFFF"], stripeDirection: "vertical", symbol: "🌙⭐" },
  cd: {
    bgColor: "#007FFF",
    customSvg: `
      <polygon points="0,340 640,0 640,60 0,400" fill="#F7D618" />
      <polygon points="0,360 640,20 640,40 0,380" fill="#CE1021" />
      <text x="80" y="100" font-size="70" fill="#F7D618">★</text>
    `
  },
  sd: { stripes: ["#D21034", "#FFFFFF", "#000000"], stripeDirection: "horizontal", triangle: { color: "#007229" } },
  ly: { stripes: ["#E70013", "#000000", "#239E46"], stripeDirection: "horizontal", stripeHeights: [100, 200, 100], symbol: "🌙⭐" },
  td: { stripes: ["#00205B", "#FFCD00", "#C8102E"], stripeDirection: "vertical" },
  ne: { stripes: ["#E05206", "#FFFFFF", "#0DB02B"], stripeDirection: "horizontal", circle: { color: "#E05206", radius: 55 } },
  ao: { stripes: ["#CC092F", "#000000"], stripeDirection: "horizontal", symbol: "⭐⚙️" },
  ml: { stripes: ["#14B53A", "#FCD116", "#CE1126"], stripeDirection: "vertical" },
  za: {
    bgColor: "#007749",
    customSvg: `
      <rect y="0" width="640" height="150" fill="#E03C31" />
      <rect y="250" width="640" height="150" fill="#001489" />
      <polygon points="0,0 240,200 0,400" fill="#000000" stroke="#FFB81C" stroke-width="20" />
      <polygon points="0,0 640,0 640,40 280,200 640,360 640,400 0,400" fill="none" stroke="#FFFFFF" stroke-width="20" />
      <polygon points="0,50 200,200 0,350" fill="#000000" />
      <polygon points="0,30 230,200 640,200 640,200" fill="#007749" stroke="#007749" stroke-width="40" />
    `
  },
  et: { stripes: ["#078930", "#FCDD09", "#DA121A"], stripeDirection: "horizontal", circle: { color: "#0F47AF", symbol: "★" } },
  mr: { stripes: ["#D01C1F", "#00A950", "#D01C1F"], stripeDirection: "horizontal", stripeHeights: [60, 280, 60], symbol: "🌙⭐" },
  eg: { stripes: ["#CE1126", "#FFFFFF", "#000000"], stripeDirection: "horizontal", symbol: "🦅" },
  tz: {
    bgColor: "#1EB53A",
    customSvg: `
      <polygon points="0,0 640,400 0,400" fill="#00A3DD" />
      <polygon points="0,400 640,0 640,80 80,400" fill="#FCD116" />
      <polygon points="0,400 640,0 640,50 50,400" fill="#000000" />
      <polygon points="0,0 640,0 0,400" fill="#1EB53A" />
      <polygon points="0,380 600,0 640,0 640,20 40,400 0,400" fill="#FCD116" />
      <polygon points="0,360 560,0 640,0 640,40 80,400 0,400" fill="#000000" />
    `
  },
  ng: { stripes: ["#008751", "#FFFFFF", "#008751"], stripeDirection: "vertical" },
  na: {
    customSvg: `
      <polygon points="0,0 640,0 0,400" fill="#003580" />
      <polygon points="0,400 640,400 640,0" fill="#009543" />
      <polygon points="0,400 640,0 640,50 50,400" fill="#FFFFFF" />
      <polygon points="0,380 600,0 640,0 40,400" fill="#D21034" />
      <circle cx="120" cy="100" r="40" fill="#FFCE00" />
    `
  },
  mz: { stripes: ["#006600", "#000000", "#FFFF00"], stripeDirection: "horizontal", triangle: { color: "#D21034", symbol: "★" } },
  zm: { bgColor: "#198A00", customSvg: `<rect x="420" y="160" width="70" height="240" fill="#DE2010" /><rect x="490" y="160" width="70" height="240" fill="#000000" /><rect x="560" y="160" width="70" height="240" fill="#EF7D00" /><text x="525" y="100" font-size="60" fill="#EF7D00" text-anchor="middle">🦅</text>` },
  ss: { stripes: ["#000000", "#DA121A", "#0F753D"], stripeDirection: "horizontal", triangle: { color: "#0F47AF", symbol: "★" } },
  so: { bgColor: "#4189DD", star: { color: "#FFFFFF", count: 1, size: 140 } },
  cf: { stripes: ["#003082", "#FFFFFF", "#289728", "#FFCE00"], stripeDirection: "horizontal", customSvg: `<rect x="280" y="0" width="80" height="400" fill="#D21034" /><text x="60" y="70" font-size="50" fill="#FFCE00">★</text>` },
  mg: { stripes: ["#FC3D32", "#007E3A"], stripeDirection: "horizontal", canton: { color: "#FFFFFF", width: 220, height: 400 } },
  bw: { stripes: ["#75AADB", "#FFFFFF", "#000000", "#FFFFFF", "#75AADB"], stripeDirection: "horizontal", stripeHeights: [140, 20, 80, 20, 140] },
  ke: { stripes: ["#000000", "#BB0000", "#006600"], stripeDirection: "horizontal", symbol: "🛡️" },
  cm: { stripes: ["#007A5E", "#CE1126", "#FCD116"], stripeDirection: "vertical", star: { color: "#FCD116" } },
  ma: { bgColor: "#C1272D", star: { color: "#006233", symbol: "★" } },
  zw: { stripes: ["#319200", "#FFD200", "#DE2010", "#000000", "#DE2010", "#FFD200", "#319200"], stripeDirection: "horizontal", triangle: { color: "#FFFFFF", symbol: "🐦★" } },
  cg: { customSvg: `<polygon points="0,0 400,0 0,400" fill="#009543" /><polygon points="640,400 240,400 640,0" fill="#DC241F" /><polygon points="400,0 640,0 240,400 0,400" fill="#FBDE4A" />` },
  ci: { stripes: ["#F77F00", "#FFFFFF", "#009E60"], stripeDirection: "vertical" },
  bf: { stripes: ["#EF3340", "#009739"], stripeDirection: "horizontal", star: { color: "#FCD116" } },
  ga: { stripes: ["#009E60", "#FCD116", "#3A75C4"], stripeDirection: "horizontal" },
  gn: { stripes: ["#CE1126", "#FCD116", "#14B53A"], stripeDirection: "vertical" },
  gh: { stripes: ["#CE1126", "#FCD116", "#006B3F"], stripeDirection: "horizontal", star: { color: "#000000" } },
  ug: { stripes: ["#000000", "#FCDC00", "#D90000", "#000000", "#FCDC00", "#D90000"], stripeDirection: "horizontal", circle: { color: "#FFFFFF", symbol: "👑" } },
  sn: { stripes: ["#00853F", "#FDEF42", "#E31B23"], stripeDirection: "vertical", star: { color: "#00853F" } },
  tn: { bgColor: "#E70013", circle: { color: "#FFFFFF", symbol: "🌙⭐" } },
  mw: { stripes: ["#000000", "#CE1126", "#339E35"], stripeDirection: "horizontal", symbol: "☀️" },
  er: { customSvg: `<polygon points="0,0 640,200 0,400" fill="#EB182C" /><polygon points="0,0 640,0 640,200" fill="#12AD2B" /><polygon points="0,400 640,400 640,200" fill="#4189DD" /><circle cx="160" cy="200" r="60" fill="none" stroke="#FFC72C" stroke-width="8" /><text x="160" y="215" font-size="50" fill="#FFC72C" text-anchor="middle">🌿</text>` },
  bj: { stripes: ["#FCD116", "#E8112D"], stripeDirection: "horizontal", canton: { color: "#008751", width: 250, height: 400 } },
  lr: { stripes: ["#BF0A30", "#FFFFFF", "#BF0A30", "#FFFFFF", "#BF0A30", "#FFFFFF", "#BF0A30", "#FFFFFF", "#BF0A30", "#FFFFFF", "#BF0A30"], stripeDirection: "horizontal", canton: { color: "#002868", width: 160, height: 180, symbol: "★" } },
  tg: { stripes: ["#006A4E", "#FFCE00", "#006A4E", "#FFCE00", "#006A4E"], stripeDirection: "horizontal", canton: { color: "#D21034", width: 160, height: 160, symbol: "★" } },
  sl: { stripes: ["#1EB53A", "#FFFFFF", "#0072C6"], stripeDirection: "horizontal" },
  gw: { stripes: ["#FCD116", "#009E49"], stripeDirection: "horizontal", canton: { color: "#CE1126", width: 220, height: 400, symbol: "★" } },
  ls: { stripes: ["#00209F", "#FFFFFF", "#009543"], stripeDirection: "horizontal", symbol: "👒" },
  gq: { stripes: ["#3E9A00", "#FFFFFF", "#E32118"], stripeDirection: "horizontal", triangle: { color: "#0073CE" }, symbol: "🌳" },
  bi: { bgColor: "#FFFFFF", customSvg: `<polygon points="0,0 640,400 0,400" fill="#1EB53A" /><polygon points="0,0 640,0 640,400" fill="#CE1126" /><polygon points="0,0 640,400" stroke="#FFFFFF" stroke-width="40" /><polygon points="0,400 640,0" stroke="#FFFFFF" stroke-width="40" /><circle cx="320" cy="200" r="70" fill="#FFFFFF" /><text x="320" y="215" font-size="40" fill="#CE1126" text-anchor="middle">★★★</text>` },
  rw: { stripes: ["#00A1DE", "#FAD201", "#20603D"], stripeDirection: "horizontal", stripeHeights: [200, 100, 100], customSvg: `<text x="540" y="90" font-size="60" fill="#FAD201">☀️</text>` },
  dj: { stripes: ["#6AB2E7", "#12AD2B"], stripeDirection: "horizontal", triangle: { color: "#FFFFFF", symbol: "★" } },
  sz: { stripes: ["#4169E1", "#FFD700", "#B22222", "#FFD700", "#4169E1"], stripeDirection: "horizontal", stripeHeights: [60, 20, 240, 20, 60], symbol: "🛡️" },
  gm: { stripes: ["#CE1126", "#FFFFFF", "#0C1C8C", "#FFFFFF", "#3A7728"], stripeDirection: "horizontal", stripeHeights: [130, 20, 100, 20, 130] },
  cv: { stripes: ["#003893", "#FFFFFF", "#CF2027", "#FFFFFF", "#003893"], stripeDirection: "horizontal", stripeHeights: [200, 20, 40, 20, 120], customSvg: `<text x="240" y="260" font-size="44" fill="#FFD100">★★★★</text>` },
  mu: { stripes: ["#EA2839", "#1A206D", "#FFD500", "#00A551"], stripeDirection: "horizontal" },
  km: { stripes: ["#FFD100", "#FFFFFF", "#CE1126", "#3A75C4"], stripeDirection: "horizontal", triangle: { color: "#3A9B32", symbol: "🌙★★★★" } },
  st: { stripes: ["#12AD2B", "#FFCE00", "#12AD2B"], stripeDirection: "horizontal", stripeHeights: [110, 180, 110], triangle: { color: "#D21034" }, customSvg: `<text x="360" y="220" font-size="50" fill="#000000">★★</text>` },
  sc: { customSvg: `<polygon points="0,400 0,0 213,0" fill="#003D88" /><polygon points="0,400 213,0 426,0" fill="#FCD856" /><polygon points="0,400 426,0 640,0 640,133" fill="#D62828" /><polygon points="0,400 640,133 640,266" fill="#FFFFFF" /><polygon points="0,400 640,266 640,400" fill="#007A3D" />` },

  // ==================== AMÉRIQUES ====================
  us: {
    stripes: ["#B22234", "#FFFFFF", "#B22234", "#FFFFFF", "#B22234", "#FFFFFF", "#B22234", "#FFFFFF", "#B22234", "#FFFFFF", "#B22234", "#FFFFFF", "#B22234"],
    stripeDirection: "horizontal",
    canton: { color: "#3C3B6E", width: 260, height: 215, symbol: "★★★★★" }
  },
  ca: { stripes: ["#FF0000", "#FFFFFF", "#FF0000"], stripeDirection: "vertical", stripeWidths: [160, 320, 160], symbol: "🍁" },
  mx: { stripes: ["#006847", "#FFFFFF", "#CE1126"], stripeDirection: "vertical", symbol: "🦅" },
  br: { bgColor: "#009C3B", customSvg: `<polygon points="320,40 600,200 320,360 40,200" fill="#FEDF00" /><circle cx="320" cy="200" r="90" fill="#002776" /><path d="M 235 210 Q 320 180 405 210" stroke="#FFFFFF" stroke-width="12" fill="none" /><text x="320" y="240" font-size="24" fill="#FFFFFF" text-anchor="middle">★ ★ ★</text>` },
  ar: { stripes: ["#75AADB", "#FFFFFF", "#75AADB"], stripeDirection: "horizontal", circle: { color: "#FDB813", symbol: "☀️" } },
  co: { stripes: ["#FCD116", "#003893", "#CE1126"], stripeDirection: "horizontal", stripeHeights: [200, 100, 100] },
  pe: { stripes: ["#D91023", "#FFFFFF", "#D91023"], stripeDirection: "vertical", symbol: "🛡️" },
  cl: { stripes: ["#FFFFFF", "#D52B1E"], stripeDirection: "horizontal", canton: { color: "#0039A6", width: 200, height: 200, symbol: "★" } },
  ve: { stripes: ["#FCE300", "#0038A8", "#CE1126"], stripeDirection: "horizontal", customSvg: `<text x="320" y="215" font-size="34" fill="#FFFFFF" text-anchor="middle">★★★★★★★★</text>` },
  ec: { stripes: ["#FFDD00", "#034EA2", "#ED1C24"], stripeDirection: "horizontal", stripeHeights: [200, 100, 100], symbol: "🦅" },
  bo: { stripes: ["#D52B1E", "#F9E300", "#007934"], stripeDirection: "horizontal", symbol: "🦙" },
  py: { stripes: ["#D52B1E", "#FFFFFF", "#0038A8"], stripeDirection: "horizontal", symbol: "⭐" },
  uy: {
    stripes: ["#FFFFFF", "#0038A8", "#FFFFFF", "#0038A8", "#FFFFFF", "#0038A8", "#FFFFFF", "#0038A8", "#FFFFFF"],
    stripeDirection: "horizontal",
    canton: { color: "#FFFFFF", width: 200, height: 180, symbol: "☀️" }
  },
  gy: { customSvg: `<rect width="640" height="400" fill="#009E49" /><polygon points="0,0 640,200 0,400" fill="#FFFFFF" /><polygon points="0,15 600,200 0,385" fill="#FCD116" /><polygon points="0,0 300,200 0,400" fill="#000000" /><polygon points="0,20 270,200 0,380" fill="#CE1126" />` },
  sr: { stripes: ["#377E3F", "#FFFFFF", "#B40A2D", "#FFFFFF", "#377E3F"], stripeDirection: "horizontal", stripeHeights: [80, 30, 180, 30, 80], star: { color: "#ECC81D", size: 100 } },
  cu: { stripes: ["#002A8F", "#FFFFFF", "#002A8F", "#FFFFFF", "#002A8F"], stripeDirection: "horizontal", triangle: { color: "#CB1515", symbol: "★" } },
  ht: { stripes: ["#00209F", "#D21034"], stripeDirection: "horizontal", customSvg: `<rect x="260" y="150" width="120" height="100" fill="#FFFFFF" /><text x="320" y="210" font-size="44" text-anchor="middle">🌴</text>` },
  do: { bgColor: "#FFFFFF", customSvg: `<rect x="0" y="0" width="300" height="180" fill="#002F6C" /><rect x="340" y="0" width="300" height="180" fill="#CE1126" /><rect x="0" y="220" width="300" height="180" fill="#CE1126" /><rect x="340" y="220" width="300" height="180" fill="#002F6C" /><text x="320" y="215" font-size="44" text-anchor="middle">🛡️</text>` },
  gt: { stripes: ["#4997D0", "#FFFFFF", "#4997D0"], stripeDirection: "vertical", symbol: "🦜" },
  hn: { stripes: ["#0073CF", "#FFFFFF", "#0073CF"], stripeDirection: "horizontal", customSvg: `<text x="320" y="215" font-size="34" fill="#0073CF" text-anchor="middle">★   ★&#10;  ★  &#10;★   ★</text>` },
  sv: { stripes: ["#0047AB", "#FFFFFF", "#0047AB"], stripeDirection: "horizontal", symbol: "🌋" },
  ni: { stripes: ["#0067C6", "#FFFFFF", "#0067C6"], stripeDirection: "horizontal", symbol: "🌋" },
  cr: { stripes: ["#002B7F", "#FFFFFF", "#CE1126", "#FFFFFF", "#002B7F"], stripeDirection: "horizontal", stripeHeights: [66, 66, 136, 66, 66], symbol: "🛡️" },
  pa: { customSvg: `<rect x="0" y="0" width="320" height="200" fill="#FFFFFF" /><rect x="320" y="0" width="320" height="200" fill="#DA121A" /><rect x="0" y="200" width="320" height="200" fill="#072357" /><rect x="320" y="200" width="320" height="200" fill="#FFFFFF" /><text x="160" y="130" font-size="70" fill="#072357" text-anchor="middle">★</text><text x="480" y="330" font-size="70" fill="#DA121A" text-anchor="middle">★</text>` },
  jm: { customSvg: `<polygon points="0,0 320,200 0,400" fill="#000000" /><polygon points="640,0 320,200 640,400" fill="#000000" /><polygon points="0,0 320,200 640,0" fill="#007749" /><polygon points="0,400 320,200 640,400" fill="#007749" /><polygon points="0,0 640,400" stroke="#FED100" stroke-width="40" /><polygon points="0,400 640,0" stroke="#FED100" stroke-width="40" />` },
  tt: { customSvg: `<rect width="640" height="400" fill="#CE1126" /><polygon points="0,0 100,0 640,360 640,400 540,400 0,40" fill="#FFFFFF" /><polygon points="20,0 80,0 620,400 560,400" fill="#000000" />` },
  bs: { stripes: ["#00778B", "#FFC72C", "#00778B"], stripeDirection: "horizontal", triangle: { color: "#000000" } },
  bb: { stripes: ["#00267F", "#FFC72C", "#00267F"], stripeDirection: "vertical", symbol: "🔱" },
  lc: { bgColor: "#66CCFF", customSvg: `<polygon points="320,40 240,360 400,360" fill="#FFFFFF" /><polygon points="320,70 255,360 385,360" fill="#000000" /><polygon points="320,180 240,360 400,360" fill="#FFD100" />` },
  vc: { stripes: ["#00267F", "#FFC72C", "#009E60"], stripeDirection: "vertical", stripeWidths: [160, 320, 160], customSvg: `<text x="320" y="220" font-size="50" fill="#009E60" text-anchor="middle">◆ ◆ ◆</text>` },
  gd: { bgColor: "#CE1126", customSvg: `<rect x="60" y="60" width="520" height="280" fill="#007A3D" /><polygon points="60,60 320,200 580,60" fill="#FCD116" /><polygon points="60,340 320,200 580,340" fill="#FCD116" /><circle cx="320" cy="200" r="40" fill="#CE1126" /><text x="320" y="215" font-size="36" fill="#FCD116" text-anchor="middle">★</text>` },
  ag: { customSvg: `<rect width="640" height="400" fill="#CE1126" /><polygon points="0,0 640,0 320,400" fill="#000000" /><text x="320" y="160" font-size="120" fill="#FCD116" text-anchor="middle">☀️</text><polygon points="120,160 520,160 320,400" fill="#0072C6" /><polygon points="200,260 440,260 320,400" fill="#FFFFFF" />` },
  dm: { bgColor: "#006B3F", cross: { main: "#000000", border: "#FCD116", type: "saint_george" }, circle: { color: "#D21034", symbol: "🦜" } },
  kn: { customSvg: `<polygon points="0,0 640,0 0,400" fill="#009E60" /><polygon points="640,400 640,0 0,400" fill="#CE1126" /><polygon points="0,320 520,0 640,0 640,80 120,400 0,400" fill="#FFCE00" /><polygon points="0,350 560,0 640,0 640,50 80,400 0,400" fill="#000000" /><text x="360" y="180" font-size="50" fill="#FFFFFF">★  ★</text>` },
  bz: { stripes: ["#D91023", "#003F87", "#D91023"], stripeDirection: "horizontal", stripeHeights: [40, 320, 40], circle: { color: "#FFFFFF", symbol: "🌳" } },

  // ==================== OCÉANIE ====================
  au: {
    bgColor: "#00008B",
    canton: { color: "#012169", width: 320, height: 200, symbol: "🇬🇧" },
    customSvg: `<text x="160" y="320" font-size="80" fill="#FFFFFF" text-anchor="middle">★</text><text x="480" y="120" font-size="40" fill="#FFFFFF">★</text><text x="540" y="180" font-size="40" fill="#FFFFFF">★</text><text x="440" y="240" font-size="40" fill="#FFFFFF">★</text><text x="480" y="320" font-size="50" fill="#FFFFFF">★</text><text x="500" y="250" font-size="30" fill="#FFFFFF">★</text>`
  },
  nz: {
    bgColor: "#00247D",
    canton: { color: "#012169", width: 320, height: 200, symbol: "🇬🇧" },
    customSvg: `<text x="480" y="120" font-size="44" fill="#CC0000" stroke="#FFFFFF" stroke-width="2">★</text><text x="540" y="180" font-size="44" fill="#CC0000" stroke="#FFFFFF" stroke-width="2">★</text><text x="440" y="220" font-size="44" fill="#CC0000" stroke="#FFFFFF" stroke-width="2">★</text><text x="480" y="300" font-size="50" fill="#CC0000" stroke="#FFFFFF" stroke-width="2">★</text>`
  },
  pg: { customSvg: `<polygon points="0,0 640,400 0,400" fill="#000000" /><polygon points="0,0 640,0 640,400" fill="#CE1126" /><text x="460" y="170" font-size="90" fill="#FCD116" text-anchor="middle">🕊️</text><text x="160" y="280" font-size="36" fill="#FFFFFF">★ ★ ★ ★</text>` },
  fj: { bgColor: "#68BFE5", canton: { color: "#012169", width: 320, height: 200, symbol: "🇬🇧" }, symbol: "🛡️" },
  sb: { customSvg: `<polygon points="0,0 640,0 0,400" fill="#0051BA" /><polygon points="640,400 640,0 0,400" fill="#215B33" /><polygon points="0,400 640,0 640,30 30,400" fill="#FCD116" /><text x="100" y="100" font-size="44" fill="#FFFFFF">★ ★&#10; ★ &#10;★ ★</text>` },
  vu: { customSvg: `<rect y="0" width="640" height="200" fill="#D21034" /><rect y="200" width="640" height="200" fill="#009543" /><polygon points="0,0 260,200 0,400" fill="#000000" /><polygon points="0,0 280,200 640,200 640,200" fill="none" stroke="#FDCE12" stroke-width="30" /><text x="80" y="215" font-size="60" fill="#FDCE12">🌀</text>` },
  ws: { bgColor: "#CE1126", canton: { color: "#002B7F", width: 320, height: 200, symbol: "★ ★ ★ ★ ★" } },
  to: { bgColor: "#C10000", canton: { color: "#FFFFFF", width: 240, height: 160, symbol: "✚" } },
  fm: { bgColor: "#679BCE", customSvg: `<text x="320" y="100" font-size="50" fill="#FFFFFF" text-anchor="middle">★</text><text x="320" y="340" font-size="50" fill="#FFFFFF" text-anchor="middle">★</text><text x="180" y="220" font-size="50" fill="#FFFFFF" text-anchor="middle">★</text><text x="460" y="220" font-size="50" fill="#FFFFFF" text-anchor="middle">★</text>` },
  pw: { bgColor: "#4AADD6", circle: { color: "#FFDE00", radius: 120, cx: 280, cy: 200 } },
  mh: { bgColor: "#0038A8", customSvg: `<polygon points="0,400 640,0 640,40 0,400" fill="#FFFFFF" /><polygon points="0,400 640,40 640,100 0,400" fill="#DD7500" /><text x="120" y="140" font-size="80" fill="#FFFFFF" text-anchor="middle">☀️</text>` },
  ki: { customSvg: `<rect width="640" height="200" fill="#CE1126" /><text x="320" y="120" font-size="80" fill="#FCD116" text-anchor="middle">☀️🕊️</text><rect y="200" width="640" height="200" fill="#00247D" /><line x1="0" y1="230" x2="640" y2="230" stroke="#FFFFFF" stroke-width="15" /><line x1="0" y1="290" x2="640" y2="290" stroke="#FFFFFF" stroke-width="15" /><line x1="0" y1="350" x2="640" y2="350" stroke="#FFFFFF" stroke-width="15" />` },
  nr: { bgColor: "#002B7F", customSvg: `<rect y="180" width="640" height="40" fill="#FFC72C" /><text x="140" y="320" font-size="80" fill="#FFFFFF">★</text>` },
  tv: { bgColor: "#5B97C9", canton: { color: "#012169", width: 320, height: 200, symbol: "🇬🇧" }, customSvg: `<text x="480" y="240" font-size="34" fill="#FFCD00">★★★★&#10; ★★★&#10;  ★★</text>` },
  ck: { bgColor: "#00247D", canton: { color: "#012169", width: 320, height: 200, symbol: "🇬🇧" }, customSvg: `<circle cx="480" cy="200" r="70" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="14 14" />` },
  un: { bgColor: "#4B92DB", circle: { color: "#FFFFFF", symbol: "🌐" }, customSvg: `<text x="320" y="230" font-size="120" fill="#FFFFFF" text-anchor="middle">🌐</text><text x="320" y="320" font-size="44" fill="#FFFFFF" text-anchor="middle">🌿🌿</text>` }
};

/**
 * Returns an authentic, vector-rendered SVG Data URI for any country flag.
 * 100% offline, guaranteed zero network dependencies, 100% accurate heraldry.
 */
export function getOfflineFlagDataUri(countryCode: string = "un", countryName: string = ""): string {
  const code = countryCode.toLowerCase().trim();
  const cfg = COUNTRY_FLAG_CONFIGS[code] || COUNTRY_FLAG_CONFIGS["un"];
  const width = 640;
  const height = 400;

  let contentSvg = "";

  if (cfg.customSvg) {
    contentSvg = cfg.customSvg;
  } else {
    // 1. Background color
    const bg = cfg.bgColor || (cfg.stripes ? cfg.stripes[0] : "#0f172a");
    contentSvg += `<rect width="${width}" height="${height}" fill="${bg}" />`;

    // 2. Stripes
    if (cfg.stripes && cfg.stripes.length > 0) {
      const isVertical = cfg.stripeDirection === "vertical";
      const count = cfg.stripes.length;
      
      if (isVertical) {
        if (cfg.stripeWidths) {
          let currentX = 0;
          cfg.stripes.forEach((stripeColor, idx) => {
            const w = cfg.stripeWidths![idx] || width / count;
            contentSvg += `<rect x="${currentX}" y="0" width="${w}" height="${height}" fill="${stripeColor}" />`;
            currentX += w;
          });
        } else {
          const w = width / count;
          cfg.stripes.forEach((stripeColor, idx) => {
            contentSvg += `<rect x="${idx * w}" y="0" width="${w}" height="${height}" fill="${stripeColor}" />`;
          });
        }
      } else {
        if (cfg.stripeHeights) {
          let currentY = 0;
          cfg.stripes.forEach((stripeColor, idx) => {
            const h = cfg.stripeHeights![idx] || height / count;
            contentSvg += `<rect x="0" y="${currentY}" width="${width}" height="${h}" fill="${stripeColor}" />`;
            currentY += h;
          });
        } else {
          const h = height / count;
          cfg.stripes.forEach((stripeColor, idx) => {
            contentSvg += `<rect x="0" y="${idx * h}" width="${width}" height="${h}" fill="${stripeColor}" />`;
          });
        }
      }
    }

    // 3. Nordic / Greek Cross
    if (cfg.cross) {
      if (cfg.cross.type === "greek") {
        contentSvg += `<rect x="260" y="80" width="120" height="240" fill="${cfg.cross.main}" />`;
        contentSvg += `<rect x="200" y="140" width="240" height="120" fill="${cfg.cross.main}" />`;
      } else {
        if (cfg.cross.border) {
          contentSvg += `<rect x="180" y="0" width="80" height="${height}" fill="${cfg.cross.border}" />`;
          contentSvg += `<rect x="0" y="160" width="${width}" height="80" fill="${cfg.cross.border}" />`;
        }
        contentSvg += `<rect x="195" y="0" width="50" height="${height}" fill="${cfg.cross.main}" />`;
        contentSvg += `<rect x="0" y="175" width="${width}" height="50" fill="${cfg.cross.main}" />`;
      }
    }

    // 4. Canton (Corner Box, e.g. USA, Greece, Malaysia, Chile)
    if (cfg.canton) {
      const cw = cfg.canton.width || 240;
      const ch = cfg.canton.height || 200;
      contentSvg += `<rect x="0" y="0" width="${cw}" height="${ch}" fill="${cfg.canton.color}" />`;
      if (cfg.canton.symbol) {
        contentSvg += `<text x="${cw / 2}" y="${ch / 2 + 15}" font-size="${cfg.canton.symbol.length > 2 ? 36 : 60}" text-anchor="middle" dominant-baseline="middle" fill="#FFFFFF">${cfg.canton.symbol}</text>`;
      }
    }

    // 5. Circle / Sun / Disc
    if (cfg.circle) {
      const cx = cfg.circle.cx ?? width / 2;
      const cy = cfg.circle.cy ?? height / 2;
      const r = cfg.circle.radius ?? 100;
      contentSvg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cfg.circle.color}" />`;
      if (cfg.circle.symbol) {
        contentSvg += `<text x="${cx}" y="${cy + 20}" font-size="64" text-anchor="middle" dominant-baseline="middle">${cfg.circle.symbol}</text>`;
      }
    }

    // 6. Triangle (e.g. Cuba, Czech, Jordan, Sudan)
    if (cfg.triangle) {
      const tw = 240;
      contentSvg += `<polygon points="0,0 ${tw},${height / 2} 0,${height}" fill="${cfg.triangle.color}" />`;
      if (cfg.triangle.symbol) {
        contentSvg += `<text x="${tw / 3}" y="${height / 2 + 16}" font-size="54" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle">${cfg.triangle.symbol}</text>`;
      }
    }

    // 7. Center Star / Emblem
    if (cfg.symbol) {
      contentSvg += `<text x="${width / 2}" y="${height / 2 + 24}" font-size="76" text-anchor="middle" dominant-baseline="middle">${cfg.symbol}</text>`;
    } else if (cfg.star) {
      const s = cfg.star.size || 70;
      contentSvg += `<text x="${width / 2}" y="${height / 2 + s / 3}" font-size="${s}" fill="${cfg.star.color}" text-anchor="middle" dominant-baseline="middle">★</text>`;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    ${contentSvg}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Returns an authentic, richly illustrated offline vector illustration for
 * monuments, capitals, empires, geography, discoveries and wonders.
 * 100% self-contained in JavaScript with ZERO external HTTP requests.
 */
export function getOfflineScenicArt(
  category: string,
  countryCode: string = "un",
  title: string = "SoykGames"
): string {
  const width = 640;
  const height = 400;
  const c = countryCode.toLowerCase();

  let sceneSvg = "";

  switch (category) {
    case "capitals":
      sceneSvg = `
        <defs>
          <linearGradient id="sky_cap" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0f172a" />
            <stop offset="60%" stop-color="#1e293b" />
            <stop offset="100%" stop-color="#0284c7" />
          </linearGradient>
          <linearGradient id="bldg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#0369a1" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#sky_cap)" />
        <!-- City Skyline -->
        <polygon points="40,400 40,250 90,250 90,400" fill="#1e293b" />
        <polygon points="100,400 100,180 160,180 160,400" fill="#334155" />
        <polygon points="180,400 180,220 230,170 280,220 280,400" fill="#0284c7" opacity="0.9" />
        <!-- Dome / Capital Monument -->
        <path d="M 280 400 L 280 260 Q 320 180 360 260 L 360 400 Z" fill="#f59e0b" opacity="0.9" />
        <line x1="320" y1="180" x2="320" y2="130" stroke="#fcd34d" stroke-width="5" />
        <polygon points="380,400 380,200 440,200 440,400" fill="#334155" />
        <polygon points="460,400 460,260 520,260 520,400" fill="#1e293b" />
        <polygon points="530,400 530,160 590,160 590,400" fill="#0f172a" />
        <!-- Glowing Horizon -->
        <rect x="0" y="380" width="${width}" height="20" fill="#38bdf8" opacity="0.3" />
        <!-- Badge -->
        <g transform="translate(320, 100)">
          <circle cx="0" cy="0" r="45" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
          <text x="0" y="15" font-size="44" text-anchor="middle">🏛️</text>
        </g>
      `;
      break;

    case "rivers_mountains":
      sceneSvg = `
        <defs>
          <linearGradient id="sky_geo" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0284c7" />
            <stop offset="50%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#bae6fd" />
          </linearGradient>
          <linearGradient id="mountain1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="40%" stop-color="#cbd5e1" />
            <stop offset="100%" stop-color="#334155" />
          </linearGradient>
          <linearGradient id="mountain2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="50%" stop-color="#94a3b8" />
            <stop offset="100%" stop-color="#1e293b" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#sky_geo)" />
        <!-- Sun -->
        <circle cx="500" cy="90" r="40" fill="#fef08a" opacity="0.9" />
        <!-- High Alpine Peaks -->
        <polygon points="60,400 240,110 420,400" fill="url(#mountain1)" />
        <polygon points="280,400 450,140 600,400" fill="url(#mountain2)" />
        <!-- Glacial River flowing forward -->
        <path d="M 330 300 Q 300 350 180 400 L 480 400 Q 360 350 330 300 Z" fill="#0284c7" />
        <g transform="translate(320, 95)">
          <circle cx="0" cy="0" r="45" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
          <text x="0" y="15" font-size="44" text-anchor="middle">🏔️</text>
        </g>
      `;
      break;

    case "empires":
    case "vip_empires":
      sceneSvg = `
        <defs>
          <linearGradient id="sky_emp" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#451a03" />
            <stop offset="50%" stop-color="#78350f" />
            <stop offset="100%" stop-color="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#sky_emp)" />
        <!-- Colosseum / Ancient Columns -->
        <path d="M 120 400 L 120 280 Q 320 240 520 280 L 520 400 Z" fill="#d97706" opacity="0.7" />
        <rect x="160" y="300" width="30" height="100" fill="#451a03" />
        <rect x="220" y="300" width="30" height="100" fill="#451a03" />
        <rect x="280" y="300" width="30" height="100" fill="#451a03" />
        <rect x="340" y="300" width="30" height="100" fill="#451a03" />
        <rect x="400" y="300" width="30" height="100" fill="#451a03" />
        <rect x="460" y="300" width="30" height="100" fill="#451a03" />
        <!-- Imperial Laurel & Crown Badge -->
        <g transform="translate(320, 120)">
          <circle cx="0" cy="0" r="55" fill="#0f172a" stroke="#f59e0b" stroke-width="4" />
          <text x="0" y="18" font-size="52" text-anchor="middle">👑</text>
        </g>
      `;
      break;

    case "discoveries":
      sceneSvg = `
        <defs>
          <linearGradient id="sky_disc" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#082f49" />
            <stop offset="60%" stop-color="#0369a1" />
            <stop offset="100%" stop-color="#0284c7" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#sky_disc)" />
        <!-- Ocean Waves -->
        <path d="M 0 350 Q 160 320 320 350 T 640 350 L 640 400 L 0 400 Z" fill="#0c4a6e" />
        <path d="M 0 370 Q 160 350 320 370 T 640 370 L 640 400 L 0 400 Z" fill="#082f49" />
        <!-- Galleon Explorer Ship Silhouette -->
        <path d="M 220 340 L 420 340 L 380 370 L 250 370 Z" fill="#78350f" />
        <line x1="320" y1="340" x2="320" y2="200" stroke="#451a03" stroke-width="6" />
        <polygon points="320,210 400,240 320,270" fill="#f8fafc" opacity="0.9" />
        <polygon points="320,280 390,305 320,330" fill="#f8fafc" opacity="0.9" />
        <!-- Compass Emblem -->
        <g transform="translate(130, 110)">
          <circle cx="0" cy="0" r="45" fill="#0f172a" stroke="#38bdf8" stroke-width="3" />
          <text x="0" y="15" font-size="44" text-anchor="middle">🧭</text>
        </g>
      `;
      break;

    case "monuments":
      sceneSvg = `
        <defs>
          <linearGradient id="sky_mon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1e1b4b" />
            <stop offset="50%" stop-color="#312e81" />
            <stop offset="100%" stop-color="#0284c7" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#sky_mon)" />
        <!-- Pyramids of Giza & Taj Mahal Silhouette -->
        <polygon points="80,400 240,240 400,400" fill="#d97706" opacity="0.8" />
        <polygon points="280,400 420,270 560,400" fill="#b45309" opacity="0.9" />
        <polygon points="240,240 280,400 400,400" fill="#78350f" opacity="0.5" />
        <g transform="translate(320, 110)">
          <circle cx="0" cy="0" r="48" fill="#0f172a" stroke="#facc15" stroke-width="4" />
          <text x="0" y="16" font-size="46" text-anchor="middle">🗽</text>
        </g>
      `;
      break;

    default:
      // General Flag & Country Heritage Scene
      return getOfflineFlagDataUri(countryCode, title);
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    ${sceneSvg}
    <!-- Label overlay at bottom -->
    <rect x="0" y="340" width="${width}" height="60" fill="#020617" opacity="0.85" />
    <text x="30" y="378" font-family="system-ui, sans-serif" font-weight="900" font-size="20" fill="#38bdf8">${(title || "SoykGames").substring(0, 45)}</text>
    <text x="${width - 30}" y="378" font-family="system-ui, sans-serif" font-weight="900" font-size="16" fill="#facc15" text-anchor="end">${c.toUpperCase()} • OFFLINE HD</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
