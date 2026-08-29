import { SupportedLanguage } from "../utils/i18n";
import { WORLD_COUNTRIES } from "./allWorldCountries";

export interface CountryLocalization {
  en: string;
  es: string;
  de: string;
  ar: string;
  zh: string;
  ja: string;
  pt: string;
  ru: string;
  capitalEn?: string;
  capitalEs?: string;
  capitalDe?: string;
  capitalAr?: string;
  capitalZh?: string;
  capitalJa?: string;
  capitalPt?: string;
  capitalRu?: string;
}

export const COUNTRY_NAMES_I18N: Record<string, CountryLocalization> = {
  // Europe
  fr: { en: "France", es: "Francia", de: "Frankreich", ar: "فرنسا", zh: "法国", ja: "フランス", pt: "França", ru: "Франция", capitalEn: "Paris", capitalEs: "París", capitalDe: "Paris", capitalAr: "باريس", capitalZh: "巴黎", capitalJa: "パリ", capitalPt: "Paris", capitalRu: "Париж" },
  de: { en: "Germany", es: "Alemania", de: "Deutschland", ar: "ألمانيا", zh: "德国", ja: "ドイツ", pt: "Alemanha", ru: "Германия", capitalEn: "Berlin", capitalEs: "Berlín", capitalDe: "Berlin", capitalAr: "برلين", capitalZh: "柏林", capitalJa: "ベルリン", capitalPt: "Berlim", capitalRu: "Берлин" },
  it: { en: "Italy", es: "Italia", de: "Italien", ar: "إيطاليا", zh: "意大利", ja: "イタリア", pt: "Itália", ru: "Италия", capitalEn: "Rome", capitalEs: "Roma", capitalDe: "Rom", capitalAr: "روما", capitalZh: "罗马", capitalJa: "ローマ", capitalPt: "Roma", capitalRu: "Рим" },
  es: { en: "Spain", es: "España", de: "Spanien", ar: "إسبانيا", zh: "西班牙", ja: "スペイン", pt: "Espanha", ru: "Испания", capitalEn: "Madrid", capitalEs: "Madrid", capitalDe: "Madrid", capitalAr: "مدريد", capitalZh: "马德里", capitalJa: "マドリード", capitalPt: "Madri", capitalRu: "Мадрид" },
  gb: { en: "United Kingdom", es: "Reino Unido", de: "Vereinigtes Königreich", ar: "المملكة المتحدة", zh: "英国", ja: "イギリス", pt: "Reino Unido", ru: "Великобритания", capitalEn: "London", capitalEs: "Londres", capitalDe: "London", capitalAr: "لندن", capitalZh: "伦敦", capitalJa: "ロンドン", capitalPt: "Londres", capitalRu: "Лондон" },
  pt: { en: "Portugal", es: "Portugal", de: "Portugal", ar: "البرتغال", zh: "葡萄牙", ja: "ポルトガル", pt: "Portugal", ru: "Португалия", capitalEn: "Lisbon", capitalEs: "Lisboa", capitalDe: "Lissabon", capitalAr: "لشبونة", capitalZh: "里斯本", capitalJa: "リスボン", capitalPt: "Lisboa", capitalRu: "Лиссабон" },
  nl: { en: "Netherlands", es: "Países Bajos", de: "Niederlande", ar: "هولندا", zh: "荷兰", ja: "オランダ", pt: "Países Baixos", ru: "Нидерланды", capitalEn: "Amsterdam", capitalEs: "Ámsterdam", capitalDe: "Amsterdam", capitalAr: "أمستردام", capitalZh: "阿姆斯特丹", capitalJa: "アムステルダム", capitalPt: "Amsterdã", capitalRu: "Амстердам" },
  be: { en: "Belgium", es: "Bélgica", de: "Belgien", ar: "بلجيكا", zh: "比利时", ja: "ベルギー", pt: "Bélgica", ru: "Бельгия", capitalEn: "Brussels", capitalEs: "Bruselas", capitalDe: "Brüssel", capitalAr: "بروكسل", capitalZh: "布鲁塞尔", capitalJa: "ブリュッセル", capitalPt: "Bruxelas", capitalRu: "Брюссель" },
  ch: { en: "Switzerland", es: "Suiza", de: "Schweiz", ar: "سويسرا", zh: "瑞士", ja: "スイス", pt: "Suíça", ru: "Швейцария", capitalEn: "Bern", capitalEs: "Berna", capitalDe: "Bern", capitalAr: "برن", capitalZh: "伯尔尼", capitalJa: "ベルン", capitalPt: "Berna", capitalRu: "Берн" },
  at: { en: "Austria", es: "Austria", de: "Österreich", ar: "النمسا", zh: "奥地利", ja: "オーストリア", pt: "Áustria", ru: "Австрия", capitalEn: "Vienna", capitalEs: "Viena", capitalDe: "Wien", capitalAr: "فيينا", capitalZh: "维也纳", capitalJa: "ウィーン", capitalPt: "Viena", capitalRu: "Вена" },
  se: { en: "Sweden", es: "Suecia", de: "Schweden", ar: "السويد", zh: "瑞典", ja: "スウェーデン", pt: "Suécia", ru: "Швеция", capitalEn: "Stockholm", capitalEs: "Estocolmo", capitalDe: "Stockholm", capitalAr: "ستوكهولم", capitalZh: "斯德哥尔摩", capitalJa: "ストックホルム", capitalPt: "Estocolmo", capitalRu: "Стокгольм" },
  no: { en: "Norway", es: "Noruega", de: "Norwegen", ar: "النرويج", zh: "挪威", ja: "ノルウェー", pt: "Noruega", ru: "Норвегия", capitalEn: "Oslo", capitalEs: "Oslo", capitalDe: "Oslo", capitalAr: "أوسلو", capitalZh: "奥斯陆", capitalJa: "オスロ", capitalPt: "Oslo", capitalRu: "Осло" },
  fi: { en: "Finland", es: "Finlandia", de: "Finnland", ar: "فنلندا", zh: "芬兰", ja: "フィンランド", pt: "Finlândia", ru: "Финляндия", capitalEn: "Helsinki", capitalEs: "Helsinki", capitalDe: "Helsinki", capitalAr: "هلسنكي", capitalZh: "赫尔辛基", capitalJa: "ヘルシンキ", capitalPt: "Helsinque", capitalRu: "Хельсинки" },
  dk: { en: "Denmark", es: "Dinamarca", de: "Dänemark", ar: "الدنمارك", zh: "丹麦", ja: "デンマーク", pt: "Dinamarca", ru: "Дания", capitalEn: "Copenhagen", capitalEs: "Copenhague", capitalDe: "Kopenhagen", capitalAr: "كوبنهاغن", capitalZh: "哥本哈根", capitalJa: "コペンハーゲン", capitalPt: "Copenhague", capitalRu: "Копенгаген" },
  is: { en: "Iceland", es: "Islandia", de: "Island", ar: "آيسلندا", zh: "冰岛", ja: "アイスランド", pt: "Islândia", ru: "Исландия", capitalEn: "Reykjavik", capitalEs: "Reikiavik", capitalDe: "Reykjavik", capitalAr: "ريكيافيك", capitalZh: "雷克雅未克", capitalJa: "レイキャビク", capitalPt: "Reykjavik", capitalRu: "Рейкьявик" },
  ie: { en: "Ireland", es: "Irlanda", de: "Irland", ar: "أيرلندا", zh: "爱尔兰", ja: "アイルランド", pt: "Irlanda", ru: "Ирландия", capitalEn: "Dublin", capitalEs: "Dublín", capitalDe: "Dublin", capitalAr: "دبلن", capitalZh: "都柏林", capitalJa: "ダブリン", capitalPt: "Dublin", capitalRu: "Дублин" },
  pl: { en: "Poland", es: "Polonia", de: "Polen", ar: "بولندا", zh: "波兰", ja: "ポーランド", pt: "Polônia", ru: "Польша", capitalEn: "Warsaw", capitalEs: "Varsovia", capitalDe: "Warschau", capitalAr: "وارسو", capitalZh: "华沙", capitalJa: "ワルシャワ", capitalPt: "Varsóvia", capitalRu: "Варшава" },
  gr: { en: "Greece", es: "Grecia", de: "Griechenland", ar: "اليونان", zh: "希腊", ja: "ギリシャ", pt: "Grécia", ru: "Греция", capitalEn: "Athens", capitalEs: "Atenas", capitalDe: "Athen", capitalAr: "أثينا", capitalZh: "雅典", capitalJa: "アテネ", capitalPt: "Atenas", capitalRu: "Афины" },
  cz: { en: "Czechia", es: "Chequia", de: "Tschechien", ar: "التشيك", zh: "捷克", ja: "チェコ", pt: "Tchéquia", ru: "Чехия", capitalEn: "Prague", capitalEs: "Praga", capitalDe: "Prag", capitalAr: "براغ", capitalZh: "布拉格", capitalJa: "プラハ", capitalPt: "Praga", capitalRu: "Прага" },
  hu: { en: "Hungary", es: "Hungría", de: "Ungarn", ar: "المجر", zh: "匈牙利", ja: "ハンガリー", pt: "Hungria", ru: "Венгрия", capitalEn: "Budapest", capitalEs: "Budapest", capitalDe: "Budapest", capitalAr: "بودابست", capitalZh: "布达佩斯", capitalJa: "ブダペスト", capitalPt: "Budapeste", capitalRu: "Будапешт" },
  ro: { en: "Romania", es: "Rumania", de: "Rumänien", ar: "رومانيا", zh: "罗马尼亚", ja: "ルーマニア", pt: "Romênia", ru: "Румыния", capitalEn: "Bucharest", capitalEs: "Bucarest", capitalDe: "Bukarest", capitalAr: "بوخارست", capitalZh: "布加勒斯特", capitalJa: "ブカレスト", capitalPt: "Bucareste", capitalRu: "Бухарест" },
  ua: { en: "Ukraine", es: "Ucrania", de: "Ukraine", ar: "أوكرانيا", zh: "乌克兰", ja: "ウクライナ", pt: "Ucrânia", ru: "Украина", capitalEn: "Kyiv", capitalEs: "Kiev", capitalDe: "Kiew", capitalAr: "كييف", capitalZh: "基辅", capitalJa: "キーウ", capitalPt: "Kiev", capitalRu: "Киев" },
  hr: { en: "Croatia", es: "Croacia", de: "Kroatien", ar: "كرواتيا", zh: "克罗地亚", ja: "クロアチア", pt: "Croácia", ru: "Хорватия", capitalEn: "Zagreb", capitalEs: "Zagreb", capitalDe: "Zagreb", capitalAr: "زغرب", capitalZh: "萨格勒布", capitalJa: "ザグレブ", capitalPt: "Zagreb", capitalRu: "Загреб" },
  bg: { en: "Bulgaria", es: "Bulgaria", de: "Bulgarien", ar: "بلغاريا", zh: "保加利亚", ja: "ブルガリア", pt: "Bulgária", ru: "Болгария", capitalEn: "Sofia", capitalEs: "Sofía", capitalDe: "Sofia", capitalAr: "صوفيا", capitalZh: "索非亚", capitalJa: "ソフィア", capitalPt: "Sófia", capitalRu: "София" },
  rs: { en: "Serbia", es: "Serbia", de: "Serbien", ar: "صربيا", zh: "塞尔维亚", ja: "セルビア", pt: "Sérvia", ru: "Сербия", capitalEn: "Belgrade", capitalEs: "Belgrado", capitalDe: "Belgrad", capitalAr: "بلغراد", capitalZh: "贝尔格莱德", capitalJa: "ベオグラード", capitalPt: "Belgrado", capitalRu: "Белград" },
  sk: { en: "Slovakia", es: "Eslovaquia", de: "Slowakei", ar: "سلوفاكيا", zh: "斯洛伐克", ja: "スロバキア", pt: "Eslováquia", ru: "Словакия", capitalEn: "Bratislava", capitalEs: "Bratislava", capitalDe: "Bratislava", capitalAr: "براتيسلافا", capitalZh: "布拉迪斯拉发", capitalJa: "ブラチスラヴァ", capitalPt: "Bratislava", capitalRu: "Братислава" },
  si: { en: "Slovenia", es: "Eslovenia", de: "Slowenien", ar: "سلوفينيا", zh: "斯洛文尼亚", ja: "スロベニア", pt: "Eslovênia", ru: "Словения", capitalEn: "Ljubljana", capitalEs: "Liubliana", capitalDe: "Ljubljana", capitalAr: "ليوبليانا", capitalZh: "卢布尔雅那", capitalJa: "リュブリャナ", capitalPt: "Liubliana", capitalRu: "Любляна" },
  ba: { en: "Bosnia and Herzegovina", es: "Bosnia y Herzegovina", de: "Bosnien und Herzegowina", ar: "البوسنة والهرسك", zh: "波斯尼亚和黑塞哥维那", ja: "ボスニア・ヘルツェゴビナ", pt: "Bósnia e Herzegovina", ru: "Босния и Герцеговина" },
  al: { en: "Albania", es: "Albania", de: "Albanien", ar: "ألبانيا", zh: "阿尔巴尼亚", ja: "アルバニア", pt: "Albânia", ru: "Албания" },
  mk: { en: "North Macedonia", es: "Macedonia del Norte", de: "Nordmazedonien", ar: "مقدونيا الشمالية", zh: "北马其顿", ja: "北マケドニア", pt: "Macedônia do Norte", ru: "Северная Македония" },
  me: { en: "Montenegro", es: "Montenegro", de: "Montenegro", ar: "الجبل الأسود", zh: "黑山", ja: "モンテネグロ", pt: "Montenegro", ru: "Черногория" },
  xk: { en: "Kosovo", es: "Kosovo", de: "Kosovo", ar: "كوسوفو", zh: "科索沃", ja: "コソボ", pt: "Kosovo", ru: "Косово" },
  ee: { en: "Estonia", es: "Estonia", de: "Estland", ar: "إستونيا", zh: "爱沙尼亚", ja: "エストニア", pt: "Estônia", ru: "Эстония" },
  lv: { en: "Latvia", es: "Letonia", de: "Lettland", ar: "لاتفيا", zh: "拉脱维亚", ja: "ラトビア", pt: "Letônia", ru: "Латвия" },
  lt: { en: "Lithuania", es: "Lituania", de: "Litauen", ar: "ليتوانيا", zh: "立陶宛", ja: "リトアニア", pt: "Lituânia", ru: "Литва" },
  by: { en: "Belarus", es: "Bielorrusia", de: "Belarus", ar: "بيلاروسيا", zh: "白俄罗斯", ja: "ベラルーシ", pt: "Bielorrússia", ru: "Беларусь" },
  md: { en: "Moldova", es: "Moldavia", de: "Moldau", ar: "مولدوفا", zh: "摩尔多瓦", ja: "モルドバ", pt: "Moldávia", ru: "Молдова" },
  lu: { en: "Luxembourg", es: "Luxemburgo", de: "Luxemburg", ar: "لوكسمبورغ", zh: "卢森堡", ja: "ルクセンブルク", pt: "Luxemburgo", ru: "Люксембург" },
  mt: { en: "Malta", es: "Malta", de: "Malta", ar: "مالطا", zh: "马耳他", ja: "マルタ", pt: "Malta", ru: "Мальта" },
  ad: { en: "Andorra", es: "Andorra", de: "Andorra", ar: "أندورا", zh: "安道尔", ja: "アンドラ", pt: "Andorra", ru: "Андорра" },
  li: { en: "Liechtenstein", es: "Liechtenstein", de: "Liechtenstein", ar: "ليختنشتاين", zh: "列支敦士登", ja: "リヒテンシュタイン", pt: "Liechtenstein", ru: "Лихтенштейн" },
  mc: { en: "Monaco", es: "Mónaco", de: "Monaco", ar: "موناكو", zh: "摩纳哥", ja: "モナコ", pt: "Mônaco", ru: "Монако" },
  sm: { en: "San Marino", es: "San Marino", de: "San Marino", ar: "سان مارينو", zh: "圣马力诺", ja: "サンマリノ", pt: "San Marino", ru: "Сан-Марино" },
  va: { en: "Vatican City", es: "Ciudad del Vaticano", de: "Vatikanstadt", ar: "الفاتيكان", zh: "梵蒂冈", ja: "バチカン市国", pt: "Vaticano", ru: "Ватикан" },
  tr: { en: "Turkey", es: "Turquía", de: "Türkei", ar: "تركيا", zh: "土耳其", ja: "トルコ", pt: "Turquia", ru: "Турция", capitalEn: "Ankara", capitalEs: "Ankara", capitalDe: "Ankara", capitalAr: "أنقرة", capitalZh: "安卡拉", capitalJa: "アンカラ", capitalPt: "Ancara", capitalRu: "Анкара" },
  cy: { en: "Cyprus", es: "Chipre", de: "Zypern", ar: "قبرص", zh: "塞浦路斯", ja: "キプロス", pt: "Chipre", ru: "Кипр" },

  // Asia
  cn: { en: "China", es: "China", de: "China", ar: "الصين", zh: "中国", ja: "中国", pt: "China", ru: "Китай", capitalEn: "Beijing", capitalEs: "Pekín", capitalDe: "Peking", capitalAr: "بكين", capitalZh: "北京", capitalJa: "北京", capitalPt: "Pequim", capitalRu: "Пекин" },
  jp: { en: "Japan", es: "Japón", de: "Japan", ar: "اليابان", zh: "日本", ja: "日本", pt: "Japão", ru: "Япония", capitalEn: "Tokyo", capitalEs: "Tokio", capitalDe: "Tokio", capitalAr: "طوكيو", capitalZh: "东京", capitalJa: "東京", capitalPt: "Tóquio", capitalRu: "Токио" },
  in: { en: "India", es: "India", de: "Indien", ar: "الهند", zh: "印度", ja: "インド", pt: "Índia", ru: "Индия", capitalEn: "New Delhi", capitalEs: "Nueva Delhi", capitalDe: "Neu-Delhi", capitalAr: "نيودلهي", capitalZh: "新德里", capitalJa: "ニューデリー", capitalPt: "Nova Délhi", capitalRu: "Нью-Дели" },
  kr: { en: "South Korea", es: "Corea del Sur", de: "Südkorea", ar: "كوريا الجنوبية", zh: "韩国", ja: "韓国", pt: "Coreia do Sul", ru: "Южная Корея", capitalEn: "Seoul", capitalEs: "Seúl", capitalDe: "Seoul", capitalAr: "سول", capitalZh: "首尔", capitalJa: "ソウル", capitalPt: "Seul", capitalRu: "Сеул" },
  kp: { en: "North Korea", es: "Corea del Norte", de: "Nordkorea", ar: "كوريا الشمالية", zh: "朝鲜", ja: "北朝鮮", pt: "Coreia do Norte", ru: "Северная Корея", capitalEn: "Pyongyang", capitalEs: "Pionyang", capitalDe: "Pjöngjang", capitalAr: "بيونغيانغ", capitalZh: "平壤", capitalJa: "平壌", capitalPt: "Pyongyang", capitalRu: "Пхеньян" },
  id: { en: "Indonesia", es: "Indonesia", de: "Indonesien", ar: "إندونيسيا", zh: "印度尼西亚", ja: "インドネシア", pt: "Indonésia", ru: "Индонезия", capitalEn: "Jakarta", capitalEs: "Yakarta", capitalDe: "Jakarta", capitalAr: "جاكرتا", capitalZh: "雅加达", capitalJa: "ジャカルタ", capitalPt: "Jacarta", capitalRu: "Джакарта" },
  sa: { en: "Saudi Arabia", es: "Arabia Saudita", de: "Saudi-Arabien", ar: "المملكة العربية السعودية", zh: "沙特阿拉伯", ja: "サウジアラビア", pt: "Arábia Saudita", ru: "Саудовская Аравия", capitalEn: "Riyadh", capitalEs: "Riad", capitalDe: "Riad", capitalAr: "الرياض", capitalZh: "利雅得", capitalJa: "リヤド", capitalPt: "Riade", capitalRu: "Эр-Рияд" },
  ae: { en: "United Arab Emirates", es: "Emiratos Árabes Unidos", de: "Vereinigte Arabische Emirate", ar: "الإمارات العربية المتحدة", zh: "阿联酋", ja: "アラブ首長国連邦", pt: "Emirados Árabes Unidos", ru: "ОАЭ", capitalEn: "Abu Dhabi", capitalEs: "Abu Dabi", capitalDe: "Abu Dhabi", capitalAr: "أبوظبي", capitalZh: "阿布扎比", capitalJa: "アブダビ", capitalPt: "Abu Dhabi", capitalRu: "Абу-Даби" },
  th: { en: "Thailand", es: "Tailandia", de: "Thailand", ar: "تايلاند", zh: "泰国", ja: "タイ", pt: "Tailândia", ru: "Таиланд", capitalEn: "Bangkok", capitalEs: "Bangkok", capitalDe: "Bangkok", capitalAr: "بانكوك", capitalZh: "曼谷", capitalJa: "バンコク", capitalPt: "Bangcoc", capitalRu: "Бангкок" },
  vn: { en: "Vietnam", es: "Vietnam", de: "Vietnam", ar: "فيتنام", zh: "越南", ja: "ベトナム", pt: "Vietnã", ru: "Вьетнам", capitalEn: "Hanoi", capitalEs: "Hanói", capitalDe: "Hanoi", capitalAr: "هانوي", capitalZh: "河内", capitalJa: "ハノイ", capitalPt: "Hanói", capitalRu: "Ханой" },
  ph: { en: "Philippines", es: "Filipinas", de: "Philippinen", ar: "الفلبين", zh: "菲律宾", ja: "フィリピン", pt: "Filipinas", ru: "Филиппины", capitalEn: "Manila", capitalEs: "Manila", capitalDe: "Manila", capitalAr: "مانيلا", capitalZh: "马尼拉", capitalJa: "マニラ", capitalPt: "Manila", capitalRu: "Манила" },
  my: { en: "Malaysia", es: "Malasia", de: "Malaysia", ar: "ماليزيا", zh: "马来西亚", ja: "マレーシア", pt: "Malásia", ru: "Малайзия", capitalEn: "Kuala Lumpur", capitalEs: "Kuala Lumpur", capitalDe: "Kuala Lumpur", capitalAr: "كوالالمبور", capitalZh: "吉隆坡", capitalJa: "クアラルンプール", capitalPt: "Kuala Lumpur", capitalRu: "Куала-Лумпур" },
  sg: { en: "Singapore", es: "Singapur", de: "Singapur", ar: "سنغافورة", zh: "新加坡", ja: "シンガポール", pt: "Singapura", ru: "Сингапур" },
  pk: { en: "Pakistan", es: "Pakistán", de: "Pakistan", ar: "باكستان", zh: "巴基斯坦", ja: "パキスタン", pt: "Paquistão", ru: "Пакистан", capitalEn: "Islamabad", capitalEs: "Islamabad", capitalDe: "Islamabad", capitalAr: "إسلام آباد", capitalZh: "伊斯兰堡", capitalJa: "イスラマバード", capitalPt: "Islamabad", capitalRu: "Исламабад" },
  bd: { en: "Bangladesh", es: "Bangladés", de: "Bangladesch", ar: "بنغلاديش", zh: "孟加拉国", ja: "バングラデシュ", pt: "Bangladesh", ru: "Бангладеш", capitalEn: "Dhaka", capitalEs: "Daca", capitalDe: "Dhaka", capitalAr: "دكا", capitalZh: "达卡", capitalJa: "ダッカ", capitalPt: "Daca", capitalRu: "Дакка" },
  ir: { en: "Iran", es: "Irán", de: "Iran", ar: "إيران", zh: "伊朗", ja: "イラン", pt: "Irã", ru: "Иран", capitalEn: "Tehran", capitalEs: "Teherán", capitalDe: "Teheran", capitalAr: "طهران", capitalZh: "德黑兰", capitalJa: "テヘラン", capitalPt: "Teerã", capitalRu: "Тегеран" },
  iq: { en: "Iraq", es: "Irak", de: "Irak", ar: "العراق", zh: "伊拉克", ja: "イラク", pt: "Iraque", ru: "Ирак", capitalEn: "Baghdad", capitalEs: "Bagdad", capitalDe: "Bagdad", capitalAr: "بغداد", capitalZh: "巴格达", capitalJa: "バグダッド", capitalPt: "Bagdá", capitalRu: "Багдад" },
  il: { en: "Israel", es: "Israel", de: "Israel", ar: "إسرائيل", zh: "以色列", ja: "イスラエル", pt: "Israel", ru: "Израиль", capitalEn: "Jerusalem", capitalEs: "Jerusalén", capitalDe: "Jerusalem", capitalAr: "القدس", capitalZh: "耶路撒冷", capitalJa: "エルサレム", capitalPt: "Jerusalém", capitalRu: "Иерусалим" },
  ru: { en: "Russia", es: "Rusia", de: "Russland", ar: "روسيا", zh: "俄罗斯", ja: "ロシア", pt: "Rússia", ru: "Россия", capitalEn: "Moscow", capitalEs: "Moscú", capitalDe: "Moskau", capitalAr: "موسكو", capitalZh: "莫斯科", capitalJa: "モスクワ", capitalPt: "Moscou", capitalRu: "Москва" },

  // Americas
  us: { en: "United States", es: "Estados Unidos", de: "Vereinigte Staaten", ar: "الولايات المتحدة", zh: "美国", ja: "アメリカ", pt: "Estados Unidos", ru: "США", capitalEn: "Washington, D.C.", capitalEs: "Washington D.C.", capitalDe: "Washington, D.C.", capitalAr: "واشنطن العاصمة", capitalZh: "华盛顿特区", capitalJa: "ワシントンD.C.", capitalPt: "Washington, D.C.", capitalRu: "Вашингтон" },
  ca: { en: "Canada", es: "Canadá", de: "Kanada", ar: "كندا", zh: "加拿大", ja: "カナダ", pt: "Canadá", ru: "Канада", capitalEn: "Ottawa", capitalEs: "Ottawa", capitalDe: "Ottawa", capitalAr: "أوتاوا", capitalZh: "渥太华", capitalJa: "オタワ", capitalPt: "Ottawa", capitalRu: "Оттава" },
  mx: { en: "Mexico", es: "México", de: "Mexiko", ar: "المكسيك", zh: "墨西哥", ja: "メキシコ", pt: "México", ru: "Мексика", capitalEn: "Mexico City", capitalEs: "Ciudad de México", capitalDe: "Mexiko-Stadt", capitalAr: "مدينة مكسيكو", capitalZh: "墨西哥城", capitalJa: "メキシコシティ", capitalPt: "Cidade do México", capitalRu: "Мехико" },
  br: { en: "Brazil", es: "Brasil", de: "Brasilien", ar: "البرازيل", zh: "巴西", ja: "ブラジル", pt: "Brasil", ru: "Бразилия", capitalEn: "Brasília", capitalEs: "Brasilia", capitalDe: "Brasília", capitalAr: "برازيليا", capitalZh: "巴西利亚", capitalJa: "ブラジリア", capitalPt: "Brasília", capitalRu: "Бразилиа" },
  ar: { en: "Argentina", es: "Argentina", de: "Argentinien", ar: "الأرجنتين", zh: "阿根廷", ja: "アルゼンチン", pt: "Argentina", ru: "Аргентина", capitalEn: "Buenos Aires", capitalEs: "Buenos Aires", capitalDe: "Buenos Aires", capitalAr: "بوينس آيرس", capitalZh: "布宜诺斯艾利斯", capitalJa: "ブエノスアイレス", capitalPt: "Buenos Aires", capitalRu: "Буэнос-Айрес" },
  co: { en: "Colombia", es: "Colombia", de: "Kolumbien", ar: "كولومبيا", zh: "哥伦比亚", ja: "コロンビア", pt: "Colômbia", ru: "Колумбия", capitalEn: "Bogotá", capitalEs: "Bogotá", capitalDe: "Bogotá", capitalAr: "بوغوتا", capitalZh: "波哥大", capitalJa: "ボゴタ", capitalPt: "Bogotá", capitalRu: "Богота" },
  cl: { en: "Chile", es: "Chile", de: "Chile", ar: "تشيلي", zh: "智利", ja: "チリ", pt: "Chile", ru: "Чили", capitalEn: "Santiago", capitalEs: "Santiago", capitalDe: "Santiago", capitalAr: "سانتياغو", capitalZh: "圣地亚哥", capitalJa: "サンティアゴ", capitalPt: "Santiago", capitalRu: "Сантьяго" },
  pe: { en: "Peru", es: "Perú", de: "Peru", ar: "بيرو", zh: "秘鲁", ja: "ペルー", pt: "Peru", ru: "Перу", capitalEn: "Lima", capitalEs: "Lima", capitalDe: "Lima", capitalAr: "ليما", capitalZh: "利马", capitalJa: "リマ", capitalPt: "Lima", capitalRu: "Лима" },
  ve: { en: "Venezuela", es: "Venezuela", de: "Venezuela", ar: "فنزويلا", zh: "委内瑞拉", ja: "ベネズエラ", pt: "Venezuela", ru: "Venezuela", capitalEn: "Caracas", capitalEs: "Caracas", capitalDe: "Caracas", capitalAr: "كاراكاس", capitalZh: "加拉加斯", capitalJa: "カラカス", capitalPt: "Caracas", capitalRu: "Каракас" },
  ec: { en: "Ecuador", es: "Ecuador", de: "Ecuador", ar: "الإكوادور", zh: "厄瓜多尔", ja: "エクアドル", pt: "Equador", ru: "Эквадор", capitalEn: "Quito", capitalEs: "Quito", capitalDe: "Quito", capitalAr: "كيتو", capitalZh: "基多", capitalJa: "キト", capitalPt: "Quito", capitalRu: "Кито" },
  cu: { en: "Cuba", es: "Cuba", de: "Kuba", ar: "كوبا", zh: "古巴", ja: "キューバ", pt: "Cuba", ru: "Куба", capitalEn: "Havana", capitalEs: "La Habana", capitalDe: "Havanna", capitalAr: "هافانا", capitalZh: "哈瓦那", capitalJa: "ハバナ", capitalPt: "Havana", capitalRu: "Гавана" },

  // Africa
  eg: { en: "Egypt", es: "Egipto", de: "Ägypten", ar: "مصر", zh: "埃及", ja: "エジプト", pt: "Egito", ru: "Египет", capitalEn: "Cairo", capitalEs: "El Cairo", capitalDe: "Kairo", capitalAr: "القاهرة", capitalZh: "开罗", capitalJa: "カイロ", capitalPt: "Cairo", capitalRu: "Каир" },
  za: { en: "South Africa", es: "Sudáfrica", de: "Südafrika", ar: "جنوب أفريقيا", zh: "南非", ja: "南アフリカ", pt: "África do Sul", ru: "ЮАР", capitalEn: "Pretoria", capitalEs: "Pretoria", capitalDe: "Pretoria", capitalAr: "بريتوريا", capitalZh: "比勒陀利亚", capitalJa: "プレトリア", capitalPt: "Pretória", capitalRu: "Претория" },
  ng: { en: "Nigeria", es: "Nigeria", de: "Nigeria", ar: "نيجيريا", zh: "尼日利亚", ja: "ナイジェリア", pt: "Nigéria", ru: "Нигерия", capitalEn: "Abuja", capitalEs: "Abuya", capitalDe: "Abuja", capitalAr: "أبوجا", capitalZh: "阿布贾", capitalJa: "アブジャ", capitalPt: "Abuja", capitalRu: "Абуджа" },
  ma: { en: "Morocco", es: "Marruecos", de: "Marokko", ar: "المغرب", zh: "摩洛哥", ja: "モロッコ", pt: "Marrocos", ru: "Марокко", capitalEn: "Rabat", capitalEs: "Rabat", capitalDe: "Rabat", capitalAr: "الرباط", capitalZh: "拉巴特", capitalJa: "ラバト", capitalPt: "Rabat", capitalRu: "Рабат" },
  dz: { en: "Algeria", es: "Argelia", de: "Algerien", ar: "الجزائر", zh: "阿尔及利亚", ja: "アルジェリア", pt: "Argélia", ru: "Алжир", capitalEn: "Algiers", capitalEs: "Argel", capitalDe: "Algier", capitalAr: "الجزائر", capitalZh: "阿尔及尔", capitalJa: "アルジェ", capitalPt: "Argel", capitalRu: "Алжир" },
  ke: { en: "Kenya", es: "Kenia", de: "Kenia", ar: "كينيا", zh: "肯尼亚", ja: "ケニア", pt: "Quênia", ru: "Кения", capitalEn: "Nairobi", capitalEs: "Nairobi", capitalDe: "Nairobi", capitalAr: "نيروبي", capitalZh: "内罗毕", capitalJa: "ナイロビ", capitalPt: "Nairóbi", capitalRu: "Найроби" },
  sn: { en: "Senegal", es: "Senegal", de: "Senegal", ar: "السنغال", zh: "塞内加尔", ja: "セネガル", pt: "Senegal", ru: "Сенегал", capitalEn: "Dakar", capitalEs: "Dakar", capitalDe: "Dakar", capitalAr: "داكار", capitalZh: "达喀尔", capitalJa: "ダカール", capitalPt: "Dacar", capitalRu: "Дакар" },
  ci: { en: "Ivory Coast", es: "Costa de Marfil", de: "Elfenbeinküste", ar: "ساحل العاج", zh: "科特迪瓦", ja: "コートジボワール", pt: "Costa do Marfim", ru: "Кот-д’Ивуар", capitalEn: "Yamoussoukro", capitalEs: "Yamusukro", capitalDe: "Yamoussoukro", capitalAr: "ياموسوكرو", capitalZh: "亚穆苏克罗", capitalJa: "ヤムスクロ", capitalPt: "Yamoussoukro", capitalRu: "Ямусукро" },
  cm: { en: "Cameroon", es: "Camerún", de: "Kamerun", ar: "الكاميرون", zh: "喀麦隆", ja: "カメルーン", pt: "Camarões", ru: "Камерун", capitalEn: "Yaoundé", capitalEs: "Yaundé", capitalDe: "Yaoundé", capitalAr: "ياوندي", capitalZh: "雅温得", capitalJa: "ヤウンデ", capitalPt: "Iaundé", capitalRu: "Яунде" },
  et: { en: "Ethiopia", es: "Etiopía", de: "Äthiopien", ar: "إثيوبيا", zh: "埃塞俄比亚", ja: "エチオピア", pt: "Etiópia", ru: "Эфиопия", capitalEn: "Addis Ababa", capitalEs: "Adís Abeba", capitalDe: "Addis Abeba", capitalAr: "أديس أبابا", capitalZh: "亚的斯亚贝巴", capitalJa: "アディスアベバ", capitalPt: "Adis Abeba", capitalRu: "Аддис-Абеба" },

  // Oceania
  au: { en: "Australia", es: "Australia", de: "Australien", ar: "أستراليا", zh: "澳大利亚", ja: "オーストラリア", pt: "Austrália", ru: "Австралия", capitalEn: "Canberra", capitalEs: "Canberra", capitalDe: "Canberra", capitalAr: "كانبرا", capitalZh: "堪培拉", capitalJa: "キャンベラ", capitalPt: "Camberra", capitalRu: "Канберра" },
  nz: { en: "New Zealand", es: "Nueva Zelanda", de: "Neuseeland", ar: "نيوزيلندا", zh: "新西兰", ja: "ニュージーランド", pt: "Nova Zelândia", ru: "Новая Зеландия", capitalEn: "Wellington", capitalEs: "Wellington", capitalDe: "Wellington", capitalAr: "ويلينغتون", capitalZh: "惠灵顿", capitalJa: "ウェリントン", capitalPt: "Wellington", capitalRu: "Веллингтон" },
  fj: { en: "Fiji", es: "Fiyi", de: "Fidschi", ar: "فيجي", zh: "斐济", ja: "フィジー", pt: "Fiji", ru: "Фиджи", capitalEn: "Suva", capitalEs: "Suva", capitalDe: "Suva", capitalAr: "سوفا", capitalZh: "苏瓦", capitalJa: "スバ", capitalPt: "Suva", capitalRu: "Сува" },
};

export const CONTINENTS_I18N: Record<string, Record<SupportedLanguage, string>> = {
  Europe: { fr: "Europe", en: "Europe", es: "Europa", de: "Europa", ar: "أوروبا", zh: "欧洲", ja: "ヨーロッパ", pt: "Europa", ru: "Европа" },
  Asie: { fr: "Asie", en: "Asia", es: "Asia", de: "Asien", ar: "آسيا", zh: "亚洲", ja: "アジア", pt: "Ásia", ru: "Азия" },
  Afrique: { fr: "Afrique", en: "Africa", es: "África", de: "Afrika", ar: "أفريقيا", zh: "非洲", ja: "アフリカ", pt: "África", ru: "Африка" },
  Amériques: { fr: "Amériques", en: "Americas", es: "Américas", de: "Amerika", ar: "الأمريكتين", zh: "美洲", ja: "アメリカ大陸", pt: "Américas", ru: "Америка" },
  Océanie: { fr: "Océanie", en: "Oceania", es: "Oceanía", de: "Ozeanien", ar: "أوقيانوسيا", zh: "大洋洲", ja: "オセアニア", pt: "Oceania", ru: "Океания" },
};

/**
 * Returns localized country name according to selected language
 */
export function getLocalizedCountryName(code: string, fallbackName: string, lang: SupportedLanguage = "fr"): string {
  if (lang === "fr") return fallbackName;
  const entry = COUNTRY_NAMES_I18N[code.toLowerCase()];
  if (entry && entry[lang]) {
    return entry[lang];
  }
  return fallbackName;
}

/**
 * Returns localized capital city name
 */
export function getLocalizedCapitalName(code: string, fallbackCapital: string, lang: SupportedLanguage = "fr"): string {
  if (lang === "fr") return fallbackCapital;
  const entry = COUNTRY_NAMES_I18N[code.toLowerCase()];
  if (entry) {
    if (lang === "en" && entry.capitalEn) return entry.capitalEn;
    if (lang === "es" && entry.capitalEs) return entry.capitalEs;
    if (lang === "de" && entry.capitalDe) return entry.capitalDe;
    if (lang === "ar" && entry.capitalAr) return entry.capitalAr;
    if (lang === "zh" && entry.capitalZh) return entry.capitalZh;
    if (lang === "ja" && entry.capitalJa) return entry.capitalJa;
    if (lang === "pt" && entry.capitalPt) return entry.capitalPt;
    if (lang === "ru" && entry.capitalRu) return entry.capitalRu;
  }
  return fallbackCapital;
}

/**
 * Returns localized continent name
 */
export function getLocalizedContinent(continent: string, lang: SupportedLanguage = "fr"): string {
  const trans = CONTINENTS_I18N[continent];
  if (trans && trans[lang]) {
    return trans[lang];
  }
  return continent;
}
