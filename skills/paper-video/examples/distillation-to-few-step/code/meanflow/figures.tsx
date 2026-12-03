import React, { useId } from 'react';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import { toyMap } from '../../../../video-kit/ink/toy';
import { CleanlinessRibbon } from '../../../../video-kit/ink/toy';
import { mix, rand } from '../../../../anim';

export type Pt = { x: number; y: number };

export type Cubic = {
  p0: Pt;
  p1: Pt;
  p2: Pt;
  p3: Pt;
};

/** The shared probe starts at the prior centre. All toy parameters are schematic. */
export const PROBE_START: Pt = { x: 0, y: 0 };
export const ISLAND_A: Pt = { x: -2, y: 0 };
export const ISLAND_B: Pt = { x: 2, y: 0 };

/**
 * Two curved marginal branches from the prior to the two islands.
 * The shape is deliberately non-linear: a single tangent step cannot land on A.
 */
export const PATH_A: Cubic = {
  p0: PROBE_START,
  p1: { x: -0.38, y: 1.52 },
  p2: { x: -1.92, y: 1.82 },
  p3: { x: -2.0, y: 0.02 },
};

export const PATH_B: Cubic = {
  p0: PROBE_START,
  p1: { x: 0.38, y: -1.52 },
  p2: { x: 1.92, y: -1.82 },
  p3: { x: 2.0, y: -0.02 },
};

export const cubicPoint = (b: Cubic, a: number): Pt => {
  const u = 1 - a;
  return {
    x: u * u * u * b.p0.x + 3 * u * u * a * b.p1.x + 3 * u * a * a * b.p2.x + a * a * a * b.p3.x,
    y: u * u * u * b.p0.y + 3 * u * u * a * b.p1.y + 3 * u * a * a * b.p2.y + a * a * a * b.p3.y,
  };
};

export const cubicTangent = (b: Cubic, a: number): Pt => {
  const u = 1 - a;
  return {
    x: 3 * u * u * (b.p1.x - b.p0.x) + 6 * u * a * (b.p2.x - b.p1.x) + 3 * a * a * (b.p3.x - b.p2.x),
    y: 3 * u * u * (b.p1.y - b.p0.y) + 6 * u * a * (b.p2.y - b.p1.y) + 3 * a * a * (b.p3.y - b.p2.y),
  };
};

export const MID_A: Pt = cubicPoint(PATH_A, 0.54);

export const unit = (p: Pt): Pt => {
  const n = Math.hypot(p.x, p.y) || 1;
  return { x: p.x / n, y: p.y / n };
};

export const along = (p: Pt, dir: Pt, length: number): Pt => {
  const u = unit(dir);
  return { x: p.x + u.x * length, y: p.y + u.y * length };
};

export const tangentAt = (b: Cubic, a: number, length = 1.4): Pt => {
  const point = cubicPoint(b, a);
  return along(point, cubicTangent(b, a), length);
};

const svgPoint = (p: Pt) => toyMap(p.x, p.y);

export const pathD = (b: Cubic): string => {
  const p0 = svgPoint(b.p0);
  const p1 = svgPoint(b.p1);
  const p2 = svgPoint(b.p2);
  const p3 = svgPoint(b.p3);
  return `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`;
};

export const InkPath: React.FC<{
  path: Cubic;
  p?: number;
  color?: string;
  width?: number;
  dashed?: boolean;
  opacity?: number;
  showTip?: boolean;
}> = ({ path, p = 1, color = INK.blue, width = 2, dashed = false, opacity = 1, showTip = true }) => {
  const tip = cubicPoint(path, p);
  const q = svgPoint(tip);
  return (
    <g opacity={opacity * (dashed ? p : 1)}>
      <path
        d={pathD(path)}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={dashed ? '0.018 0.016' : '1'}
        strokeDashoffset={dashed ? 0 : 1 - p}
      />
      {showTip && p > 0.02 && p < 0.995 ? <circle cx={q.x} cy={q.y} r={Math.max(2.6, width * 1.7)} fill={color} /> : null}
    </g>
  );
};

export const SvgText: React.FC<{
  at: Pt;
  children: React.ReactNode;
  color?: string;
  dx?: number;
  dy?: number;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  mono?: boolean;
  weight?: number;
  opacity?: number;
}> = ({ at, children, color = INK.ink2, dx = 0, dy = 0, size = 11, anchor = 'start', mono = true, weight = 400, opacity = 1 }) => {
  const q = svgPoint(at);
  return (
    <text
      x={q.x + dx}
      y={q.y + dy}
      fill={color}
      fontFamily={mono ? INK_FONT.mono : INK_FONT.sans}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      opacity={opacity}
    >
      {children}
    </text>
  );
};

export const ToyArrow: React.FC<{
  from: Pt;
  to: Pt;
  color?: string;
  width?: number;
  dashed?: boolean;
  p?: number;
  label?: string;
  labelDx?: number;
  labelDy?: number;
  labelSize?: number;
  opacity?: number;
  head?: boolean;
}> = ({
  from,
  to,
  color = INK.blue,
  width = 2,
  dashed = false,
  p = 1,
  label,
  labelDx = 7,
  labelDy = -7,
  labelSize = 11,
  opacity = 1,
  head = true,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const a = svgPoint(from);
  const b = svgPoint(to);
  const tip = { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) };
  const markerId = `mf-head-${uid}`;
  return (
    <g opacity={opacity}>
      <defs>
        <marker id={markerId} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6.5,3 L0,6" fill="none" stroke={color} strokeWidth="1.25" />
        </marker>
      </defs>
      <line
        x1={a.x}
        y1={a.y}
        x2={tip.x}
        y2={tip.y}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? '6 6' : undefined}
        markerEnd={head && p > 0.04 ? `url(#${markerId})` : undefined}
      />
      {label ? (
        <text
          x={tip.x + labelDx}
          y={tip.y + labelDy}
          fill={color}
          fontFamily={INK_FONT.mono}
          fontSize={labelSize}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};

export const TangentArrows: React.FC<{
  path: Cubic;
  params: number[];
  length?: number;
  color?: string;
  p?: number;
  width?: number;
  label?: string;
  labelled?: number;
}> = ({ path, params, length = 0.38, color = INK.blue2, p = 1, width = 1.5, label = 'v', labelled = 0 }) => {
  return (
    <g>
      {params.map((a, i) => {
        const local = Math.max(0, Math.min(1, (p - i / Math.max(1, params.length)) / 0.28));
        const start = cubicPoint(path, a);
        const end = tangentAt(path, a, length);
        return (
          <ToyArrow
            key={`${a}-${i}`}
            from={start}
            to={end}
            color={color}
            width={width}
            p={local}
            head
            label={i === labelled && local > 0.65 ? label : undefined}
            labelSize={10}
            opacity={0.95}
          />
        );
      })}
    </g>
  );
};

export const ProbeDot: React.FC<{ at: Pt; label?: string; opacity?: number }> = ({ at, label = 'P', opacity = 1 }) => {
  const q = svgPoint(at);
  return (
    <g opacity={opacity}>
      <circle cx={q.x} cy={q.y} r={10} fill={INK.paper} stroke={INK.blue} strokeWidth={1.2} />
      <circle cx={q.x} cy={q.y} r={4.2} fill={INK.blue} />
      <text x={q.x + 14} y={q.y - 10} fontFamily={INK_FONT.mono} fontSize={9} fill={INK.blue}>
        {label}
      </text>
    </g>
  );
};

export const ProbeOnPath: React.FC<{ path: Cubic; a: number; label?: string; opacity?: number }> = ({
  path,
  a,
  label = 'P',
  opacity = 1,
}) => <ProbeDot at={cubicPoint(path, a)} label={label} opacity={opacity} />;

export const CrossMark: React.FC<{ at: Pt; size?: number; color?: string; opacity?: number; p?: number }> = ({
  at,
  size = 9,
  color = INK.red,
  opacity = 1,
  p = 1,
}) => {
  const q = svgPoint(at);
  return (
    <g opacity={opacity * p}>
      <line x1={q.x - size} y1={q.y - size} x2={q.x + size} y2={q.y + size} stroke={color} strokeWidth={2.4} strokeLinecap="round" />
      <line x1={q.x + size} y1={q.y - size} x2={q.x - size} y2={q.y + size} stroke={color} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
};

export const LandingRing: React.FC<{ at: Pt; p?: number; color?: string }> = ({ at, p = 1, color = INK.green }) => {
  const q = svgPoint(at);
  return (
    <g opacity={p}>
      <circle cx={q.x} cy={q.y} r={mix(24, 14, p)} fill="none" stroke={color} strokeWidth={2} opacity={0.8} />
      <circle cx={q.x} cy={q.y} r={mix(34, 22, p)} fill="none" stroke={color} strokeWidth={1} opacity={0.35} />
    </g>
  );
};

/** A bracket above a ribbon that marks the interval [r, t]. */
export const IntervalBar: React.FC<{
  width?: number;
  tPct?: number;
  rPct?: number;
  style?: React.CSSProperties;
  compact?: boolean;
}> = ({ width = 620, tPct = 8, rPct = 64, style, compact = false }) => {
  const left = Math.min(tPct, rPct);
  const right = Math.max(tPct, rPct);
  return (
    <div style={{ width, ...style }}>
      <div style={{ position: 'relative', height: compact ? 44 : 56 }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 12,
            height: 8,
            background: `linear-gradient(90deg, rgba(24,24,18,0.24) 0%, rgba(31,59,224,0.20) 44%, rgba(46,107,86,0.38) 100%)`,
            border: `1px solid ${INK.line}`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `${tPct}%`,
            bottom: 7,
            width: 2,
            height: 18,
            background: INK.blue,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `${rPct}%`,
            bottom: 7,
            width: 2,
            height: 18,
            background: INK.green,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `${left}%`,
            width: `${right - left}%`,
            bottom: 31,
            borderTop: `1px solid ${INK.ink2}`,
            borderLeft: `1px solid ${INK.ink2}`,
            borderRight: `1px solid ${INK.ink2}`,
            height: 8,
          }}
        />
        <span
          style={{
            position: 'absolute',
            left: `${tPct}%`,
            bottom: 43,
            transform: 'translateX(-50%)',
            fontFamily: INK_FONT.mono,
            fontSize: 16,
            color: INK.blue,
          }}
        >
          t
        </span>
        <span
          style={{
            position: 'absolute',
            left: `${rPct}%`,
            bottom: 43,
            transform: 'translateX(-50%)',
            fontFamily: INK_FONT.mono,
            fontSize: 16,
            color: INK.green,
          }}
        >
          r
        </span>
        {!compact && (
          <div
            style={{
              position: 'absolute',
              left: `${(left + right) / 2}%`,
              bottom: 38,
              transform: 'translateX(-50%)',
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              letterSpacing: '0.08em',
              color: INK.muted,
              background: INK.paper,
              padding: '0 5px',
            }}
          >
            interval t − r
          </div>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 1,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.06em',
          color: INK.muted,
        }}
      >
        <span>noise · paper t = 1</span>
        <span>data · paper t = 0</span>
      </div>
    </div>
  );
};

export const SimpleRibbon: React.FC<{ width?: number; progress?: number; label?: string }> = ({
  width = 620,
  progress = 0.62,
  label = 'paper t: 1 → 0',
}) => (
  <CleanlinessRibbon width={width} progress={progress} tLabel={label} left="noise" right="data" />
);

/** A small (r, t) sampling plane: diagonal r = t is the Flow Matching anchor. */
export const TwoTimePlane: React.FC<{ size?: number; p?: number; style?: React.CSSProperties }> = ({
  size = 230,
  p = 1,
  style,
}) => {
  const pad = 30;
  const span = size - pad * 2;
  const x = (r: number) => pad + r * span;
  const y = (t: number) => size - pad - t * span;
  const diagonal = Array.from({ length: 15 }, (_, i) => i / 14);
  const above: [number, number][] = [
    [0.16, 0.34],
    [0.28, 0.52],
    [0.44, 0.68],
    [0.62, 0.83],
    [0.12, 0.22],
    [0.72, 0.9],
  ];
  return (
    <div style={{ width: size, height: size + 20, position: 'relative', ...style }}>
      <svg viewBox={`0 0 ${size} ${size}`} style={{ width: size, height: size, display: 'block' }}>
        <line x1={pad} y1={size - pad} x2={size - pad} y2={size - pad} stroke={INK.ink} strokeWidth="1" />
        <line x1={pad} y1={size - pad} x2={pad} y2={pad} stroke={INK.ink} strokeWidth="1" />
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke={INK.green} strokeWidth="1.6" opacity={0.8} />
        {diagonal.slice(0, Math.max(1, Math.round(diagonal.length * p))).map((v, i) => (
          <circle key={`d${i}`} cx={x(v)} cy={y(v)} r="3.1" fill={INK.green} opacity="0.82" />
        ))}
        {above.slice(0, Math.max(0, Math.round(above.length * Math.max(0, p * 1.25 - 0.25)))).map(([r, t], i) => (
          <circle key={`a${i}`} cx={x(r)} cy={y(t)} r="3.1" fill={INK.blue} opacity="0.82" />
        ))}
        <text x={size - pad} y={size - pad + 15} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          r
        </text>
        <text x={pad - 15} y={pad - 3} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          t
        </text>
        <text x={x(0.44)} y={y(0.68)} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
          r = t → u = v
        </text>
      </svg>
      <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.06em', marginLeft: pad }}>
        75% on diagonal / 25% off-diagonal
      </div>
    </div>
  );
};

/** Deterministic FID chart used in the evidence act. */
export type FidPoint = {
  fid: number;
  x: number;
  label: string;
  sub?: string;
  nfe: '1' | '2' | 'multi';
  above?: boolean;
};

export const FID_POINTS: FidPoint[] = [
  { fid: 6.17, x: 6.17, label: '6.17', sub: 'B/2 · 1 NFE', nfe: '1', above: true },
  { fid: 5.01, x: 5.01, label: '5.01', sub: 'M/2 · 1 NFE', nfe: '1', above: false },
  { fid: 3.84, x: 3.84, label: '3.84', sub: 'L/2 · 1 NFE', nfe: '1', above: true },
  { fid: 3.43, x: 3.43, label: '3.43', sub: 'XL/2 · 1 NFE', nfe: '1', above: false },
  { fid: 2.93, x: 2.93, label: '2.93', sub: 'XL/2 · 2 NFE', nfe: '2', above: true },
  { fid: 2.20, x: 2.20, label: '2.20', sub: 'XL/2+ · 2 NFE', nfe: '2', above: false },
  { fid: 2.06, x: 2.06, label: '2.06', sub: 'SiT · 250×2', nfe: 'multi', above: true },
];

export const fidColor = (nfe: FidPoint['nfe']) =>
  nfe === '1' ? INK.orange : nfe === '2' ? INK.blue : INK.muted;

export const FidAxis: React.FC<{
  width?: number;
  p?: number;
  highlight?: number;
  style?: React.CSSProperties;
}> = ({ width = 950, p = 1, highlight = 0, style }) => {
  const h = 300;
  const padL = 52;
  const padR = 34;
  const axisY = 196;
  const min = 1.9;
  const max = 6.55;
  const x = (v: number) => padL + ((v - min) / (max - min)) * (width - padL - padR);
  const ticks = [2, 3, 4, 5, 6];
  return (
    <div style={{ position: 'relative', width, height: h, ...style }}>
      <svg viewBox={`0 0 ${width} ${h}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <line x1={padL} y1={axisY} x2={width - padR} y2={axisY} stroke={INK.ink} strokeWidth="1" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} y1={axisY - 5} x2={x(t)} y2={axisY + 5} stroke={INK.ink2} strokeWidth="1" />
            <text x={x(t)} y={axisY + 21} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
              {t}
            </text>
          </g>
        ))}
        <text x={padL - 12} y={axisY + 4} textAnchor="end" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          FID ↓
        </text>
        {FID_POINTS.map((pt, i) => {
          const local = Math.max(0, Math.min(1, (p - i * 0.075) / 0.22));
          if (local <= 0) return null;
          const px = x(pt.x);
          const py = axisY;
          const color = fidColor(pt.nfe);
          const isHl = Math.abs(pt.fid - highlight) < 0.001;
          return (
            <g key={pt.label} opacity={local}>
              {isHl ? <circle cx={px} cy={py} r={18 + 10 * (1 - local)} fill="none" stroke={INK.red} strokeWidth="1.5" opacity="0.8" /> : null}
              <circle cx={px} cy={py} r={isHl ? 6.2 : 4.4} fill={color} />
              <line x1={px} y1={py - 8} x2={px} y2={pt.above ? py - 42 : py + 42} stroke={color} strokeWidth="0.8" opacity="0.55" />
              <text
                x={px}
                y={pt.above ? py - 52 : py + 57}
                textAnchor="middle"
                fontFamily={INK_FONT.display}
                fontSize={isHl ? 30 : 22}
                fill={isHl ? INK.red : color}
              >
                {pt.label}
              </text>
              <text
                x={px}
                y={pt.above ? py - 36 : py + 72}
                textAnchor="middle"
                fontFamily={INK_FONT.mono}
                fontSize="12"
                fill={INK.muted}
              >
                {pt.sub}
              </text>
            </g>
          );
        })}
        <text x={padL} y={axisY + 96} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          FID-50K · ImageNet-256 · lower is better
        </text>
      </svg>
    </div>
  );
};

export const MiniStepDots: React.FC<{ path: Cubic; count?: number; p?: number; color?: string }> = ({
  path,
  count = 16,
  p = 1,
  color = INK.blue,
}) => {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const a = i / Math.max(1, count - 1);
        const local = Math.max(0, Math.min(1, (p - i * 0.035) / 0.25));
        if (local <= 0) return null;
        const q = svgPoint(cubicPoint(path, a));
        return <circle key={i} cx={q.x} cy={q.y} r={2.2} fill={color} opacity={0.75 * local} />;
      })}
    </g>
  );
};

export const ScatterA: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <g opacity={opacity}>
    {Array.from({ length: 12 }, (_, i) => {
      const q = svgPoint({ x: -2 + (rand(31 + i * 7.2) - 0.5) * 0.8, y: (rand(71 + i * 3.7) - 0.5) * 0.7 });
      return <circle key={i} cx={q.x} cy={q.y} r="2.4" fill={INK.green} opacity="0.72" />;
    })}
  </g>
);
