import React from 'react';
import { INK, INK_FONT } from './theme';
import { ToyFrame } from './kit';
import { rand } from './lib/motion';

export const TOY = {
  A: { x: -2, y: 0 },
  B: { x: 2, y: 0 },
  sigma: 0.35,
  priorSigma: 1.1,
} as const;

export const PLOT = { size: 600, pad: 42, min: -3, max: 3 } as const;

export const toyMap = (x: number, y: number, size = PLOT.size) => {
  const span = size - PLOT.pad * 2;
  const px = PLOT.pad + ((x - PLOT.min) / (PLOT.max - PLOT.min)) * span;
  const py = size - PLOT.pad - ((y - PLOT.min) / (PLOT.max - PLOT.min)) * span;
  return { x: px, y: py };
};

const gaussian = (n: number, cx: number, cy: number, sigma: number, seed: number) =>
  Array.from({ length: n }, (_, i) => {
    const u = Math.max(1e-6, rand(seed + i * 3.1));
    const v = rand(seed + i * 7.7 + 4);
    const r = Math.sqrt(-2 * Math.log(u)) * sigma;
    const a = 2 * Math.PI * v;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

const TARGET_A = gaussian(34, TOY.A.x, TOY.A.y, TOY.sigma, 11);
const TARGET_B = gaussian(34, TOY.B.x, TOY.B.y, TOY.sigma, 97);
const PRIOR = gaussian(74, 0, 0, TOY.priorSigma, 211);
const GUIDE_A = gaussian(9, TOY.A.x, TOY.A.y, TOY.sigma * 1.8, 301);
const GUIDE_B = gaussian(9, TOY.B.x, TOY.B.y, TOY.sigma * 1.8, 407);

export const TargetIslands: React.FC<{ showDots?: boolean; opacity?: number }> = ({
  showDots = true,
  opacity = 1,
}) => {
  const rings = [1, 2.2, 3.4];
  return (
    <g opacity={opacity}>
      {[TOY.A, TOY.B].map((c, k) => (
        <g key={k}>
          {rings.map((r) => {
            const rr = (r * TOY.sigma * (PLOT.size - PLOT.pad * 2)) / 6;
            const p = toyMap(c.x, c.y);
            return (
              <ellipse
                key={r}
                cx={p.x}
                cy={p.y}
                rx={rr}
                ry={rr * 0.82}
                fill={k === 0 ? 'rgba(46,107,86,0.08)' : 'rgba(46,107,86,0.055)'}
                stroke={INK.green}
                strokeOpacity={0.18 + (3 - r) * 0.07}
                strokeWidth="1"
              />
            );
          })}
        </g>
      ))}
      {showDots &&
        [...TARGET_A, ...TARGET_B].map((p, i) => {
          const q = toyMap(p.x, p.y);
          return <circle key={i} cx={q.x} cy={q.y} r="2.2" fill={INK.green} opacity="0.68" />;
        })}
      {showDots &&
        [...GUIDE_A, ...GUIDE_B].map((p, i) => {
          const q = toyMap(p.x, p.y);
          return <circle key={`g${i}`} cx={q.x} cy={q.y} r="1.2" fill={INK.green} opacity="0.2" />;
        })}
    </g>
  );
};

export const PriorCloud: React.FC<{ opacity?: number; color?: string }> = ({ opacity = 1, color = INK.gray }) => (
  <g opacity={opacity}>
    {PRIOR.map((p, i) => {
      const q = toyMap(p.x, p.y);
      return <circle key={i} cx={q.x} cy={q.y} r="2.1" fill={color} opacity="0.48" />;
    })}
  </g>
);

export const StudentCloud: React.FC<{
  points: { x: number; y: number }[];
  opacity?: number;
  color?: string;
  radius?: number;
}> = ({ points, opacity = 1, color = INK.orange, radius = 2.4 }) => (
  <g opacity={opacity}>
    {points.map((p, i) => {
      const q = toyMap(p.x, p.y);
      return <circle key={i} cx={q.x} cy={q.y} r={radius} fill={color} opacity="0.78" />;
    })}
  </g>
);

export const Probe: React.FC<{ x: number; y: number; label?: string; opacity?: number }> = ({
  x,
  y,
  label = 'P',
  opacity = 1,
}) => {
  const p = toyMap(x, y);
  return (
    <g opacity={opacity}>
      <circle cx={p.x} cy={p.y} r="10" fill={INK.paper} stroke={INK.blue} strokeWidth="1.2" />
      <circle cx={p.x} cy={p.y} r="4.2" fill={INK.blue} />
      <text x={p.x + 14} y={p.y - 10} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
        {label}
      </text>
    </g>
  );
};

export const ToyAxes: React.FC = () => {
  const a = toyMap(-3, -3);
  const b = toyMap(3, -3);
  const c = toyMap(-3, 3);
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={INK.ink} strokeWidth="1" />
      <line x1={a.x} y1={a.y} x2={c.x} y2={c.y} stroke={INK.ink} strokeWidth="1" />
      <text x={b.x - 12} y={b.y + 17} fontFamily={INK_FONT.mono} fontSize="11" fill={INK.muted}>x₁</text>
      <text x={c.x - 16} y={c.y + 8} fontFamily={INK_FONT.mono} fontSize="11" fill={INK.muted}>x₂</text>
    </g>
  );
};

export const TwoIslandSheet: React.FC<{
  label?: string;
  index?: string;
  width?: number;
  height?: number;
  showPrior?: boolean;
  showTargets?: boolean;
  showAxes?: boolean;
  caption?: React.ReactNode;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  label = 'TOY UNIVERSE / TWO ISLANDS',
  index = 'TOY / 2-D',
  width = 600,
  height = 600,
  showPrior = true,
  showTargets = true,
  showAxes = true,
  caption,
  children,
  style,
}) => (
  <ToyFrame label={label} index={index} style={{ width, height, ...style }} caption={caption}>
    <svg viewBox={`0 0 ${PLOT.size} ${PLOT.size}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {showTargets && <TargetIslands />}
      {showPrior && <PriorCloud />}
      {showAxes && <ToyAxes />}
      {children}
    </svg>
  </ToyFrame>
);

export const CleanlinessRibbon: React.FC<{
  width?: number;
  left?: string;
  right?: string;
  tLabel?: string;
  progress?: number;
  style?: React.CSSProperties;
}> = ({ width = 600, left = 'noise', right = 'data', tLabel, progress = 1, style }) => (
  <div style={{ width, ...style }}>
    <div
      style={{
        position: 'relative',
        height: 9,
        background: `linear-gradient(90deg, rgba(24,24,18,0.22) 0%, rgba(31,59,224,0.18) ${28 * progress}%, rgba(46,107,86,0.35) 100%)`,
        border: `1px solid ${INK.line}`,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: `${Math.min(96, Math.max(2, progress * 100))}%`,
          top: -3,
          width: 2,
          height: 15,
          background: INK.red,
        }}
      />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 11, letterSpacing: '0.08em', color: INK.muted }}>
      <span>{left}</span>
      {tLabel ? <span>{tLabel}</span> : null}
      <span>{right}</span>
    </div>
  </div>
);

export const ScoreArrow: React.FC<{
  x: number;
  y: number;
  dx: number;
  dy: number;
  color?: string;
  label?: string;
  progress?: number;
}> = ({ x, y, dx, dy, color = INK.blue, label, progress = 1 }) => {
  const p0 = toyMap(x, y);
  const scale = 36;
  const p1 = { x: p0.x + dx * scale * progress, y: p0.y - dy * scale * progress };
  const id = `arrow-${color.replace('#', '')}`;
  return (
    <g>
      <defs>
        <marker id={id} markerWidth="7" markerHeight="7" refX="5.5" refY="2.8" orient="auto">
          <path d="M0,0 L5.5,2.8 L0,5.6" fill="none" stroke={color} strokeWidth="1.1" />
        </marker>
      </defs>
      <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={color} strokeWidth="1.8" markerEnd={`url(#${id})`} />
      {label ? (
        <text x={p1.x + 8} y={p1.y - 6} fontFamily={INK_FONT.mono} fontSize="11" fill={color}>
          {label}
        </text>
      ) : null}
    </g>
  );
};
