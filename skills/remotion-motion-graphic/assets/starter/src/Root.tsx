import React from 'react';
import {Composition, Folder} from 'remotion';
import './styles/fonts';
import {StyleScene} from './styles/StyleScene';
import {StyleReel} from './StyleReel';
import {sceneSchema} from './styles/schema';
import {
  STYLE_IDS,
  STYLE_META,
  styleDefaults,
  type StyleId,
} from './styles/types';

const FPS = 30;

const OVERRIDES: Partial<Record<StyleId, Parameters<typeof styleDefaults>[1]>> = {
  graph: {lines: [], label: 'Followers', palette: 'light'},
  minimal: {lines: ['every step feels small.', 'until you look back.'], steps: 5, palette: 'dark'},
  'dan-koe': {lines: ['one choice.', 'then the next.'], depth: 9, seed: 5, palette: 'dark'},
  kurzgesagt: {
    lines: ['Could every planet fit', 'between Earth and the Moon?', 'At its farthest, yes.'],
    tag: 'They all fit',
    seed: 11,
    palette: 'space',
  },
  'map-route': {destination: 'Iron Yard Gym', minutes: 9, distance: 2.8, seed: 7, palette: 'light'},
  breakdown: {title: 'Phone', subtitle: 'Exploded view', accent: '#F08A5D', palette: 'dark'},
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

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StyleShowcase"
        component={StyleScene}
        durationInFrames={Math.round(4 * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
        schema={sceneSchema}
        defaultProps={styleDefaults('graph', {lines: [], label: 'Followers', durationSeconds: 0})}
        calculateMetadata={({props}) => ({
          durationInFrames: Math.max(
            1,
            Math.round(
              (props.durationSeconds > 0
                ? props.durationSeconds
                : STYLE_META[props.style].duration) * FPS,
            ),
          ),
        })}
      />

      <Composition
        id="StyleReel"
        component={StyleReel}
        durationInFrames={Math.round(
          STYLE_IDS.reduce((sum, id) => sum + STYLE_META[id].duration, 0) * FPS,
        )}
        fps={FPS}
        width={1080}
        height={1920}
      />

      <Folder name="Style-Demos">
        {STYLE_IDS.map((id) => (
          <Composition
            key={id}
            id={id}
            component={StyleScene}
            durationInFrames={Math.round(STYLE_META[id].duration * FPS)}
            fps={FPS}
            width={1080}
            height={1920}
            schema={sceneSchema}
            defaultProps={styleDefaults(id, OVERRIDES[id])}
            calculateMetadata={({props}) => ({
              durationInFrames: Math.max(
                1,
                Math.round(
                  (props.durationSeconds > 0
                    ? props.durationSeconds
                    : STYLE_META[id].duration) * FPS,
                ),
              ),
            })}
          />
        ))}
      </Folder>
    </>
  );
};
