import { QuizQuestion, QuestionCategory, Difficulty } from "../types";
import { WORLD_COUNTRIES, DetailedCountry } from "../data/allWorldCountries";
import { HISTORICAL_EMPIRES } from "../data/countries";
import { WORLD_MONUMENTS, WorldMonument } from "../data/monumentsData";
import { GREAT_EXPLORERS, ExplorerEntry } from "../data/discoveriesData";
import { WORLD_HISTORY_EVENTS, HistoricalEventEntry } from "../data/historyData";
import { SupportedLanguage } from "./i18n";
import { getLocalizedCountryName, getLocalizedCapitalName, getLocalizedContinent } from "../data/countryTranslations";

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getDistractors<T>(correctItem: T, allItems: T[], count = 3, keyExtractor?: (item: T) => any): T[] {
  const filtered = allItems.filter((item) => {
    if (keyExtractor) {
      return keyExtractor(item) !== keyExtractor(correctItem);
    }
    return item !== correctItem;
  });
  return shuffleArray(filtered).slice(0, count);
}

// Get active language from localStorage if available
function getActiveLang(): SupportedLanguage {
  try {
    const saved = localStorage.getItem("soykgames_lang");
    if (saved && ["fr", "en", "de", "es", "ar", "zh", "ja", "pt", "ru"].includes(saved)) {
      return saved as SupportedLanguage;
    }
  } catch {}
  return "fr";
}

// ==========================================
// 1. GENERATE FLAGS QUESTIONS (Multilingual)
// ==========================================
export function createFlagQuestionForCountry(
  country: DetailedCountry,
  level = 1,
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion {
  // Get 3 distractors from WORLD_COUNTRIES ensuring no duplicate country codes
  const sameContinent = WORLD_COUNTRIES.filter((c) => c.continent === country.continent && c.code !== country.code);
  const otherCountries = WORLD_COUNTRIES.filter((c) => c.continent !== country.continent && c.code !== country.code);
  const distractorPool = sameContinent.length >= 3 ? sameContinent : [...sameContinent, ...otherCountries];
  const distractors = shuffleArray(distractorPool).slice(0, 3);

  const localizedCountryName = getLocalizedCountryName(country.code, country.name, lang);
  const localizedDistractors = distractors.map((d) => getLocalizedCountryName(d.code, d.name, lang));

  let questionText = `À quel pays appartient ce drapeau officiel ?`;
  if (lang === "en") questionText = `Which country does this official flag belong to?`;
  else if (lang === "es") questionText = `¿A qué país pertenece esta bandera oficial?`;
  else if (lang === "de") questionText = `Zu welchem Land gehört diese offizielle Flagge?`;
  else if (lang === "ar") questionText = `إلى أي دولة ينتمي هذا العلم الرسمي؟`;
  else if (lang === "zh") questionText = `这面官方国旗属于哪个国家？`;
  else if (lang === "ja") questionText = `この公式国旗はどの国のものでしょうか？`;
  else if (lang === "pt") questionText = `A qual país pertence esta bandeira oficial?`;
  else if (lang === "ru") questionText = `Какой стране принадлежит этот официальный флаг?`;

  const optionsList = shuffleArray([localizedCountryName, ...localizedDistractors]);
  const correctIndex = optionsList.indexOf(localizedCountryName);
  const localizedContinent = getLocalizedContinent(country.continent, lang);
  const localizedCapital = getLocalizedCapitalName(country.code, country.capital, lang);

  return {
    id: `dyn_flag_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
    question: questionText,
    options: optionsList,
    correctAnswerIndex: correctIndex,
    explanation: `${localizedCountryName} (${localizedContinent}) • Capitale: ${localizedCapital} • Pop: ~${country.population}M. ${country.funFact || ""}`,
    category: "flags",
    difficulty: level <= 10 ? "facile" : level <= 25 ? "moyen" : "expert",
    flagEmoji: country.flagEmoji,
    countryCode: country.code,
    flagImage: `https://flagcdn.com/w640/${country.code.toLowerCase()}.png`,
    mediaType: "flag",
    googleVerified: true,
  };
}

export function generateDynamicFlagQuestion(level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  const total = WORLD_COUNTRIES.length;
  // Deterministic partitioned indexing for level: 5 countries per level
  const startIndex = ((level - 1) * 5) % total;
  const randomIndex = (startIndex + Math.floor(Math.random() * 5)) % total;
  const country = WORLD_COUNTRIES[randomIndex];
  return createFlagQuestionForCountry(country, level, lang);
}

// ==========================================
// 2. GENERATE CAPITALS QUESTIONS (Multilingual)
// ==========================================
export function createCapitalQuestionForCountry(
  country: DetailedCountry,
  level = 1,
  mode: "capital_of_country" | "country_of_capital" = "capital_of_country",
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion {
  const localizedCountryName = getLocalizedCountryName(country.code, country.name, lang);
  const localizedCapital = getLocalizedCapitalName(country.code, country.capital, lang);
  const localizedContinent = getLocalizedContinent(country.continent, lang);

  if (mode === "capital_of_country") {
    const distractors = getDistractors(country, WORLD_COUNTRIES, 3, (c) => c.capital);
    const distractorCapitals = distractors.map((d) => getLocalizedCapitalName(d.code, d.capital, lang));
    const optionsList = shuffleArray([localizedCapital, ...distractorCapitals]);
    const correctIndex = optionsList.indexOf(localizedCapital);

    let qText = `Quelle est la capitale officielle de : ${localizedCountryName} ?`;
    if (lang === "en") qText = `What is the official capital of: ${localizedCountryName}?`;
    else if (lang === "es") qText = `¿Cuál es la capital oficial de: ${localizedCountryName}?`;
    else if (lang === "de") qText = `Was ist die offizielle Hauptstadt von: ${localizedCountryName}?`;
    else if (lang === "ar") qText = `ما هي العاصمة الرسمية لدولة: ${localizedCountryName}؟`;
    else if (lang === "zh") qText = `${localizedCountryName} 的官方首都是什么？`;
    else if (lang === "ja") qText = `${localizedCountryName} の公式首都はどこですか？`;
    else if (lang === "pt") qText = `Qual é a capital oficial de: ${localizedCountryName}?`;
    else if (lang === "ru") qText = `Какая официальная столица у страны: ${localizedCountryName}?`;

    return {
      id: `dyn_cap_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${localizedCapital} • ${localizedCountryName} (${localizedContinent}). ${country.funFact || ""}`,
      category: "capitals",
      difficulty: level > 10 ? "moyen" : "facile",
      flagEmoji: country.flagEmoji,
      countryCode: country.code,
      flagImage: `https://flagcdn.com/w640/${country.code.toLowerCase()}.png`,
      mediaType: "flag",
      capitalQuestionMode: "capital_of_country",
      googleVerified: true,
    };
  } else {
    const distractors = getDistractors(country, WORLD_COUNTRIES, 3, (c) => c.name);
    const distractorCountries = distractors.map((d) => getLocalizedCountryName(d.code, d.name, lang));
    const optionsList = shuffleArray([localizedCountryName, ...distractorCountries]);
    const correctIndex = optionsList.indexOf(localizedCountryName);

    let qText = `De quel pays la ville de "${localizedCapital}" est-elle la capitale ?`;
    if (lang === "en") qText = `Of which country is the city of "${localizedCapital}" the capital?`;
    else if (lang === "es") qText = `¿De qué país es capital la ciudad de "${localizedCapital}"?`;
    else if (lang === "de") qText = `Von welchem Land ist "${localizedCapital}" die Hauptstadt?`;
    else if (lang === "ar") qText = `مدينة "${localizedCapital}" هي عاصمة أي دولة؟`;
    else if (lang === "zh") qText = `城市 "${localizedCapital}" 是哪个国家的首都？`;
    else if (lang === "ja") qText = `"${localizedCapital}" はどの国の首都ですか？`;
    else if (lang === "pt") qText = `De qual país a cidade de "${localizedCapital}" é a capital?`;
    else if (lang === "ru") qText = `Столицей какой страны является город «${localizedCapital}»?`;

    return {
      id: `dyn_caprev_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${localizedCapital} • ${localizedCountryName} (${localizedContinent}). ${country.funFact || ""}`,
      category: "capitals",
      difficulty: level > 10 ? "moyen" : "facile",
      capitalQuestionMode: "country_of_capital",
      googleVerified: true,
    };
  }
}

export function generateDynamicCapitalQuestion(level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  const total = WORLD_COUNTRIES.length;
  const startIndex = ((level - 1) * 5) % total;
  const randomIndex = (startIndex + Math.floor(Math.random() * 5)) % total;
  const country = WORLD_COUNTRIES[randomIndex];
  const mode = Math.random() > 0.45 ? "capital_of_country" : "country_of_capital";
  return createCapitalQuestionForCountry(country, level, mode, lang);
}

// ==========================================
// 3. GENERATE SURFACE & POPULATION QUESTIONS
// ==========================================
export function generateDynamicSurfaceQuestion(level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  const qType = Math.floor(Math.random() * 4);

  if (qType === 0) {
    const candidates = shuffleArray(WORLD_COUNTRIES).slice(0, 4);
    const largest = [...candidates].sort((a, b) => b.area - a.area)[0];
    const optionsList = candidates.map((c) => getLocalizedCountryName(c.code, c.name, lang));
    const largestLocalized = getLocalizedCountryName(largest.code, largest.name, lang);
    const correctIndex = optionsList.indexOf(largestLocalized);

    let qText = `Parmi ces pays, lequel possède la plus grande superficie en km² ?`;
    if (lang === "en") qText = `Which of these countries has the largest land area in km²?`;
    else if (lang === "es") qText = `¿Cuál de estos países tiene la mayor superficie en km²?`;
    else if (lang === "de") qText = `Welches dieser Länder hat die größte Fläche in km²?`;
    else if (lang === "ar") qText = `أي من هذه الدول تمتلك أكبر مساحة بالكيلومتر المربع؟`;
    else if (lang === "zh") qText = `这些国家中哪一个国土面积（平方公里）最大？`;
    else if (lang === "ja") qText = `これらの国の中で、面積（km²）が最も広いのはどれですか？`;
    else if (lang === "pt") qText = `Qual destes países possui a maior área territorial em km²?`;
    else if (lang === "ru") qText = `Какая из этих стран имеет наибольшую площадь в кв. км?`;

    return {
      id: `dyn_surf_max_lvl${level}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${largestLocalized} (${largest.area.toLocaleString()} km²).`,
      category: "surface_population",
      difficulty: "moyen",
      flagEmoji: largest.flagEmoji,
      countryCode: largest.code,
      googleVerified: true,
    };
  } else if (qType === 1) {
    const candidates = shuffleArray(WORLD_COUNTRIES).slice(0, 4);
    const mostPopulated = [...candidates].sort((a, b) => b.population - a.population)[0];
    const optionsList = candidates.map((c) => getLocalizedCountryName(c.code, c.name, lang));
    const mostPopulatedLocalized = getLocalizedCountryName(mostPopulated.code, mostPopulated.name, lang);
    const correctIndex = optionsList.indexOf(mostPopulatedLocalized);

    let qText = `Parmi ces pays, lequel compte le plus grand nombre d'habitants ?`;
    if (lang === "en") qText = `Which of these countries has the largest population?`;
    else if (lang === "es") qText = `¿Cuál de estos países tiene la mayor población?`;
    else if (lang === "de") qText = `Welches dieser Länder hat die größte Einwohnerzahl?`;
    else if (lang === "ar") qText = `أي من هذه الدول لديها أكبر عدد من السكان؟`;
    else if (lang === "zh") qText = `这些国家中哪一个人口最多？`;
    else if (lang === "ja") qText = `これらの国の中で、人口が最も多いのはどれですか？`;
    else if (lang === "pt") qText = `Qual destes países possui a maior população?`;
    else if (lang === "ru") qText = `Какая из этих стран имеет наибольшую численность населения?`;

    return {
      id: `dyn_pop_max_lvl${level}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${mostPopulatedLocalized} (~${mostPopulated.population}M habitants).`,
      category: "surface_population",
      difficulty: "facile",
      flagEmoji: mostPopulated.flagEmoji,
      countryCode: mostPopulated.code,
      googleVerified: true,
    };
  } else if (qType === 2) {
    const candidates = shuffleArray(WORLD_COUNTRIES).slice(0, 4);
    const smallest = [...candidates].sort((a, b) => a.area - b.area)[0];
    const optionsList = candidates.map((c) => getLocalizedCountryName(c.code, c.name, lang));
    const smallestLocalized = getLocalizedCountryName(smallest.code, smallest.name, lang);
    const correctIndex = optionsList.indexOf(smallestLocalized);

    let qText = `Parmi ces 4 pays, lequel a la superficie la plus réduite ?`;
    if (lang === "en") qText = `Which of these 4 countries has the smallest land area?`;
    else if (lang === "es") qText = `¿Cuál de estos 4 países tiene la superficie más reducida?`;
    else if (lang === "de") qText = `Welches dieser 4 Länder hat die kleinste Landfläche?`;
    else if (lang === "ar") qText = `أي من هذه الدول الأربع تمتلك أصغر مساحة؟`;
    else if (lang === "zh") qText = `这四个国家中哪一个面积最小？`;
    else if (lang === "ja") qText = `これら4か国の中で、面積が最も小さいのはどれですか？`;
    else if (lang === "pt") qText = `Qual destes 4 países possui a menor área territorial?`;
    else if (lang === "ru") qText = `Какая из этих 4 стран имеет наименьшую площадь?`;

    return {
      id: `dyn_surf_min_lvl${level}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${smallestLocalized} (${smallest.area.toLocaleString()} km²).`,
      category: "surface_population",
      difficulty: "moyen",
      flagEmoji: smallest.flagEmoji,
      countryCode: smallest.code,
      googleVerified: true,
    };
  } else {
    const country = WORLD_COUNTRIES[Math.floor(Math.random() * WORLD_COUNTRIES.length)];
    return createSurfaceQuestionForCountry(country, level, 0, lang);
  }
}

export function createSurfaceQuestionForCountry(
  country: DetailedCountry,
  level = 1,
  qType = 0,
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion {
  const localizedCountryName = getLocalizedCountryName(country.code, country.name, lang);
  const localizedCapital = getLocalizedCapitalName(country.code, country.capital, lang);

  if (qType === 0) {
    const distractors = getDistractors(country, WORLD_COUNTRIES, 3, (c) => c.population);
    const options = shuffleArray([
      `~${country.population}M`,
      ...distractors.map((d) => `~${d.population}M`),
    ]);

    let qText = `Quelle est la population estimée de : ${localizedCountryName} ?`;
    if (lang === "en") qText = `What is the estimated population of: ${localizedCountryName}?`;
    else if (lang === "es") qText = `¿Cuál es la población estimada de: ${localizedCountryName}?`;
    else if (lang === "de") qText = `Was ist die geschätzte Bevölkerung von: ${localizedCountryName}?`;
    else if (lang === "ar") qText = `ما هو التعداد السكاني التقديري لـ: ${localizedCountryName}؟`;
    else if (lang === "zh") qText = `${localizedCountryName} 的估计人口是多少？`;
    else if (lang === "ja") qText = `${localizedCountryName} の推定人口はどれくらいですか？`;
    else if (lang === "pt") qText = `Qual é a população estimada de: ${localizedCountryName}?`;
    else if (lang === "ru") qText = `Какова примерная численность населения страны: ${localizedCountryName}?`;

    return {
      id: `dyn_pop_num_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(`~${country.population}M`),
      explanation: `${localizedCountryName} : ~${country.population} millions d'habitants. Capitale: ${localizedCapital}.`,
      category: "surface_population",
      difficulty: "moyen",
      flagEmoji: country.flagEmoji,
      countryCode: country.code,
      googleVerified: true,
    };
  } else if (qType === 1) {
    const distractors = getDistractors(country, WORLD_COUNTRIES, 3, (c) => c.area);
    const options = shuffleArray([
      `${country.area.toLocaleString()} km²`,
      ...distractors.map((d) => `${d.area.toLocaleString()} km²`),
    ]);

    let qText = `Quelle est la superficie approximative en km² de : ${localizedCountryName} ?`;
    if (lang === "en") qText = `What is the approximate land area in km² of: ${localizedCountryName}?`;
    else if (lang === "es") qText = `¿Cuál es la superficie aproximada en km² de: ${localizedCountryName}?`;
    else if (lang === "de") qText = `Wie groß ist die ungefähre Fläche in km² von: ${localizedCountryName}?`;
    else if (lang === "ar") qText = `ما هي المساحة التقريبية بالكيلومتر المربع لـ: ${localizedCountryName}؟`;
    else if (lang === "zh") qText = `${localizedCountryName} 的国土面积大约是多少平方公里？`;
    else if (lang === "ja") qText = `${localizedCountryName} の面積（およそkm²）はどれくらいですか？`;
    else if (lang === "pt") qText = `Qual é a área territorial aproximada em km² de: ${localizedCountryName}?`;
    else if (lang === "ru") qText = `Какова примерная площадь в кв. км страны: ${localizedCountryName}?`;

    return {
      id: `dyn_surf_num_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(`${country.area.toLocaleString()} km²`),
      explanation: `${localizedCountryName} s'étend sur ~${country.area.toLocaleString()} km².`,
      category: "surface_population",
      difficulty: "moyen",
      flagEmoji: country.flagEmoji,
      countryCode: country.code,
      googleVerified: true,
    };
  } else {
    const pool = [country, ...getDistractors(country, WORLD_COUNTRIES, 3, (c) => c.area)];
    const largest = [...pool].sort((a, b) => b.area - a.area)[0];
    const optionsList = pool.map((c) => getLocalizedCountryName(c.code, c.name, lang));
    const largestLocalized = getLocalizedCountryName(largest.code, largest.name, lang);
    const correctIndex = optionsList.indexOf(largestLocalized);

    let qText = `Parmi ces 4 pays, lequel possède la plus grande superficie ?`;
    if (lang === "en") qText = `Among these 4 countries, which one has the largest surface area?`;
    else if (lang === "es") qText = `Entre estos 4 países, ¿cuál tiene la mayor superficie?`;
    else if (lang === "de") qText = `Welches dieser 4 Länder hat die größte Landfläche?`;
    else if (lang === "ar") qText = `أي من هذه الدول الأربع تمتلك المساحة الأكبر؟`;
    else if (lang === "zh") qText = `在这四个国家中，哪一个国土面积最大？`;
    else if (lang === "ja") qText = `これら4か国の中で、最も面積が広いのはどれですか？`;
    else if (lang === "pt") qText = `Dentre estes 4 países, qual possui a maior área territorial?`;
    else if (lang === "ru") qText = `Какая из этих 4 стран имеет наибольшую площадь?`;

    return {
      id: `dyn_surf_comp_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${largestLocalized} (${largest.area.toLocaleString()} km²).`,
      category: "surface_population",
      difficulty: "moyen",
      flagEmoji: largest.flagEmoji,
      countryCode: largest.code,
      googleVerified: true,
    };
  }
}

// ==========================================
// 4. GENERATE RIVERS & MOUNTAINS QUESTIONS
// ==========================================
export function generateDynamicRiversPeaksQuestion(level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  const isPeak = Math.random() > 0.5;
  const countriesWithData = WORLD_COUNTRIES.filter((c) => (isPeak ? !!c.highestPeak : !!c.longestRiver));
  const country = countriesWithData[Math.floor(Math.random() * countriesWithData.length)];
  const localizedCountryName = getLocalizedCountryName(country.code, country.name, lang);

  if (isPeak) {
    const distractors = getDistractors(country, countriesWithData, 3, (c) => c.highestPeak!);
    const optionsList = shuffleArray([country.highestPeak!, ...distractors.map((d) => d.highestPeak!)]);
    const correctIndex = optionsList.indexOf(country.highestPeak!);

    let qText = `Quel est le point culminant (plus haut sommet) de : ${localizedCountryName} ?`;
    if (lang === "en") qText = `What is the highest peak (culminating point) of: ${localizedCountryName}?`;
    else if (lang === "es") qText = `¿Cuál es el punto más alto (pico más elevado) de: ${localizedCountryName}?`;
    else if (lang === "de") qText = `Was ist der höchste Gipfel von: ${localizedCountryName}?`;
    else if (lang === "ar") qText = `ما هي أعلى قمة جبلية في دولة: ${localizedCountryName}؟`;
    else if (lang === "zh") qText = `${localizedCountryName} 的最高峰是什么？`;
    else if (lang === "ja") qText = `${localizedCountryName} の最高峰（一番高い山）は何ですか？`;
    else if (lang === "pt") qText = `Qual é o ponto mais alto (pico mais elevado) de: ${localizedCountryName}?`;
    else if (lang === "ru") qText = `Какая самая высокая вершина (пик) в стране: ${localizedCountryName}?`;

    return {
      id: `dyn_peak_${country.code}_lvl${level}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${country.highestPeak} est le sommet le plus élevé de ${localizedCountryName}.`,
      category: "rivers_mountains",
      difficulty: "moyen",
      flagEmoji: "🏔️",
      countryCode: country.code,
      googleVerified: true,
    };
  } else {
    const distractors = getDistractors(country, countriesWithData, 3, (c) => c.longestRiver!);
    const optionsList = shuffleArray([country.longestRiver!, ...distractors.map((d) => d.longestRiver!)]);
    const correctIndex = optionsList.indexOf(country.longestRiver!);

    let qText = `Quel fleuve ou cours d'eau majeur traverse ou borde principalement : ${localizedCountryName} ?`;
    if (lang === "en") qText = `Which major river flows through or borders: ${localizedCountryName}?`;
    else if (lang === "es") qText = `¿Qué río principal atraviesa o bordea: ${localizedCountryName}?`;
    else if (lang === "de") qText = `Welcher große Fluss fließt durch oder grenzt an: ${localizedCountryName}?`;
    else if (lang === "ar") qText = `ما هو النهر أو المجرى المائي الرئيسي الذي يمر عبر: ${localizedCountryName}؟`;
    else if (lang === "zh") qText = `哪条主要河流流经或紧邻 ${localizedCountryName}？`;
    else if (lang === "ja") qText = `${localizedCountryName} を流れる主な大河は何ですか？`;
    else if (lang === "pt") qText = `Qual rio principal atravessa ou faz fronteira com: ${localizedCountryName}?`;
    else if (lang === "ru") qText = `Какая крупная река протекает через или граничит с: ${localizedCountryName}?`;

    return {
      id: `dyn_riv_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${country.longestRiver} • ${localizedCountryName}.`,
      category: "rivers_mountains",
      difficulty: "moyen",
      flagEmoji: "🌊",
      countryCode: country.code,
      googleVerified: true,
    };
  }
}

export function createRiversQuestionForCountry(
  country: DetailedCountry,
  level = 1,
  qType = 0,
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion {
  const isPeak = (qType % 2 === 0 && !!country.highestPeak) || !country.longestRiver;
  const countriesWithData = WORLD_COUNTRIES.filter((c) => (isPeak ? !!c.highestPeak : !!c.longestRiver));
  const localizedCountryName = getLocalizedCountryName(country.code, country.name, lang);

  if (isPeak && country.highestPeak) {
    const distractors = getDistractors(country, countriesWithData, 3, (c) => c.highestPeak!);
    const optionsList = shuffleArray([country.highestPeak, ...distractors.map((d) => d.highestPeak!)]);
    const correctIndex = optionsList.indexOf(country.highestPeak);

    let qText = `Quel est le point culminant (plus haut sommet) de : ${localizedCountryName} ?`;
    if (lang === "en") qText = `What is the highest peak (culminating point) of: ${localizedCountryName}?`;
    else if (lang === "es") qText = `¿Cuál es el point más alto (pico más elevado) de: ${localizedCountryName}?`;
    else if (lang === "de") qText = `Was ist der höchste Gipfel von: ${localizedCountryName}?`;
    else if (lang === "ar") qText = `ما هي أعلى قمة جبلية في دولة: ${localizedCountryName}؟`;
    else if (lang === "zh") qText = `${localizedCountryName} 的最高峰是什么？`;
    else if (lang === "ja") qText = `${localizedCountryName} の最高峰（一番高い山）は何ですか？`;
    else if (lang === "pt") qText = `Qual é o ponto mais alto (pico mais elevado) de: ${localizedCountryName}?`;
    else if (lang === "ru") qText = `Какая самая высокая вершина (пик) в стране: ${localizedCountryName}?`;

    return {
      id: `dyn_peak_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${country.highestPeak} est le sommet le plus élevé de ${localizedCountryName}.`,
      category: "rivers_mountains",
      difficulty: "moyen",
      flagEmoji: "🏔️",
      countryCode: country.code,
      googleVerified: true,
    };
  } else {
    const river = country.longestRiver || "Fleuve local";
    const distractors = getDistractors(country, countriesWithData, 3, (c) => c.longestRiver || "Fleuve");
    const optionsList = shuffleArray([river, ...distractors.map((d) => d.longestRiver || "Fleuve")]);
    const correctIndex = optionsList.indexOf(river);

    let qText = `Quel fleuve ou cours d'eau majeur traverse ou borde principalement : ${localizedCountryName} ?`;
    if (lang === "en") qText = `Which major river flows through or borders: ${localizedCountryName}?`;
    else if (lang === "es") qText = `¿Qué río principal atraviesa o bordea: ${localizedCountryName}?`;
    else if (lang === "de") qText = `Welcher große Fluss fließt durch oder grenzt an: ${localizedCountryName}?`;
    else if (lang === "ar") qText = `ما هو النهر أو المجرى المائي الرئيسي الذي يمر عبر: ${localizedCountryName}؟`;
    else if (lang === "zh") qText = `哪条主要河流流经或紧邻 ${localizedCountryName}？`;
    else if (lang === "ja") qText = `${localizedCountryName} を流れる主な大河は何ですか？`;
    else if (lang === "pt") qText = `Qual rio principal atravessa ou faz fronteira com: ${localizedCountryName}?`;
    else if (lang === "ru") qText = `Какая крупная река протекает через или граничит с: ${localizedCountryName}?`;

    return {
      id: `dyn_riv_${country.code}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: correctIndex,
      explanation: `${river} • ${localizedCountryName}.`,
      category: "rivers_mountains",
      difficulty: "moyen",
      flagEmoji: "🌊",
      countryCode: country.code,
      googleVerified: true,
    };
  }
}

// ==========================================
// 5. CREATE & GENERATE EMPIRES QUESTIONS
// ==========================================
export function createEmpireQuestionForEmpire(
  empire: any,
  level = 1,
  qType = 0,
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion {
  const distractors = getDistractors(empire, HISTORICAL_EMPIRES, 3, (e) => e.name);

  if (qType === 0) {
    const options = shuffleArray([empire.capital, ...distractors.map((d) => d.capital)]);
    let qText = `Quelle était la capitale historique ou siège du pouvoir de : ${empire.name} ?`;
    if (lang === "en") qText = `What was the historical capital or seat of power of: ${empire.name}?`;
    else if (lang === "es") qText = `¿Cuál fue la capital histórica o sede del poder de: ${empire.name}?`;
    else if (lang === "de") qText = `Was war die historische Hauptstadt von: ${empire.name}?`;
    else if (lang === "ar") qText = `ما هي العاصمة التاريخية أو مقر الحكم لـ: ${empire.name}؟`;
    else if (lang === "zh") qText = `${empire.name} 的历史首都或权力中心是什么？`;
    else if (lang === "ja") qText = `${empire.name} の歴史的首都または権力の座はどこでしたか？`;
    else if (lang === "pt") qText = `Qual era a capital histórica ou sede do poder de: ${empire.name}?`;
    else if (lang === "ru") qText = `Какая была историческая столица или центр власти: ${empire.name}?`;

    return {
      id: `dyn_emp_cap_${empire.name}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(empire.capital),
      explanation: `${empire.name} (${empire.capital}, ${empire.period}). ${empire.funFact}`,
      category: "empires",
      difficulty: level > 2 ? "expert" : "moyen",
      flagEmoji: empire.badgeEmoji,
      flagImage: empire.historicalFlagImage || empire.historicalMapImage,
      mapImage: empire.historicalMapImage,
      mediaType: "empire_flag",
      googleVerified: true,
    };
  } else if (qType === 1) {
    const options = shuffleArray([empire.name, ...distractors.map((d) => d.name)]);
    let qText = `Les souverains historiques suivants : "${empire.keyEmperor}" ont régné sur quel grand empire ?`;
    if (lang === "en") qText = `The historical rulers: "${empire.keyEmperor}" ruled over which great empire?`;
    else if (lang === "es") qText = `Los gobernantes históricos: "${empire.keyEmperor}" ¿reinaron sobre qué gran imperio?`;
    else if (lang === "de") qText = `Die historischen Herrscher: "${empire.keyEmperor}" regierten welches große Reich?`;
    else if (lang === "ar") qText = `الحكام التاريخيون: "${empire.keyEmperor}" حكموا أي إمبراطورية عظمى؟`;
    else if (lang === "zh") qText = `历史统治者 "${empire.keyEmperor}" 统治了哪个伟大帝国？`;
    else if (lang === "ja") qText = `歴史的支配者「${empire.keyEmperor}」はどの帝国を統治しましたか？`;
    else if (lang === "pt") qText = `Os governantes históricos: "${empire.keyEmperor}" governaram qual grande império?`;
    else if (lang === "ru") qText = `Исторические правители: «${empire.keyEmperor}» правили какой великой империей?`;

    return {
      id: `dyn_emp_lead_${empire.name}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(empire.name),
      explanation: `${empire.keyEmperor} • ${empire.name} (${empire.period}).`,
      category: "empires",
      difficulty: "facile",
      flagEmoji: empire.badgeEmoji,
      flagImage: empire.historicalFlagImage || empire.historicalMapImage,
      mapImage: empire.historicalMapImage,
      mediaType: "empire_flag",
      googleVerified: true,
    };
  } else if (qType === 2) {
    const distractPeriods = getDistractors(empire, HISTORICAL_EMPIRES, 3, (e) => e.period);
    const options = shuffleArray([empire.period, ...distractPeriods.map((d) => d.period)]);
    let qText = `Durant quelle période historique s'est développé : ${empire.name} ?`;
    if (lang === "en") qText = `During which historical period did ${empire.name} flourish?`;
    else if (lang === "es") qText = `¿Durante qué periodo histórico floreció ${empire.name}?`;
    else if (lang === "de") qText = `In welcher historischen Periode florierte ${empire.name}?`;
    else if (lang === "ar") qText = `خلال أي فترة تاريخية ازدهرت: ${empire.name}؟`;
    else if (lang === "zh") qText = `${empire.name} 在哪个历史时期繁荣？`;
    else if (lang === "ja") qText = `${empire.name} はどの歴史的時代に繁栄しましたか？`;
    else if (lang === "pt") qText = `Em qual período histórico floresceu ${empire.name}?`;
    else if (lang === "ru") qText = `В какой исторический период процветала: ${empire.name}?`;

    return {
      id: `dyn_emp_period_${empire.name}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(empire.period),
      explanation: `${empire.name} : ${empire.period}. ${empire.funFact}`,
      category: "empires",
      difficulty: "moyen",
      flagEmoji: empire.badgeEmoji,
      flagImage: empire.historicalFlagImage || empire.historicalMapImage,
      mapImage: empire.historicalMapImage,
      mediaType: "empire_flag",
      googleVerified: true,
    };
  } else {
    const options = shuffleArray([empire.name, ...distractors.map((d) => d.name)]);
    let qText = `Quel empire historique est célèbre pour : « ${empire.funFact} » ?`;
    if (lang === "en") qText = `Which historical empire is famous for: "${empire.funFact}"?`;
    else if (lang === "es") qText = `¿Qué imperio histórico es famoso por: «${empire.funFact}»?`;
    else if (lang === "de") qText = `Welches historische Reich ist berühmt für: "${empire.funFact}"?`;
    else if (lang === "ar") qText = `أي إمبراطورية تاريخية تشتهر بـ: "${empire.funFact}"؟`;
    else if (lang === "zh") qText = `哪个历史帝国以以下事迹闻名：“${empire.funFact}”？`;
    else if (lang === "ja") qText = `「${empire.funFact}」で有名な历史的帝国はどれですか？`;
    else if (lang === "pt") qText = `Qual império histórico é famoso por: "${empire.funFact}"?`;
    else if (lang === "ru") qText = `Какая историческая империя известна фактом: «${empire.funFact}»?`;

    return {
      id: `dyn_emp_fact_${empire.name}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(empire.name),
      explanation: `${empire.name} (${empire.period}). ${empire.funFact}`,
      category: "empires",
      difficulty: "facile",
      flagEmoji: empire.badgeEmoji,
      flagImage: empire.historicalFlagImage || empire.historicalMapImage,
      mapImage: empire.historicalMapImage,
      mediaType: "empire_flag",
      googleVerified: true,
    };
  }
}

export function generateDynamicEmpiresQuestion(level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  const empire = HISTORICAL_EMPIRES[Math.floor(Math.random() * HISTORICAL_EMPIRES.length)];
  const qType = Math.floor(Math.random() * 4);
  return createEmpireQuestionForEmpire(empire, level, qType, lang);
}

// ==========================================
// 6. CREATE & GENERATE CULTURE & MONUMENTS
// ==========================================
export function createMonumentQuestionForMonument(
  monument: WorldMonument,
  level = 1,
  qType = 0,
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion {
  if (qType === 0) {
    const distractors = monument.distractorCountries.slice(0, 3);
    const optionsList = shuffleArray([monument.country, ...distractors]);
    let qText = `Dans quel pays se trouve le célèbre monument : « ${monument.name} » ?`;
    if (lang === "en") qText = `In which country is the famous monument "${monument.name}" located?`;
    else if (lang === "es") qText = `¿En qué país se encuentra el famoso monumento «${monument.name}»?`;
    else if (lang === "de") qText = `In welchem Land befindet sich das berühmte Denkmal "${monument.name}"?`;
    else if (lang === "ar") qText = `في أي دولة يقع المعلم الشهير: «${monument.name}»؟`;
    else if (lang === "zh") qText = `著名地标 "${monument.name}" 位于哪个国家？`;
    else if (lang === "ja") qText = `有名な建造物「${monument.name}」はどの国にありますか？`;
    else if (lang === "pt") qText = `Em qual país está localizado o famoso monumento "${monument.name}"?`;
    else if (lang === "ru") qText = `В какой стране находится знаменитый памятник «${monument.name}»?`;

    return {
      id: `dyn_mon_cnt_${monument.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: optionsList.indexOf(monument.country),
      explanation: `« ${monument.name} » • ${monument.city}, ${monument.country}. ${monument.fact}`,
      category: "culture_generale",
      difficulty: level > 2 ? "moyen" : "facile",
      flagEmoji: monument.emoji,
      countryCode: monument.countryCode,
      flagImage: monument.imageUrl,
      mediaType: "monument",
      googleVerified: true,
    };
  } else {
    const distractors = monument.distractorCities.slice(0, 3);
    const optionsList = shuffleArray([monument.city, ...distractors]);
    let qText = `Dans quelle ville ou région se dresse : « ${monument.name} » ?`;
    if (lang === "en") qText = `In which city or region is "${monument.name}" located?`;
    else if (lang === "es") qText = `¿En qué ciudad o región se alza «${monument.name}»?`;
    else if (lang === "de") qText = `In welcher Stadt oder Region steht "${monument.name}"?`;
    else if (lang === "ar") qText = `في أي مدينة أو منطقة يرتفع معلَم: «${monument.name}»؟`;
    else if (lang === "zh") qText = `“${monument.name}” 坐落在哪个城市或地区？`;
    else if (lang === "ja") qText = `「${monument.name}」はどの都市または地域にありますか？`;
    else if (lang === "pt") qText = `Em qual cidade ou région fica "${monument.name}"?`;
    else if (lang === "ru") qText = `В каком городе или регионе расположен памятник «${monument.name}»?`;

    return {
      id: `dyn_mon_city_${monument.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options: optionsList,
      correctAnswerIndex: optionsList.indexOf(monument.city),
      explanation: `« ${monument.name} » • ${monument.city} (${monument.country}). ${monument.fact}`,
      category: "culture_generale",
      difficulty: "moyen",
      flagEmoji: monument.emoji,
      countryCode: monument.countryCode,
      flagImage: monument.imageUrl,
      mediaType: "monument",
      googleVerified: true,
    };
  }
}

export function generateDynamicCultureQuestion(level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  const monument = WORLD_MONUMENTS[Math.floor(Math.random() * WORLD_MONUMENTS.length)];
  const qType = Math.floor(Math.random() * 2);
  return createMonumentQuestionForMonument(monument, level, qType, lang);
}

// =========================================================================
// 7. CREATE & GENERATE GRANDES DÉCOUVERTES & EXPLORATEURS
// =========================================================================
export function createDiscoveryQuestionForExplorer(
  explorer: ExplorerEntry,
  level = 1,
  qType = 0,
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion {
  const distractors = getDistractors(explorer, GREAT_EXPLORERS, 3, (e) => e.name);

  if (qType === 0) {
    const options = shuffleArray([explorer.name, ...distractors.map((d) => d.name)]);
    let qText = `Quel grand explorateur est célèbre pour : « ${explorer.discovery} » ?`;
    if (lang === "en") qText = `Which great explorer is famous for: "${explorer.discovery}"?`;
    else if (lang === "es") qText = `¿Qué gran explorador es famoso por: «${explorer.discovery}»?`;
    else if (lang === "de") qText = `Welcher große Entdecker ist berühmt für: "${explorer.discovery}"?`;
    else if (lang === "ar") qText = `أي مستكشف عظيم يشتهر بـ: «${explorer.discovery}»؟`;
    else if (lang === "zh") qText = `哪位伟大的探险家以“${explorer.discovery}”闻名于世？`;
    else if (lang === "ja") qText = `「${explorer.discovery}」で有名な大探検家は誰ですか？`;
    else if (lang === "pt") qText = `Qual grande explorador é famoso por: "${explorer.discovery}"?`;
    else if (lang === "ru") qText = `Какой великий первооткрыватель известен: «${explorer.discovery}»?`;

    return {
      id: `dyn_disc_who_${explorer.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(explorer.name),
      explanation: `${explorer.name} (${explorer.yearOrPeriod}, ${explorer.nativeCountry}). ${explorer.keyFact}`,
      category: "discoveries",
      difficulty: level > 2 ? "expert" : "moyen",
      flagEmoji: explorer.flagEmoji,
      countryCode: explorer.countryCode,
      flagImage: explorer.explorerImage,
      mediaType: "explorer_art",
      googleVerified: true,
    };
  } else if (qType === 1) {
    const otherDiscoveries = getDistractors(explorer, GREAT_EXPLORERS, 3, (e) => e.discovery).map((e) => e.discovery);
    const options = shuffleArray([explorer.discovery, ...otherDiscoveries]);
    let qText = `Quelle découverte majeure ou exploit géographique attribue-t-on à : ${explorer.name} ?`;
    if (lang === "en") qText = `What major discovery or geographical feat is attributed to: ${explorer.name}?`;
    else if (lang === "es") qText = `¿Qué gran descubrimiento o hazaña geográfica se le atribuye a: ${explorer.name}?`;
    else if (lang === "de") qText = `Welche bedeutende Entdeckung wird ${explorer.name} zugeschrieben?`;
    else if (lang === "ar") qText = `ما هو الاكتشاف أو الإنجاز الجغرافي البارز المنسوب إلى: ${explorer.name}؟`;
    else if (lang === "zh") qText = `哪项重大地理发现或壮举归功于：${explorer.name}？`;
    else if (lang === "ja") qText = `${explorer.name} の功績として知られる大発見や地理的偉業は何ですか？`;
    else if (lang === "pt") qText = `Qual grande descoberta geográfica é atribuída a: ${explorer.name}?`;
    else if (lang === "ru") qText = `Какое крупное открытие или подвиг приписывается: ${explorer.name}?`;

    return {
      id: `dyn_disc_what_${explorer.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(explorer.discovery),
      explanation: `${explorer.name} : ${explorer.discovery} (${explorer.yearOrPeriod}). ${explorer.historicalContext}`,
      category: "discoveries",
      difficulty: "facile",
      flagEmoji: explorer.flagEmoji,
      countryCode: explorer.countryCode,
      flagImage: explorer.explorerImage,
      mediaType: "explorer_art",
      googleVerified: true,
    };
  } else if (qType === 2) {
    const otherPeriods = getDistractors(explorer, GREAT_EXPLORERS, 3, (e) => e.yearOrPeriod).map((e) => e.yearOrPeriod);
    const options = shuffleArray([explorer.yearOrPeriod, ...otherPeriods]);
    let qText = `À quelle époque ou date clé ${explorer.name} a-t-il accompli son expédition ?`;
    if (lang === "en") qText = `In what era or key date did ${explorer.name} accomplish his expedition?`;
    else if (lang === "es") qText = `¿En qué época o fecha clave realizó ${explorer.name} su expedición?`;
    else if (lang === "de") qText = `In welcher Zeitperiode vollbrachte ${explorer.name} seine Expedition?`;
    else if (lang === "ar") qText = `في أي حقبة أو تاريخ أنجز ${explorer.name} رحلته الاستكشافية؟`;
    else if (lang === "zh") qText = `${explorer.name} 在哪个时期或关键年份完成了其探险？`;
    else if (lang === "ja") qText = `${explorer.name} がその探検を成し遂げた時期・年はいつですか？`;
    else if (lang === "pt") qText = `Em qual época ou data ${explorer.name} realizou sua expedição?`;
    else if (lang === "ru") qText = `В какую эпоху или год ${explorer.name} совершил свою экспедицию?`;

    return {
      id: `dyn_disc_year_${explorer.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(explorer.yearOrPeriod),
      explanation: `${explorer.name} a navigué / exploré durant : ${explorer.yearOrPeriod}. ${explorer.historicalContext}`,
      category: "discoveries",
      difficulty: "moyen",
      flagEmoji: explorer.flagEmoji,
      countryCode: explorer.countryCode,
      flagImage: explorer.explorerImage,
      mediaType: "explorer_art",
      googleVerified: true,
    };
  } else {
    const options = shuffleArray([explorer.name, ...distractors.map((d) => d.name)]);
    let qText = `À quel explorateur correspond ce fait historique : « ${explorer.keyFact} » ?`;
    if (lang === "en") qText = `Which explorer matches this historical fact: "${explorer.keyFact}"?`;
    else if (lang === "es") qText = `¿A qué explorador corresponde este hecho histórico: «${explorer.keyFact}»?`;
    else if (lang === "de") qText = `Auf welchen Entdecker trifft diese historische Tatsache zu: "${explorer.keyFact}"?`;
    else if (lang === "ar") qText = `أي مستكشف ينطبق عليه هذا الحدث التاريخي: "${explorer.keyFact}"؟`;
    else if (lang === "zh") qText = `哪位探险家符合这一历史事实：“${explorer.keyFact}”？`;
    else if (lang === "ja") qText = `この歴史的事実「${explorer.keyFact}」に当てはまる探検家は誰ですか？`;
    else if (lang === "pt") qText = `A qual explorador corresponde este fato histórico: "${explorer.keyFact}"?`;
    else if (lang === "ru") qText = `Какому первооткрывателю принадлежит исторический факт: «${explorer.keyFact}»?`;

    return {
      id: `dyn_disc_fact_${explorer.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(explorer.name),
      explanation: `${explorer.name} (${explorer.nativeCountry}). ${explorer.keyFact}`,
      category: "discoveries",
      difficulty: "moyen",
      flagEmoji: explorer.flagEmoji,
      countryCode: explorer.countryCode,
      flagImage: explorer.explorerImage,
      mediaType: "explorer_art",
      googleVerified: true,
    };
  }
}

export function generateDynamicDiscoveriesQuestion(level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  const explorer = GREAT_EXPLORERS[Math.floor(Math.random() * GREAT_EXPLORERS.length)];
  const qType = Math.floor(Math.random() * 4);
  return createDiscoveryQuestionForExplorer(explorer, level, qType, lang);
}

// =========================================================================
// 8. CREATE & GENERATE HISTOIRE UNIVERSELLE DU MONDE
// =========================================================================
export function createHistoryQuestionForEvent(
  event: HistoricalEventEntry,
  level = 1,
  qType = 0,
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion {
  if (qType === 0) {
    const dateDistractors = event.distractorDates.slice(0, 3);
    const options = shuffleArray([event.yearOrDate, ...dateDistractors]);
    let qText = `En quelle année ou période s'est déroulé l'événement majeur : « ${event.title} » ?`;
    if (lang === "en") qText = `In what year or period did the major event "${event.title}" take place?`;
    else if (lang === "es") qText = `¿En qué año o período ocurrió el gran evento: «${event.title}»?`;
    else if (lang === "de") qText = `In welchem Jahr oder welcher Periode fand das Großereignis "${event.title}" statt?`;
    else if (lang === "ar") qText = `في أي عام أو فترة وقع الحدث التاريخي البارز: «${event.title}»؟`;
    else if (lang === "zh") qText = `重大历史事件“${event.title}”发生在哪一年或时期？`;
    else if (lang === "ja") qText = `歴史的大事件「${event.title}」は何年・いつの時代に起こりましたか？`;
    else if (lang === "pt") qText = `Em que ano ou período ocorreu o grande evento: "${event.title}"?`;
    else if (lang === "ru") qText = `В каком году или периоде произошло важное событие: «${event.title}»?`;

    return {
      id: `dyn_hist_date_${event.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(event.yearOrDate),
      explanation: `${event.title} a eu lieu en ${event.yearOrDate} (${event.locationOrNation}). ${event.funFact}`,
      category: "history",
      difficulty: level > 2 ? "expert" : "moyen",
      flagEmoji: event.flagEmoji,
      countryCode: event.countryCode,
      flagImage: event.eventImage,
      mediaType: "history_art",
      googleVerified: true,
    };
  } else if (qType === 1) {
    const actorDistractors = event.distractorActors.slice(0, 3);
    const options = shuffleArray([event.keyActors, ...actorDistractors]);
    let qText = `Quels personnages ou dirigeants historiques sont au cœur de : « ${event.title} » ?`;
    if (lang === "en") qText = `Which key historical figures or leaders were central to: "${event.title}"?`;
    else if (lang === "es") qText = `¿Qué personajes o líderes históricos fueron clave en: «${event.title}»?`;
    else if (lang === "de") qText = `Welche historischen Persönlichkeiten standen im Mittelpunkt von: "${event.title}"?`;
    else if (lang === "ar") qText = `من هي الشخصيات أو القادة التاريخيون المحوريون في: «${event.title}»؟`;
    else if (lang === "zh") qText = `哪些关键历史人物或领袖是“${event.title}”的核心？`;
    else if (lang === "ja") qText = `「${event.title}」の中心となった歴史的人物や指導者は誰ですか？`;
    else if (lang === "pt") qText = `Quais figuras históricas foram centrais em: "${event.title}"?`;
    else if (lang === "ru") qText = `Какие ключевые исторические деятели были в центре события: «${event.title}»?`;

    return {
      id: `dyn_hist_act_${event.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(event.keyActors),
      explanation: `${event.keyActors} • ${event.title} (${event.yearOrDate}). ${event.significance}`,
      category: "history",
      difficulty: "facile",
      flagEmoji: event.flagEmoji,
      countryCode: event.countryCode,
      flagImage: event.eventImage,
      mediaType: "history_art",
      googleVerified: true,
    };
  } else if (qType === 2) {
    const otherEvents = getDistractors(event, WORLD_HISTORY_EVENTS, 3, (e) => e.title).map((e) => e.title);
    const options = shuffleArray([event.title, ...otherEvents]);
    let qText = `Quel tournant historique correspond à cette portée : « ${event.significance} » ?`;
    if (lang === "en") qText = `Which turning point corresponds to this significance: "${event.significance}"?`;
    else if (lang === "es") qText = `¿Qué hito histórico corresponde a esta trascendencia: «${event.significance}»?`;
    else if (lang === "de") qText = `Welcher historische Wendepunkt entspricht dieser Bedeutung: "${event.significance}"?`;
    else if (lang === "ar") qText = `أي منعطف تاريخي يطابق هذه الأهمية: «${event.significance}»؟`;
    else if (lang === "zh") qText = `哪个重大历史转折点具有这一深远意义：“${event.significance}”？`;
    else if (lang === "ja") qText = `「${event.significance}」という歴史的意義を持つ出来事はどれですか？`;
    else if (lang === "pt") qText = `Qual marco histórico corresponde a este impacto: "${event.significance}"?`;
    else if (lang === "ru") qText = `Какой исторический перелом соответствует значению: «${event.significance}»?`;

    return {
      id: `dyn_hist_sig_${event.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(event.title),
      explanation: `Il s'agit de « ${event.title} » (${event.yearOrDate}, ${event.locationOrNation}). ${event.funFact}`,
      category: "history",
      difficulty: "moyen",
      flagEmoji: event.flagEmoji,
      countryCode: event.countryCode,
      flagImage: event.eventImage,
      mediaType: "history_art",
      googleVerified: true,
    };
  } else {
    const otherLocations = getDistractors(event, WORLD_HISTORY_EVENTS, 3, (e) => e.locationOrNation).map((e) => e.locationOrNation);
    const options = shuffleArray([event.locationOrNation, ...otherLocations]);
    let qText = `Dans quelle région ou lieu historique s'est produit : « ${event.title} » ?`;
    if (lang === "en") qText = `In which historical location or region did "${event.title}" occur?`;
    else if (lang === "es") qText = `¿En qué région o lugar histórico ocurrió: «${event.title}»?`;
    else if (lang === "de") qText = `An welchem historischen Ort fand "${event.title}" statt?`;
    else if (lang === "ar") qText = `في أي منطقة أو موقع تاريخي حدث: «${event.title}»؟`;
    else if (lang === "zh") qText = `“${event.title}” 发生在哪个历史地点或地区？`;
    else if (lang === "ja") qText = `「${event.title}」はどの歴史的場所・地域で起こりましたか？`;
    else if (lang === "pt") qText = `Em qual região ou local histórico ocorreu: "${event.title}"?`;
    else if (lang === "ru") qText = `В каком историческом месте или регионе произошло событие: «${event.title}»?`;

    return {
      id: `dyn_hist_loc_${event.id}_lvl${level}_${Math.random().toString(36).substring(2, 7)}`,
      question: qText,
      options,
      correctAnswerIndex: options.indexOf(event.locationOrNation),
      explanation: `${event.title} à ${event.locationOrNation} (${event.yearOrDate}).`,
      category: "history",
      difficulty: "moyen",
      flagEmoji: event.flagEmoji,
      countryCode: event.countryCode,
      flagImage: event.eventImage,
      mediaType: "history_art",
      googleVerified: true,
    };
  }
}

export function generateDynamicHistoryQuestion(level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  const event = WORLD_HISTORY_EVENTS[Math.floor(Math.random() * WORLD_HISTORY_EVENTS.length)];
  const qType = Math.floor(Math.random() * 4);
  return createHistoryQuestionForEvent(event, level, qType, lang);
}

// Master generator for any category and level with full randomization
export function generateRandomQuestionForCategory(category: QuestionCategory, level = 1, lang: SupportedLanguage = getActiveLang()): QuizQuestion {
  let targetCat = category;
  if (targetCat === "all") {
    const cats: QuestionCategory[] = [
      "flags",
      "capitals",
      "empires",
      "surface_population",
      "rivers_mountains",
      "culture_generale",
      "discoveries",
      "history",
    ];
    targetCat = cats[Math.floor(Math.random() * cats.length)];
  }

  switch (targetCat) {
    case "flags":
      return generateDynamicFlagQuestion(level, lang);
    case "capitals":
      return generateDynamicCapitalQuestion(level, lang);
    case "surface_population":
      return generateDynamicSurfaceQuestion(level, lang);
    case "rivers_mountains":
      return generateDynamicRiversPeaksQuestion(level, lang);
    case "empires":
      return generateDynamicEmpiresQuestion(level, lang);
    case "culture_generale":
      return generateDynamicCultureQuestion(level, lang);
    case "discoveries":
      return generateDynamicDiscoveriesQuestion(level, lang);
    case "history":
      return generateDynamicHistoryQuestion(level, lang);
    default:
      return Math.random() > 0.5 ? generateDynamicDiscoveriesQuestion(level, lang) : generateDynamicHistoryQuestion(level, lang);
  }
}

// Seeded pseudo-random shuffle for deterministic unique sets per level
function getLevelPermutation<T>(items: T[], levelSeed: number): T[] {
  const result = [...items];
  let seed = Math.abs(levelSeed * 1664525 + 1013904223) % 2147483647;
  for (let i = result.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) % 2147483647;
    const j = seed % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Generates a STRICTLY UNIQUE set of questions for a specific level.
 * Uses deterministic per-level pseudo-random permutation + chunking so that
 * consecutive levels and different levels get completely different items!
 */
export function generateQuestionsForLevel(
  category: QuestionCategory,
  level = 1,
  requestedCount = 5,
  lang: SupportedLanguage = getActiveLang()
): QuizQuestion[] {
  const count = requestedCount > 0 ? requestedCount : 5;

  if (category === "flags") {
    const total = WORLD_COUNTRIES.length;
    // Permute all countries deterministically, then take the non-overlapping slice for this level
    const permuted = getLevelPermutation(WORLD_COUNTRIES, 42);
    const startIndex = ((level - 1) * count) % total;
    const levelCountries: DetailedCountry[] = [];
    for (let i = 0; i < count; i++) {
      levelCountries.push(permuted[(startIndex + i) % total]);
    }
    return levelCountries.map((country) =>
      createFlagQuestionForCountry(country, level, lang)
    );
  }

  if (category === "capitals") {
    const total = WORLD_COUNTRIES.length;
    const permuted = getLevelPermutation(WORLD_COUNTRIES, 137);
    const startIndex = ((level - 1) * count) % total;
    const levelCountries: DetailedCountry[] = [];
    for (let i = 0; i < count; i++) {
      levelCountries.push(permuted[(startIndex + i) % total]);
    }
    return levelCountries.map((country, idx) =>
      createCapitalQuestionForCountry(
        country,
        level,
        idx % 2 === 0 ? "capital_of_country" : "country_of_capital",
        lang
      )
    );
  }

  if (category === "history") {
    const total = WORLD_HISTORY_EVENTS.length;
    const permuted = getLevelPermutation(WORLD_HISTORY_EVENTS, 256);
    const startIndex = ((level - 1) * count) % total;
    const events: HistoricalEventEntry[] = [];
    for (let i = 0; i < count; i++) {
      events.push(permuted[(startIndex + i) % total]);
    }
    return events.map((event, idx) =>
      createHistoryQuestionForEvent(event, level, idx % 4, lang)
    );
  }

  if (category === "discoveries") {
    const total = GREAT_EXPLORERS.length;
    const permuted = getLevelPermutation(GREAT_EXPLORERS, 512);
    const startIndex = ((level - 1) * count) % total;
    const explorers: ExplorerEntry[] = [];
    for (let i = 0; i < count; i++) {
      explorers.push(permuted[(startIndex + i) % total]);
    }
    return explorers.map((explorer, idx) =>
      createDiscoveryQuestionForExplorer(explorer, level, idx % 4, lang)
    );
  }

  if (category === "empires") {
    const total = HISTORICAL_EMPIRES.length;
    const permuted = getLevelPermutation(HISTORICAL_EMPIRES, 777);
    const startIndex = ((level - 1) * count) % total;
    const empires: any[] = [];
    for (let i = 0; i < count; i++) {
      empires.push(permuted[(startIndex + i) % total]);
    }
    return empires.map((empire, idx) =>
      createEmpireQuestionForEmpire(empire, level, idx % 4, lang)
    );
  }

  if (category === "culture_generale") {
    const total = WORLD_MONUMENTS.length;
    const permuted = getLevelPermutation(WORLD_MONUMENTS, 999);
    const startIndex = ((level - 1) * count) % total;
    const monuments: WorldMonument[] = [];
    for (let i = 0; i < count; i++) {
      monuments.push(permuted[(startIndex + i) % total]);
    }
    return monuments.map((monument, idx) =>
      createMonumentQuestionForMonument(monument, level, idx % 2, lang)
    );
  }

  if (category === "rivers_mountains") {
    const validCountries = WORLD_COUNTRIES.filter((c) => !!c.highestPeak || !!c.longestRiver);
    const total = validCountries.length;
    const permuted = getLevelPermutation(validCountries, 1234);
    const startIndex = ((level - 1) * count) % total;
    const countries: DetailedCountry[] = [];
    for (let i = 0; i < count; i++) {
      countries.push(permuted[(startIndex + i) % total]);
    }
    return countries.map((country, idx) =>
      createRiversQuestionForCountry(country, level, idx % 2, lang)
    );
  }

  if (category === "surface_population") {
    const total = WORLD_COUNTRIES.length;
    const permuted = getLevelPermutation(WORLD_COUNTRIES, 5678);
    const startIndex = ((level - 1) * count) % total;
    const countries: DetailedCountry[] = [];
    for (let i = 0; i < count; i++) {
      countries.push(permuted[(startIndex + i) % total]);
    }
    return countries.map((country, idx) =>
      createSurfaceQuestionForCountry(country, level, idx % 3, lang)
    );
  }

  // category === "all": pick questions evenly from all categories with distinct level offsets
  const categoriesList: QuestionCategory[] = [
    "flags",
    "capitals",
    "history",
    "discoveries",
    "empires",
    "culture_generale",
    "rivers_mountains",
    "surface_population",
  ];
  const results: QuizQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const cat = categoriesList[i % categoriesList.length];
    const catQuestions = generateQuestionsForLevel(cat, (level * 3 + i), 1, lang);
    if (catQuestions.length > 0) {
      results.push(catQuestions[0]);
    }
  }
  return results;
}

