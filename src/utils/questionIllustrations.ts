// Comprehensive Embedded Vector & Offline Illustration Registry for SoykGames
// Zero latency (0ms), 100% reliable offline graphics for every question, geography, map, monument, discovery and empire.

import { QuizQuestion } from "../types";
import { getOfflineFlagDataUri } from "./offlineImageGenerator";

interface SvgParams {
  title: string;
  subtitle?: string;
  themeColor: string;
  accentColor: string;
  badgeEmoji: string;
  badgeLabel: string;
  drawingSvg: string;
}

function buildSvgDataUri({ title, subtitle, themeColor, accentColor, badgeEmoji, badgeLabel, drawingSvg }: SvgParams): string {
  const width = 640;
  const height = 400;
  const safeTitle = (title || "").replace(/[<>&"]/g, "");
  const safeSub = (subtitle || "").replace(/[<>&"]/g, "");
  const safeBadge = (badgeLabel || "").replace(/[<>&"]/g, "");

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07122b" />
      <stop offset="50%" stop-color="${themeColor}" />
      <stop offset="100%" stop-color="#030712" />
    </linearGradient>
    <linearGradient id="glowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.6" />
      <stop offset="100%" stop-color="${themeColor}" stop-opacity="0" />
    </linearGradient>
    <filter id="dropGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)" />

  <!-- Drawing Elements -->
  ${drawingSvg}

  <!-- Cinematic Vignette / Border Frame -->
  <rect x="12" y="12" width="${width - 24}" height="${height - 24}" rx="20" fill="none" stroke="${accentColor}" stroke-width="2" stroke-opacity="0.4" />

  <!-- Top Badge -->
  <g transform="translate(32, 38)">
    <rect x="0" y="0" width="180" height="32" rx="16" fill="#030712" fill-opacity="0.85" stroke="${accentColor}" stroke-width="1.5" />
    <text x="14" y="21" font-family="system-ui, sans-serif" font-size="14">${badgeEmoji}</text>
    <text x="36" y="21" font-family="system-ui, sans-serif" font-weight="800" font-size="11" fill="${accentColor}" letter-spacing="0.5">${safeBadge.toUpperCase()}</text>
  </g>

  <!-- Bottom Title Overlay Bar -->
  <rect x="0" y="325" width="${width}" height="75" fill="#030712" fill-opacity="0.9" />
  <line x1="0" y1="325" x2="${width}" y2="325" stroke="${accentColor}" stroke-width="1.5" stroke-opacity="0.6" />

  <text x="32" y="356" font-family="system-ui, sans-serif" font-weight="900" font-size="19" fill="#f8fafc">${safeTitle.substring(0, 48)}</text>
  <text x="32" y="380" font-family="system-ui, sans-serif" font-weight="700" font-size="12" fill="${accentColor}">${safeSub.substring(0, 60)}</text>
  
  <g transform="translate(${width - 48}, 362)">
    <circle cx="0" cy="0" r="18" fill="#0f172a" stroke="${accentColor}" stroke-width="1.5" />
    <text x="0" y="5" font-family="system-ui, sans-serif" font-size="16" text-anchor="middle">${badgeEmoji}</text>
  </g>
</svg>`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Registry of custom vector illustrations for every major geographic record, river, mountain, monument, empire & discovery.
 */
const VECTOR_GRAPHICS_REGISTRY: Record<string, SvgParams> = {
  // --- MOUNTAINS & PEAKS ---
  everest: {
    title: "Mont Everest (8 848 m)",
    subtitle: "Népal / Tibet • Toit du Monde (Himalaya)",
    themeColor: "#0369a1",
    accentColor: "#38bdf8",
    badgeEmoji: "🏔️",
    badgeLabel: "Plus Haut Sommet",
    drawingSvg: `
      <!-- Sky & Sun -->
      <circle cx="480" cy="110" r="35" fill="#fef08a" opacity="0.9" filter="url(#dropGlow)" />
      <!-- Himalayan Back Range -->
      <polygon points="40,330 180,180 340,330" fill="#1e293b" />
      <polygon points="300,330 460,160 600,330" fill="#334155" />
      <!-- Everest Main Peak -->
      <polygon points="120,330 320,70 520,330" fill="#cbd5e1" />
      <!-- Ice Glaciers & Shadows -->
      <polygon points="320,70 240,160 320,330" fill="#f8fafc" />
      <polygon points="320,70 320,330 440,220" fill="#64748b" />
      <!-- Himalayan Prayer flags -->
      <path d="M 160 260 Q 320 280 480 260" stroke="#f59e0b" stroke-width="2" stroke-dasharray="8 6" fill="none" />
    `,
  },
  k2: {
    title: "K2 - Mont Godwin-Austen (8 611 m)",
    subtitle: "Karakoram • Pakistan / Chine • Montagne Sauvage",
    themeColor: "#1e1b4b",
    accentColor: "#818cf8",
    badgeEmoji: "🧗",
    badgeLabel: "2e Sommet Mondial",
    drawingSvg: `
      <!-- Dark dramatic peaks -->
      <polygon points="80,330 290,60 520,330" fill="#1e293b" />
      <polygon points="290,60 230,170 290,330" fill="#f1f5f9" />
      <polygon points="290,60 290,330 420,240" fill="#0f172a" />
      <polygon points="360,330 500,120 620,330" fill="#334155" />
      <!-- Moon -->
      <circle cx="140" cy="90" r="24" fill="#e2e8f0" opacity="0.8" />
    `,
  },
  mont_blanc: {
    title: "Mont Blanc (4 808 m)",
    subtitle: "Alpes • France / Italie • Plus haut sommet d'Europe occidentale",
    themeColor: "#0284c7",
    accentColor: "#7dd3fc",
    badgeEmoji: "🏔️",
    badgeLabel: "Toit des Alpes",
    drawingSvg: `
      <polygon points="60,330 260,100 480,330" fill="#94a3b8" />
      <polygon points="260,100 200,180 260,330" fill="#ffffff" />
      <polygon points="260,100 260,330 380,240" fill="#475569" />
      <!-- Dôme du Goûter -->
      <polygon points="20,330 140,160 280,330" fill="#cbd5e1" />
      <circle cx="480" cy="90" r="30" fill="#fde047" opacity="0.9" />
    `,
  },
  kilimandjaro: {
    title: "Mont Kilimandjaro (5 895 m)",
    subtitle: "Tanzanie • Toit de l'Afrique • Volcan Endormi",
    themeColor: "#78350f",
    accentColor: "#f59e0b",
    badgeEmoji: "🦒",
    badgeLabel: "Sommet d'Afrique",
    drawingSvg: `
      <!-- Savannah sunset sky -->
      <ellipse cx="320" cy="180" rx="300" ry="120" fill="#f59e0b" opacity="0.25" />
      <circle cx="480" cy="110" r="40" fill="#fbbf24" opacity="0.9" />
      <!-- Kilimandjaro Dome -->
      <path d="M 60 330 Q 320 100 580 330 Z" fill="#78350f" />
      <!-- Snow cap on top -->
      <path d="M 220 180 Q 320 110 420 180 Q 370 210 320 200 Q 270 210 220 180 Z" fill="#ffffff" />
      <!-- Acacia Tree in foreground -->
      <path d="M 120 330 L 125 240 L 80 210 Q 120 190 160 210 L 130 240 Z" fill="#1e1b4b" />
    `,
  },
  fuji: {
    title: "Mont Fuji (3 776 m)",
    subtitle: "Japon • Volcan Sacré & Symbole Nippon",
    themeColor: "#4c0519",
    accentColor: "#fb7185",
    badgeEmoji: "🗻",
    badgeLabel: "Symbole du Japon",
    drawingSvg: `
      <!-- Red Sun -->
      <circle cx="320" cy="140" r="70" fill="#dc2626" opacity="0.9" />
      <!-- Fuji Symmetrical Cone -->
      <polygon points="100,330 320,110 540,330" fill="#1e1b4b" />
      <!-- Snow Tip -->
      <polygon points="260,170 320,110 380,170" fill="#ffffff" />
      <!-- Lake Kawaguchi water reflection -->
      <rect x="0" y="290" width="640" height="40" fill="#0284c7" opacity="0.4" />
    `,
  },

  // --- RIVERS & OCEANS ---
  amazone: {
    title: "Fleuve Amazone",
    subtitle: "Amérique du Sud • Plus grand débit du monde (209 000 m³/s)",
    themeColor: "#064e3b",
    accentColor: "#34d399",
    badgeEmoji: "🌿",
    badgeLabel: "Débit Fluvial N°1",
    drawingSvg: `
      <!-- Rainforest canopy background -->
      <path d="M 0 200 Q 160 160 320 200 T 640 200 L 640 330 L 0 330 Z" fill="#065f46" />
      <!-- Winding Amazon River -->
      <path d="M 0 280 Q 200 240 300 290 T 640 250 L 640 330 L 0 330 Z" fill="#0284c7" />
      <path d="M 280 290 Q 400 320 640 300 L 640 330 L 280 330 Z" fill="#38bdf8" />
      <!-- Tropical Birds / Canopy -->
      <circle cx="500" cy="100" r="30" fill="#fef08a" opacity="0.8" />
    `,
  },
  nil: {
    title: "Le Fleuve Nil",
    subtitle: "Afrique (6 650 km) • Berceau des Pharaons",
    themeColor: "#78350f",
    accentColor: "#fbbf24",
    badgeEmoji: "🛶",
    badgeLabel: "Fleuve Millénaire",
    drawingSvg: `
      <!-- Desert dunes on both sides -->
      <polygon points="0,330 180,220 360,330" fill="#d97706" />
      <polygon points="320,330 500,200 640,330" fill="#b45309" />
      <!-- River Nile flowing through desert -->
      <path d="M 200 220 Q 280 270 240 330 L 400 330 Q 360 270 380 220 Z" fill="#0284c7" />
      <!-- Traditional Felucca Sail Boat -->
      <polygon points="310,240 330,190 330,240" fill="#ffffff" />
      <line x1="330" y1="185" x2="330" y2="245" stroke="#451a03" stroke-width="2" />
      <circle cx="480" cy="80" r="35" fill="#fde047" opacity="0.9" />
    `,
  },
  congo: {
    title: "Le Fleuve Congo",
    subtitle: "Afrique Centrale • Plus profond du monde (>220 m)",
    themeColor: "#0f172a",
    accentColor: "#38bdf8",
    badgeEmoji: "🌊",
    badgeLabel: "Plus Profond (>220m)",
    drawingSvg: `
      <path d="M 0 180 Q 200 130 400 180 T 640 160 L 640 330 L 0 330 Z" fill="#047857" />
      <!-- Deep turbulent water canyon -->
      <path d="M 120 200 Q 280 240 200 330 L 440 330 Q 380 240 480 200 Z" fill="#0369a1" />
      <circle cx="320" cy="270" r="40" fill="#082f49" opacity="0.8" />
    `,
  },
  yangtse: {
    title: "Le Fleuve Yangtsé (Chang Jiang)",
    subtitle: "Chine (6 300 km) • Plus long fleuve d'Asie • Barrage des 3 Gorges",
    themeColor: "#1e3a5f",
    accentColor: "#38bdf8",
    badgeEmoji: "🚢",
    badgeLabel: "Plus Long d'Asie",
    drawingSvg: `
      <!-- Three Gorges Misty Mountains -->
      <polygon points="20,330 160,120 300,330" fill="#334155" />
      <polygon points="340,330 480,110 620,330" fill="#475569" />
      <!-- Winding deep river channel -->
      <path d="M 140 330 L 230 220 L 410 220 L 500 330 Z" fill="#0284c7" />
      <circle cx="320" cy="90" r="32" fill="#fde047" opacity="0.8" />
    `,
  },
  volga: {
    title: "La Volga (3 530 km)",
    subtitle: "Russie • Plus long fleuve d'Europe • Débouché en Mer Caspienne",
    themeColor: "#1e293b",
    accentColor: "#60a5fa",
    badgeEmoji: "🚤",
    badgeLabel: "Plus Long d'Europe",
    drawingSvg: `
      <rect x="0" y="240" width="640" height="90" fill="#0284c7" />
      <!-- Broad Russian plains & Bridge arch -->
      <path d="M 40 240 Q 320 170 600 240" stroke="#f1f5f9" stroke-width="4" fill="none" />
      <line x1="160" y1="215" x2="160" y2="240" stroke="#f1f5f9" stroke-width="2" />
      <line x1="320" y1="190" x2="320" y2="240" stroke="#f1f5f9" stroke-width="2" />
      <line x1="480" y1="215" x2="480" y2="240" stroke="#f1f5f9" stroke-width="2" />
    `,
  },
  danube: {
    title: "Le Danube (2 850 km)",
    subtitle: "Europe Centrale • Traverse 10 pays et 4 capitales",
    themeColor: "#0f2e5a",
    accentColor: "#38bdf8",
    badgeEmoji: "🏰",
    badgeLabel: "10 Pays Traversés",
    drawingSvg: `
      <!-- Hill with medieval castle -->
      <polygon points="60,330 200,160 360,330" fill="#1e293b" />
      <rect x="180" y="140" width="40" height="30" fill="#f8fafc" />
      <polygon points="175,140 200,110 225,140" fill="#dc2626" />
      <!-- Danube Blue River -->
      <path d="M 0 260 Q 320 220 640 270 L 640 330 L 0 330 Z" fill="#0284c7" />
    `,
  },
  mississippi: {
    title: "Le Fleuve Mississippi",
    subtitle: "États-Unis (3 780 km) • Artère fluviale d'Amérique du Nord",
    themeColor: "#1e3a5f",
    accentColor: "#38bdf8",
    badgeEmoji: "🛶",
    badgeLabel: "Géant d'Amérique du Nord",
    drawingSvg: `
      <!-- Broad delta & paddle steamer -->
      <rect x="0" y="250" width="640" height="80" fill="#0369a1" />
      <!-- Steamboat silhouette -->
      <rect x="260" y="200" width="120" height="40" fill="#ffffff" />
      <rect x="290" y="170" width="60" height="30" fill="#ffffff" />
      <line x1="310" y1="170" x2="310" y2="140" stroke="#1e293b" stroke-width="5" />
      <line x1="330" y1="170" x2="330" y2="140" stroke="#1e293b" stroke-width="5" />
      <circle cx="380" cy="225" r="18" fill="#d97706" />
    `,
  },

  // --- DESERTS, CANYONS & WONDERS ---
  sahara: {
    title: "Le Désert du Sahara",
    subtitle: "Afrique du Nord (9,2 M km²) • Plus grand désert chaud",
    themeColor: "#78350f",
    accentColor: "#f59e0b",
    badgeEmoji: "🐪",
    badgeLabel: "Plus Grand Désert Chaud",
    drawingSvg: `
      <!-- Burning Golden Sun -->
      <circle cx="480" cy="90" r="45" fill="#fde047" filter="url(#dropGlow)" />
      <!-- Golden Sand Dunes -->
      <path d="M 0 240 Q 180 160 360 250 T 640 220 L 640 330 L 0 330 Z" fill="#d97706" />
      <path d="M 0 280 Q 240 210 480 290 L 640 330 L 0 330 Z" fill="#b45309" />
      <!-- Camel Caravan Silhouette -->
      <g transform="translate(180, 225)">
        <ellipse cx="20" cy="15" rx="14" ry="10" fill="#451a03" />
        <circle cx="34" cy="5" r="5" fill="#451a03" />
        <ellipse cx="14" cy="2" rx="6" ry="6" fill="#451a03" />
      </g>
    `,
  },
  gobi: {
    title: "Le Désert de Gobi",
    subtitle: "Mongolie / Chine (1,3 M km²) • Désert Froid d'Asie",
    themeColor: "#451a03",
    accentColor: "#fde047",
    badgeEmoji: "🏜️",
    badgeLabel: "Désert Froid d'Asie",
    drawingSvg: `
      <!-- Steppe & Rocky Plateau -->
      <polygon points="0,330 160,200 320,330" fill="#78350f" />
      <polygon points="260,330 460,180 640,330" fill="#92400e" />
      <!-- Cold sun & wind streaks -->
      <circle cx="160" cy="100" r="30" fill="#fef08a" opacity="0.8" />
      <line x1="80" y1="140" x2="560" y2="140" stroke="#fde047" stroke-width="2" stroke-dasharray="20 15" opacity="0.5" />
    `,
  },
  fosse_mariannes: {
    title: "La Fosse des Mariannes (-10 994 m)",
    subtitle: "Océan Pacifique • Point le plus profond de la Terre (Challenger Deep)",
    themeColor: "#020617",
    accentColor: "#38bdf8",
    badgeEmoji: "🤿",
    badgeLabel: "Abysse Mondial (-11 km)",
    drawingSvg: `
      <!-- Ocean surface layer -->
      <rect x="0" y="60" width="640" height="40" fill="#0284c7" opacity="0.6" />
      <!-- Deep Abyssal Trench -->
      <polygon points="0,100 240,100 320,330 400,100 640,100 640,330 0,330" fill="#020617" />
      <!-- Research Submarine Beam -->
      <polygon points="320,180 280,310 360,310" fill="#38bdf8" opacity="0.35" />
      <circle cx="320" cy="175" r="12" fill="#facc15" />
    `,
  },
  grand_canyon: {
    title: "Le Grand Canyon",
    subtitle: "Arizona, USA • Sculpté par le fleuve Colorado sur 446 km",
    themeColor: "#7c2d12",
    accentColor: "#fb923c",
    badgeEmoji: "🏜️",
    badgeLabel: "Merveille Géologique",
    drawingSvg: `
      <!-- Layered Red Rock Clifftops -->
      <polygon points="0,100 180,100 140,330 0,330" fill="#9a3412" />
      <polygon points="640,100 460,100 500,330 640,330" fill="#9a3412" />
      <!-- Inner gorge canyon steps -->
      <polygon points="140,200 240,200 200,330 140,330" fill="#c2410c" />
      <polygon points="500,200 400,200 440,330 500,330" fill="#c2410c" />
      <!-- Colorado River below -->
      <path d="M 280 240 L 320 330 L 360 330 L 340 240 Z" fill="#0284c7" />
      <circle cx="320" cy="80" r="30" fill="#fde047" opacity="0.9" />
    `,
  },
  victoria_falls: {
    title: "Les Chutes Victoria (Mosi-oa-Tunya)",
    subtitle: "Zambie / Zimbabwe • Plus grand rideau d'eau (1 708 m de large)",
    themeColor: "#0369a1",
    accentColor: "#38bdf8",
    badgeEmoji: "🌊",
    badgeLabel: "Rideau d'Eau Géant",
    drawingSvg: `
      <!-- Zambezi River cliff edge -->
      <rect x="60" y="160" width="520" height="25" fill="#1e293b" />
      <!-- Massive roaring water curtain -->
      <rect x="80" y="185" width="480" height="130" fill="#e0f2fe" opacity="0.9" />
      <!-- Vertical water stripes -->
      <line x1="160" y1="185" x2="160" y2="315" stroke="#0284c7" stroke-width="4" />
      <line x1="280" y1="185" x2="280" y2="315" stroke="#0284c7" stroke-width="4" />
      <line x1="400" y1="185" x2="400" y2="315" stroke="#0284c7" stroke-width="4" />
      <!-- Mist cloud & Rainbow -->
      <path d="M 120 300 Q 320 180 520 300" stroke="#f43f5e" stroke-width="4" fill="none" opacity="0.7" />
    `,
  },
  niagara_falls: {
    title: "Les Chutes du Niagara",
    subtitle: "Canada / USA • Débit impressionnant de 2 800 m³/s",
    themeColor: "#0284c7",
    accentColor: "#67e8f9",
    badgeEmoji: "🌊",
    badgeLabel: "Chutes Mythiques",
    drawingSvg: `
      <!-- Horseshoe Curve -->
      <path d="M 80 180 Q 320 250 560 180" stroke="#0f172a" stroke-width="15" fill="none" />
      <path d="M 90 190 Q 320 260 550 190 L 550 320 L 90 320 Z" fill="#bae6fd" />
      <!-- Tourist boat 'Maid of the Mist' -->
      <rect x="280" y="280" width="50" height="15" fill="#1e293b" />
      <polygon points="300,280 305,265 310,280" fill="#dc2626" />
    `,
  },
  baikal: {
    title: "Le Lac Baïkal (-1 642 m)",
    subtitle: "Sibérie, Russie • Plus ancien et plus profond lac de la Terre (20% eau douce)",
    themeColor: "#082f49",
    accentColor: "#38bdf8",
    badgeEmoji: "❄️",
    badgeLabel: "Lac le Plus Profond",
    drawingSvg: `
      <!-- Siberian snowy mountains in background -->
      <polygon points="20,240 180,120 340,240" fill="#e2e8f0" />
      <polygon points="300,240 460,110 620,240" fill="#cbd5e1" />
      <!-- Pristine crystalline Blue Ice Lake -->
      <rect x="0" y="230" width="640" height="100" fill="#0284c7" />
      <polygon points="120,260 180,240 220,280" fill="#e0f2fe" opacity="0.6" />
      <polygon points="380,270 440,250 490,290" fill="#e0f2fe" opacity="0.6" />
    `,
  },
  panama_canal: {
    title: "Le Canal de Panama (80 km)",
    subtitle: "Panama • Relie l'océan Atlantique et l'océan Pacifique",
    themeColor: "#0f3a5f",
    accentColor: "#38bdf8",
    badgeEmoji: "🚢",
    badgeLabel: "Canal Interocéanique",
    drawingSvg: `
      <!-- Jungle hills -->
      <polygon points="0,260 160,140 320,260" fill="#047857" />
      <polygon points="320,260 480,130 640,260" fill="#065f46" />
      <!-- Lock Gates & Canal channel -->
      <rect x="180" y="220" width="280" height="90" fill="#0284c7" />
      <line x1="260" y1="220" x2="260" y2="310" stroke="#f8fafc" stroke-width="6" />
      <line x1="380" y1="220" x2="380" y2="310" stroke="#f8fafc" stroke-width="6" />
      <!-- Container Cargo Ship -->
      <rect x="280" y="250" width="80" height="25" fill="#dc2626" />
      <rect x="290" y="240" width="20" height="10" fill="#38bdf8" />
      <rect x="315" y="240" width="20" height="10" fill="#facc15" />
    `,
  },
  suez_canal: {
    title: "Le Canal de Suez (193 km)",
    subtitle: "Égypte • Relie la mer Méditerranée et la mer Rouge",
    themeColor: "#78350f",
    accentColor: "#fbbf24",
    badgeEmoji: "🚢",
    badgeLabel: "Route Maritime Clé",
    drawingSvg: `
      <!-- Egyptian Sand on both sides -->
      <rect x="0" y="160" width="640" height="170" fill="#d97706" />
      <!-- Straight Canal Cutting through desert -->
      <polygon points="220,160 420,160 380,330 180,330" fill="#0284c7" />
      <!-- Giant Container Ship -->
      <rect x="250" y="220" width="100" height="40" fill="#1e293b" />
      <rect x="260" y="200" width="30" height="20" fill="#22c55e" />
      <rect x="295" y="200" width="30" height="20" fill="#eab308" />
    `,
  },
  gibraltar: {
    title: "Le Détroit de Gibraltar (14 km)",
    subtitle: "Espagne / Maroc • Sépare l'Europe de l'Afrique • Colonnes d'Hercule",
    themeColor: "#1e3a5f",
    accentColor: "#38bdf8",
    badgeEmoji: "⚓",
    badgeLabel: "Porte de la Méditerranée",
    drawingSvg: `
      <!-- Rock of Gibraltar (Europe side) -->
      <polygon points="0,330 140,110 240,330" fill="#475569" />
      <!-- Jebel Musa (Africa side) -->
      <polygon points="400,330 520,130 640,330" fill="#64748b" />
      <!-- Strait Waters -->
      <rect x="180" y="250" width="280" height="80" fill="#0284c7" />
      <!-- Lighthouse -->
      <rect x="120" y="90" width="15" height="25" fill="#f8fafc" />
      <polygon points="120,90 127,75 135,90" fill="#dc2626" />
    `,
  },

  // --- MONUMENTS & WONDERS ---
  eiffel: {
    title: "La Tour Eiffel",
    subtitle: "Paris, France (1889) • Symbole Universel (330 m)",
    themeColor: "#1e3a8a",
    accentColor: "#facc15",
    badgeEmoji: "🗼",
    badgeLabel: "Merveille de Paris",
    drawingSvg: `
      <!-- Eiffel Tower Towering Silhouette -->
      <polygon points="305,60 335,60 360,330 280,330" fill="#d97706" />
      <!-- Platform 1 -->
      <rect x="260" y="250" width="120" height="15" fill="#f59e0b" />
      <!-- Platform 2 -->
      <rect x="285" y="170" width="70" height="10" fill="#f59e0b" />
      <!-- Top dome & beacon beam -->
      <circle cx="320" cy="55" r="10" fill="#fef08a" />
      <polygon points="320,55 100,0 540,0" fill="#fef08a" opacity="0.25" />
      <!-- Ground arch -->
      <path d="M 290 330 Q 320 260 350 330 Z" fill="#0f172a" />
    `,
  },
  pyramids_giza: {
    title: "Les Pyramides de Gizeh & Khéops",
    subtitle: "Égypte Antique (-2560 av. J.-C.) • 7 Merveilles du Monde",
    themeColor: "#78350f",
    accentColor: "#fde047",
    badgeEmoji: "🏛️",
    badgeLabel: "Merveille Antique",
    drawingSvg: `
      <!-- Golden Egyptian Sun -->
      <circle cx="480" cy="90" r="45" fill="#fde047" opacity="0.9" />
      <!-- Great Pyramid of Khufu -->
      <polygon points="80,330 260,110 440,330" fill="#d97706" />
      <polygon points="260,110 260,330 440,330" fill="#92400e" />
      <!-- Second Pyramid of Khafre with casing stone cap -->
      <polygon points="300,330 460,140 600,330" fill="#b45309" />
      <polygon points="430,180 460,140 490,180" fill="#fef08a" />
      <!-- Desert Sands -->
      <path d="M 0 300 Q 320 270 640 300 L 640 330 L 0 330 Z" fill="#78350f" />
    `,
  },
  colosseum: {
    title: "Le Colisée (Amphithéâtre Flavien)",
    subtitle: "Rome, Italie (80 ap. J.-C.) • Arène des Gladiateurs",
    themeColor: "#451a03",
    accentColor: "#fbbf24",
    badgeEmoji: "🏛️",
    badgeLabel: "Rome Antique",
    drawingSvg: `
      <!-- Colosseum Ellipse Outer Walls with Roman Arches -->
      <path d="M 80 330 L 80 180 Q 320 140 560 180 L 560 330 Z" fill="#d97706" />
      <!-- Upper broken wall edge -->
      <polygon points="80,180 200,160 220,200 80,200" fill="#b45309" />
      <!-- Row 1 of Arches -->
      <path d="M 120 220 Q 140 190 160 220 L 160 250 L 120 250 Z" fill="#451a03" />
      <path d="M 200 220 Q 220 190 240 220 L 240 250 L 200 250 Z" fill="#451a03" />
      <path d="M 280 220 Q 300 190 320 220 L 320 250 L 280 250 Z" fill="#451a03" />
      <path d="M 360 220 Q 380 190 400 220 L 400 250 L 360 250 Z" fill="#451a03" />
      <path d="M 440 220 Q 460 190 480 220 L 480 250 L 440 250 Z" fill="#451a03" />
      <!-- Row 2 of Arches -->
      <path d="M 120 270 Q 140 245 160 270 L 160 310 L 120 310 Z" fill="#451a03" />
      <path d="M 200 270 Q 220 245 240 270 L 240 310 L 200 310 Z" fill="#451a03" />
      <path d="M 280 270 Q 300 245 320 270 L 320 310 L 280 310 Z" fill="#451a03" />
      <path d="M 360 270 Q 380 245 400 270 L 400 310 L 360 310 Z" fill="#451a03" />
      <path d="M 440 270 Q 460 245 480 270 L 480 310 L 440 310 Z" fill="#451a03" />
    `,
  },
  taj_mahal: {
    title: "Le Taj Mahal",
    subtitle: "Âgrâ, Inde (1653) • Joyau Moghol de Marbre Blanc",
    themeColor: "#064e3b",
    accentColor: "#38bdf8",
    badgeEmoji: "🕌",
    badgeLabel: "Chef-d'Œuvre Moghol",
    drawingSvg: `
      <!-- Central Grand Onion Dome -->
      <rect x="220" y="190" width="200" height="140" fill="#f8fafc" />
      <!-- Main Onion Dome -->
      <path d="M 270 190 Q 320 90 370 190 Z" fill="#ffffff" />
      <line x1="320" y1="90" x2="320" y2="60" stroke="#facc15" stroke-width="4" />
      <!-- Grand Arch Iwan -->
      <path d="M 280 330 L 280 230 Q 320 200 360 230 L 360 330 Z" fill="#0f172a" />
      <!-- 4 Slender Corner Minarets -->
      <rect x="100" y="130" width="20" height="200" fill="#f8fafc" />
      <polygon points="95,130 110,95 125,130" fill="#facc15" />
      <rect x="520" y="130" width="20" height="200" fill="#f8fafc" />
      <polygon points="515,130 530,95 545,130" fill="#facc15" />
    `,
  },
  great_wall: {
    title: "La Grande Muraille de Chine",
    subtitle: "Chine (21 000 km) • Forteresse Impériale",
    themeColor: "#7c2d12",
    accentColor: "#fbbf24",
    badgeEmoji: "🧱",
    badgeLabel: "Rempart Millénaire",
    drawingSvg: `
      <!-- Chinese mountain ridges -->
      <polygon points="0,280 180,140 360,280" fill="#334155" />
      <polygon points="280,280 460,110 640,280" fill="#1e293b" />
      <!-- Winding Wall on crest -->
      <path d="M 40 280 Q 220 180 340 240 T 600 160" stroke="#d97706" stroke-width="18" fill="none" />
      <!-- Watchtowers -->
      <rect x="200" y="180" width="40" height="40" fill="#b45309" />
      <polygon points="195,180 220,155 245,180" fill="#dc2626" />
      <rect x="420" y="160" width="40" height="40" fill="#b45309" />
      <polygon points="415,160 440,135 465,160" fill="#dc2626" />
    `,
  },
  petra: {
    title: "La Khazneh de Pétra",
    subtitle: "Jordanie • Cité Nabatéenne sculptée dans la roche rose",
    themeColor: "#831843",
    accentColor: "#f472b6",
    badgeEmoji: "🏛️",
    badgeLabel: "Cité Troglodyte",
    drawingSvg: `
      <!-- Rose Red Canyon Gorge -->
      <polygon points="0,60 140,60 180,330 0,330" fill="#9d174d" />
      <polygon points="640,60 500,60 460,330 640,330" fill="#9d174d" />
      <!-- Classical Temple Facade -->
      <rect x="220" y="120" width="200" height="210" fill="#f43f5e" />
      <!-- Pediment -->
      <polygon points="210,120 320,70 430,120" fill="#fb7185" />
      <!-- Urn on Top -->
      <circle cx="320" cy="55" r="14" fill="#fde047" />
      <!-- Pillars & Portico -->
      <rect x="240" y="140" width="15" height="190" fill="#ffe4e6" />
      <rect x="285" y="140" width="15" height="190" fill="#ffe4e6" />
      <rect x="340" y="140" width="15" height="190" fill="#ffe4e6" />
      <rect x="385" y="140" width="15" height="190" fill="#ffe4e6" />
    `,
  },
  machu_picchu: {
    title: "Machu Picchu (2 430 m)",
    subtitle: "Pérou • Cité Perdue des Incas dans la Cordillère des Andes",
    themeColor: "#064e3b",
    accentColor: "#34d399",
    badgeEmoji: "🦙",
    badgeLabel: "Sanctuaire Inca",
    drawingSvg: `
      <!-- Huayna Picchu Steep Peak in background -->
      <polygon points="180,330 320,60 460,330" fill="#047857" />
      <polygon points="40,330 160,160 280,330" fill="#065f46" />
      <!-- Inca Stone Terraces -->
      <path d="M 120 240 L 520 240" stroke="#78350f" stroke-width="8" />
      <path d="M 100 270 L 540 270" stroke="#78350f" stroke-width="8" />
      <path d="M 80 300 L 560 300" stroke="#78350f" stroke-width="8" />
      <!-- Stone houses without roofs -->
      <polygon points="260,230 280,205 300,230" fill="#cbd5e1" />
      <polygon points="340,230 360,205 380,230" fill="#cbd5e1" />
    `,
  },
  statue_liberty: {
    title: "La Statue de la Liberté",
    subtitle: "New York, USA (1886) • Éclairant le Monde (93 m)",
    themeColor: "#0f766e",
    accentColor: "#2dd4bf",
    badgeEmoji: "🗽",
    badgeLabel: "Symbole de Liberté",
    drawingSvg: `
      <!-- Liberty Island Pedestal -->
      <polygon points="240,330 270,230 370,230 400,330" fill="#94a3b8" />
      <!-- Green Patina Statue Silhouette -->
      <rect x="295" y="140" width="50" height="90" fill="#2dd4bf" />
      <!-- Crown & Rays -->
      <circle cx="320" cy="120" r="16" fill="#2dd4bf" />
      <polygon points="310,110 320,90 330,110" fill="#facc15" />
      <!-- Raised Right Arm & Golden Torch -->
      <line x1="335" y1="145" x2="365" y2="70" stroke="#2dd4bf" stroke-width="12" stroke-linecap="round" />
      <circle cx="368" cy="65" r="16" fill="#fde047" filter="url(#dropGlow)" />
    `,
  },
  andes: {
    title: "La Cordillère des Andes (7 000 km)",
    subtitle: "Amérique du Sud • Plus longue chaîne de montagnes continentale",
    themeColor: "#064e3b",
    accentColor: "#34d399",
    badgeEmoji: "🏔️",
    badgeLabel: "7 000 km de Sommets",
    drawingSvg: `
      <polygon points="0,330 140,110 280,330" fill="#1e293b" />
      <polygon points="140,110 140,330 240,240" fill="#334155" />
      <polygon points="200,330 360,70 520,330" fill="#475569" />
      <polygon points="360,70 300,160 360,330" fill="#f8fafc" />
      <polygon points="440,330 560,130 640,330" fill="#1e293b" />
      <circle cx="100" cy="80" r="28" fill="#fde047" opacity="0.8" />
    `,
  },
  aconcagua: {
    title: "L'Aconcagua (6 961 m)",
    subtitle: "Argentine • Point culminant de toutes les Amériques",
    themeColor: "#1e1b4b",
    accentColor: "#a855f7",
    badgeEmoji: "⛰️",
    badgeLabel: "Toit des Amériques",
    drawingSvg: `
      <polygon points="80,330 320,60 560,330" fill="#334155" />
      <polygon points="320,60 260,150 320,330" fill="#f1f5f9" />
      <polygon points="320,60 320,330 460,220" fill="#1e293b" />
      <circle cx="500" cy="100" r="32" fill="#fbbf24" opacity="0.9" />
    `,
  },
  denali: {
    title: "Le Mont Denali (6 190 m)",
    subtitle: "Alaska, USA • Plus haut sommet d'Amérique du Nord",
    themeColor: "#082f49",
    accentColor: "#38bdf8",
    badgeEmoji: "🏔️",
    badgeLabel: "Toit d'Amérique du Nord",
    drawingSvg: `
      <!-- Alaskan Glacier Range -->
      <polygon points="20,330 200,130 380,330" fill="#64748b" />
      <polygon points="180,330 360,70 540,330" fill="#cbd5e1" />
      <polygon points="360,70 300,150 360,330" fill="#ffffff" />
      <polygon points="360,70 360,330 480,210" fill="#475569" />
      <polygon points="420,330 560,150 640,330" fill="#334155" />
      <!-- Aurora Borealis Green Glow -->
      <path d="M 0 60 Q 160 20 320 60 T 640 40" stroke="#34d399" stroke-width="18" fill="none" opacity="0.4" />
      <path d="M 0 90 Q 200 40 400 90 T 640 70" stroke="#38bdf8" stroke-width="12" fill="none" opacity="0.3" />
    `,
  },
  elbrouz: {
    title: "Le Mont Elbrouz (5 642 m)",
    subtitle: "Caucase, Russie • Point culminant du continent européen",
    themeColor: "#1e3a5f",
    accentColor: "#60a5fa",
    badgeEmoji: "🏔️",
    badgeLabel: "Toit d'Europe (Caucase)",
    drawingSvg: `
      <!-- Double Twin Volcanic Cones -->
      <polygon points="60,330 250,90 420,330" fill="#cbd5e1" />
      <polygon points="250,90 200,160 250,330" fill="#ffffff" />
      <polygon points="260,330 410,105 580,330" fill="#94a3b8" />
      <polygon points="410,105 370,165 410,330" fill="#ffffff" />
      <circle cx="530" cy="80" r="30" fill="#fde047" opacity="0.8" />
    `,
  },
  bosphore: {
    title: "Le Détroit du Bosphore",
    subtitle: "Istanbul, Turquie • Sépare l'Europe de l'Asie (31 km)",
    themeColor: "#1e3a8a",
    accentColor: "#38bdf8",
    badgeEmoji: "🌉",
    badgeLabel: "Entre Europe & Asie",
    drawingSvg: `
      <!-- Europe side & Asia side hills -->
      <polygon points="0,330 160,180 240,330" fill="#334155" />
      <polygon points="400,330 480,180 640,330" fill="#475569" />
      <!-- Waterway channel -->
      <rect x="200" y="240" width="240" height="90" fill="#0284c7" />
      <!-- Bosphorus Suspension Bridge -->
      <line x1="160" y1="180" x2="480" y2="180" stroke="#f8fafc" stroke-width="4" />
      <path d="M 160 180 Q 320 230 480 180" stroke="#facc15" stroke-width="3" fill="none" />
      <line x1="220" y1="180" x2="220" y2="110" stroke="#dc2626" stroke-width="4" />
      <line x1="420" y1="180" x2="420" y2="110" stroke="#dc2626" stroke-width="4" />
    `,
  },
  hormuz: {
    title: "Le Détroit d'Ormuz",
    subtitle: "Oman / Iran • Passage maritime stratégique du pétrole mondial",
    themeColor: "#78350f",
    accentColor: "#fbbf24",
    badgeEmoji: "🛢️",
    badgeLabel: "Détroit Stratégique",
    drawingSvg: `
      <!-- Desert Coastlines -->
      <polygon points="0,330 180,140 280,330" fill="#b45309" />
      <polygon points="360,330 460,140 640,330" fill="#d97706" />
      <!-- Persian Gulf channel -->
      <rect x="220" y="220" width="200" height="110" fill="#0284c7" />
      <!-- Supertanker Silhouette -->
      <rect x="260" y="250" width="120" height="30" fill="#1e293b" />
      <rect x="340" y="235" width="30" height="15" fill="#f8fafc" />
      <circle cx="480" cy="80" r="32" fill="#fde047" opacity="0.9" />
    `,
  },
  malacca: {
    title: "Le Détroit de Malacca (800 km)",
    subtitle: "Malaisie / Indonésie • Voie commerciale la plus fréquentée du globe",
    themeColor: "#064e3b",
    accentColor: "#34d399",
    badgeEmoji: "🚢",
    badgeLabel: "Carrefour Maritime N°1",
    drawingSvg: `
      <!-- Tropical Coastlines (Sumatra & Malay Peninsula) -->
      <polygon points="0,330 180,160 260,330" fill="#047857" />
      <polygon points="380,330 460,160 640,330" fill="#065f46" />
      <!-- Busy strait waters with cargo ships -->
      <rect x="200" y="220" width="240" height="110" fill="#0284c7" />
      <rect x="240" y="260" width="70" height="20" fill="#dc2626" />
      <rect x="330" y="240" width="80" height="20" fill="#1e293b" />
      <circle cx="320" cy="80" r="30" fill="#fde047" opacity="0.8" />
    `,
  },
  titicaca: {
    title: "Le Lac Titicaca (3 812 m)",
    subtitle: "Pérou / Bolivie • Plus haut lac navigable de la planète",
    themeColor: "#1e3a5f",
    accentColor: "#38bdf8",
    badgeEmoji: "⛵",
    badgeLabel: "Plus Haut Lac Navigable",
    drawingSvg: `
      <!-- Altiplano Andes Backdrop -->
      <polygon points="40,240 220,100 400,240" fill="#cbd5e1" />
      <polygon points="220,100 200,160 220,240" fill="#ffffff" />
      <polygon points="320,240 480,110 620,240" fill="#94a3b8" />
      <!-- Deep Blue Lake Waters -->
      <rect x="0" y="220" width="640" height="110" fill="#0284c7" />
      <!-- Traditional Totora Reed Boat -->
      <path d="M 240 280 Q 320 310 400 280 Z" fill="#d97706" />
      <line x1="320" y1="280" x2="320" y2="230" stroke="#78350f" stroke-width="3" />
      <polygon points="320,230 350,250 320,260" fill="#ffffff" />
    `,
  },
  mer_morte: {
    title: "La Mer Morte (-430 m)",
    subtitle: "Jordanie / Israël • Point le plus bas des terres émergées (salinité 34%)",
    themeColor: "#0f766e",
    accentColor: "#2dd4bf",
    badgeEmoji: "🧂",
    badgeLabel: "Point Émergé le Plus Bas",
    drawingSvg: `
      <!-- Judean Desert & Moab Hills -->
      <polygon points="0,220 180,120 320,220" fill="#b45309" />
      <polygon points="320,220 460,110 640,220" fill="#92400e" />
      <!-- Ultra-saline turquoise water -->
      <rect x="0" y="210" width="640" height="120" fill="#0d9488" />
      <!-- White Salt Crystal formations on shore -->
      <polygon points="40,270 80,240 120,270" fill="#f8fafc" />
      <polygon points="500,270 540,240 580,270" fill="#f8fafc" />
      <circle cx="320" cy="80" r="30" fill="#fde047" opacity="0.9" />
    `,
  },
  salto_angel: {
    title: "Le Salto Ángel (979 m)",
    subtitle: "Venezuela • Plus haute chute d'eau ininterrompue du monde",
    themeColor: "#064e3b",
    accentColor: "#34d399",
    badgeEmoji: "🌊",
    badgeLabel: "Chute la Plus Haute (979 m)",
    drawingSvg: `
      <!-- Auyán-tepui Flat Table Mountain -->
      <rect x="80" y="80" width="480" height="70" fill="#451a03" />
      <!-- Enormous vertical drop cliff -->
      <rect x="120" y="150" width="400" height="180" fill="#78350f" />
      <!-- Plunging Water Ribbon -->
      <rect x="295" y="150" width="50" height="180" fill="#e0f2fe" />
      <line x1="310" y1="150" x2="310" y2="330" stroke="#38bdf8" stroke-width="3" />
      <line x1="330" y1="150" x2="330" y2="330" stroke="#38bdf8" stroke-width="3" />
      <!-- Mist at bottom -->
      <circle cx="320" cy="320" r="60" fill="#ffffff" opacity="0.4" />
    `,
  },
  world_map: {
    title: "Carte & Géographie Mondiale",
    subtitle: "Continents, Reliefs, Océans & Territoires",
    themeColor: "#0f2e5a",
    accentColor: "#38bdf8",
    badgeEmoji: "🗺️",
    badgeLabel: "Planisphère Officiel",
    drawingSvg: `
      <!-- Globe Meridian & Latitudes Grid -->
      <circle cx="320" cy="180" r="130" fill="#0284c7" opacity="0.4" stroke="#38bdf8" stroke-width="2" />
      <ellipse cx="320" cy="180" rx="130" ry="50" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 4" />
      <line x1="190" y1="180" x2="450" y2="180" stroke="#38bdf8" stroke-width="2" />
      <!-- Continental Vector Shapes -->
      <!-- Americas -->
      <path d="M 230 110 Q 250 140 235 180 Q 255 220 250 260 L 235 240 Z" fill="#22c55e" opacity="0.85" />
      <!-- Europe & Africa -->
      <path d="M 305 110 Q 330 110 325 140 L 310 140 Z" fill="#22c55e" opacity="0.85" />
      <path d="M 305 150 Q 345 150 335 230 L 310 200 Z" fill="#22c55e" opacity="0.85" />
      <!-- Asia & Oceania -->
      <path d="M 340 100 Q 420 100 410 180 L 350 160 Z" fill="#22c55e" opacity="0.85" />
      <circle cx="410" cy="230" r="22" fill="#22c55e" opacity="0.85" />
    `,
  },
  surface_records: {
    title: "Superficies & Records Mondiaux",
    subtitle: "Superficies (km²), Densités & Populations",
    themeColor: "#1e1b4b",
    accentColor: "#facc15",
    badgeEmoji: "📐",
    badgeLabel: "Records de Superficie",
    drawingSvg: `
      <!-- Comparison Bar Charts / Globes -->
      <rect x="120" y="120" width="60" height="210" fill="#3b82f6" rx="10" />
      <rect x="220" y="160" width="60" height="170" fill="#10b981" rx="10" />
      <rect x="320" y="200" width="60" height="130" fill="#f59e0b" rx="10" />
      <rect x="420" y="240" width="60" height="90" fill="#ef4444" rx="10" />
      <!-- Country outline badges -->
      <circle cx="150" cy="90" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
      <text x="150" y="96" font-family="sans-serif" font-weight="bold" font-size="14" fill="#38bdf8" text-anchor="middle">1</text>
    `,
  },
};

/**
 * Returns a guaranteed, instantly-rendered (0ms) SVG illustration uniquely customized
 * for each question, based on ID, country, title, and topic.
 */
export function getQuestionIllustration(q: QuizQuestion): string {
  const text = (q.question + " " + (q.explanation || "") + " " + q.id).toLowerCase();

  // Specific Mountains & Peaks
  if (text.includes("everest") || text.includes("sagarmatha") || text.includes("chomolungma")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.everest);
  }
  if (text.includes("k2") || text.includes("godwin-austen") || text.includes("karakoram")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.k2);
  }
  if (text.includes("mont blanc") || text.includes("alpes")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.mont_blanc);
  }
  if (text.includes("kilimandjaro") || (text.includes("tanzanie") && text.includes("sommet"))) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.kilimandjaro);
  }
  if (text.includes("fuji")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.fuji);
  }
  if (text.includes("andes") || text.includes("cordillère")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.andes);
  }
  if (text.includes("aconcagua")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.aconcagua);
  }
  if (text.includes("denali") || text.includes("mckinley") || (text.includes("alaska") && text.includes("sommet"))) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.denali);
  }
  if (text.includes("elbrouz") || text.includes("caucase")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.elbrouz);
  }

  // Rivers & Waterways
  if (text.includes("amazone") || text.includes("amazon")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.amazone);
  }
  if (text.includes("nil") || text.includes("nile")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.nil);
  }
  if (text.includes("congo") && text.includes("fleuve")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.congo);
  }
  if (text.includes("yangtsé") || text.includes("yangtse") || text.includes("fleuve bleu") || text.includes("trois-gorges")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.yangtse);
  }
  if (text.includes("volga")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.volga);
  }
  if (text.includes("danube")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.danube);
  }
  if (text.includes("mississippi")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.mississippi);
  }

  // Straits & Canals
  if (text.includes("gibraltar")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.gibraltar);
  }
  if (text.includes("bosphore")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.bosphore);
  }
  if (text.includes("ormuz") || text.includes("hormuz")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.hormuz);
  }
  if (text.includes("malacca")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.malacca);
  }
  if (text.includes("panama") && (text.includes("canal") || text.includes("écluse"))) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.panama_canal);
  }
  if (text.includes("suez")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.suez_canal);
  }

  // Lakes & Abyss
  if (text.includes("baïkal") || text.includes("baikal")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.baikal);
  }
  if (text.includes("titicaca")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.titicaca);
  }
  if (text.includes("mer morte") || text.includes("dead sea")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.mer_morte);
  }
  if (text.includes("mariannes") || text.includes("challenger deep") || text.includes("fosse")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.fosse_mariannes);
  }

  // Deserts, Waterfalls & Canyons
  if (text.includes("sahara")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.sahara);
  }
  if (text.includes("gobi")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.gobi);
  }
  if (text.includes("grand canyon") || text.includes("colorado")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.grand_canyon);
  }
  if (text.includes("victoria") && (text.includes("chutes") || text.includes("waterfall"))) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.victoria_falls);
  }
  if (text.includes("niagara")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.niagara_falls);
  }
  if (text.includes("salto ángel") || text.includes("salto angel") || text.includes("ange")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.salto_angel);
  }

  // Monuments & Historic Sites
  if (text.includes("tour eiffel") || text.includes("eiffel")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.eiffel);
  }
  if (text.includes("khéops") || text.includes("gizeh") || text.includes("pyramide")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.pyramids_giza);
  }
  if (text.includes("colisée") || text.includes("colosseo") || text.includes("gladiateur")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.colosseum);
  }
  if (text.includes("taj mahal") || text.includes("shah jahan")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.taj_mahal);
  }
  if (text.includes("grande muraille") || text.includes("great wall")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.great_wall);
  }
  if (text.includes("pétra") || text.includes("petra") || text.includes("khazneh")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.petra);
  }
  if (text.includes("machu picchu") || text.includes("inca")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.machu_picchu);
  }
  if (text.includes("liberté") || text.includes("liberty")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.statue_liberty);
  }

  // Surface & Records
  if (q.category === "surface_population" || text.includes("superficie") || text.includes("habitants") || text.includes("population") || text.includes("km²")) {
    return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.surface_records);
  }

  // Country-specific fallback with authentic country vector flag
  if (q.countryCode) {
    const countryLabel = q.options?.[q.correctAnswerIndex] || q.question.substring(0, 30);
    return getOfflineFlagDataUri(q.countryCode, countryLabel);
  }

  // Default: General World Map Art
  return buildSvgDataUri(VECTOR_GRAPHICS_REGISTRY.world_map);
}
