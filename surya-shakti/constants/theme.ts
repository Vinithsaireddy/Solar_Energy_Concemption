// ─── Color Palette ────────────────────────────────────────────────────────────
export const Colors = {
  // Backgrounds
  bg:         '#08080A',   // true near-black
  bgCard:     '#111115',   // elevated surface
  bgCardAlt:  '#18181D',   // slightly lighter card
  bgInput:    '#0E0E13',

  // Accents
  yellow:     '#FFD60A',   // Solar Yellow  — primary CTA
  amber:      '#FF9F0A',   // Amber Orange
  yellowDim:  '#FFD60A22', // semi-transparent yellow

  // Status
  green:      '#30D158',
  greenDim:   '#30D15822',
  red:        '#FF453A',
  redDim:     '#FF453A22',

  // Text
  textHi:     '#FFFFFF',
  textMid:    '#C8C8CC',
  textLo:     '#6E6E76',

  // Borders / dividers
  border:     '#222228',
  borderBright:'#333340',
};

// ─── Gradients ────────────────────────────────────────────────────────────────
export const Gradients = {
  yellow:   ['#FFD60A', '#FF9F0A'] as [string, string],
  dark:     ['#111115', '#08080A'] as [string, string],
  card:     ['#18181D', '#111115'] as [string, string],
  greenGlow:['#30D158', '#1AAB46'] as [string, string],
  redGlow:  ['#FF453A', '#CC2F25'] as [string, string],
};

// ─── Spacing ──────────────────────────────────────────────────────────────────
export const S = {
  xxs: 2,
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  36,
  xxl: 48,
};

// ─── Radius ───────────────────────────────────────────────────────────────────
export const R = {
  sm:   8,
  md:   16,
  lg:   24,
  xl:   32,
  full: 999,
};

// ─── Shadows ─────────────────────────────────────────────────────────────────
export const Shadow = {
  yellow: {
    shadowColor: '#FFD60A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
};
