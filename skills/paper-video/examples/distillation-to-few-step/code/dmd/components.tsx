import React from 'react';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import { ToyFrame } from '../../../../video-kit/ink/kit';
import {
  PLOT,
  TOY,
  toyMap,
  TargetIslands,
  PriorCloud,
  StudentCloud,
  ToyAxes,
} from '../../../../video-kit/ink/toy';
import { rand, mix } from '../../../../anim';

export type Pt = { x: number; y: number };

const gauss = (n: number, cx: number, cy: number, sigma: number, seed: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const u = Math.max(1e-6, rand(seed + i * 3.1));
    const v = rand(seed + i * 7.7 + 4);
    const r = Math.sqrt(-2 * Math.log(u)) * sigma;
    const a = 2 * Math.PI * v;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

/** Deterministic point sets for the whole episode. Same toy, same parameters. */
export const PRIOR_PTS = gauss(86, 0, 0, TOY.priorSigma, 511);
export const A_PTS = gauss(86, TOY.A.x, TOY.A.y, 0.43, 733);
export const B_PTS = gauss(86, TOY.B.x, TOY.B.y, 0.43, 809);
export const BOTH_PTS = [...gauss(43, TOY.A.x, TOY.A.y, 0.4, 911), ...gauss(43, TOY.B.x, TOY.B.y, 0.4, 977)];
export const PARTIAL_PTS = [
  ...gauss(72, TOY.A.x, TOY.A.y, 0.42, 1201),
  ...gauss(14, 0.55, 0.68, 0.55, 1307),
];

export const lerpPts = (a: Pt[], b: Pt[], t: number): Pt[] =>
  a.map((p, i) => ({ x: mix(p.x, b[i].x, t), y: mix(p.y, b[i].y, t) }));

/** Cubic branch from the prior to one island. dir = -1 for A, +1 for B. */
const branch = (dir: 1 | -1) => (u: number): Pt => {
  const p0 = { x: 0, y: 0 };
  const p1 = { x: 0.12 * dir, y: 0.92 };
  const p2 = { x: 1.72 * dir, y: 0.58 };
  const p3 = { x: 2 * dir, y: 0 };
  const v = 1 - u;
  return {
    x: v * v * v * p0.x + 3 * v * v * u * p1.x + 3 * v * u * u * p2.x + u * u * u * p3.x,
    y: v * v * v * p0.y + 3 * v * v * u * p1.y + 3 * v * u * u * p2.y + u * u * u * p3.y,
  };
};

export const bezA = branch(-1);
export const bezB = branch(1);

export const YFlow: React.FC<{ opacity?: number; color?: string }> = ({
  opacity = 1,
  color = INK.blue,
}) => {
  const q = (x: number, y: number) => toyMap(x, y);
  const a0 = q(0, 0);
  const a1 = q(-0.12, 0.92);
  const a2 = q(-1.72, 0.58);
  const a3 = q(-2, 0);
  const b1 = q(0.12, 0.92);
  const b2 = q(1.72, 0.58);
  const b3 = q(2, 0);
  const s0 = q(0, -2.15);
  const s1 = q(0, -1.4);
  const s2 = q(0, -0.65);
  return (
    <g opacity={opacity} fill="none" stroke={color} strokeWidth="1" strokeLinecap="round">
      <path d={`M ${s0.x} ${s0.y} C ${s1.x} ${s1.y} ${s2.x} ${s2.y} ${a0.x} ${a0.y}`} strokeDasharray="4 6" opacity="0.5" />
      <path d={`M ${a0.x} ${a0.y} C ${a1.x} ${a1.y} ${a2.x} ${a2.y} ${a3.x} ${a3.y}`} strokeDasharray="4 6" opacity="0.62" />
      <path d={`M ${a0.x} ${a0.y} C ${b1.x} ${b1.y} ${b2.x} ${b2.y} ${b3.x} ${b3.y}`} strokeDasharray="4 6" opacity="0.62" />
    </g>
  );
};

export const ToySheet: React.FC<{
  width?: number;
  height?: number;
  label?: string;
  index?: string;
  showPrior?: boolean;
  showTargets?: boolean;
  showAxes?: boolean;
  caption?: React.ReactNode;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  width = 620,
  height = 620,
  label = 'TOY UNIVERSE / TWO ISLANDS',
  index = 'SCHEMATIC',
  showPrior = true,
  showTargets = true,
  showAxes = true,
  caption,
  children,
  style,
}) => (
  <ToyFrame label={label} index={index} style={{ width, height, ...style }} caption={caption}>
    <svg
      viewBox={`0 0 ${PLOT.size} ${PLOT.size}`}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      {showTargets && <TargetIslands />}
      {showPrior && <PriorCloud />}
      {showAxes && <ToyAxes />}
      {children}
    </svg>
  </ToyFrame>
);

export const ToyLegend: React.FC<{ compact?: boolean; style?: React.CSSProperties }> = ({
  compact = false,
  style,
}) => {
  const items = [
    { c: INK.green, t: 'target / p_real' },
    { c: INK.gray, t: 'prior' },
    { c: INK.orange, t: 'student / p_fake' },
    { c: INK.blue, t: 'probe P' },
  ];
  return (
    <div
      style={{
        display: 'flex',
        gap: compact ? 13 : 20,
        alignItems: 'center',
        fontFamily: INK_FONT.mono,
        fontSize: compact ? 12 : 13,
        letterSpacing: '0.05em',
        color: INK.muted,
        ...style,
      }}
    >
      {items.map((it) => (
        <span key={it.t} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 6, height: 6, background: it.c, opacity: 0.8 }} />
          {it.t}
        </span>
      ))}
    </div>
  );
};

export const CompassArrow: React.FC<{
  x: number;
  y: number;
  dx: number;
  dy: number;
  color?: string;
  label?: string;
  draw?: number;
  labelDx?: number;
  labelDy?: number;
}> = ({ x, y, dx, dy, color = INK.blue, label, draw = 1, labelDx = 7, labelDy = -6 }) => {
  const p0 = toyMap(x, y);
  const p1 = toyMap(x + dx * draw, y + dy * draw);
  const id = `ca-${color.replace('#', '')}-${Math.round(x * 97)}-${Math.round(y * 89)}-${Math.round(dx * 83)}-${Math.round(dy * 79)}`;
  return (
    <g>
      <defs>
        <marker id={id} markerWidth="7" markerHeight="7" refX="5.6" refY="2.8" orient="auto">
          <path d="M0,0 L5.6,2.8 L0,5.6" fill="none" stroke={color} strokeWidth="1.15" />
        </marker>
      </defs>
      <line
        x1={p0.x}
        y1={p0.y}
        x2={p1.x}
        y2={p1.y}
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        markerEnd={`url(#${id})`}
      />
      {label ? (
        <text
          x={p1.x + labelDx}
          y={p1.y + labelDy}
          fontFamily={INK_FONT.mono}
          fontSize="12"
          fill={color}
          opacity={0.95}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};

export const ScoreCompass: React.FC<{ draw?: number; showUpdate?: boolean; label?: boolean }> = ({
  draw = 1,
  showUpdate = true,
  label = true,
}) => {
  const x = -0.92;
  const y = 0.92;
  const p = toyMap(x, y);
  return (
    <g>
      <circle cx={p.x} cy={p.y} r="8.5" fill={INK.paper} stroke={INK.lineStrong} strokeWidth="0.8" strokeDasharray="2 2" />
      <CompassArrow x={x} y={y} dx={-0.34} dy={-0.38} color={INK.blue} label={label ? 's_real' : undefined} draw={draw} labelDx={-34} labelDy={-7} />
      <CompassArrow x={x} y={y} dx={-0.72} dy={-0.62} color={INK.red} label={label ? 's_fake' : undefined} draw={draw} labelDx={6} labelDy={-6} />
      {showUpdate ? (
        <CompassArrow x={x} y={y} dx={0.46} dy={0.3} color={INK.ink} label={label ? 'descent' : undefined} draw={draw} labelDx={5} labelDy={-5} />
      ) : null}
    </g>
  );
};

export const NoiseHalo: React.FC<{ x: number; y: number; opacity?: number; label?: string }> = ({
  x,
  y,
  opacity = 1,
  label = 'x_t',
}) => {
  const c = toyMap(x, y);
  const dots = Array.from({ length: 18 }, (_, i) => {
    const a = rand(3900 + i * 7.3) * Math.PI * 2;
    const r = 10 + rand(4100 + i * 3.7) * 25;
    return { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r };
  });
  return (
    <g opacity={opacity}>
      <circle cx={c.x} cy={c.y} r="30" fill="rgba(31,59,224,0.05)" stroke={INK.blue} strokeWidth="0.8" strokeDasharray="2 4" opacity="0.65" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="1.6" fill={INK.blue} opacity="0.55" />
      ))}
      <text x={c.x + 34} y={c.y - 30} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
        {label}
      </text>
    </g>
  );
};

export const EmptyMode: React.FC<{ opacity?: number; label?: string }> = ({ opacity = 1, label = 'B / EMPTY' }) => {
  const b = toyMap(TOY.B.x, TOY.B.y);
  return (
    <g opacity={opacity}>
      <circle cx={b.x} cy={b.y} r="46" fill="none" stroke={INK.red} strokeWidth="1.2" strokeDasharray="4 5" />
      <line x1={b.x - 13} y1={b.y - 13} x2={b.x + 13} y2={b.y + 13} stroke={INK.red} strokeWidth="1.4" />
      <line x1={b.x - 13} y1={b.y + 13} x2={b.x + 13} y2={b.y - 13} stroke={INK.red} strokeWidth="1.4" />
      <text x={b.x - 28} y={b.y + 68} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
        {label}
      </text>
    </g>
  );
};

export const AnchorPairs: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const marks = [
    { x: -2.34, y: 0.3 },
    { x: -1.72, y: -0.28 },
    { x: -2.05, y: 0.06 },
    { x: 2.32, y: 0.28 },
    { x: 1.7, y: -0.27 },
    { x: 2.04, y: 0.05 },
  ];
  return (
    <g opacity={opacity}>
      {marks.map((m, i) => {
        const p = toyMap(m.x, m.y);
        return (
          <g key={i}>
            <path
              d={`M ${p.x} ${p.y - 5.5} L ${p.x + 5.5} ${p.y} L ${p.x} ${p.y + 5.5} L ${p.x - 5.5} ${p.y} Z`}
              fill={INK.paper}
              stroke={INK.green}
              strokeWidth="1.5"
            />
            <circle cx={p.x} cy={p.y} r="1.5" fill={INK.green} />
          </g>
        );
      })}
      <text
        x={toyMap(2.0, 0.95).x - 34}
        y={toyMap(2.0, 0.95).y}
        fontFamily={INK_FONT.mono}
        fontSize="12"
        fill={INK.green}
      >
        paired y
      </text>
    </g>
  );
};

export const ProbeAt: React.FC<{ x: number; y: number; label?: string; opacity?: number }> = ({
  x,
  y,
  label = 'P',
  opacity = 1,
}) => {
  const p = toyMap(x, y);
  return (
    <g opacity={opacity}>
      <circle cx={p.x} cy={p.y} r="11" fill={INK.paper} stroke={INK.blue} strokeWidth="1.3" />
      <circle cx={p.x} cy={p.y} r="4.4" fill={INK.blue} />
      <text x={p.x + 15} y={p.y - 11} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
        {label}
      </text>
    </g>
  );
};

export const StepNote: React.FC<{
  n: string;
  title: string;
  body: string;
  active: boolean;
  color: string;
  style?: React.CSSProperties;
}> = ({ n, title, body, active, color, style }) => (
  <div
    style={{
      position: 'relative',
      paddingLeft: 20,
      paddingTop: 12,
      paddingBottom: 12,
      borderTop: `1px solid ${active ? color : INK.line}`,
      opacity: active ? 1 : 0.44,
      ...style,
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 12,
        width: 3,
        height: active ? 42 : 10,
        background: active ? color : INK.lineStrong,
      }}
    />
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 9 }}>
      <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color }}>{n}</span>
      <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.11em', color: active ? color : INK.muted }}>
        {title}
      </span>
    </div>
    <div style={{ marginTop: 6, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.72, color: active ? INK.ink2 : INK.muted }}>
      {body}
    </div>
  </div>
);

export const WireLayer: React.FC<{
  paths: { d: string; color: string; draw: number; dashed?: boolean }[];
}> = ({ paths }) => (
  <svg
    viewBox="0 0 1920 1080"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
  >
    <defs>
      {paths.map((p, i) => (
        <marker key={i} id={`wirehead-${i}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6" fill="none" stroke={p.color} strokeWidth="1.25" />
        </marker>
      ))}
    </defs>
    {paths.map((p, i) =>
      p.dashed ? (
        <path
          key={i}
          d={p.d}
          fill="none"
          stroke={p.color}
          strokeWidth="1.3"
          strokeDasharray="5 6"
          opacity={0.55 * p.draw}
          markerEnd={p.draw > 0.85 ? `url(#wirehead-${i})` : undefined}
        />
      ) : (
        <path
          key={i}
          d={p.d}
          fill="none"
          stroke={p.color}
          strokeWidth="1.45"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - p.draw}
          markerEnd={p.draw > 0.85 ? `url(#wirehead-${i})` : undefined}
        />
      ),
    )}
  </svg>
);
