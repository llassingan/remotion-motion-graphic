import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';
import type {SceneProps} from './types';
import {clamp, easeOutBack, easeOutCubic, mulberry32, range} from './util';

type BlockType = 'planks' | 'log' | 'roof' | 'stone' | 'glass' | 'door' | 'leaves' | 'trunk';
type Block = {x: number; y: number; z: number; type: BlockType; order: number};

const S = 44;
const OX = 540;
const OY = 1470;

const isoPoint = (x: number, z: number, y: number) => ({
  x: OX + (x - z) * S,
  y: OY + (x + z) * S * 0.5 - y * S,
});

const PALETTE: Record<BlockType, {top: string; left: string; right: string}> = {
  planks: {top: '#c08a52', left: '#96683a', right: '#7e552e'},
  log: {top: '#8a6236', left: '#6b4a2a', right: '#543a20'},
  roof: {top: '#a8533d', left: '#8f3f2f', right: '#743226'},
  stone: {top: '#9a9a9a', left: '#7d7d7d', right: '#666666'},
  glass: {top: '#b9d7e8', left: '#7ea3b8', right: '#5f8599'},
  door: {top: '#5b3a22', left: '#452b19', right: '#352010'},
  leaves: {top: '#5f9e46', left: '#4a7d36', right: '#396229'},
  trunk: {top: '#6d4c2c', left: '#553a20', right: '#402b16'},
};

const toSortedBlocks = (map: Map<string, BlockType>): Block[] =>
  [...map.entries()]
    .map(([k, type]) => {
      const [x, y, z] = k.split(',').map(Number);
      return {x, y, z, type, order: 0};
    })
    .sort((a, b) => a.y - b.y || a.x + a.z - (b.x + b.z))
    .map((b, i) => ({...b, order: i}));

const buildCottage = (): Block[] => {
  const map = new Map<string, BlockType>();
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const set = (x: number, y: number, z: number, type: BlockType) =>
    map.set(key(x, y, z), type);

  for (let x = 0; x <= 4; x++) for (let z = 0; z <= 3; z++) set(x, 0, z, 'planks');

  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 4; x++) {
      set(x, y, 0, 'planks');
      set(x, y, 3, 'planks');
    }
    for (let z = 1; z <= 2; z++) {
      set(0, y, z, 'planks');
      set(4, y, z, 'planks');
    }
  }
  for (const [x, z] of [[0, 0], [4, 0], [0, 3], [4, 3]] as const) {
    for (let y = 1; y <= 3; y++) set(x, y, z, 'log');
  }
  set(2, 1, 3, 'door');
  set(2, 2, 3, 'door');
  set(1, 2, 3, 'glass');
  set(3, 2, 3, 'glass');
  set(4, 2, 1, 'glass');
  set(4, 2, 2, 'glass');

  for (let x = 0; x <= 4; x++) for (let z = 0; z <= 3; z++) set(x, 4, z, 'roof');
  for (let x = 1; x <= 3; x++) for (let z = 0; z <= 2; z++) set(x, 5, z, 'roof');
  for (let z = 0; z <= 1; z++) set(2, 6, z, 'roof');

  for (let y = 5; y <= 7; y++) set(4, y, 0, 'stone');

  return toSortedBlocks(map);
};

const buildTower = (): Block[] => {
  const map = new Map<string, BlockType>();
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const set = (x: number, y: number, z: number, type: BlockType) => map.set(key(x, y, z), type);
  for (let x = 0; x <= 2; x++) for (let z = 0; z <= 2; z++) set(x, 0, z, 'planks');
  for (let y = 1; y <= 5; y++) {
    for (let x = 0; x <= 2; x++) {
      for (let z = 0; z <= 2; z++) {
        if (x !== 1 && z !== 1) set(x, y, z, 'planks');
      }
    }
    for (const [x, z] of [[0, 0], [2, 0], [0, 2], [2, 2]] as const) set(x, y, z, 'log');
  }
  set(1, 1, 2, 'door');
  set(1, 2, 2, 'door');
  set(0, 3, 2, 'glass');
  set(2, 3, 1, 'glass');
  set(1, 4, 0, 'glass');
  for (let x = 0; x <= 2; x++) for (let z = 0; z <= 2; z++) set(x, 6, z, 'stone');
  for (const [x, z] of [[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]] as const) set(x, 7, z, 'stone');
  set(1, 8, 1, 'glass');
  return toSortedBlocks(map);
};

const buildTree = (): Block[] => {
  const map = new Map<string, BlockType>();
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const set = (x: number, y: number, z: number, type: BlockType) => map.set(key(x, y, z), type);
  for (let x = -1; x <= 4; x++) {
    for (let z = -1; z <= 4; z++) {
      if (x === -1 || x === 4 || z === -1 || z === 4) set(x, 0, z, 'leaves');
    }
  }
  for (let y = 0; y <= 4; y++) {
    for (const x of [1, 2]) for (const z of [1, 2]) set(x, y, z, 'log');
  }
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 3; z++) {
      const corner = (x === 0 || x === 3) && (z === 0 || z === 3);
      if (!corner) set(x, 5, z, 'leaves');
      set(x, 6, z, 'leaves');
    }
  }
  for (const x of [1, 2]) for (const z of [1, 2]) set(x, 7, z, 'leaves');
  set(1, 8, 1, 'leaves');
  set(2, 8, 2, 'leaves');
  return toSortedBlocks(map);
};

const getBlocks = (build: string): Block[] =>
  build === 'tower' ? buildTower() : build === 'tree' ? buildTree() : buildCottage();

const SKIES: Record<string, {stops: [string, string, string]; hills: string[]; dirt: [string, string]}> = {
  day: {
    stops: ['#6ea7f0', '#86b3f5', '#b9d4f7'],
    hills: ['#79b354', '#6aa348', '#5a8f3c', '#4d7c32', '#456f2c'],
    dirt: ['#8a5a30', '#7a4d28'],
  },
  sunset: {
    stops: ['#3b2a63', '#e88a5a', '#f7c98a'],
    hills: ['#8a6248', '#75523c', '#5f4230', '#4c3426', '#3d2a1e'],
    dirt: ['#6b4630', '#593a28'],
  },
  night: {
    stops: ['#050914', '#101a33', '#22334e'],
    hills: ['#1d3a2a', '#18301f', '#12261a', '#0d1d14', '#09180f'],
    dirt: ['#3d3226', '#33291f'],
  },
};

const DECOR: Block[] = (() => {
  const out: Block[] = [];
  const tree = (bx: number, bz: number) => {
    out.push({x: bx, y: 0, z: bz, type: 'trunk', order: 0});
    out.push({x: bx, y: 1, z: bz, type: 'trunk', order: 0});
    out.push({x: bx, y: 2, z: bz, type: 'leaves', order: 0});
    out.push({x: bx + 1, y: 1, z: bz, type: 'leaves', order: 0});
    out.push({x: bx - 1, y: 1, z: bz, type: 'leaves', order: 0});
    out.push({x: bx, y: 1, z: bz + 1, type: 'leaves', order: 0});
    out.push({x: bx, y: 1, z: bz - 1, type: 'leaves', order: 0});
    out.push({x: bx, y: 3, z: bz, type: 'leaves', order: 0});
  };
  tree(-4, 2);
  tree(7, 1);
  tree(-3, -4);
  return out;
})();

const Cube: React.FC<{
  x: number;
  y: number;
  z: number;
  type: BlockType;
  offsetY: number;
  lit?: boolean;
  opacity?: number;
}> = ({x, y, z, type, offsetY, lit, opacity = 1}) => {
  const pal = PALETTE[type];
  const topColor = lit && type === 'glass' ? '#ffd98a' : pal.top;
  const leftColor = lit && type === 'glass' ? '#e8b45d' : pal.left;
  const rightColor = lit && type === 'glass' ? '#c9923f' : pal.right;
  const p = (xx: number, zz: number, yy: number) => {
    const q = isoPoint(xx, zz, yy);
    return `${q.x},${q.y + offsetY}`;
  };
  const top = [p(x, z, y + 1), p(x + 1, z, y + 1), p(x + 1, z + 1, y + 1), p(x, z + 1, y + 1)].join(' ');
  const left = [p(x, z, y + 1), p(x, z + 1, y + 1), p(x, z + 1, y), p(x, z, y)].join(' ');
  const right = [p(x + 1, z, y + 1), p(x + 1, z + 1, y + 1), p(x + 1, z + 1, y), p(x + 1, z, y)].join(' ');
  return (
    <g opacity={opacity} style={lit ? {filter: 'url(#mc-glow)'} : undefined}>
      <polygon points={left} fill={leftColor} />
      <polygon points={right} fill={rightColor} />
      <polygon points={top} fill={topColor} />
    </g>
  );
};

export const Minecraft: React.FC<SceneProps> = ({lines, seed, palette, subject}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const buildName = subject === 'tower' || subject === 'tree' ? subject : 'cottage';
  const sky = SKIES[(palette ?? 'day').toLowerCase()] ?? SKIES.day;
  const blocks = useMemo(() => getBlocks(buildName), [buildName]);

  // Neutral placeholder only — real captions come from props (SKILL.md step 4).
  const captions = lines.length > 0 ? lines : ['build it', 'done.'];
  const lit = t >= 2.7;

  const clouds = useMemo(() => {
    const rnd = mulberry32(seed ?? 4);
    return Array.from({length: 7}, () => ({
      x: rnd() * 1200 - 100,
      y: 150 + rnd() * 320,
      w: 90 + rnd() * 160,
      h: 26 + rnd() * 22,
      speed: 4 + rnd() * 8,
    }));
  }, [seed]);

  return (
    <AbsoluteFill style={{backgroundColor: '#86b3f5', overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" shapeRendering="crispEdges">
        <defs>
          <linearGradient id="mc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky.stops[0]} />
            <stop offset="0.7" stopColor={sky.stops[1]} />
            <stop offset="1" stopColor={sky.stops[2]} />
          </linearGradient>
          <filter id="mc-glow" x="-0.5" y="-0.5" width="2" height="2">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#mc-sky)" />

        {clouds.map((c, i) => (
          <g key={i} opacity={0.9} transform={`translate(${(c.x + t * c.speed) % 1300 - 100} ${c.y})`}>
            <rect x={0} y={0} width={c.w} height={c.h} fill="#ffffff" />
            <rect x={c.w * 0.2} y={-c.h * 0.55} width={c.w * 0.55} height={c.h * 0.6} fill="#ffffff" />
            <rect x={c.w * 0.6} y={c.h * 0.25} width={c.w * 0.35} height={c.h * 0.5} fill="#f2f6fb" />
          </g>
        ))}

        {/* terraced hill */}
        <polygon points="0,1500 180,1460 360,1490 560,1450 760,1490 940,1455 1080,1485 1080,1920 0,1920" fill={sky.hills[0]} />
        <polygon points="0,1560 200,1530 420,1565 660,1525 880,1560 1080,1530 1080,1920 0,1920" fill={sky.hills[1]} />
        <polygon points="0,1650 240,1620 500,1660 760,1618 1000,1655 1080,1630 1080,1920 0,1920" fill={sky.hills[2]} />
        <polygon points="0,1760 280,1730 560,1770 840,1728 1080,1760 1080,1920 0,1920" fill={sky.hills[3]} />
        <polygon points="0,1860 1080,1860 1080,1920 0,1920" fill={sky.hills[4]} />

        {/* dirt sides */}
        <polygon points="0,1560 200,1530 420,1565 660,1525 880,1560 1080,1530 1080,1580 880,1600 660,1568 420,1605 200,1572 0,1600" fill={sky.dirt[0]} />
        <polygon points="0,1650 240,1620 500,1660 760,1618 1000,1655 1080,1630 1080,1680 1000,1700 760,1665 500,1708 240,1668 0,1698" fill={sky.dirt[1]} />

        {/* flowers */}
        {[
          [120, 1540, '#f2d14b'],
          [280, 1600, '#e8604c'],
          [820, 1580, '#f2d14b'],
          [940, 1670, '#d96fb2'],
          [380, 1700, '#f2d14b'],
        ].map(([x, y, c], i) => (
          <g key={i}>
            <rect x={Number(x)} y={Number(y)} width={6} height={18} fill="#3e6b28" />
            <rect x={Number(x) - 5} y={Number(y) - 6} width={16} height={8} fill={String(c)} />
          </g>
        ))}

        {/* trees */}
        {DECOR.map((b, i) => (
          <Cube key={`d-${i}`} x={b.x} y={b.y} z={b.z} type={b.type} offsetY={0} opacity={0.95} />
        ))}

        {/* build shadow */}
        {(() => {
          const c = buildName === 'tower' ? isoPoint(1, 1, 0) : buildName === 'tree' ? isoPoint(1.5, 1.5, 0) : isoPoint(2.5, 1.5, 0);
          return <ellipse cx={c.x} cy={c.y + 8} rx={210} ry={46} fill="#2f4a22" opacity={0.22} />;
        })()}

        {/* build (cottage demo / tower / tree via subject) */}
        {blocks.map((b) => {
          const start = (0.18 + b.order * 0.012) * fps;
          const p = easeOutBack(range(frame, start, start + 0.38 * fps), 1.5);
          if (p <= 0) return null;
          return (
            <Cube
              key={`${b.x}-${b.y}-${b.z}`}
              x={b.x}
              y={b.y}
              z={b.z}
              type={b.type}
              offsetY={-190 * (1 - p)}
              lit={lit}
            />
          );
        })}

        {/* chimney smoke (cottage only) */}
        {buildName === 'cottage' && t >= 2.9 &&
          Array.from({length: 6}, (_, i) => {
            const top = isoPoint(4.5, 0.5, 8);
            const q = clamp((t - 2.9 - i * 0.09) / 1.4);
            const x = top.x + Math.sin(q * 5 + i) * 16;
            const y = top.y - q * 110 - i * 8;
            return (
              <rect
                key={`smoke-${i}`}
                x={x}
                y={y}
                width={16 + i * 2}
                height={16 + i * 2}
                fill="#e6e3dc"
                opacity={0.75 * (1 - q)}
              />
            );
          })}
      </svg>

      {/* captions */}
      <div
        style={{
          position: 'absolute',
          left: 500,
          top: 345,
          transform: 'translate(-50%, -50%)',
          whiteSpace: 'nowrap',
          fontFamily: FONT.pixel,
          fontWeight: 700,
          fontSize: 92,
          lineHeight: 1,
          color: '#ffffff',
          textShadow: '7px 7px 0 #2f2a25, 0 0 22px rgba(20,30,50,.22)',
          opacity: t >= 0.3 && t < 2.75 ? 1 : 0,
        }}
      >
        {[...(captions[0] ?? '')].map((ch, i) => {
          const p = easeOutCubic(
            range(frame, (0.3 + i * 0.03) * fps, (0.42 + i * 0.03) * fps),
          );
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: `translateY(${-36 * (1 - p)}px)`,
                opacity: p,
              }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 500,
          top: 345,
          transform: `translate(-50%, -50%) scale(${easeOutBack(range(frame, 2.7 * fps, 3.0 * fps), 2.4)})`,
          transformOrigin: '50% 100%',
          whiteSpace: 'nowrap',
          fontFamily: FONT.pixel,
          fontWeight: 700,
          fontSize: 150,
          lineHeight: 1,
          color: '#ffffff',
          textShadow: '10px 10px 0 #2f2a25, 0 0 26px rgba(20,30,50,.25)',
          opacity: t >= 2.7 ? 1 : 0,
        }}
      >
        {captions[1] ?? 'done.'}
      </div>
    </AbsoluteFill>
  );
};
