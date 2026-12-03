import React from 'react';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import { toyMap, TOY, TargetIslands, ToyAxes, StudentCloud, PriorCloud, Probe } from '../../../../video-kit/ink/toy';
import { ToyFrame } from '../../../../video-kit/ink/kit';
import { clamp, mix, rand } from '../../../../anim';

type Vec = { x: number; y: number };
type Point = { x: number; y: number };

const point = (x: number, y: number): Point => ({ x, y });

export const gaussianCloud = (n: number, cx: number, cy: number, sigma: number, seed: number): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const u = Math.max(1e-6, rand(seed + i * 3.17));
    const v = rand(seed + i * 7.31 + 1.7);
    const r = Math.sqrt(-2 * Math.log(u)) * sigma;
    const a = 2 * Math.PI * v;
    return point(cx + r * Math.cos(a), cy + r * Math.sin(a));
  });

export const mixedIslandCloud = (n: number, recovery = 1, seed = 41): Point[] => {
  const left = gaussianCloud(Math.ceil(n / 2), TOY.A.x, TOY.A.y, TOY.sigma, seed + 11);
  const rightStart = gaussianCloud(Math.floor(n / 2), TOY.A.x, TOY.A.y, TOY.sigma, seed + 47);
  const rightEnd = gaussianCloud(Math.floor(n / 2), TOY.B.x, TOY.B.y, TOY.sigma, seed + 73);
  const move = clamp(recovery);
  return [
    ...left.map((p) => point(p.x + rand(seed + p.x * 5) * 0.03, p.y)),
    ...rightStart.map((p, i) => ({
      x: mix(p.x, rightEnd[i].x, move),
      y: mix(p.y, rightEnd[i].y, move),
    })),
  ];
};

export const VectorArrow: React.FC<{
  from: Vec;
  to: Vec;
  color: string;
  width?: number;
  dashed?: boolean;
  progress?: number;
  opacity?: number;
  head?: number;
}> = ({ from, to, color, width = 2, dashed = false, progress: p = 1, opacity = 1, head = 10 }) => {
  const pp = clamp(p);
  const x2 = mix(from.x, to.x, pp);
  const y2 = mix(from.y, to.y, pp);
  const angle = Math.atan2(y2 - from.y, x2 - from.x);
  const h = head;
  const a = 0.43;
  const p1 = point(x2 - h * Math.cos(angle - a), y2 - h * Math.sin(angle - a));
  const p2 = point(x2 - h * Math.cos(angle + a), y2 - h * Math.sin(angle + a));
  if (pp <= 0.001) return null;
  return (
    <g opacity={opacity}>
      <line
        x1={from.x}
        y1={from.y}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? '7 7' : undefined}
        strokeLinecap="round"
      />
      <polygon points={`${x2},${y2} ${p1.x},${p1.y} ${p2.x},${p2.y}`} fill={color} />
    </g>
  );
};

const SvgText: React.FC<{
  x: number;
  y: number;
  color?: string;
  size?: number;
  children: React.ReactNode;
  anchor?: 'start' | 'middle' | 'end';
  italic?: boolean;
}> = ({ x, y, color = INK.ink2, size = 12, children, anchor = 'start', italic = false }) => (
  <text
    x={x}
    y={y}
    fill={color}
    fontFamily={italic ? INK_FONT.display : INK_FONT.mono}
    fontSize={size}
    fontStyle={italic ? 'italic' : undefined}
    textAnchor={anchor}
    letterSpacing={italic ? undefined : '0.03em'}
  >
    {children}
  </text>
);

/** A deliberately stylised pair of islands. This is not a model output. */
const ToyVideoArt: React.FC<{ p: number; frame: number; uid: string; compact?: boolean }> = ({ p, frame, uid, compact = false }) => {
  const saturation = 0.05 + p * 0.95;
  const dots = Math.round(clamp(p) * 66);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        filter: `saturate(${1 + 2.9 * saturation}) contrast(${1 + 0.24 * saturation}) brightness(${1 + 0.035 * saturation})`,
        background: '#E9E0CD',
      }}
    >
      <svg viewBox="0 0 320 340" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <rect width="320" height="340" fill="#E9E0CD" />
        <rect y="0" width="320" height="196" fill="#E4D8C2" />
        <circle cx="252" cy="72" r="27" fill={INK.yellow} opacity="0.78" />
        <path d="M0 197 Q80 188 160 197 T320 197 L320 340 L0 340 Z" fill="#9EB5C5" opacity="0.8" />
        <path d="M0 225 Q55 214 106 228 T214 224 T320 229" fill="none" stroke={INK.paper} strokeWidth="2" opacity="0.38" />
        <path d="M0 263 Q58 253 113 266 T226 262 T320 268" fill="none" stroke={INK.paper} strokeWidth="1.4" opacity="0.26" />
        <path d="M23 231 Q58 186 96 197 Q122 203 147 228 L147 255 L23 255 Z" fill={INK.green} opacity="0.78" />
        <path d="M174 232 Q207 181 247 195 Q278 207 300 231 L300 255 L174 255 Z" fill={INK.green} opacity="0.7" />
        <path d="M48 218 Q68 198 91 202" fill="none" stroke={INK.paper} strokeWidth="2" opacity="0.33" />
        <path d="M207 214 Q231 197 254 203" fill="none" stroke={INK.paper} strokeWidth="1.5" opacity="0.28" />
        <circle cx="160" cy="245" r="10" fill={INK.paper} stroke={INK.blue} strokeWidth="1.4" />
        <circle cx="160" cy="245" r="4" fill={INK.blue} />
        <text x="174" y="236" fill={INK.blue} fontFamily={INK_FONT.mono} fontSize="14">
          P
        </text>
        <path d="M86 90 Q110 78 134 90" fill="none" stroke={INK.ink} strokeWidth="1" opacity="0.18" />
        <path d="M218 114 Q238 103 258 114" fill="none" stroke={INK.ink} strokeWidth="1" opacity="0.14" />
      </svg>
      {p > 0.02 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(ellipse at 62% 36%, rgba(231,184,43,${0.06 + p * 0.12}) 0%, rgba(216,71,43,${0.02 + p * 0.18}) 65%, rgba(216,71,43,${p * 0.12}) 100%)`,
              mixBlendMode: 'screen',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(115deg, transparent 0%, rgba(216,71,43,${p * 0.14}) 54%, transparent 74%)`,
              mixBlendMode: 'multiply',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 5px, rgba(24,24,18,${p * 0.07}) 5px, rgba(24,24,18,${p * 0.07}) 6px)`,
              mixBlendMode: 'multiply',
            }}
          />
        </>
      )}
      <svg viewBox="0 0 320 340" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {Array.from({ length: dots }, (_, i) => {
          const seed = i * 19.7 + Math.floor(frame / 2) * 0.71;
          const x = 8 + rand(seed + 1) * 304;
          const y = 12 + rand(seed + 9) * 306;
          const r = 0.8 + rand(seed + 17) * 2.1;
          const color = i % 5 === 0 ? INK.red : i % 5 === 1 ? INK.yellow : i % 5 === 2 ? INK.ink : INK.green;
          return <circle key={`${uid}-${i}`} cx={x} cy={y} r={r} fill={color} opacity={0.38 + p * 0.28} />;
        })}
      </svg>
      {!compact && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 10,
              top: 9,
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              letterSpacing: '0.11em',
              color: INK.ink,
              background: 'rgba(243,238,227,0.82)',
              padding: '2px 4px',
            }}
          >
            SCHEMATIC
          </div>
          <div
            style={{
              position: 'absolute',
              right: 8,
              top: 9,
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              color: p > 0.62 ? INK.red : INK.muted,
              background: 'rgba(243,238,227,0.84)',
              padding: '2px 4px',
            }}
          >
            {p > 0.62 ? 'ARTIFACT' : '4-NFE'}
          </div>
        </>
      )}
    </div>
  );
};

export const FrameSequence: React.FC<{
  width: number;
  height: number;
  stabilize?: number;
  frame?: number;
  compact?: boolean;
  labels?: string[];
  startStep?: number;
}> = ({
  width,
  height,
  stabilize = 0,
  frame = 0,
  compact = false,
  labels = ['1.5k', '3k', '5k', '7.5k'],
  startStep = 1.5,
}) => {
  const gap = compact ? 12 : 20;
  const base = compact ? [0.09, 0.4, 0.72, 1] : [0.03, 0.35, 0.68, 1];
  const stability = clamp(stabilize);
  return (
    <div style={{ width }}>
      <div style={{ display: 'flex', gap }}>
        {base.map((b, i) => {
          const p = b * (1 - 0.92 * stability);
          return (
            <div key={i} style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  position: 'relative',
                  height,
                  border: `1px solid ${INK.lineStrong}`,
                  overflow: 'hidden',
                  background: INK.paper2,
                }}
              >
                <ToyVideoArt p={p} frame={frame + i * 13} uid={`frame-${i}`} compact={compact} />
                {i === 3 && stability > 0.55 && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 6,
                      bottom: 6,
                      fontFamily: INK_FONT.mono,
                      fontSize: 14,
                      letterSpacing: '0.08em',
                      color: INK.green,
                      background: 'rgba(243,238,227,0.9)',
                      padding: '2px 4px',
                    }}
                  >
                    STABLE
                  </div>
                )}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginTop: compact ? 5 : 8,
                  fontFamily: INK_FONT.mono,
                  fontSize: compact ? 12 : 13,
                  letterSpacing: '0.07em',
                  color: INK.muted,
                }}
              >
                <span>STEP {labels[i]}</span>
                {!compact && <span style={{ color: INK.red }}>{i === 3 ? 'MOST ARTIFACTS' : 'DRIFT'}</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: compact ? 5 : 9,
          fontFamily: INK_FONT.mono,
          fontSize: compact ? 12 : 13,
          letterSpacing: '0.09em',
          color: stability > 0.5 ? INK.green : INK.red,
        }}
      >
        <span>VIDEO FRAME / SCHEMATIC — NOT MODEL OUTPUT</span>
        <span>{stability > 0.5 ? 'PROJECTED UPDATE / STABILISED' : 'ONLINE CRITIC / ERROR ACCUMULATES'}</span>
      </div>
      {!compact && (
        <div style={{ marginTop: 6, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.04em' }}>
          SAME PROMPT, SEED AND STUDENT · CHECKPOINT INDEX IS ILLUSTRATIVE · START STEP {startStep.toFixed(1)}K
        </div>
      )}
    </div>
  );
};

const ModePoints: React.FC<{
  mode: 'dmd' | 'pdmd';
  recovery: number;
  width: number;
  height: number;
}> = ({ mode, recovery, width, height }) => {
  const compact = width < 430;
  const pad = compact ? 22 : 30;
  const minX = -3;
  const maxX = 3;
  const span = width - pad * 2;
  const map = (p: Point) => ({
    x: pad + ((p.x - minX) / (maxX - minX)) * span,
    y: height * 0.57 + p.y * (height * 0.13),
  });
  const n = compact ? 24 : 30;
  const leftCount = Math.ceil(n / 2);
  const left = gaussianCloud(leftCount, TOY.A.x, 0, 0.33, 111);
  const movingStart = gaussianCloud(n - leftCount, TOY.A.x, 0, 0.33, 211);
  const movingEnd = gaussianCloud(n - leftCount, TOY.B.x, 0, 0.33, 311);
  const movement = mode === 'pdmd' ? recovery : 0;
  return (
    <div style={{ position: 'relative', width, height, overflow: 'hidden', background: INK.paper }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(31,59,224,0.075) 1px, transparent 1px), linear-gradient(90deg, rgba(31,59,224,0.075) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      <svg viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <line x1={pad} y1={height * 0.8} x2={width - pad} y2={height * 0.8} stroke={INK.ink} strokeWidth="1" opacity="0.4" />
        <line x1={pad} y1={height * 0.2} x2={pad} y2={height * 0.8} stroke={INK.ink} strokeWidth="1" opacity="0.4" />
        {[TOY.A, TOY.B].map((c, i) => {
          const cx = pad + ((c.x - minX) / (maxX - minX)) * span;
          const cy = height * 0.57;
          return (
            <g key={i}>
              <ellipse cx={cx} cy={cy} rx={compact ? 44 : 58} ry={compact ? 14 : 17} fill="rgba(46,107,86,0.08)" stroke={INK.green} strokeWidth="1.1" strokeOpacity="0.72" />
              <ellipse cx={cx} cy={cy} rx={compact ? 23 : 31} ry={compact ? 8 : 10} fill="rgba(46,107,86,0.1)" stroke={INK.green} strokeWidth="0.8" strokeOpacity="0.35" />
              <text x={cx} y={cy + (compact ? 32 : 38)} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize={compact ? 8 : 9} fill={INK.green}>
                {i === 0 ? 'A' : 'B'}
              </text>
            </g>
          );
        })}
        {left.map((p, i) => {
          const q = map(p);
          return <circle key={`l${i}`} cx={q.x} cy={q.y} r={compact ? 2.6 : 3.1} fill={INK.orange} opacity="0.78" />;
        })}
        {movingStart.map((p, i) => {
          const end = movingEnd[i];
          const q = map({ x: mix(p.x, end.x, movement), y: mix(p.y, end.y, movement) });
          return <circle key={`m${i}`} cx={q.x} cy={q.y} r={compact ? 2.6 : 3.1} fill={INK.orange} opacity="0.78" />;
        })}
        {mode === 'dmd' && (
          <g opacity="0.72">
            <line x1={width * 0.73} y1={height * 0.25} x2={width * 0.9} y2={height * 0.18} stroke={INK.red} strokeWidth="1.3" />
            <text x={width * 0.9} y={height * 0.15} textAnchor="end" fontFamily={INK_FONT.mono} fontSize={compact ? 8 : 9} fill={INK.red}>
              one mode
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

export const ModeMap: React.FC<{
  mode: 'dmd' | 'pdmd';
  recovery?: number;
  width?: number;
  height?: number;
  count?: string;
  title: string;
  note: string;
}> = ({ mode, recovery = 1, width = 480, height = 180, count, title, note }) => {
  const accent = mode === 'dmd' ? INK.red : INK.green;
  return (
    <div style={{ width }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderTop: `1px solid ${INK.line}`, paddingTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 9 }}>
          <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 24, color: accent }}>{title}</span>
          {count && <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: accent }}>{count}</span>}
        </div>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.09em', color: INK.muted }}>
          {mode === 'dmd' ? 'SCHEMATIC / LOCKED' : 'SCHEMATIC / RECOVERS'}
        </span>
      </div>
      <div style={{ marginTop: 8, border: `1px solid ${INK.line}`, overflow: 'hidden' }}>
        <ModePoints mode={mode} recovery={recovery} width={width} height={height} />
      </div>
      <div style={{ marginTop: 6, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.45, color: INK.muted }}>{note}</div>
    </div>
  );
};

export const ToyProjectionOverlay: React.FC<{
  residual?: number;
  update?: number;
  split?: number;
  remove?: number;
  frame?: number;
}> = ({ residual = 1, update = 1, split = 1, remove = 0, frame = 0 }) => {
  const S = point(200, 140);
  const C = point(380, 80);
  const E = point(330, 230);
  const r = { x: C.x - S.x, y: C.y - S.y };
  const d = { x: E.x - S.x, y: E.y - S.y };
  const rr = r.x * r.x + r.y * r.y;
  const k = rr > 0 ? (d.x * r.x + d.y * r.y) / rr : 0;
  const par = { x: r.x * k, y: r.y * k };
  const perp = { x: d.x - par.x, y: d.y - par.y };
  const F = { x: S.x + par.x, y: S.y + par.y };
  const H = { x: S.x + perp.x, y: S.y + perp.y };
  const pulse = 0.5 + 0.5 * Math.sin(frame / 18);
  const parOpacity = 1 - clamp(remove) * 0.92;
  return (
    <g>
      <path
        d={`M ${S.x} ${S.y} L ${F.x} ${F.y} L ${E.x} ${E.y} L ${H.x} ${H.y} Z`}
        fill="none"
        stroke={INK.lineStrong}
        strokeWidth="0.8"
        strokeDasharray="4 6"
        opacity={split * 0.55}
      />
      <line x1={S.x} y1={S.y} x2={E.x} y2={E.y} stroke={INK.ink} strokeWidth="1.2" strokeDasharray="3 5" opacity={0.33 * split} />
      <VectorArrow from={S} to={E} color={INK.ink} width={2} progress={update} opacity={0.86} />
      <VectorArrow from={S} to={C} color={INK.red} width={2.2} progress={residual} />
      <VectorArrow from={S} to={F} color={INK.red} width={2.1} progress={split} opacity={parOpacity * 0.88} />
      <VectorArrow from={S} to={H} color={INK.green} width={2.4} progress={split} opacity={0.96} />
      <circle cx={S.x} cy={S.y} r="4.5" fill={INK.orange} stroke={INK.paper} strokeWidth="1.5" />
      <circle cx={C.x} cy={C.y} r="4.5" fill={INK.red} stroke={INK.paper} strokeWidth="1.5" />
      <text x={S.x - 14} y={S.y + 17} fill={INK.orange} fontFamily={INK_FONT.mono} fontSize="14">S</text>
      <text x={C.x + 8} y={C.y - 8} fill={INK.red} fontFamily={INK_FONT.mono} fontSize="14">C</text>
      <text x={mix(S.x, C.x, 0.56) + 8} y={mix(S.y, C.y, 0.56) - 9} fill={INK.red} fontFamily={INK_FONT.mono} fontSize="14">r</text>
      <text x={mix(S.x, E.x, 0.56) - 5} y={mix(S.y, E.y, 0.56) + 3} fill={INK.ink} fontFamily={INK_FONT.mono} fontSize="14">d</text>
      {remove > 0.15 && (
        <>
          <text x={mix(S.x, F.x, 0.55) - 6} y={mix(S.y, F.y, 0.55) - 10} fill={INK.red} fontFamily={INK_FONT.mono} fontSize="14">
            remove ∥ r
          </text>
          <line
            x1={mix(S.x, F.x, 0.5)}
            y1={mix(S.y, F.y, 0.5)}
            x2={mix(S.x, F.x, 0.5) + 14}
            y2={mix(S.y, F.y, 0.5) - 18}
            stroke={INK.red}
            strokeWidth="1.2"
            opacity={0.75}
          />
        </>
      )}
      {split > 0.6 && (
        <text x={mix(S.x, H.x, 0.55) + 8} y={mix(S.y, H.y, 0.55)} fill={INK.green} fontFamily={INK_FONT.mono} fontSize="14">
          keep ⊥ r
        </text>
      )}
      <circle cx={S.x + 0.5} cy={S.y} r={8 + pulse * 3} fill="none" stroke={INK.orange} strokeWidth="0.8" opacity={0.34 * (1 - remove)} />
    </g>
  );
};

export const ScoreCompass: React.FC<{
  width?: number;
  height?: number;
  split?: number;
}> = ({ width = 280, height = 210, split = 1 }) => {
  const q = point(width * 0.34, height * 0.68);
  const teacher = point(width * 0.84, height * 0.22);
  const critic = point(width * 0.76, height * 0.45);
  return (
    <div style={{ position: 'relative', width, height, borderBottom: `1px solid ${INK.line}` }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d={`M ${q.x - 18} ${q.y} H ${width - 8}`} stroke={INK.line} strokeWidth="0.8" />
        <path d={`M ${q.x} ${q.y + 18} V 10`} stroke={INK.line} strokeWidth="0.8" />
        <VectorArrow from={q} to={teacher} color={INK.blue} width={2} />
        <VectorArrow from={q} to={critic} color={INK.red} width={2} progress={split} />
        <circle cx={q.x} cy={q.y} r="4" fill={INK.ink} />
        <SvgText x={q.x - 15} y={q.y + 16} size={9}>q</SvgText>
        <SvgText x={teacher.x - 6} y={teacher.y + 4} color={INK.blue} size={9}>s_T</SvgText>
        <SvgText x={critic.x + 5} y={critic.y + 3} color={INK.red} size={9}>s_C</SvgText>
        <path
          d={`M ${q.x + 52} ${q.y - 2} A 54 54 0 0 0 ${q.x + 42} ${q.y - 36}`}
          fill="none"
          stroke={INK.red}
          strokeWidth="0.9"
          strokeDasharray="3 4"
          opacity={0.65 * split}
        />
      </svg>
      <span style={{ position: 'absolute', left: 10, top: 9, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
        SCORE COMPASS / SAME q / SCHEMATIC
      </span>
    </div>
  );
};

/**
 * Large endpoint-residual geometry used in Method I.
 * The angle is chosen for legibility; the paper's measured norm removals are not to scale.
 */
export const ProjectionGeometry: React.FC<{
  width?: number;
  height?: number;
  residual?: number;
  update?: number;
  split?: number;
  remove?: number;
  labels?: boolean;
}> = ({ width = 640, height = 500, residual = 1, update = 1, split = 1, remove = 0, labels = true }) => {
  const S = point(145, 165);
  const C = point(405, 55);
  const r = { x: C.x - S.x, y: C.y - S.y };
  const E = point(455, 440);
  const d = { x: E.x - S.x, y: E.y - S.y };
  const rr = r.x * r.x + r.y * r.y;
  const k = (d.x * r.x + d.y * r.y) / rr;
  const par = { x: r.x * k, y: r.y * k };
  const perp = { x: d.x - par.x, y: d.y - par.y };
  const F = { x: S.x + par.x, y: S.y + par.y };
  const H = { x: S.x + perp.x, y: S.y + perp.y };
  const removedOpacity = 1 - clamp(remove) * 0.92;
  const fontSize = 14;
  return (
    <svg viewBox="0 0 700 520" width={width} height={height} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <line x1="34" y1="490" x2="668" y2="490" stroke={INK.line} strokeWidth="0.8" />
      <line x1="52" y1="22" x2="52" y2="490" stroke={INK.line} strokeWidth="0.8" />
      <text x="612" y="508" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>x₁</text>
      <text x="36" y="34" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>x₂</text>
      <path
        d={`M ${S.x} ${S.y} L ${F.x} ${F.y} L ${E.x} ${E.y} L ${H.x} ${H.y} Z`}
        fill="rgba(31,59,224,0.035)"
        stroke={INK.lineStrong}
        strokeWidth="0.9"
        strokeDasharray="5 7"
        opacity={split * 0.8}
      />
      <line x1={S.x} y1={S.y} x2={E.x} y2={E.y} stroke={INK.ink} strokeWidth="1" strokeDasharray="3 6" opacity={0.32 * split} />
      <VectorArrow from={S} to={E} color={INK.ink} width={2.2} progress={update} opacity={0.84} />
      <VectorArrow from={S} to={C} color={INK.red} width={2.6} progress={residual} />
      <VectorArrow from={S} to={F} color={INK.red} width={2.4} progress={split} opacity={removedOpacity * 0.85} dashed={remove > 0.5} />
      <VectorArrow from={S} to={H} color={INK.green} width={2.8} progress={split} opacity={0.98} />
      <circle cx={S.x} cy={S.y} r="5" fill={INK.orange} stroke={INK.paper} strokeWidth="1.5" />
      <circle cx={C.x} cy={C.y} r="5" fill={INK.red} stroke={INK.paper} strokeWidth="1.5" />
      <circle cx={E.x} cy={E.y} r="3" fill={INK.ink} opacity="0.55" />
      {labels && (
        <>
          <SvgText x={S.x - 23} y={S.y + 21} color={INK.orange} size={fontSize}>S</SvgText>
          <SvgText x={C.x + 11} y={C.y - 10} color={INK.red} size={fontSize}>C</SvgText>
          <SvgText x={mix(S.x, C.x, 0.5) + 10} y={mix(S.y, C.y, 0.5) - 14} color={INK.red} size={fontSize}>r</SvgText>
          <SvgText x={mix(S.x, E.x, 0.6) + 8} y={mix(S.y, E.y, 0.6)} color={INK.ink} size={fontSize}>d</SvgText>
          <SvgText x={mix(S.x, H.x, 0.58) + 7} y={mix(S.y, H.y, 0.58)} color={INK.green} size={fontSize}>d⊥</SvgText>
          <SvgText x={mix(S.x, F.x, 0.58) + 3} y={mix(S.y, F.y, 0.58) - 14} color={INK.red} size={12}>
            remove ∥ r
          </SvgText>
          <SvgText x={mix(S.x, H.x, 0.2) - 34} y={mix(S.y, H.y, 0.2) + 22} color={INK.green} size={12}>
            retain
          </SvgText>
        </>
      )}
      <line
        x1={F.x}
        y1={F.y}
        x2={E.x}
        y2={E.y}
        stroke={INK.lineStrong}
        strokeWidth="0.8"
        strokeDasharray="4 6"
        opacity={split * 0.55}
      />
      <line
        x1={H.x}
        y1={H.y}
        x2={E.x}
        y2={E.y}
        stroke={INK.lineStrong}
        strokeWidth="0.8"
        strokeDasharray="4 6"
        opacity={split * 0.55}
      />
    </svg>
  );
};

/** A larger shared-universe panel used in the toy and synthesis chapters. */
export const RestoredToySheet: React.FC<{
  width: number;
  height: number;
  recovery: number;
  residual?: number;
  update?: number;
  split?: number;
  remove?: number;
  frame: number;
  caption?: string;
}> = ({ width, height, recovery, residual = 1, update = 1, split = 1, remove = 0, frame, caption }) => {
  const points = mixedIslandCloud(64, recovery, 503);
  const o = toyMap(0, 0);
  const a = toyMap(-2, 0);
  const b = toyMap(2, 0);
  return (
    <ToyFrame
      label="TOY UNIVERSE / TWO ISLANDS"
      index="D-04 / QUERY"
      style={{ width, height }}
      caption={caption ?? 'ORANGE / STUDENT · RED / CRITIC ERROR · GREEN / TARGET · SCHEMATIC'}
    >
      <svg viewBox="0 0 600 600" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <TargetIslands />
        <PriorCloud opacity={0.3} />
        <path
          d={`M ${o.x} ${o.y} C ${o.x - 44} ${o.y - 88}, ${a.x + 80} ${a.y - 70}, ${a.x} ${a.y}`}
          fill="none"
          stroke={INK.blue}
          strokeWidth="1"
          strokeDasharray="4 7"
          opacity="0.38"
        />
        <path
          d={`M ${o.x} ${o.y} C ${o.x + 44} ${o.y - 88}, ${b.x - 80} ${b.y - 70}, ${b.x} ${b.y}`}
          fill="none"
          stroke={INK.blue}
          strokeWidth="1"
          strokeDasharray="4 7"
          opacity="0.38"
        />
        <StudentCloud points={points} opacity={0.8} />
        <ToyAxes />
        <ToyProjectionOverlay residual={residual} update={update} split={split} remove={remove} frame={frame} />
        <Probe x={0} y={0} opacity={0.92} />
      </svg>
    </ToyFrame>
  );
};
