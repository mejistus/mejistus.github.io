export const INK = {
  paper: '#F3EEE3',
  paper2: '#EBE4D5',
  paper3: '#DFD6C2',
  ink: '#181812',
  ink2: '#3F3D34',
  muted: '#777163',
  blue: '#1F3BE0',
  blue2: '#5268FF',
  red: '#D8472B',
  green: '#2E6B56',
  yellow: '#E7B82B',
  orange: '#E8752B',
  gray: '#9A9589',
  line: 'rgba(24,24,18,0.17)',
  lineStrong: 'rgba(24,24,18,0.38)',
  washBlue: 'rgba(31,59,224,0.075)',
  washRed: 'rgba(216,71,43,0.075)',
  washGreen: 'rgba(46,107,86,0.08)',
  washYellow: 'rgba(231,184,43,0.20)',
} as const;

export const INK_FONT = {
  serif: '"Noto Serif SC", "Songti SC", serif',
  display: '"Instrument Serif", "Noto Serif SC", serif',
  sans: '"Noto Sans SC", "PingFang SC", sans-serif',
  mono: '"IBM Plex Mono", monospace',
} as const;

export const INK_LAYOUT = {
  width: 1920,
  height: 1080,
  fps: 30,
  safeLeft: 120,
  safeRight: 1800,
  contentTop: 150,
  contentBottom: 980,
  footerY: 1028,
} as const;
