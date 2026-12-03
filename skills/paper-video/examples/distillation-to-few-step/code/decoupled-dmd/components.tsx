import React from 'react';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import { ToyFrame } from '../../../../video-kit/ink/kit';
import { TOY, toyMap, TargetIslands, ToyAxes } from '../../../../video-kit/ink/toy';
import { progress, mix, rand } from '../../../../anim';

export type Pt = { x: number; y: number };

export const lerpPt = (a: Pt, b: Pt, p: number): Pt => ({
  x: mix(a.x, b.x, p),
  y: mix(a.y, b.y, p),
});

const gaussianPoints = (n: number, cx: number, cy: number, sigma: number, seed: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const u = Math.max(1e-6, rand(seed + i * 3.17));
    const v = rand(seed + i * 7.71 + 4.2);
    const r = Math.sqrt(-2 * Math.log(u)) * sigma;
    const a = 2 * Math.PI * v;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

/** Deterministic particle sets. All toy parameters are illustrative, not paper experiments. */
export const N_PARTICLES = 150;
export const STUDENT_PRIOR = gaussianPoints(N_PARTICLES, 0, 0, 1.06, 911);
export const STUDENT_TARGET: Pt[] = Array.from({ length: N_PARTICLES }, (_, i) => {
  const c = i % 2 === 0 ? TOY.A : TOY.B;
  const jx = (rand(1200 + i * 2.31) - 0.5) * 1.15;
  const jy = (rand(2200 + i * 3.73) - 0.5) * 1.05;
  return { x: c.x + jx, y: c.y + jy };
});
/** CFG-off cold-open failure: the student never resolves either island. */
export const STUDENT_STALLED = gaussianPoints(N_PARTICLES, 0.08, 0.02, 0.56, 3301);
/** CA-only long-run failure: mode collapse toward island A. */
export const STUDENT_COLLAPSED_A = gaussianPoints(N_PARTICLES, TOY.A.x, TOY.A.y, 0.5, 4401);

export const blendCloud = (from: Pt[], to: Pt[], p: number): Pt[] =>
  from.map((a, i) => lerpPt(a, to[i] ?? to[to.length - 1], p));

export const ParticleCloud: React.FC<{
  points: Pt[];
  color?: string;
  opacity?: number;
  radius?: number;
  artifacts?: number;
}> = ({ points, color = INK.orange, opacity = 1, radius = 2.5, artifacts = 0 }) => {
  const speck = Math.max(0, Math.min(1, artifacts));
  return (
    <g opacity={opacity}>
      {points.map((p, i) => {
        const q = toyMap(p.x, p.y);
        const isSpeck = speck > 0 && i % 5 < speck * 5;
        const ox = isSpeck ? (rand(7000 + i * 5.13) - 0.5) * 12 : 0;
        const oy = isSpeck ? (rand(7600 + i * 4.37) - 0.5) * 12 : 0;
        return (
          <circle
            key={i}
            cx={q.x + ox}
            cy={q.y + oy}
            r={isSpeck ? radius * 1.5 : radius}
            fill={isSpeck ? INK.red : color}
            opacity={isSpeck ? 0.72 : 0.78}
          />
        );
      })}
    </g>
  );
};

export const SpearShield: React.FC<{
  spear?: number;
  shield?: number;
  scan?: number;
  spearLabel?: boolean;
  shieldLabel?: boolean;
}> = ({ spear = 0, shield = 0, scan = 0, spearLabel = true, shieldLabel = true }) => {
  const a = toyMap(-2.75, -2.55);
  const b = toyMap(2.55, 2.35);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const head = 15;
  const hx = b.x;
  const hy = b.y;
  const left = { x: hx - ux * head - uy * head * 0.42, y: hy - uy * head + ux * head * 0.42 };
  const right = { x: hx - ux * head + uy * head * 0.42, y: hy - uy * head - ux * head * 0.42 };
  const center = toyMap(0.05, 0.05);
  const shieldPath = [
    `M ${center.x} ${center.y - 92}`,
    `L ${center.x + 66} ${center.y - 48}`,
    `L ${center.x + 52} ${center.y + 48}`,
    `L ${center.x} ${center.y + 88}`,
    `L ${center.x - 52} ${center.y + 48}`,
    `L ${center.x - 66} ${center.y - 48}`,
    'Z',
  ].join(' ');
  return (
    <g>
      {shield > 0 && (
        <g opacity={shield}>
          <path
            d={shieldPath}
            fill="rgba(31,59,224,0.045)"
            stroke={INK.blue}
            strokeWidth="2"
            strokeDasharray="10 8"
          />
          <line
            x1={center.x - 64}
            y1={center.y - 92 + 184 * scan}
            x2={center.x + 64}
            y2={center.y - 92 + 184 * scan}
            stroke={INK.blue}
            strokeWidth="1"
            opacity={0.45}
          />
          {shieldLabel && (
            <text x={center.x - 30} y={center.y + 112} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
              DM / SHIELD
            </text>
          )}
        </g>
      )}
      {spear > 0 && (
        <g opacity={spear}>
          <line
            x1={a.x}
            y1={a.y}
            x2={mix(a.x, b.x, spear)}
            y2={mix(a.y, b.y, spear)}
            stroke={INK.red}
            strokeWidth="2.6"
          />
          {spear > 0.9 && (
            <>
              <polygon points={`${hx},${hy} ${left.x},${left.y} ${right.x},${right.y}`} fill={INK.red} />
              <polygon
                points={`${hx + ux * 8},${hy + uy * 8 - 8} ${hx + ux * 8 + 8},${hy + uy * 8} ${hx + ux * 8},${hy + uy * 8 + 8} ${hx + ux * 8 - 8},${hy + uy * 8}`}
                fill="none"
                stroke={INK.red}
                strokeWidth="1"
              />
            </>
          )}
          {spearLabel && (
            <text
              x={mix(a.x, b.x, spear * 0.55) + 10}
              y={mix(a.y, b.y, spear * 0.55) - 8}
              fontFamily={INK_FONT.mono}
              fontSize="12"
              fill={INK.red}
            >
              CA / SPEAR
            </text>
          )}
        </g>
      )}
    </g>
  );
};

export const Emblem: React.FC<{ spear: number; shield: number }> = ({ spear, shield }) => {
  const a = toyMap(-2.8, -2.5);
  const b = toyMap(2.35, 2.3);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const head = 20;
  const left = { x: b.x - ux * head - uy * head * 0.4, y: b.y - uy * head + ux * head * 0.4 };
  const right = { x: b.x - ux * head + uy * head * 0.4, y: b.y - uy * head - ux * head * 0.4 };
  const c = toyMap(0, 0);
  return (
    <svg viewBox="0 0 600 600" style={{ width: '100%', height: '100%' }}>
      <TargetIslands opacity={0.34} showDots={false} />
      <g opacity={shield}>
        <path
          d={`M ${c.x} ${c.y - 122} L ${c.x + 88} ${c.y - 62} L ${c.x + 70} ${c.y + 66} L ${c.x} ${c.y + 120} L ${c.x - 70} ${c.y + 66} L ${c.x - 88} ${c.y - 62} Z`}
          fill="rgba(31,59,224,0.04)"
          stroke={INK.blue}
          strokeWidth="2.2"
          strokeDasharray="12 9"
        />
        <text x={c.x - 40} y={c.y + 158} fontFamily={INK_FONT.mono} fontSize="14" fill={INK.blue}>
          DM / SHIELD
        </text>
      </g>
      <g opacity={spear}>
        <line x1={a.x} y1={a.y} x2={mix(a.x, b.x, spear)} y2={mix(a.y, b.y, spear)} stroke={INK.red} strokeWidth="3.2" />
        {spear > 0.9 && (
          <>
            <polygon points={`${b.x},${b.y} ${left.x},${left.y} ${right.x},${right.y}`} fill={INK.red} />
            <polygon
              points={`${b.x + ux * 10},${b.y + uy * 10 - 9} ${b.x + ux * 10 + 9},${b.y + uy * 10} ${b.x + ux * 10},${b.y + uy * 10 + 9} ${b.x + ux * 10 - 9},${b.y + uy * 10}`}
              fill="none"
              stroke={INK.red}
              strokeWidth="1"
            />
          </>
        )}
      </g>
      <text x={a.x - 6} y={a.y + 22} fontFamily={INK_FONT.mono} fontSize="14" fill={INK.red}>
        CA / SPEAR
      </text>
    </svg>
  );
};

export const ClockStrip: React.FC<{
  kind: 'engine' | 'shield' | 'shared';
  start?: number;
  frame: number;
  width?: number;
  active?: boolean;
  compact?: boolean;
}> = ({ kind, start = 0, frame, width = 700, active = true, compact = false }) => {
  const p = progress(frame, start, start + 24);
  const tFrac = 0.35;
  const color = kind === 'engine' ? INK.red : kind === 'shield' ? INK.blue : INK.gray;
  const label =
    kind === 'engine' ? 'ENGINE / τ_CA ~ U(t, 1)' : kind === 'shield' ? 'SHIELD / τ_DM ~ U(0, 1)' : 'COUPLED / ONE DRAW FOR BOTH';
  const sub =
    kind === 'engine'
      ? 'only the unresolved range (τ > t)'
      : kind === 'shield'
        ? 'the full noise range, globally'
        : 'same schedule, two jobs — roles blur';
  const left = kind === 'engine' ? tFrac * 100 : 0;
  const right = kind === 'engine' ? 100 : 100;
  const drawnRight = kind === 'engine' ? mix(left, right, p) : mix(0, right, p);
  return (
    <div style={{ width, opacity: active ? 1 : 0.34, transition: 'opacity 200ms' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: compact ? 5 : 8 }}>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: compact ? 8 : 9, letterSpacing: '0.1em', color }}>
          {label}
        </span>
        <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>{sub}</span>
      </div>
      <div style={{ position: 'relative', height: compact ? 22 : 30 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 12, height: 1, background: 'rgba(24,24,18,0.24)' }} />
        <div
          style={{
            position: 'absolute',
            left: `${left}%`,
            width: `${Math.max(0, drawnRight - left)}%`,
            top: 10,
            height: compact ? 3 : 5,
            background: color,
          }}
        />
        <span style={{ position: 'absolute', left: 0, top: 12, width: 1, height: compact ? 7 : 10, background: INK.ink2 }} />
        <span style={{ position: 'absolute', left: '100%', top: 12, width: 1, height: compact ? 7 : 10, background: INK.ink2 }} />
        {kind !== 'shield' && (
          <span style={{ position: 'absolute', left: `${tFrac * 100}%`, top: 7, width: 2, height: compact ? 13 : 18, background: INK.red }} />
        )}
        {kind === 'engine' && (
          <span style={{ position: 'absolute', left: `${tFrac * 100 - 1.5}%`, top: compact ? 23 : 31, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>
            t
          </span>
        )}
        {kind === 'shared' && (
          <span style={{ position: 'absolute', right: 0, top: -1, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.red }}>
            ×
          </span>
        )}
      </div>
      {!compact && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.06em', color: INK.muted }}>
          <span>τ = 0 / NOISE</span>
          <span>τ = 1 / CLEAN</span>
        </div>
      )}
    </div>
  );
};

export const QualityGauge: React.FC<{ value: number; frame: number; start?: number; width?: number }> = ({
  value,
  frame,
  start = 0,
  width = 330,
}) => {
  const p = progress(frame, start, start + 16);
  const v = Math.max(0.04, Math.min(0.96, value));
  return (
    <div style={{ width }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
        <span>QUALITY / SCHEMATIC</span>
        <span>{v < 0.35 ? 'ARTIFACTS' : v > 0.72 ? 'CLEAN' : 'UNRESOLVED'}</span>
      </div>
      <div style={{ position: 'relative', height: 8, marginTop: 7, background: 'rgba(24,24,18,0.10)', border: `1px solid ${INK.line}` }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: `${mix(0, v, p) * 100}%`,
            background: v < 0.35 ? INK.red : v > 0.72 ? INK.green : INK.yellow,
            opacity: 0.72,
          }}
        />
        <span
          style={{
            position: 'absolute',
            left: `calc(${mix(0, v, p) * 100}% - 1px)`,
            top: -5,
            width: 2,
            height: 16,
            background: INK.ink,
          }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
        <span>noisy / oversaturated</span>
        <span>crisp edges</span>
      </div>
    </div>
  );
};

export const NamingNote: React.FC<{
  frame: number;
  start: number;
  style?: React.CSSProperties;
  compact?: boolean;
}> = ({ frame, start, style, compact = false }) => {
  const p = progress(frame, start, start + 18);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${mix(8, 0, p)}px)`,
        borderTop: `2px solid ${INK.red}`,
        paddingTop: compact ? 8 : 10,
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: compact ? 5 : 8 }}>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: compact ? 8 : 9, letterSpacing: '0.14em', color: INK.red }}>
          NAMING NOTE
        </span>
        <span style={{ fontFamily: INK_FONT.serif, fontSize: compact ? 14 : 17, color: INK.ink }}>
          这篇不是 DMD2。
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : '1fr 1fr', columnGap: 26, rowGap: 3 }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: compact ? 8 : 9, lineHeight: 1.55, color: INK.muted }}>
          <span style={{ color: INK.ink2 }}>DMD2</span> = Tianwei Yin et al. · 2024 · arXiv:2405.14867 · NeurIPS 2024
        </div>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: compact ? 8 : 9, lineHeight: 1.55, color: INK.muted }}>
          <span style={{ color: INK.red }}>THIS PAPER</span> = Dongyang Liu et al. · 2025 · arXiv:2511.22677 · ICLR 2026 Poster
        </div>
      </div>
    </div>
  );
};

export const ModeChip: React.FC<{ label: string; active: boolean; color: string }> = ({ label, active, color }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      padding: '5px 10px',
      border: `1px solid ${active ? color : INK.line}`,
      color: active ? color : INK.muted,
      background: active ? 'rgba(24,24,18,0.025)' : 'transparent',
      fontFamily: INK_FONT.mono,
      fontSize: 14,
      letterSpacing: '0.08em',
    }}
  >
    <span style={{ width: 6, height: 6, background: active ? color : 'rgba(24,24,18,0.18)' }} />
    {label}
  </span>
);

export const ForceDiagram: React.FC<{ width?: number; height?: number }> = ({ width = 420, height = 420 }) => {
  const sx = -0.45;
  const sy = 0.3;
  const p = toyMap(sx, sy);
  const target = toyMap(2.28, 0.46);
  return (
    <ToyFrame
      label="SCHEMATIC / FORCE DIAGRAM"
      index="FIG. M1"
      style={{ width, height }}
      caption="Blue / DM. Red / CFG augmentation. Schematic, not measured."
    >
      <svg viewBox="0 0 600 600" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <TargetIslands opacity={0.5} showDots={false} />
        <ToyAxes />
        <line x1={p.x} y1={p.y} x2={target.x} y2={target.y} stroke={INK.red} strokeWidth="1" strokeDasharray="4 5" opacity="0.55" />
        <polygon
          points={`${target.x},${target.y - 7} ${target.x + 7},${target.y} ${target.x},${target.y + 7} ${target.x - 7},${target.y}`}
          fill={INK.red}
          opacity="0.8"
        />
        <text x={target.x - 44} y={target.y - 16} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
          conditional
        </text>
        <line x1={p.x} y1={p.y} x2={p.x - 78} y2={p.y + 22} stroke={INK.blue} strokeWidth="2.2" />
        <polygon points={`${p.x - 78},${p.y + 22} ${p.x - 66},${p.y + 15} ${p.x - 68},${p.y + 28}`} fill={INK.blue} />
        <text x={p.x - 94} y={p.y + 48} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
          Δ_DM
        </text>
        <line x1={p.x} y1={p.y} x2={p.x + 92} y2={p.y - 26} stroke={INK.red} strokeWidth="2.6" />
        <polygon points={`${p.x + 92},${p.y - 26} ${p.x + 78},${p.y - 30} ${p.x + 84},${p.y - 17}`} fill={INK.red} />
        <text x={p.x + 30} y={p.y - 38} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
          (α−1)·Δ_cfg
        </text>
        <circle cx={p.x} cy={p.y} r="5" fill={INK.orange} />
        <circle cx={p.x} cy={p.y} r="9" fill="none" stroke={INK.orange} strokeWidth="1" opacity="0.5" />
        <text x={p.x + 12} y={p.y + 16} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.orange}>
          student
        </text>
      </svg>
    </ToyFrame>
  );
};

export const ReNoiseDiagram: React.FC<{ width?: number; height?: number; frame: number; start: number }> = ({
  width = 400,
  height = 430,
  frame,
  start,
}) => {
  const draw = progress(frame, start, start + 30);
  const tx = 318;
  const top = 54;
  const bottom = 360;
  const tFrac = 0.35;
  const tY = bottom - (bottom - top) * tFrac;
  const caY = tY - (tY - top) * 0.55;
  const gx = 178;
  const gy = tY;
  return (
    <ToyFrame
      label="SCHEMATIC / TWO RE-NOISINGS"
      index="FIG. M2"
      style={{ width, height }}
      caption="One generated sample, re-noised at two different τ. Paper convention: τ=0 noise, τ=1 clean."
    >
      <svg viewBox="0 0 400 430" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g opacity="0.5" transform="translate(-36, -18) scale(0.62)">
          <TargetIslands opacity={0.5} showDots={false} />
        </g>
        <line x1={tx} y1={top} x2={tx} y2={bottom} stroke={INK.ink} strokeWidth="1" />
        <text x={tx + 8} y={top + 4} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
          τ=1 data
        </text>
        <text x={tx + 8} y={bottom} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          τ=0 noise
        </text>
        <line x1={tx} y1={tY} x2={tx + 34} y2={tY} stroke={INK.red} strokeWidth="1.5" />
        <text x={tx + 38} y={tY + 3} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
          t
        </text>
        <rect x={tx - 7} y={top} width={14} height={tY - top} fill="rgba(216,71,43,0.10)" />
        <rect x={tx - 7} y={top} width={14} height={bottom - top} fill="none" stroke={INK.blue} strokeWidth="1" strokeDasharray="3 4" />
        <path
          d={`M ${gx} ${gy} Q ${gx + 90} ${gy - 70} ${tx - 8} ${mix(gy, caY, draw)}`}
          fill="none"
          stroke={INK.red}
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        <path
          d={`M ${gx} ${gy} Q ${gx + 54} ${gy + 74} ${tx - 8} ${mix(gy, bottom - 24, draw)}`}
          fill="none"
          stroke={INK.blue}
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        <circle cx={gx} cy={gy} r="6" fill={INK.orange} />
        <circle cx={gx} cy={gy} r="11" fill="none" stroke={INK.orange} strokeWidth="1" opacity="0.5" />
        <text x={gx - 34} y={gy + 30} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.orange}>
          Gθ(z_t)
        </text>
        <text x={gx + 58} y={gy - 46} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
          τ_CA
        </text>
        <text x={gx + 34} y={gy + 58} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
          τ_DM
        </text>
        <text x={48} y={402} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          ONE SAMPLE / TWO CLOCKS
        </text>
      </svg>
    </ToyFrame>
  );
};
