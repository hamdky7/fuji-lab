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
    id: 'recipe_portra_chrome',
    name: '暖陽 Portra 400 風',
    note: 'Classic Chrome 打底 + R+3 / B-5 暖黃膠片感',
    builtin: true,
    params: {
      ...DEFAULT_PARAMS,
      filmId: 'classic_chrome',
      exposure: 0.15,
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
