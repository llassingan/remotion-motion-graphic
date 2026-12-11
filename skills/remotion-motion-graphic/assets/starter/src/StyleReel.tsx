import React from 'react';
import {AbsoluteFill, Series} from 'remotion';
import {StyleScene} from './styles/StyleScene';
import {STYLE_IDS, STYLE_META, styleDefaults, type StyleId} from './styles/types';

const FPS = 30;

const ORDER: StyleId[] = [...STYLE_IDS];

// DEMO ILLUSTRATIONS ONLY — these values exist so Style-Demos / StyleReel
// show each style's grammar at a glance (docs/style-sheet.jpg). They are
// NOT defaults for real videos and must not be copied into a user's video:
// every real scene gets its own seed/palette/subject/captions (SKILL.md
// step 4). The per-style compositions exist for preview, not as templates.
const OVERRIDES: Partial<Record<StyleId, Parameters<typeof styleDefaults>[1]>> = {
  graph: {
    lines: [],
    label: 'Followers',
    values: [1.2, 2.1, 3.4, 5, 9, 24, 51, 78, 100],
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
    final: 100000,
    palette: 'light',
  },
  minimal: {lines: ['every step feels small.', 'until you look back.'], steps: 5, palette: 'dark'},
  'dan-koe': {lines: ['one choice.', 'then the next.'], depth: 9, seed: 5, palette: 'dark'},
  kurzgesagt: {
    lines: ['Could every planet fit', 'between Earth and the Moon?', 'At its farthest, yes.'],
    tag: 'They all fit',
    seed: 11,
    palette: 'space',
  },
  'map-route': {destination: 'Iron Yard Gym', minutes: 9, distance: 2.8, seed: 7, palette: 'light'},
  breakdown: {
    title: 'Phone',
    subtitle: 'Exploded view',
    accent: '#F08A5D',
    palette: 'dark',
    breakdownLabels: [
      ['Cover glass', 'toughened · 0.6 mm'],
      ['OLED display', '6.3 in · 120 Hz'],
      ['Titanium frame', 'grade 5 · 7.8 mm'],
      ['Logic board', '3 nm chip · 8 GB'],
      ['Battery', '3,582 mAh'],
      ['Back glass', 'matte · magnet ring'],
    ],
  },
  'low-poly': {
    lines: ['he waited every day', 'for almost 10 years'],
    sign: 'SHIBUYA',
    prev: 'EBISU',
    next: 'HARAJUKU',
    snow: true,
    palette: 'dusk',
    subject: 'dog',
    vehicle: 'train',
  },
  minecraft: {lines: ['block by block', 'home.'], seed: 4, palette: 'day', subject: 'cottage'},
  'stick-figure': {
    lines: ['why did pirates', 'wear eye patches?', 'to see in the dark.'],
    palette: 'day',
    subject: 'pirates',
  },
  zach: {
    lines: ['could ancient armour', 'stop an arrow?', 'mostly.'],
    palette: 'desert',
  },
};

export const StyleReel: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Series>
        {ORDER.map((id) => (
          <Series.Sequence
            key={id}
            durationInFrames={Math.round(STYLE_META[id].duration * FPS)}
          >
            <StyleScene {...styleDefaults(id, OVERRIDES[id])} />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
