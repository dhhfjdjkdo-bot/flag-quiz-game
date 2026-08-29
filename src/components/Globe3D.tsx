import React, { useEffect, useRef, useState, useMemo } from "react";
import * as THREE from "three";
import { WORLD_COUNTRIES, DetailedCountry } from "../data/allWorldCountries";
import { Flag3D } from "./Flag3D";
import {
  Globe,
  Radio,
  Navigation2,
  Search,
  Maximize2,
  Minimize2,
  Layers,
  Sparkles,
  Zap,
  RotateCw,
  Eye,
  Info,
  MapPin,
  Compass,
  Satellite as SatelliteIcon,
  Play,
  Pause,
  X,
  Bot,
  Users,
  Timer,
  Flame,
  Volume2,
  VolumeX,
} from "lucide-react";
import { sounds } from "../utils/sound";

interface CityLocation {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  flagEmoji: string;
  continent: string;
  lat: number;
  lng: number;
  population: string;
  elevation: string;
  description: string;
  imageUrl: string;
  satellitePasses: string;
  areaKm2?: number;
  highestPeak?: string;
  longestRiver?: string;
  currency?: string;
  language?: string;
  funFact?: string;
}

// Comprehensive mapping of country capital / central coordinates
const COUNTRY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  fr: { lat: 48.8566, lng: 2.3522 },
  de: { lat: 52.52, lng: 13.405 },
  it: { lat: 41.9028, lng: 12.4964 },
  es: { lat: 40.4168, lng: -3.7038 },
  gb: { lat: 51.5074, lng: -0.1278 },
  pt: { lat: 38.7223, lng: -9.1393 },
  nl: { lat: 52.3676, lng: 4.9041 },
  be: { lat: 50.8503, lng: 4.3517 },
  ch: { lat: 46.948, lng: 7.4474 },
  at: { lat: 48.2082, lng: 16.3738 },
  se: { lat: 59.3293, lng: 18.0686 },
  no: { lat: 59.9139, lng: 10.7522 },
  fi: { lat: 60.1699, lng: 24.9384 },
  dk: { lat: 55.6761, lng: 12.5683 },
  is: { lat: 64.1466, lng: -21.9426 },
  ie: { lat: 53.3498, lng: -6.2603 },
  pl: { lat: 52.2297, lng: 21.0122 },
  gr: { lat: 37.9838, lng: 23.7275 },
  cz: { lat: 50.0755, lng: 14.4378 },
  hu: { lat: 47.4979, lng: 19.0402 },
  ro: { lat: 44.4268, lng: 26.1025 },
  ua: { lat: 50.4501, lng: 30.5234 },
  hr: { lat: 45.815, lng: 15.9819 },
  bg: { lat: 42.6977, lng: 23.3219 },
  rs: { lat: 44.7866, lng: 20.4489 },
  sk: { lat: 48.1486, lng: 17.1077 },
  si: { lat: 46.0569, lng: 14.5058 },
  ba: { lat: 43.8563, lng: 18.4131 },
  al: { lat: 41.3275, lng: 19.8187 },
  mk: { lat: 41.9981, lng: 21.4254 },
  me: { lat: 42.4304, lng: 19.2594 },
  ee: { lat: 59.437, lng: 24.7536 },
  lv: { lat: 56.9496, lng: 24.1052 },
  lt: { lat: 54.6872, lng: 25.2797 },
  lu: { lat: 49.6116, lng: 6.1319 },
  mc: { lat: 43.7384, lng: 7.4246 },
  jp: { lat: 35.6762, lng: 139.6503 },
  cn: { lat: 39.9042, lng: 116.4074 },
  in: { lat: 28.6139, lng: 77.209 },
  kr: { lat: 37.5665, lng: 126.978 },
  id: { lat: -6.2088, lng: 106.8456 },
  sa: { lat: 24.7136, lng: 46.6753 },
  ae: { lat: 24.4539, lng: 54.3773 },
  tr: { lat: 39.9334, lng: 32.8597 },
  th: { lat: 13.7563, lng: 100.5018 },
  vn: { lat: 21.0285, lng: 105.8542 },
  ph: { lat: 14.5995, lng: 120.9842 },
  my: { lat: 3.139, lng: 101.6869 },
  sg: { lat: 1.3521, lng: 103.8198 },
  il: { lat: 31.7683, lng: 35.2137 },
  ru: { lat: 55.7558, lng: 37.6173 },
  us: { lat: 38.9072, lng: -77.0369 },
  ca: { lat: 45.4215, lng: -75.6972 },
  mx: { lat: 19.4326, lng: -99.1332 },
  br: { lat: -15.8267, lng: -47.9218 },
  ar: { lat: -34.6037, lng: -58.3816 },
  co: { lat: 4.711, lng: -74.0721 },
  cl: { lat: -33.4489, lng: -70.6693 },
  pe: { lat: -12.0464, lng: -77.0428 },
  eg: { lat: 30.0444, lng: 31.2357 },
  ng: { lat: 9.0765, lng: 7.3986 },
  za: { lat: -25.7479, lng: 28.2293 },
  ma: { lat: 34.0209, lng: -6.8416 },
  dz: { lat: 36.7538, lng: 3.0588 },
  sn: { lat: 14.7167, lng: -17.4677 },
  ci: { lat: 6.8276, lng: -5.2893 },
  ke: { lat: -1.2921, lng: 36.8219 },
  et: { lat: 9.03, lng: 38.74 },
  au: { lat: -35.2809, lng: 149.13 },
  nz: { lat: -41.2865, lng: 174.7762 },
  fj: { lat: -18.1416, lng: 178.4419 },
};

const FAMOUS_CITIES: CityLocation[] = [
  {
    id: "paris",
    name: "Paris",
    country: "France",
    countryCode: "fr",
    flagEmoji: "🇫🇷",
    continent: "Europe",
    lat: 48.8566,
    lng: 2.3522,
    population: "2.1M (Agglo: 12.4M)",
    elevation: "35 m",
    description: "Capitale de la France, célèbre pour la Tour Eiffel, le Musée du Louvre et les bords de Seine.",
    imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80",
    satellitePasses: "Sentinel-2A • Optique 10m",
    areaKm2: 551695,
    highestPeak: "Mont Blanc (4808m)",
    longestRiver: "Loire (1006 km)",
    currency: "Euro (€)",
    language: "Français",
    funFact: "Pays le plus visité au monde avec plus de 90 millions de touristes par an.",
  },
  {
    id: "tokyo",
    name: "Tokyo",
    country: "Japon",
    countryCode: "jp",
    flagEmoji: "🇯🇵",
    continent: "Asie",
    lat: 35.6762,
    lng: 139.6503,
    population: "14.0M (Grand Tokyo: 37.4M)",
    elevation: "40 m",
    description: "Plus grande mégapole du monde, carrefour mondial de la haute technologie et de la culture nippone.",
    imageUrl: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80",
    satellitePasses: "ALOS-2 • Radar SAR",
    areaKm2: 377975,
    highestPeak: "Mont Fuji (3776m)",
    longestRiver: "Shinano (367 km)",
    currency: "Yen (¥)",
    language: "Japonais",
    funFact: "Le Grand Tokyo compte plus de 37 millions d'habitants, formant la plus vaste zone urbaine du globe.",
  },
  {
    id: "new_york",
    name: "New York",
    country: "États-Unis",
    countryCode: "us",
    flagEmoji: "🇺🇸",
    continent: "Amérique du Nord",
    lat: 40.7128,
    lng: -74.006,
    population: "8.3M (Agglo: 20.1M)",
    elevation: "10 m",
    description: "Capitale financière et culturelle mondiale, abritant Manhattan, Central Park et la Statue de la Liberté.",
    imageUrl: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&auto=format&fit=crop&q=80",
    satellitePasses: "Landsat-9 • Multispectral",
    areaKm2: 9833517,
    highestPeak: "Denali (6190m)",
    longestRiver: "Missouri-Mississippi",
    currency: "Dollar ($)",
    language: "Anglais",
    funFact: "Troisième pays le plus étendu au monde, abritant le Grand Canyon et la Silicon Valley.",
  },
  {
    id: "cairo",
    name: "Le Caire",
    country: "Égypte",
    countryCode: "eg",
    flagEmoji: "🇪🇬",
    continent: "Afrique",
    lat: 30.0444,
    lng: 31.2357,
    population: "10.2M (Grand Caire: 21.8M)",
    elevation: "68 m",
    description: "Métropole millénaire au bord du Nil, porte d'entrée vers les grandes Pyramides de Gizeh et le Sphinx.",
    imageUrl: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=800&auto=format&fit=crop&q=80",
    satellitePasses: "EgyptSat-A • Surveillance",
    areaKm2: 1002450,
    highestPeak: "Mont Sainte-Catherine (2629m)",
    longestRiver: "Nil (6650 km)",
    currency: "Livre égyptienne (EGP)",
    language: "Arabe",
    funFact: "Le Nil est le fleuve nourricier qui a vu naître l'une des plus fascinantes civilisations de l'Antiquité.",
  },
  {
    id: "rio",
    name: "Rio de Janeiro",
    country: "Brésil",
    countryCode: "br",
    flagEmoji: "🇧🇷",
    continent: "Amérique du Sud",
    lat: -22.9068,
    lng: -43.1729,
    population: "6.7M (Agglo: 13.5M)",
    elevation: "11 m",
    description: "Ville emblématique entre mer et montagnes, renommée pour Copacabana, le Corcovado et le Pain de Sucre.",
    imageUrl: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800&auto=format&fit=crop&q=80",
    satellitePasses: "CBERS-4A • Imagerie Éco",
    areaKm2: 8515767,
    highestPeak: "Pico da Neblina (2995m)",
    longestRiver: "Amazone (6992 km)",
    currency: "Real (R$)",
    language: "Portugais",
    funFact: "Le bassin amazonien au Brésil produit 20% de l'oxygène mondial et contient la plus vaste forêt tropicale.",
  },
  {
    id: "london",
    name: "Londres",
    country: "Royaume-Uni",
    countryCode: "gb",
    flagEmoji: "🇬🇧",
    continent: "Europe",
    lat: 51.5074,
    lng: -0.1278,
    population: "8.9M (Grand Londres)",
    elevation: "15 m",
    description: "Capitale historique britannique sur la Tamise, avec Big Ben, Buckingham Palace et le Tower Bridge.",
    imageUrl: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&auto=format&fit=crop&q=80",
    satellitePasses: "NovaSAR-1 • Radar bande S",
    areaKm2: 242495,
    highestPeak: "Ben Nevis (1345m)",
    longestRiver: "Severn (354 km)",
    currency: "Livre Sterling (£)",
    language: "Anglais",
    funFact: "Composé de 4 nations historiques : Angleterre, Écosse, Pays de Galles, Irlande du Nord.",
  },
  {
    id: "sydney",
    name: "Sydney",
    country: "Australie",
    countryCode: "au",
    flagEmoji: "🇦🇺",
    continent: "Océanie",
    lat: -33.8688,
    lng: 151.2093,
    population: "5.3M",
    elevation: "19 m",
    description: "Célèbre pour son Opéra aux voiles blanches, le Harbour Bridge et la plage mythique de Bondi Beach.",
    imageUrl: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&auto=format&fit=crop&q=80",
    satellitePasses: "Optus-10 • Télécoms",
    areaKm2: 7692024,
    highestPeak: "Mont Kosciuszko (2228m)",
    longestRiver: "Murray (2508 km)",
    currency: "Dollar australien (AUD)",
    language: "Anglais",
    funFact: "Le seul pays au monde qui recouvre à lui seul un continent tout entier.",
  },
];

interface SatelliteOrbiter {
  id: string;
  name: string;
  type: string;
  altitudeKm: number;
  inclinationDeg: number;
  speedKmH: number;
  color: string;
  description: string;
}

const SATELLITES: SatelliteOrbiter[] = [
  {
    id: "iss",
    name: "Station Spatiale Internationale (ISS)",
    type: "Laboratoire Orbital Habité",
    altitudeKm: 420,
    inclinationDeg: 51.6,
    speedKmH: 27600,
    color: "#38bdf8",
    description: "Station habitée en orbite basse, réalisant des recherches scientifiques et l'observation de la Terre.",
  },
  {
    id: "sentinel",
    name: "Copernicus Sentinel-2",
    type: "Imagerie Optique Haute Définition",
    altitudeKm: 786,
    inclinationDeg: 98.6,
    speedKmH: 26900,
    color: "#4ade80",
    description: "Satellite européen fournissant des vues multispectrales pour l'analyse des sols et des villes.",
  },
  {
    id: "landsat",
    name: "NASA / USGS Landsat-9",
    type: "Surveillance Environnementale",
    altitudeKm: 705,
    inclinationDeg: 98.2,
    speedKmH: 27100,
    color: "#fbbf24",
    description: "Programme historique d'imagerie satellitaire globale de la Terre depuis 1972.",
  },
  {
    id: "gps",
    name: "GPS Block III (Navstar)",
    type: "Navigation & Positionnement Mondial",
    altitudeKm: 20200,
    inclinationDeg: 55.0,
    speedKmH: 14000,
    color: "#f43f5e",
    description: "Constellation de géolocalisation spatiale pour le guidage précis des coordonnées terrestres.",
  },
];

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

interface Globe3DProps {
  onClose: () => void;
  onSelectCountryOrCity?: (countryName: string) => void;
  onLaunchGameMode?: (
    mode: "bot" | "online" | "sprint60s" | "wordle",
    countryName?: string
  ) => void;
  onLaunchRealWorldGeoGuessr?: () => void;
}

export const Globe3D: React.FC<Globe3DProps> = ({
  onClose,
  onSelectCountryOrCity,
  onLaunchGameMode,
  onLaunchRealWorldGeoGuessr,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedCity, setSelectedCity] = useState<CityLocation | null>(FAMOUS_CITIES[0]);
  const [activeSatellite, setActiveSatellite] = useState<SatelliteOrbiter>(SATELLITES[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(240);

  // Satellite Telemetry dynamic state
  const [liveTelemetry, setLiveTelemetry] = useState({
    altitude: 420,
    speed: 27600,
    signalStrength: 98,
    latencyMs: 14,
    orbitPhase: 0,
  });

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const laserBeamRef = useRef<THREE.Line | null>(null);
  const targetRotationRef = useRef<{ x: number; y: number } | null>(null);

  // Search Results: Includes Famous Cities + ALL 195+ WORLD COUNTRIES!
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();

    // 1. Matches from famous cities
    const cityMatches = FAMOUS_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.continent.toLowerCase().includes(q)
    );

    // 2. Matches from all 195+ world countries
    const countryMatches = WORLD_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.continent.toLowerCase().includes(q)
    ).map((c): CityLocation => {
      const coords = COUNTRY_COORDINATES[c.code.toLowerCase()] || {
        lat: 20,
        lng: 0,
      };
      return {
        id: `country_${c.code}`,
        name: c.capital,
        country: c.name,
        countryCode: c.code,
        flagEmoji: c.flagEmoji,
        continent: c.continent,
        lat: coords.lat,
        lng: coords.lng,
        population: `${c.population} Millions`,
        elevation: "Capitale d'État",
        description: c.funFact || `Capitale : ${c.capital} • Superficie : ${c.area.toLocaleString()} km²`,
        imageUrl: `https://flagcdn.com/w640/${c.code.toLowerCase()}.png`,
        satellitePasses: "Liaison Orbitale Globale",
        areaKm2: c.area,
        highestPeak: c.highestPeak,
        longestRiver: c.longestRiver,
        currency: c.currency,
        language: c.language,
        funFact: c.funFact,
      };
    });

    // Combine and deduplicate
    const combined = [...cityMatches];
    countryMatches.forEach((cm) => {
      if (!combined.some((item) => item.country.toLowerCase() === cm.country.toLowerCase())) {
        combined.push(cm);
      }
    });

    return combined.slice(0, 8);
  }, [searchQuery]);

  // Focus on selected city or country
  const focusOnCity = (city: CityLocation) => {
    sounds.playClick();
    setSelectedCity(city);
    setIsAutoRotate(false);

    const phi = (90 - city.lat) * (Math.PI / 180);
    const theta = (city.lng + 180) * (Math.PI / 180);

    targetRotationRef.current = {
      x: phi - Math.PI / 2,
      y: -theta + Math.PI / 2,
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    // 1. SCENE & CAMERA
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 240;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 2. LIGHTING (Sunlight + Atmospheric Glow)
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.6);
    sunLight.position.set(200, 100, 150);
    scene.add(sunLight);

    const blueRimLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    blueRimLight.position.set(-150, -80, -100);
    scene.add(blueRimLight);

    // 3. GLOBE GROUP
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    const GLOBE_RADIUS = 75;

    // A. Procedural Canvas Earth Map Texture with Continents, Sahara, Ice Caps & Grid (GeoGuessr Style)
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      // 1. Deep Ocean Base with realistic marine trenches
      const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      oceanGrad.addColorStop(0, "#08204d");
      oceanGrad.addColorStop(0.2, "#0b2e6e");
      oceanGrad.addColorStop(0.5, "#0d3b8c");
      oceanGrad.addColorStop(0.8, "#0b2e6e");
      oceanGrad.addColorStop(1, "#08204d");
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Polar Ice Caps (North & South)
      ctx.fillStyle = "rgba(240, 249, 255, 0.85)";
      // North Pole
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, 40, canvas.width / 2, 70, 0, 0, Math.PI * 2);
      ctx.fill();
      // Antarctica (South Pole)
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, canvas.height - 30, canvas.width / 2, 90, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Latitude & Longitude Navigation Grid
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.lineWidth = 1.2;

      for (let lat = -80; lat <= 80; lat += 20) {
        const y = ((90 - lat) / 180) * canvas.height;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      for (let lng = -180; lng <= 180; lng += 30) {
        const x = ((lng + 180) / 360) * canvas.width;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // 4. Paint Continents & Major Landmass Regions (Europe, Africa, Asia, Americas, Oceania)
      // Realistic terrain colors: Lush Green for Europe/Amazon/Asia, Golden Ochre for Sahara/Arabia/Outback
      const drawContinentBlob = (
        cx: number,
        cy: number,
        rx: number,
        ry: number,
        color: string
      ) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      };

      // North America
      drawContinentBlob(420, 280, 160, 110, "#166534");
      drawContinentBlob(350, 220, 130, 80, "#15803d");
      // South America
      drawContinentBlob(580, 620, 110, 180, "#15803d");
      // Europe
      drawContinentBlob(1040, 260, 90, 70, "#166534");
      // Africa (Sahara Desert Ochre + Equatorial Green)
      drawContinentBlob(1060, 430, 110, 80, "#d97706");
      drawContinentBlob(1080, 560, 100, 110, "#15803d");
      // Asia & Siberia
      drawContinentBlob(1360, 240, 240, 110, "#166534");
      drawContinentBlob(1380, 360, 180, 100, "#15803d");
      drawContinentBlob(1180, 390, 90, 60, "#d97706"); // Middle East Desert
      // Australia & Oceania
      drawContinentBlob(1620, 680, 110, 80, "#d97706");
      drawContinentBlob(1700, 720, 60, 40, "#166534");

      // 5. Draw Target Pins on every Famous City & Country
      FAMOUS_CITIES.forEach((city) => {
        const cx = ((city.lng + 180) / 360) * canvas.width;
        const cy = ((90 - city.lat) / 180) * canvas.height;

        ctx.fillStyle = "rgba(56, 189, 248, 0.4)";
        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const earthTexture = new THREE.CanvasTexture(canvas);
    earthTexture.wrapS = THREE.RepeatWrapping;
    earthTexture.wrapT = THREE.ClampToEdgeWrapping;

    // Earth Sphere Geometry
    const earthGeometry = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
    const earthMaterial = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.65,
      metalness: 0.15,
      emissive: new THREE.Color(0x051336),
      emissiveIntensity: 0.35,
    });
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    globeGroup.add(earthMesh);

    // Atmospheric Glow Halo
    const atmosphereGeometry = new THREE.SphereGeometry(GLOBE_RADIUS * 1.05, 48, 48);
    const atmosphereMaterial = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      side: THREE.BackSide,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    scene.add(atmosphereMesh);

    // City Markers on Globe Surface
    const cityMarkersGroup = new THREE.Group();
    globeGroup.add(cityMarkersGroup);

    FAMOUS_CITIES.forEach((city) => {
      const pos = latLngToVector3(city.lat, city.lng, GLOBE_RADIUS + 0.8);

      const markerGeo = new THREE.SphereGeometry(1.6, 16, 16);
      const markerMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const markerMesh = new THREE.Mesh(markerGeo, markerMat);
      markerMesh.position.copy(pos);
      cityMarkersGroup.add(markerMesh);

      const ringGeo = new THREE.RingGeometry(2.0, 3.2, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(pos);
      ringMesh.lookAt(new THREE.Vector3(0, 0, 0));
      cityMarkersGroup.add(ringMesh);
    });

    // 4. SATELLITE 3D MODEL & ORBIT TRAJECTORY
    const satelliteGroup = new THREE.Group();
    scene.add(satelliteGroup);

    const orbitRadius = GLOBE_RADIUS * 1.55;

    // Orbit Ring Track
    const orbitTrackGeo = new THREE.BufferGeometry();
    const orbitPoints: THREE.Vector3[] = [];
    const ORBIT_SEGMENTS = 128;
    for (let i = 0; i <= ORBIT_SEGMENTS; i++) {
      const angle = (i / ORBIT_SEGMENTS) * Math.PI * 2;
      orbitPoints.push(
        new THREE.Vector3(
          Math.cos(angle) * orbitRadius,
          Math.sin(angle) * orbitRadius * Math.sin(0.6),
          Math.sin(angle) * orbitRadius * Math.cos(0.6)
        )
      );
    }
    orbitTrackGeo.setFromPoints(orbitPoints);
    const orbitTrackMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
    });
    const orbitTrackLine = new THREE.Line(orbitTrackGeo, orbitTrackMat);
    scene.add(orbitTrackLine);

    // Satellite Body
    const satBodyGeo = new THREE.BoxGeometry(3.5, 3.5, 5.0);
    const satBodyMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.9,
      roughness: 0.15,
    });
    const satBodyMesh = new THREE.Mesh(satBodyGeo, satBodyMat);
    satelliteGroup.add(satBodyMesh);

    // Solar Panels (Blue Photovoltaic Array)
    const panelGeo = new THREE.BoxGeometry(14, 0.4, 4);
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.8,
      roughness: 0.2,
      emissive: 0x1e40af,
      emissiveIntensity: 0.4,
    });
    const solarPanels = new THREE.Mesh(panelGeo, panelMat);
    satelliteGroup.add(solarPanels);

    // Satellite Dish
    const dishGeo = new THREE.ConeGeometry(2.2, 1.4, 16, 1, true);
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 });
    const dishMesh = new THREE.Mesh(dishGeo, dishMat);
    dishMesh.position.y = -2.2;
    dishMesh.rotation.x = Math.PI;
    satelliteGroup.add(dishMesh);

    // 5. LASER BEAM (Connecting Satellite to Selected City)
    const laserMat = new THREE.LineBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.85,
      linewidth: 2,
    });
    const laserGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0),
    ]);
    const laserLine = new THREE.Line(laserGeo, laserMat);
    scene.add(laserLine);
    laserBeamRef.current = laserLine;

    // 6. INTERACTION LISTENERS (Drag & Touch to Rotate, Wheel to Zoom)
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      setIsAutoRotate(false);
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging || !globeGroup) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      globeGroup.rotation.y += deltaX * 0.006;
      globeGroup.rotation.x += deltaY * 0.006;
      globeGroup.rotation.x = Math.max(-1.2, Math.min(1.2, globeGroup.rotation.x));

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoomLevel((z) => {
        const next = Math.max(140, Math.min(360, z + e.deltaY * 0.2));
        if (cameraRef.current) {
          cameraRef.current.position.z = next;
        }
        return next;
      });
    };

    const domElement = renderer.domElement;
    domElement.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    domElement.addEventListener("wheel", onWheel, { passive: false });

    // Touch support for Mobile / Tablets
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        setIsAutoRotate(false);
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || !globeGroup || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousMousePosition.x;
      const deltaY = e.touches[0].clientY - previousMousePosition.y;

      globeGroup.rotation.y += deltaX * 0.006;
      globeGroup.rotation.x += deltaY * 0.006;
      globeGroup.rotation.x = Math.max(-1.2, Math.min(1.2, globeGroup.rotation.x));

      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onTouchEnd = () => {
      isDragging = false;
    };

    domElement.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);

    // 7. ANIMATION LOOP
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth camera interpolation towards target city if set
      if (targetRotationRef.current && globeGroup) {
        globeGroup.rotation.x += (targetRotationRef.current.x - globeGroup.rotation.x) * 0.08;
        globeGroup.rotation.y += (targetRotationRef.current.y - globeGroup.rotation.y) * 0.08;

        if (
          Math.abs(targetRotationRef.current.x - globeGroup.rotation.x) < 0.005 &&
          Math.abs(targetRotationRef.current.y - globeGroup.rotation.y) < 0.005
        ) {
          targetRotationRef.current = null;
        }
      } else if (isAutoRotate && globeGroup) {
        globeGroup.rotation.y += 0.0015;
      }

      // Satellite Orbit Position calculation
      const satAngle = elapsed * 0.45;
      const satX = Math.cos(satAngle) * orbitRadius;
      const satY = Math.sin(satAngle) * orbitRadius * Math.sin(0.6);
      const satZ = Math.sin(satAngle) * orbitRadius * Math.cos(0.6);

      satelliteGroup.position.set(satX, satY, satZ);
      satelliteGroup.lookAt(new THREE.Vector3(0, 0, 0));

      // Update Laser Beam to active selected city
      if (selectedCity && laserBeamRef.current && globeGroup) {
        const cityLocalPos = latLngToVector3(
          selectedCity.lat,
          selectedCity.lng,
          GLOBE_RADIUS + 0.8
        );
        const cityWorldPos = cityLocalPos.applyMatrix4(globeGroup.matrixWorld);

        const positions = new Float32Array([
          satX,
          satY,
          satZ,
          cityWorldPos.x,
          cityWorldPos.y,
          cityWorldPos.z,
        ]);
        laserBeamRef.current.geometry.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3)
        );
      }

      renderer.render(scene, camera);
    };

    animate();

    // 8. RESIZE OBSERVER
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      domElement.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      domElement.removeEventListener("wheel", onWheel);
      domElement.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      renderer.dispose();
    };
  }, [isAutoRotate, selectedCity]);

  // Telemetry loop
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTelemetry({
        altitude: Math.round(activeSatellite.altitudeKm + Math.sin(Date.now() / 3000) * 1.5),
        speed: activeSatellite.speedKmH,
        signalStrength: Math.round(95 + Math.random() * 4),
        latencyMs: Math.round(12 + Math.random() * 6),
        orbitPhase: Math.round((Date.now() / 1000) % 360),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSatellite]);

  return (
    <div className="w-full text-slate-100 flex flex-col items-center animate-fadeIn py-1 sm:py-2 px-1 sm:px-3">
      <div className="w-full max-w-6xl mx-auto space-y-3">
        
        {/* TOP SATELLITE COMMAND HEADER */}
        <div className="p-3.5 sm:p-4 rounded-3xl game-blue-bar flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl game-btn-3d-cyan flex items-center justify-center text-xl sm:text-2xl shadow-lg border border-cyan-200">
              🛰️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-black text-white uppercase font-heading tracking-tight">
                  Globe 3D & Exploration du Monde
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  GeoGuessr 3D
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-sky-200 font-medium">
                Survolez la Terre, recherchez n'importe quel pays ou ville, et lancez des duels en direct !
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* GeoGuessr Real World Button */}
            {onLaunchRealWorldGeoGuessr && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onLaunchRealWorldGeoGuessr();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white text-xs font-black shadow-md border-2 border-emerald-300 cursor-pointer active:scale-95"
              >
                <span>📍 GeoGuessr 360°</span>
              </button>
            )}

            {/* Direct Quick Launch Sprint 60s */}
            {onLaunchGameMode && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onLaunchGameMode("sprint60s");
                }}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-2xl game-btn-3d-red text-white text-xs font-black shadow-md border border-rose-300 cursor-pointer active:scale-95"
              >
                <span>⚡ Sprint 60s</span>
              </button>
            )}

            {/* Direct Quick Launch Wordle */}
            {onLaunchGameMode && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onLaunchGameMode("wordle");
                }}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-2xl game-btn-3d-yellow text-slate-950 text-xs font-black shadow-md border border-yellow-200 cursor-pointer active:scale-95"
              >
                <span>🔤 Devine les Lettres</span>
              </button>
            )}

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* MAIN 3D WORKSPACE GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
          
          {/* LEFT: 3D GLOBE VIEWPORT */}
          <div className="lg:col-span-8 h-[380px] sm:h-[480px] md:h-[540px] rounded-3xl glass-panel border-2 border-cyan-400/40 relative overflow-hidden flex flex-col justify-between p-3 sm:p-4 shadow-2xl">
            
            {/* SEARCH BAR (Any Country / Capital / City) */}
            <div className="relative z-20 w-full max-w-sm">
              <div className="relative">
                <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un pays, capitale ou métropole..."
                  className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-950/85 border border-cyan-400/50 text-white text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 backdrop-blur-md shadow-lg"
                />
              </div>

              {/* Autocomplete Dropdown */}
              {searchResults.length > 0 && (
                <div className="absolute top-full mt-1.5 inset-x-0 bg-slate-950/95 border-2 border-cyan-400/60 rounded-2xl p-1.5 shadow-2xl backdrop-blur-xl space-y-1 z-30 max-h-64 overflow-y-auto">
                  {searchResults.map((result) => (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => {
                        focusOnCity(result);
                        setSearchQuery("");
                      }}
                      className="w-full p-2 rounded-xl text-left hover:bg-cyan-500/20 text-xs font-bold text-slate-100 flex items-center justify-between transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{result.flagEmoji}</span>
                        <div>
                          <span className="text-cyan-200">{result.country}</span>
                          <span className="text-slate-400 text-[10px] ml-1">({result.name})</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono-stat">{result.continent}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* THREE.JS MOUNT CONTAINER */}
            <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

            {/* SATELLITE HUD OVERLAY STATUS */}
            <div className="relative z-10 flex items-end justify-between pointer-events-none">
              {/* Telemetry Box */}
              <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-950/85 border border-cyan-500/40 text-left space-y-1 backdrop-blur-md shadow-xl">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-cyan-300">
                  <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  <span>Uplink : {activeSatellite.name.split(" ")[0]}</span>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] font-mono-stat text-slate-300">
                  <span>Alt : <strong className="text-white">{liveTelemetry.altitude} km</strong></span>
                  <span>Vitesse : <strong className="text-cyan-300">{liveTelemetry.speed} km/h</strong></span>
                  <span>Signal : <strong className="text-emerald-400">{liveTelemetry.signalStrength}%</strong></span>
                  <span>Latence : <strong className="text-amber-300">{liveTelemetry.latencyMs} ms</strong></span>
                </div>
              </div>

              {/* Instructions */}
              <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800 text-[10px] text-slate-400 text-right backdrop-blur-sm hidden sm:block">
                <span>🖱️ Glissez pour faire pivoter • Molette pour zoomer</span>
              </div>
            </div>
          </div>

          {/* RIGHT: GEOGUESSR COUNTRY / CITY CARD WITH 3D WAVING FLAG */}
          <div className="lg:col-span-4 space-y-3">
            {selectedCity ? (
              <div className="rounded-3xl glass-panel border-2 border-cyan-400/50 p-4 text-left shadow-2xl space-y-3">
                
                {/* Header with 3D Waving Flag */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-blue-400/30 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{selectedCity.flagEmoji}</span>
                      <div>
                        <h2 className="text-lg sm:text-xl font-black text-white font-heading">
                          {selectedCity.country}
                        </h2>
                        <span className="text-xs text-sky-200 font-semibold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-cyan-400" />
                          Capitale : {selectedCity.name}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-xl text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                      {selectedCity.continent}
                    </span>
                  </div>

                  {/* 3D Waving Flag */}
                  <Flag3D
                    countryCode={selectedCity.countryCode}
                    countryName={selectedCity.country}
                    aspectRatio="compact"
                    className="shadow-lg"
                  />
                </div>

                {/* Geo Data Matrix */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-2xl bg-[#091a3e] border border-blue-400/30">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Superficie</span>
                    <span className="font-black text-amber-300 font-mono-stat">
                      {selectedCity.areaKm2 ? `${selectedCity.areaKm2.toLocaleString()} km²` : "Vaste Territoire"}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[#091a3e] border border-blue-400/30">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Population</span>
                    <span className="font-black text-sky-200 font-mono-stat">{selectedCity.population}</span>
                  </div>
                  {selectedCity.highestPeak && (
                    <div className="p-2.5 rounded-2xl bg-[#091a3e] border border-blue-400/30">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Point Culminant</span>
                      <span className="font-black text-emerald-300 font-mono-stat truncate block">
                        {selectedCity.highestPeak}
                      </span>
                    </div>
                  )}
                  {selectedCity.currency && (
                    <div className="p-2.5 rounded-2xl bg-[#091a3e] border border-blue-400/30">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Monnaie</span>
                      <span className="font-black text-yellow-300 font-mono-stat truncate block">
                        {selectedCity.currency}
                      </span>
                    </div>
                  )}
                </div>

                {/* Anecdote / Description */}
                <p className="text-[11px] text-slate-200 leading-relaxed bg-[#0a1838] p-2.5 rounded-2xl border border-blue-400/20">
                  {selectedCity.description}
                </p>

                {/* 4 DIRECT GAME LAUNCH BUTTONS */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-yellow-300" />
                    Lancer une Partie sur {selectedCity.country} :
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {/* Bot Duel */}
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        if (onLaunchGameMode) {
                          onLaunchGameMode("bot", selectedCity.country);
                        } else if (onSelectCountryOrCity) {
                          onSelectCountryOrCity(selectedCity.country);
                        }
                      }}
                      className="p-2 rounded-xl game-btn-3d-blue text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 cursor-pointer border border-sky-300"
                    >
                      <Bot className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Duel Bot IA</span>
                    </button>

                    {/* Online Multiplayer */}
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        if (onLaunchGameMode) {
                          onLaunchGameMode("online", selectedCity.country);
                        } else if (onSelectCountryOrCity) {
                          onSelectCountryOrCity(selectedCity.country);
                        }
                      }}
                      className="p-2 rounded-xl game-btn-3d-green text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 cursor-pointer border border-emerald-300"
                    >
                      <Users className="w-3.5 h-3.5 text-emerald-200" />
                      <span>En Ligne 1v1</span>
                    </button>

                    {/* Sprint 60s */}
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        if (onLaunchGameMode) {
                          onLaunchGameMode("sprint60s", selectedCity.country);
                        }
                      }}
                      className="p-2 rounded-xl game-btn-3d-red text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 cursor-pointer border border-rose-300"
                    >
                      <Timer className="w-3.5 h-3.5 text-rose-200" />
                      <span>Sprint 60s ⚡</span>
                    </button>

                    {/* Wordle Guess Letters */}
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        if (onLaunchGameMode) {
                          onLaunchGameMode("wordle", selectedCity.country);
                        }
                      }}
                      className="p-2 rounded-xl game-btn-3d-yellow text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 cursor-pointer border border-yellow-200"
                    >
                      <span>🔤 Lettres</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {/* QUICK CITY SHORTCUTS */}
            <div className="p-3 rounded-3xl glass-panel border border-blue-400/30 space-y-2 text-left">
              <span className="text-[11px] font-black uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <Navigation2 className="w-3.5 h-3.5 text-sky-400" />
                Villes & Pays Rapides :
              </span>
              <div className="flex flex-wrap gap-1.5">
                {FAMOUS_CITIES.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => focusOnCity(city)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1 ${
                      selectedCity?.id === city.id
                        ? "game-btn-3d-yellow text-slate-950 font-black"
                        : "bg-[#0b1c42] hover:bg-[#122c66] border-blue-400/40 text-slate-200"
                    }`}
                  >
                    <span>{city.flagEmoji}</span>
                    <span>{city.name}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
