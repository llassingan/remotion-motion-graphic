export const STYLE_IDS = [
  'graph',
  'minimal',
  'dan-koe',
  'kurzgesagt',
  'map-route',
  'breakdown',
  'low-poly',
  'minecraft',
  'stick-figure',
  'zach',
] as const;

export type StyleId = (typeof STYLE_IDS)[number];

export type SceneBody = {
  label: string;
  /** Relative diameter; bodies are scaled to fit the frame together. */
  size: number;
  colors: string[];
  labelColor?: string;
  bands?: boolean;
  rings?: boolean;
};

export type SceneProps = {
  style: StyleId;
  lines: string[];
  durationSeconds: number;
  // graph
  label: string;
  values: number[];
  labels: string[];
  final: number;
  prefix: string;
  suffix: string;
  decimals: number;
  dark: boolean;
  // minimal / dan-koe
  steps: number;
  depth: number;
  seed: number;
  light: boolean;
  // kurzgesagt
  tag: string;
  // map-route
  destination: string;
  minutes: number;
  distance: number;
  unit: string;
  accent: string;
  // breakdown
  title: string;
  subtitle: string;
  breakdownLabels: [string, string][];
  // low-poly
  sign: string;
  prev: string;
  next: string;
  snow: boolean;
  // generic style controls (optional; styles that don't use them ignore them)
  palette?: string;
  subject?: string;
  vehicle?: string;
  background?: string;
  foreground?: string;
  bodies?: SceneBody[];
  routePoints?: [number, number][];
  mapLabels?: {text: string; x: number; z: number; at?: number}[];
  layerColors?: string[];
};

export const DEFAULT_SCENE: SceneProps = {
  style: 'graph',
  lines: [],
  durationSeconds: 4,
  label: 'Followers',
  values: [1.2, 2.1, 3.4, 5, 9, 24, 51, 78, 100],
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
  final: 100000,
  prefix: '',
  suffix: '',
  decimals: 0,
  dark: false,
  steps: 5,
  depth: 9,
  seed: 5,
  light: false,
  tag: 'They all fit',
  destination: 'Iron Yard Gym',
  minutes: 9,
  distance: 2.8,
  unit: 'km',
  accent: '#2f7cf6',
  title: 'Phone',
  subtitle: 'Exploded view',
  breakdownLabels: [
    ['Cover glass', 'toughened · 0.6 mm'],
    ['OLED display', '6.3 in · 120 Hz'],
    ['Titanium frame', 'grade 5 · 7.8 mm'],
    ['Logic board', '3 nm chip · 8 GB'],
    ['Battery', '3,582 mAh'],
    ['Back glass', 'matte · magnet ring'],
  ],
  sign: 'SHIBUYA',
  prev: 'EBISU',
  next: 'HARAJUKU',
  snow: true,
  palette: 'dusk',
  subject: 'dog',
  vehicle: 'train',
};

export const STYLE_META: Record<
  StyleId,
  {name: string; blurb: string; duration: number; background: string}
> = {
  graph: {
    name: 'Graph',
    blurb: 'Hairline chart, one number counting up with the tip.',
    duration: 4,
    background: '#ffffff',
  },
  minimal: {
    name: 'Minimalistic',
    blurb: 'Hairline steps, one dot hopping to the top.',
    duration: 4.2,
    background: '#000000',
  },
  'dan-koe': {
    name: 'Dan Koe',
    blurb: 'One dot becomes a branching hairline tree.',
    duration: 4.2,
    background: '#000000',
  },
  kurzgesagt: {
    name: 'Kurzgesagt',
    blurb: 'Flat-vector space, planets to scale, bright tags.',
    duration: 4,
    background: '#0d0930',
  },
  'map-route': {
    name: 'Map route',
    blurb: 'Isometric white city, a route that draws itself.',
    duration: 4.6,
    background: '#eef0f1',
  },
  breakdown: {
    name: 'Breakdown',
    blurb: 'Exploded phone layers with numbered leader lines.',
    duration: 4.6,
    background: '#0b0c0e',
  },
  'low-poly': {
    name: 'Low poly',
    blurb: 'PS1 pixels, wobbly polygons, yellow captions.',
    duration: 4,
    background: '#3a2a1f',
  },
  minecraft: {
    name: 'Minecraft',
    blurb: 'A voxel cottage builds itself block by block.',
    duration: 4.2,
    background: '#86b3f5',
  },
  'stick-figure': {
    name: 'Stick figure',
    blurb: 'Bright cartoon world, big-faced stick people.',
    duration: 4.4,
    background: '#ffe9a8',
  },
  zach: {
    name: 'Zach 3D',
    blurb: 'Cartoon 3D impact shot with a slow-motion ripple.',
    duration: 4.4,
    background: '#e8b47a',
  },
};

export const styleDefaults = (style: StyleId, overrides: Partial<SceneProps> = {}): SceneProps => ({
  ...DEFAULT_SCENE,
  ...overrides,
  style,
  durationSeconds: overrides.durationSeconds ?? STYLE_META[style].duration,
});
