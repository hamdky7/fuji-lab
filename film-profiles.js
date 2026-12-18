// Fujifilm-inspired Film Simulation profiles and starter recipes
export const DEFAULT_PARAMS = {
  filmId: 'classic_chrome',
  exposure: 0,       // -2.0 .. +2.0 EV
  highlights: 0,     // -2 .. +4 (Fuji tone: negative softens highlights, positive pushes contrast)
  shadows: 0,        // -2 .. +4 (Fuji tone: negative lifts shadows, positive deepens blacks)
  color: 0,          // -4 .. +4
  clarity: 0,        // -5 .. +5
  colorChrome: 1,    // 0 (Off), 1 (Weak), 2 (Strong)
  wbTemp: 0,         // -50 .. +50
  wbShiftR: 0,       // -9 .. +9 (Cyan <-> Red)
  wbShiftB: 0,       // -9 .. +9 (Yellow <-> Blue)
  grainAmount: 18,   // 0 .. 100
  grainSize: 0.35,   // 0 (Small) .. 1 (Large)
  halation: 10,      // 0 .. 100
  vignette: 12,      // 0 .. 100
  frameStyle: 'none', // none | gallery_white | darkroom_black | film_strip | instax
  dateStamp: false,
  showExif: true
};

export const FILM_SIMULATIONS = [
  {
    id: 'classic_chrome',
    code: 'CC',
    name: 'Classic Chrome',
    zhName: '經典正片',
    badgeColor: '#5B8FB9',
    tagline: '低飽和、深邃暗部與紀實雜誌冷調天空',
    contrast: 0.24,
    saturation: -0.22,
    matrix: [
      1.04, -0.02, -0.02,
      -0.01, 0.99, 0.02,
      -0.02, 0.04, 0.98
    ],
    shadowTint: [-0.012, 0.008, 0.016],
    highlightTint: [0.015, 0.008, -0.01],
    // [Red, Yellow, Green, Cyan, Blue, Magenta]
    hueSat: [0.06, -0.08, -0.28, -0.15, -0.12, -0.18],
    hueShift: [0.01, 0.02, -0.03, -0.02, -0.05, 0.0],
    colorChromeBias: 0.32,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'classic_neg',
    code: 'NC',
    name: 'Classic Neg.',
    zhName: '經典負片',
    badgeColor: '#D96B43',
    tagline: '高反差街拍靈魂：暖膚色高光配青綠陰影',
    contrast: 0.34,
    saturation: -0.08,
    matrix: [
      1.08, -0.05, -0.03,
      -0.03, 1.02, 0.01,
      -0.04, 0.06, 0.98
    ],
    shadowTint: [-0.018, 0.018, 0.022],
    highlightTint: [0.026, 0.006, -0.018],
    hueSat: [0.16, -0.04, -0.18, 0.08, -0.1, 0.05],
    hueShift: [-0.02, -0.02, -0.05, -0.04, -0.08, 0.03],
    colorChromeBias: 0.42,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'reala_ace',
    code: 'RA',
    name: 'REALA ACE',
    zhName: '真實負片',
    badgeColor: '#4BA3C3',
    tagline: '富士最新真實色彩再現，乾淨通透又帶紮實反差',
    contrast: 0.2,
    saturation: -0.04,
    matrix: [
      1.03, -0.01, -0.02,
      -0.01, 1.02, -0.01,
      -0.01, 0.01, 1.0
    ],
    shadowTint: [-0.004, 0.004, 0.01],
    highlightTint: [0.008, 0.006, 0.002],
    hueSat: [0.05, 0.02, -0.05, 0.06, 0.05, -0.04],
    hueShift: [0.0, 0.01, -0.01, -0.01, -0.02, 0.0],
    colorChromeBias: 0.24,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'nostalgic_neg',
    code: 'NN',
    name: 'Nostalgic Neg.',
    zhName: '懷舊負片',
    badgeColor: '#D9A441',
    tagline: '1970 年代琥珀金高光與溫潤飽滿陰影階調',
    contrast: 0.18,
    saturation: 0.04,
    matrix: [
      1.07, -0.02, -0.05,
      0.01, 1.0, -0.01,
      -0.05, 0.02, 0.94
    ],
    shadowTint: [0.014, 0.006, -0.012],
    highlightTint: [0.035, 0.018, -0.025],
    hueSat: [0.18, 0.12, -0.14, -0.1, -0.16, 0.04],
    hueShift: [0.02, -0.03, -0.04, -0.03, -0.04, 0.02],
    colorChromeBias: 0.3,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'provia',
    code: 'STD',
    name: 'PROVIA / Standard',
    zhName: '標準正片',
    badgeColor: '#69B578',
    tagline: '均衡忠實的富士標準發色，日常萬用首選',
    contrast: 0.1,
    saturation: 0.04,
    matrix: [
      1.02, -0.01, -0.01,
      -0.01, 1.02, -0.01,
      0.0, -0.01, 1.01
    ],
    shadowTint: [0.0, 0.0, 0.005],
    highlightTint: [0.005, 0.003, 0.0],
    hueSat: [0.04, 0.02, 0.03, 0.02, 0.04, 0.02],
    hueShift: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    colorChromeBias: 0.15,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'velvia',
    code: 'V',
    name: 'Velvia / Vivid',
    zhName: '鮮豔正片',
    badgeColor: '#C84B8C',
    tagline: '高對比高飽和風景神片，濃郁藍天與翠綠層次',
    contrast: 0.28,
    saturation: 0.34,
    matrix: [
      1.1, -0.06, -0.04,
      -0.04, 1.09, -0.05,
      -0.03, -0.04, 1.07
    ],
    shadowTint: [-0.005, -0.005, 0.012],
    highlightTint: [0.008, 0.0, 0.006],
    hueSat: [0.22, 0.16, 0.28, 0.2, 0.26, 0.24],
    hueShift: [-0.01, 0.0, 0.02, 0.0, 0.02, -0.02],
    colorChromeBias: 0.45,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'astia',
    code: 'S',
    name: 'ASTIA / Soft',
    zhName: '柔和人像',
    badgeColor: '#E07A90',
    tagline: '柔順高光過渡與通透白皙膚色，日系晴天人像',
    contrast: 0.04,
    saturation: 0.08,
    matrix: [
      1.03, -0.01, -0.02,
      0.01, 1.01, -0.02,
      0.01, 0.01, 1.02
    ],
    shadowTint: [0.004, 0.004, 0.014],
    highlightTint: [0.014, 0.008, 0.01],
    hueSat: [-0.04, 0.02, 0.04, 0.1, 0.14, 0.08],
    hueShift: [0.02, 0.01, 0.01, -0.02, -0.02, 0.0],
    colorChromeBias: 0.1,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'eterna',
    code: 'E',
    name: 'ETERNA / Cinema',
    zhName: '電影色調',
    badgeColor: '#4E9A9A',
    tagline: '低反差寬容度與青灰電影陰影，故事感極強',
    contrast: -0.14,
    saturation: -0.3,
    matrix: [
      0.97, 0.02, 0.01,
      0.0, 0.99, 0.01,
      -0.01, 0.04, 0.97
    ],
    shadowTint: [-0.014, 0.014, 0.02],
    highlightTint: [0.01, 0.008, -0.006],
    hueSat: [-0.08, -0.15, -0.24, -0.08, -0.12, -0.2],
    hueShift: [0.01, 0.0, -0.03, -0.04, -0.05, 0.0],
    colorChromeBias: 0.25,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'eterna_bleach',
    code: 'EB',
    name: 'Bleach Bypass',
    zhName: '漂白旁路',
    badgeColor: '#788496',
    tagline: '高對比低飽和銀鹽電影洗印質感，冷峻張力十足',
    contrast: 0.44,
    saturation: -0.48,
    matrix: [
      1.01, 0.01, -0.02,
      -0.01, 1.0, 0.01,
      -0.02, 0.03, 0.99
    ],
    shadowTint: [-0.01, 0.006, 0.016],
    highlightTint: [0.01, 0.01, 0.004],
    hueSat: [-0.15, -0.22, -0.35, -0.25, -0.2, -0.3],
    hueShift: [0.0, 0.0, -0.02, -0.02, -0.03, 0.0],
    colorChromeBias: 0.35,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'pro_neg_hi',
    code: 'NH',
    name: 'PRO Neg. Hi',
    zhName: '專業負片 Hi',
    badgeColor: '#9E8FB2',
    tagline: '立體明暗反差搭配收斂色調，室內與街頭人像',
    contrast: 0.22,
    saturation: -0.14,
    matrix: [
      1.04, -0.02, -0.02,
      -0.01, 1.0, 0.01,
      -0.01, 0.02, 0.99
    ],
    shadowTint: [-0.006, 0.004, 0.01],
    highlightTint: [0.012, 0.008, 0.002],
    hueSat: [-0.02, -0.06, -0.16, -0.12, -0.08, -0.1],
    hueShift: [0.01, 0.0, -0.02, 0.0, -0.02, 0.0],
    colorChromeBias: 0.2,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'pro_neg_std',
    code: 'NS',
    name: 'PRO Neg. Std',
    zhName: '專業負片 Std',
    badgeColor: '#B5A8C9',
    tagline: '柔順低反差棚拍膚色，還原最細膩的漸層光影',
    contrast: -0.06,
    saturation: -0.12,
    matrix: [
      1.02, 0.0, -0.02,
      0.0, 1.01, -0.01,
      0.0, 0.01, 0.99
    ],
    shadowTint: [0.004, 0.004, 0.008],
    highlightTint: [0.012, 0.01, 0.006],
    hueSat: [-0.05, -0.04, -0.12, -0.08, -0.06, -0.08],
    hueShift: [0.01, 0.0, -0.01, 0.0, -0.01, 0.0],
    colorChromeBias: 0.08,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'fuji_400h',
    code: '400H',
    name: 'PRO 400H',
    zhName: '清新空氣負片',
    badgeColor: '#76C7B7',
    tagline: '日系寫真與婚紗經典負片：粉嫩青綠與空氣感高光',
    contrast: 0.02,
    saturation: -0.06,
    matrix: [
      1.01, 0.02, -0.03,
      -0.01, 1.04, -0.03,
      -0.02, 0.05, 0.98
    ],
    shadowTint: [-0.008, 0.016, 0.014],
    highlightTint: [0.016, 0.012, 0.008],
    hueSat: [-0.06, -0.04, 0.06, 0.12, 0.08, -0.06],
    hueShift: [0.02, 0.02, 0.03, -0.02, -0.03, 0.0],
    colorChromeBias: 0.12,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'superia_400',
    code: 'SUP4',
    name: 'SUPERIA 400',
    zhName: '日常底片捲',
    badgeColor: '#48A999',
    tagline: '富士經典日常彩色負片：微翠綠陰影搭鮮活紅黃記憶色',
    contrast: 0.16,
    saturation: 0.06,
    matrix: [
      1.05, -0.02, -0.03,
      -0.02, 1.03, -0.01,
      -0.02, 0.04, 0.99
    ],
    shadowTint: [-0.012, 0.018, 0.012],
    highlightTint: [0.014, 0.006, 0.008],
    hueSat: [0.12, 0.08, 0.1, 0.06, 0.02, 0.12],
    hueShift: [-0.01, 0.0, 0.02, -0.02, -0.04, 0.02],
    colorChromeBias: 0.22,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'natura_1600',
    code: 'N16',
    name: 'NATURA 1600',
    zhName: '月光高感負片',
    badgeColor: '#6C7FD8',
    tagline: '微涼夜色、寬容暗部與溫柔光暈，重現富士月光底片感',
    contrast: 0.06,
    saturation: -0.1,
    matrix: [
      1.02, 0.0, -0.02,
      -0.01, 1.01, 0.0,
      -0.01, 0.03, 1.03
    ],
    shadowTint: [-0.006, 0.008, 0.024],
    highlightTint: [0.02, 0.01, -0.008],
    hueSat: [0.08, 0.04, -0.12, 0.05, 0.06, 0.02],
    hueShift: [0.01, -0.01, -0.02, -0.02, -0.03, 0.01],
    colorChromeBias: 0.18,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'cinestill_800t',
    code: '800T',
    name: 'CineStill 800T',
    zhName: '電影夜景 800T',
    badgeColor: '#3B9AE1',
    tagline: '冷青藍夜景基調搭暖紅街燈反差，拍夜市霓虹必備',
    contrast: 0.26,
    saturation: 0.05,
    matrix: [
      0.99, -0.02, 0.03,
      -0.02, 1.01, 0.02,
      0.02, 0.04, 1.06
    ],
    shadowTint: [-0.022, 0.012, 0.032],
    highlightTint: [0.024, 0.004, -0.014],
    hueSat: [0.22, -0.06, -0.16, 0.18, 0.14, 0.12],
    hueShift: [-0.02, -0.02, -0.04, -0.03, -0.05, 0.02],
    colorChromeBias: 0.34,
    monochrome: false,
    monoWeights: [0.3, 0.59, 0.11],
    sepia: 0
  },
  {
    id: 'acros',
    code: 'A',
    name: 'ACROS',
    zhName: '富士黑白',
    badgeColor: '#A8ACB4',
    tagline: '細膩灰階過渡與深沉黑位，銀鹽級黑白質感',
    contrast: 0.3,
    saturation: 0,
    matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    shadowTint: [0.0, 0.0, 0.003],
    highlightTint: [0.005, 0.004, 0.0],
    hueSat: [0, 0, 0, 0, 0, 0],
    hueShift: [0, 0, 0, 0, 0, 0],
    colorChromeBias: 0.1,
    monochrome: true,
    monoWeights: [0.34, 0.56, 0.10],
    sepia: 0
  },
  {
    id: 'acros_ye',
    code: 'A+Y',
    name: 'ACROS +Ye',
    zhName: '黑白黃鏡',
    badgeColor: '#D6B84C',
    tagline: '黃濾鏡自然壓暗天空並保留雲層細節，街拍人像耐看',
    contrast: 0.33,
    saturation: 0,
    matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    shadowTint: [0.002, 0.002, 0.002],
    highlightTint: [0.006, 0.005, 0.0],
    hueSat: [0, 0, 0, 0, 0, 0],
    hueShift: [0, 0, 0, 0, 0, 0],
    colorChromeBias: 0.12,
    monochrome: true,
    monoWeights: [0.46, 0.48, 0.06],
    sepia: 0
  },
  {
    id: 'acros_r',
    code: 'A+R',
    name: 'ACROS +R',
    zhName: '黑白紅鏡',
    badgeColor: '#E64A2E',
    tagline: '紅濾鏡壓暗藍天雲層與強化建築戲劇張力',
    contrast: 0.38,
    saturation: 0,
    matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    shadowTint: [0.002, 0.002, 0.004],
    highlightTint: [0.006, 0.004, 0.0],
    hueSat: [0, 0, 0, 0, 0, 0],
    hueShift: [0, 0, 0, 0, 0, 0],
    colorChromeBias: 0.15,
    monochrome: true,
    monoWeights: [0.64, 0.31, 0.05],
    sepia: 0
  },
  {
    id: 'acros_g',
    code: 'A+G',
    name: 'ACROS +G',
    zhName: '黑白綠鏡',
    badgeColor: '#69B578',
    tagline: '綠濾鏡提亮森林植物層次並增加人物臉部立體感',
    contrast: 0.31,
    saturation: 0,
    matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    shadowTint: [0.001, 0.003, 0.002],
    highlightTint: [0.004, 0.006, 0.002],
    hueSat: [0, 0, 0, 0, 0, 0],
    hueShift: [0, 0, 0, 0, 0, 0],
    colorChromeBias: 0.12,
    monochrome: true,
    monoWeights: [0.22, 0.70, 0.08],
    sepia: 0
  },
  {
    id: 'sepia',
    code: 'SEP',
    name: 'SEPIA',
    zhName: '復古懷舊',
    badgeColor: '#A67C52',
    tagline: '溫暖褐色調老照片質感，適合老街與歷史感紀錄',
    contrast: 0.14,
    saturation: 0,
    matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    shadowTint: [0.015, 0.005, -0.012],
    highlightTint: [0.03, 0.018, -0.015],
    hueSat: [0, 0, 0, 0, 0, 0],
    hueShift: [0, 0, 0, 0, 0, 0],
    colorChromeBias: 0.1,
    monochrome: true,
    monoWeights: [0.35, 0.54, 0.11],
    sepia: 0.85
  }
];

export const STARTER_RECIPES = [
  {
    id: 'recipe_reggie_portra',
    name: "經典萬用 Reggie's Portra",
    note: 'Classic Chrome + R+2 / B-4 暖膚色街拍首選',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'classic_chrome',
      exposure: 0.15,
      highlights: -1,
      shadows: -1,
      color: 2,
      clarity: 0,
      colorChrome: 1,
      wbTemp: 8,
      wbShiftR: 2,
      wbShiftB: -4,
      grainAmount: 22,
      grainSize: 0.25,
      halation: 10,
      vignette: 10
    }
  },
  {
    id: 'recipe_portra_chrome',
    name: '暖陽 Portra 400 風',
    note: 'Classic Chrome 打底 + R+3 / B-5 暖黃膠片感',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'classic_chrome',
      exposure: 0.2,
      highlights: -1.5,
      shadows: -0.5,
      color: 1.5,
      clarity: -1,
      colorChrome: 1,
      wbTemp: 12,
      wbShiftR: 3,
      wbShiftB: -5,
      grainAmount: 28,
      grainSize: 0.35,
      halation: 16,
      vignette: 14
    }
  },
  {
    id: 'recipe_tokyo_neg',
    name: '東京街拍 Classic Neg',
    note: '強烈青紅對比與細顆粒，陰天街景最有味道',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'classic_neg',
      exposure: 0.0,
      highlights: -1,
      shadows: 1.5,
      color: 1,
      clarity: 1,
      colorChrome: 2,
      wbTemp: -4,
      wbShiftR: 1,
      wbShiftB: -2,
      grainAmount: 32,
      grainSize: 0.45,
      halation: 12,
      vignette: 22
    }
  },
  {
    id: 'recipe_fuji_400h',
    name: '日系透明感 PRO 400H',
    note: '柔和過曝清透青綠，適合逆光人像、咖啡廳與花草',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'fuji_400h',
      exposure: 0.35,
      highlights: -2,
      shadows: -1.5,
      color: 0.5,
      clarity: -1.5,
      colorChrome: 1,
      wbTemp: -6,
      wbShiftR: -2,
      wbShiftB: 1,
      grainAmount: 18,
      grainSize: 0.25,
      halation: 22,
      vignette: 6
    }
  },
  {
    id: 'recipe_kamakura_superia',
    name: '鎌倉海風 Superia 400',
    note: '晴天藍天大海與微綠陰影，滿滿日劇底片感',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'superia_400',
      exposure: 0.1,
      highlights: -1,
      shadows: 0.5,
      color: 1,
      clarity: 0,
      colorChrome: 1,
      wbTemp: -4,
      wbShiftR: -1,
      wbShiftB: 2,
      grainAmount: 26,
      grainSize: 0.35,
      halation: 14,
      vignette: 12
    }
  },
  {
    id: 'recipe_kyoto_astia',
    name: '京都晨光日系空氣感',
    note: 'Astia 柔和高光 + 微過曝清透藍調',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'astia',
      exposure: 0.35,
      highlights: -2,
      shadows: -1.5,
      color: -0.5,
      clarity: -2,
      colorChrome: 0,
      wbTemp: -8,
      wbShiftR: -1,
      wbShiftB: 2,
      grainAmount: 10,
      grainSize: 0.2,
      halation: 26,
      vignette: 6
    }
  },
  {
    id: 'recipe_ginza_800t',
    name: '銀座深夜 CineStill 800T',
    note: '冷青夜色 + 強霓虹光暈，晚上拍路燈與看板超強',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'cinestill_800t',
      exposure: 0.0,
      highlights: -1,
      shadows: 1,
      color: 1,
      clarity: 0.5,
      colorChrome: 2,
      wbTemp: -14,
      wbShiftR: -2,
      wbShiftB: 4,
      grainAmount: 36,
      grainSize: 0.45,
      halation: 68,
      vignette: 26
    }
  },
  {
    id: 'recipe_night_eterna',
    name: '雨夜王家衛電影感',
    note: 'Eterna 低反差青綠暗部 + 霓虹微光暈',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'eterna',
      exposure: -0.1,
      highlights: -1,
      shadows: 1,
      color: 0.5,
      clarity: -1,
      colorChrome: 2,
      wbTemp: -10,
      wbShiftR: -3,
      wbShiftB: 1,
      grainAmount: 40,
      grainSize: 0.5,
      halation: 45,
      vignette: 28
    }
  },
  {
    id: 'recipe_bleach_cinema',
    name: '歐陸雜誌 Bleach Bypass',
    note: '高反差冷峻銀鹽質感，建築、雨天與街頭光影絕配',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'eterna_bleach',
      exposure: -0.05,
      highlights: 1,
      shadows: 2,
      color: -1,
      clarity: 2,
      colorChrome: 2,
      wbTemp: -6,
      wbShiftR: -1,
      wbShiftB: 2,
      grainAmount: 34,
      grainSize: 0.5,
      halation: 8,
      vignette: 32
    }
  },
  {
    id: 'recipe_taiwan_nostalgic',
    name: '夕陽老街 Nostalgic Neg',
    note: '溫潤琥珀金高光與懷舊紅橘色調',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'nostalgic_neg',
      exposure: 0.1,
      highlights: -1.5,
      shadows: -0.5,
      color: 1.5,
      clarity: -0.5,
      colorChrome: 1,
      wbTemp: 14,
      wbShiftR: 3,
      wbShiftB: -5,
      grainAmount: 24,
      grainSize: 0.35,
      halation: 20,
      vignette: 16
    }
  },
  {
    id: 'recipe_reala_daily',
    name: 'X100VI 真實紀錄 Reala Ace',
    note: '乾淨寫實又保有膠片厚實階調的萬用日常配方',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'reala_ace',
      exposure: 0.05,
      highlights: -0.5,
      shadows: 0.5,
      color: 0.5,
      clarity: 1,
      colorChrome: 1,
      wbTemp: 2,
      wbShiftR: 1,
      wbShiftB: -1,
      grainAmount: 14,
      grainSize: 0.25,
      halation: 6,
      vignette: 10
    }
  },
  {
    id: 'recipe_moriyama_acros',
    name: '高反差街頭 Acros+R',
    note: '深邃黑位、粗銀鹽顆粒與戲劇張力',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'acros_r',
      exposure: -0.05,
      highlights: 1.5,
      shadows: 2.5,
      color: 0,
      clarity: 3,
      colorChrome: 1,
      wbTemp: 0,
      wbShiftR: 0,
      wbShiftB: 0,
      grainAmount: 55,
      grainSize: 0.75,
      halation: 8,
      vignette: 32
    }
  }
];

export function getFilmById(id) {
  return FILM_SIMULATIONS.find((f) => f.id === id) || FILM_SIMULATIONS[0];
}
