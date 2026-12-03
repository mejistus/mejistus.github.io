import React from 'react';
import {
  INK,
  INK_FONT,
  SectionHead,
} from '../../../../video-kit/ink';
import { Probe, StudentCloud, TOY, toyMap, TwoIslandSheet } from '../../../../video-kit/ink/toy';
import { clamp, mix, rand } from '../../../../anim';

export const SceneHead: React.FC<{
  index: string;
  kicker: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  start?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ index, kicker, title, sub, start = 0, size = 48, style }) => (
  <SectionHead
    index={index}
    kicker={kicker}
    title={title}
    sub={sub}
    start={start}
    size={size}
    style={{ position: 'absolute', left: 120, top: 132, width: 1560, ...style }}
  />
);

export const Mono: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div
    style={{
      fontFamily: INK_FONT.mono,
      fontSize: 14,
      letterSpacing: '0.13em',
      color: INK.muted,
      textTransform: 'uppercase',
      ...style,
    }}
  >
    {children}
  </div>
);

type Pt = { x: number; y: number };

const gauss = (n: number, cx: number, cy: number, sigma: number, seed: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const u = Math.max(1e-6, rand(seed + i * 3.13));
    const v = rand(seed + i * 7.77 + 4.2);
    const r = Math.sqrt(-2 * Math.log(u)) * sigma;
    const a = 2 * Math.PI * v;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

const BAND_CLOUDS: Pt[][] = [
  gauss(64, 0, 0, 1.18, 101),
  [...gauss(32, -1.45, 0, 0.7, 202), ...gauss(32, 1.45, 0, 0.7, 303)],
  [...gauss(28, -1.8, 0, 0.5, 404), ...gauss(28, 1.8, 0, 0.5, 505)],
  [...gauss(24, -2, 0, 0.33, 606), ...gauss(24, 2, 0, 0.33, 707)],
];

const FAIL_CLOUD: Pt[] = [
  ...gauss(52, 0, 0, 1.35, 808),
  ...gauss(20, -1.1, 0, 0.75, 909),
  ...gauss(8, 1.0, 0, 0.9, 1010),
];

const PROBE_PATH: Pt[] = [
  { x: 0, y: 0 },
  { x: -0.7, y: 0.36 },
  { x: -1.45, y: 0.2 },
  { x: -2, y: 0 },
];

const probeAt = (u: number): Pt => {
  const p = clamp(u, 0, 1) * (PROBE_PATH.length - 1);
  const i = Math.min(PROBE_PATH.length - 2, Math.floor(p));
  const f = p - i;
  const a = PROBE_PATH[i];
  const b = PROBE_PATH[i + 1];
  return { x: mix(a.x, b.x, f), y: mix(a.y, b.y, f) };
};

const MotionArrows: React.FC = () => (
  <g opacity={0.9}>
    {[-2, 2].map((cx, i) => {
      const a = toyMap(cx - 0.5, 0.55);
      const b = toyMap(cx + 0.5, 0.55);
      return (
        <g key={cx}>
          <path
            d={`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${a.y - 26} ${b.x} ${b.y}`}
            fill="none"
            stroke={INK.blue}
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <path
            d={`M ${b.x - 5} ${b.y - 2} L ${b.x} ${b.y} L ${b.x - 4} ${b.y + 5}`}
            fill="none"
            stroke={INK.blue}
            strokeWidth="1.4"
          />
          <text
            x={a.x - 2}
            y={a.y - 30}
            fontFamily={INK_FONT.mono}
            fontSize="12"
            fill={INK.blue}
            opacity={i === 0 ? 1 : 0.8}
          >
            motion
          </text>
        </g>
      );
    })}
  </g>
);

export const FourBandToy: React.FC<{
  width?: number;
  height?: number;
  mode: 'fail' | 'four';
  bandFloat?: number;
  probeU?: number;
  caption?: React.ReactNode;
  showLabels?: boolean;
  style?: React.CSSProperties;
}> = ({
  width = 560,
  height = 560,
  mode,
  bandFloat = 0,
  probeU = 0,
  caption,
  showLabels = true,
  style,
}) => {
  const probe = probeAt(probeU);
  const pathD = PROBE_PATH.map((p) => `${toyMap(p.x, p.y).x} ${toyMap(p.x, p.y).y}`).join(' L ');
  return (
    <TwoIslandSheet
      width={width}
      height={height}
      label="TOY UNIVERSE / TWO ISLANDS"
      index="SCHEMATIC"
      caption={caption}
      style={style}
    >
      {mode === 'fail' ? (
        <>
          <StudentCloud points={FAIL_CLOUD} opacity={0.8} radius={2.5} />
          <ellipse
            cx={toyMap(TOY.B.x, TOY.B.y).x}
            cy={toyMap(TOY.B.x, TOY.B.y).y}
            rx={62}
            ry={48}
            fill="none"
            stroke={INK.red}
            strokeWidth="1.2"
            strokeDasharray="4 5"
            opacity="0.75"
          />
          <text
            x={toyMap(TOY.B.x, TOY.B.y).x - 38}
            y={toyMap(TOY.B.x, TOY.B.y).y - 56}
            fontFamily={INK_FONT.mono}
            fontSize="12"
            fill={INK.red}
          >
            detail missing
          </text>
        </>
      ) : (
        <>
          {BAND_CLOUDS.map((pts, i) => {
            const d = Math.abs(bandFloat - i);
            const op = Math.max(0, 1 - d * 0.9);
            return <StudentCloud key={i} points={pts} opacity={0.76 * op} radius={2.4} />;
          })}
          {bandFloat > 2.35 ? <MotionArrows /> : null}
        </>
      )}
      <path d={`M ${pathD}`} fill="none" stroke={INK.blue} strokeWidth="1" strokeDasharray="4 5" opacity="0.55" />
      <Probe x={probe.x} y={probe.y} label="P" />
      {showLabels ? (
        <>
          <text
            x={toyMap(TOY.A.x, TOY.A.y).x - 42}
            y={toyMap(TOY.A.x, TOY.A.y).y - 52}
            fontFamily={INK_FONT.mono}
            fontSize="12"
            fill={INK.green}
          >
            ISLAND A
          </text>
          <text
            x={toyMap(TOY.B.x, TOY.B.y).x + 24}
            y={toyMap(TOY.B.x, TOY.B.y).y - 52}
            fontFamily={INK_FONT.mono}
            fontSize="12"
            fill={INK.green}
          >
            ISLAND B
          </text>
        </>
      ) : null}
    </TwoIslandSheet>
  );
};

const BAND_DOTS: [number, number][][] = [
  [
    [16, 22], [28, 15], [40, 25], [52, 17], [64, 24], [76, 18], [34, 31], [58, 31], [22, 28], [70, 29],
  ],
  [
    [12, 22], [20, 16], [28, 24], [18, 30], [34, 28],
    [62, 19], [70, 15], [78, 23], [68, 29], [84, 27],
  ],
  [
    [17, 22], [22, 18], [27, 24], [20, 27], [25, 30],
    [70, 21], [75, 17], [80, 23], [73, 27], [78, 31],
  ],
  [
    [18, 22], [23, 19], [28, 23], [21, 26], [26, 29],
    [72, 21], [77, 18], [82, 22], [75, 26], [80, 29],
  ],
];

const BandIcon: React.FC<{ band: number; active: boolean }> = ({ band, active }) => (
  <svg viewBox="0 0 100 44" style={{ width: '100%', height: 40, display: 'block' }}>
    {BAND_DOTS[band].map(([x, y], i) => (
      <circle
        key={i}
        cx={x}
        cy={y}
        r={band === 0 ? 2.4 : 2.1}
        fill={band === 3 ? INK.green : INK.blue}
        opacity={active ? 0.9 : 0.48}
      />
    ))}
    {band === 0 ? (
      <ellipse cx="50" cy="24" rx="42" ry="18" fill="none" stroke={INK.muted} strokeWidth="1" strokeDasharray="3 3" opacity="0.55" />
    ) : null}
    {band === 3 ? (
      <path d="M 58 8 Q 64 4 70 8 M 70 8 L 66 8 M 70 8 L 68 12" fill="none" stroke={INK.blue} strokeWidth="1.2" />
    ) : null}
  </svg>
);

const BAND_LABELS = ['结构', '分叉', '锐化', '细节'];
const BAND_EN = ['STRUCTURE', 'SPLIT', 'SHARPEN', 'DETAIL'];

export const BandRibbon: React.FC<{
  width?: number;
  active?: number;
  mode?: 'single' | 'four' | 'none';
  reveal?: number;
  compact?: boolean;
  style?: React.CSSProperties;
}> = ({ width = 600, active = -1, mode = 'four', reveal = 1, compact = false, style }) => {
  const h = compact ? 72 : 94;
  const r = clamp(reveal, 0, 1);
  return (
    <div
      style={{
        width,
        position: 'relative',
        opacity: r,
        clipPath: `inset(0 ${Math.max(0, 100 - r * 100)}% 0 0)`,
        ...style,
      }}
    >
      {mode === 'single' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: -30, height: 26 }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 20, height: 1, background: INK.red }} />
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{
                position: 'absolute',
                left: `${(i + 0.5) * 25}%`,
                top: 17,
                width: 1,
                height: 6,
                background: INK.red,
              }}
            />
          ))}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              top: 0,
              background: INK.paper,
              padding: '0 8px',
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              letterSpacing: '0.1em',
              color: INK.red,
              whiteSpace: 'nowrap',
            }}
          >
            ONE EXPERT / ALL BANDS
          </div>
        </div>
      ) : null}
      {mode === 'four' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: -27, height: 23 }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${(i + 0.5) * 25}%`,
                top: 0,
                transform: 'translateX(-50%)',
                border: `1px solid ${i === active ? INK.orange : INK.lineStrong}`,
                background: i === active ? 'rgba(232,117,43,0.10)' : INK.paper,
                color: i === active ? INK.orange : INK.ink2,
                padding: '3px 7px',
                fontFamily: INK_FONT.mono,
                fontSize: 14,
                letterSpacing: '0.08em',
                whiteSpace: 'nowrap',
              }}
            >
              E{i + 1}
            </div>
          ))}
        </div>
      ) : null}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          height: h,
          border: `1px solid ${INK.lineStrong}`,
          background: INK.paper,
        }}
      >
        {[0, 1, 2, 3].map((i) => {
          const isActive = i === active;
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                borderRight: i < 3 ? `1px solid ${INK.line}` : 'none',
                background: `linear-gradient(180deg, rgba(31,59,224,${0.03 + i * 0.008}), rgba(46,107,86,${0.035 + i * 0.018}))`,
                boxShadow: isActive ? `inset 0 -3px 0 ${INK.blue}` : 'none',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 7,
                  top: 5,
                  fontFamily: INK_FONT.mono,
                  fontSize: 14,
                  letterSpacing: '0.11em',
                  color: isActive ? INK.blue : INK.muted,
                }}
              >
                0{i + 1} / {BAND_EN[i]}
              </div>
              <div style={{ position: 'absolute', left: 6, right: 6, top: compact ? 14 : 16 }}>
                <BandIcon band={i} active={isActive} />
              </div>
              {!compact ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 7,
                    textAlign: 'center',
                    fontFamily: INK_FONT.sans,
                    fontSize: 16,
                    color: isActive ? INK.ink : INK.muted,
                  }}
                >
                  {BAND_LABELS[i]}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 5,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.08em',
          color: INK.muted,
        }}
      >
        <span>t = 1 / NOISE</span>
        <span>CLEANLINESS / SNR</span>
        <span>t = 0 / DATA</span>
      </div>
    </div>
  );
};

export const SubintervalAxis: React.FC<{
  width?: number;
  activeBand?: number;
  reveal?: number;
  style?: React.CSSProperties;
}> = ({ width = 520, activeBand = 1, reveal = 1, style }) => {
  const r = clamp(reveal, 0, 1);
  const x = (i: number) => 20 + (i / 4) * (width - 40);
  const k = activeBand;
  return (
    <div style={{ width, opacity: r, position: 'relative', ...style }}>
      <svg width={width} height={104} viewBox={`0 0 ${width} 104`}>
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={x(i)}
            y={42}
            width={x(i + 1) - x(i)}
            height={16}
            fill={i === k ? 'rgba(31,59,224,0.16)' : i < 2 ? 'rgba(24,24,18,0.06)' : 'rgba(46,107,86,0.10)'}
            stroke={INK.line}
            strokeWidth="1"
          />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line x1={x(i)} y1={38} x2={x(i)} y2={64} stroke={INK.lineStrong} strokeWidth="1" />
            <text
              x={x(i)}
              y={78}
              textAnchor="middle"
              fontFamily={INK_FONT.mono}
              fontSize="12"
              fill={i === 2 ? INK.blue : INK.muted}
            >
              {i === 0 ? 't₀=1' : i === 4 ? 't₄=0' : i === 2 ? 't₂ = tₖ' : `t${['', '₁', '₂', '₃'][i]}`}
            </text>
          </g>
        ))}
        <line x1={x(0)} y1={30} x2={x(k + 1)} y2={30} stroke={INK.red} strokeWidth="1.4" />
        <line x1={x(0)} y1={25} x2={x(0)} y2={35} stroke={INK.red} strokeWidth="1.2" />
        <line x1={x(k + 1)} y1={25} x2={x(k + 1)} y2={35} stroke={INK.red} strokeWidth="1.2" />
        <text
          x={(x(0) + x(k + 1)) / 2}
          y={18}
          textAnchor="middle"
          fontFamily={INK_FONT.mono}
          fontSize="12"
          fill={INK.red}
        >
          re-noise t ∈ (tₖ, 1)
        </text>
        <text x={x(k) + 5} y={52} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
          phase k
        </text>
        <text x={x(0)} y={95} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          noise
        </text>
        <text x={x(4)} y={95} textAnchor="end" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          data
        </text>
      </svg>
    </div>
  );
};

const ONE_D_TARGETS = [-1, 0, 1, 2];

export const OneDInset: React.FC<{
  width?: number;
  height?: number;
  mode?: 'setup' | 'compare';
  reveal?: number;
  style?: React.CSSProperties;
}> = ({ width = 980, height = 300, mode = 'compare', reveal = 1, style }) => {
  const ml = 58;
  const mr = 26;
  const mt = 22;
  const mb = 52;
  const xmin = -1.75;
  const xmax = 2.75;
  const X = (v: number) => ml + ((v - xmin) / (xmax - xmin)) * (width - ml - mr);
  const Y = (t: number) => mt + (1 - t) * (height - mt - mb);
  const r = clamp(reveal, 0, 1);
  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden', ...style }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0 }}>
        <line x1={ml} y1={Y(0)} x2={width - mr} y2={Y(0)} stroke={INK.ink} strokeWidth="1" />
        <line x1={ml} y1={Y(0)} x2={ml} y2={Y(1)} stroke={INK.ink} strokeWidth="1" />
        <text x={ml - 12} y={Y(1) + 4} textAnchor="end" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          t=1
        </text>
        <text x={ml - 12} y={Y(0) + 4} textAnchor="end" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          t=0
        </text>
        <line x1={ml} y1={Y(0.5)} x2={width - mr} y2={Y(0.5)} stroke={INK.blue} strokeWidth="1" strokeDasharray="4 5" opacity="0.55" />
        <text x={ml + 8} y={Y(0.5) - 6} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
          s = tₖ = 0.5
        </text>
        {ONE_D_TARGETS.map((v) => (
          <g key={v}>
            <line x1={X(v)} y1={Y(0)} x2={X(v)} y2={Y(0) - 7} stroke={INK.green} strokeWidth="1.4" />
            <circle cx={X(v)} cy={Y(0) - 7} r="3.2" fill={INK.green} />
            <text x={X(v)} y={height - 28} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
              {v}
            </text>
            <line x1={X(v)} y1={Y(0) - 12} x2={X(v)} y2={Y(1)} stroke={INK.line} strokeWidth="1" strokeDasharray="2 6" opacity="0.5" />
          </g>
        ))}
        <text x={(X(-1) + X(2)) / 2} y={height - 9} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          x₀ ∈ {'{−1, 0, 1, 2}'} · SCHEMATIC
        </text>
        {mode === 'compare'
          ? ONE_D_TARGETS.map((v, i) => {
              const sx = v + 0.3 * Math.sin(i * 1.7 + 0.5);
              const bias = v >= 0 ? 0.72 : -0.72;
              const blue = `M ${X(sx)} ${Y(1)} C ${X(mix(sx, v, 0.45))} ${Y(0.74)} ${X(v + 0.12)} ${Y(0.38)} ${X(v)} ${Y(0)}`;
              const green = `M ${X(sx)} ${Y(1)} C ${X(mix(sx, v, 0.42))} ${Y(0.78)} ${X(v + 0.08)} ${Y(0.62)} ${X(v)} ${Y(0.5)}`;
              const red = `M ${X(sx)} ${Y(1)} C ${X(mix(sx, v + bias, 0.52))} ${Y(0.76)} ${X(v + bias * 0.9)} ${Y(0.62)} ${X(v + bias)} ${Y(0.5)}`;
              return (
                <g key={v} opacity={r}>
                  <path d={blue} fill="none" stroke={INK.blue} strokeWidth="2" opacity="0.85" />
                  <path d={green} fill="none" stroke={INK.green} strokeWidth="1.6" strokeDasharray="5 4" />
                  <path d={red} fill="none" stroke={INK.red} strokeWidth="1.7" strokeDasharray="2 3" opacity="0.9" />
                </g>
              );
            })
          : null}
        {mode === 'compare' ? (
          <g opacity={r}>
            <line x1={width - 284} y1={22} x2={width - 258} y2={22} stroke={INK.blue} strokeWidth="2.2" />
            <text x={width - 252} y={25} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>
              full interval
            </text>
            <line x1={width - 284} y1={38} x2={width - 258} y2={38} stroke={INK.green} strokeWidth="1.6" strokeDasharray="5 4" />
            <text x={width - 252} y={41} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
              correct subinterval
            </text>
            <line x1={width - 284} y1={54} x2={width - 258} y2={54} stroke={INK.red} strokeWidth="1.7" strokeDasharray="2 3" />
            <text x={width - 252} y={57} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
              naive target
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
};

export const ClampCurve: React.FC<{
  width?: number;
  height?: number;
  reveal?: number;
  style?: React.CSSProperties;
}> = ({ width = 360, height = 170, reveal = 1, style }) => {
  const ml = 42;
  const mr = 18;
  const mt = 18;
  const mb = 32;
  const X = (v: number) => ml + v * (width - ml - mr);
  const Y = (v: number) => height - mb - (v / 13) * (height - mt - mb);
  const pts = Array.from({ length: 90 }, (_, i) => {
    const x = i / 89;
    const raw = 0.25 + 0.55 / Math.max(0.035, 1 - x) ** 2;
    return { x, y: Math.min(13, raw) };
  });
  const capStart = pts.findIndex((p) => p.y >= 10);
  const redPts = capStart > 0 ? pts.slice(0, capStart + 1) : pts;
  const d = redPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${X(p.x)} ${Y(p.y)}`).join(' ');
  const r = clamp(reveal, 0, 1);
  return (
    <div style={{ width, height, opacity: r, ...style }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <line x1={ml} y1={Y(0)} x2={width - mr} y2={Y(0)} stroke={INK.ink} strokeWidth="1" />
        <line x1={ml} y1={Y(0)} x2={ml} y2={mt} stroke={INK.ink} strokeWidth="1" />
        <line x1={ml} y1={Y(10)} x2={width - mr} y2={Y(10)} stroke={INK.yellow} strokeWidth="2.4" opacity="0.85" />
        <text x={width - mr} y={Y(10) - 7} textAnchor="end" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.ink2}>
          clamp ≤ 10
        </text>
        <path d={d} fill="none" stroke={INK.red} strokeWidth="2" />
        {capStart > 0 ? (
          <path
            d={`M ${X(redPts[redPts.length - 1].x)} ${Y(10)} L ${width - mr} ${Y(10)}`}
            fill="none"
            stroke={INK.yellow}
            strokeWidth="3"
            opacity="0.9"
          />
        ) : null}
        <text x={ml - 7} y={mt + 6} textAnchor="end" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          1/σ²
        </text>
        <text x={width - mr} y={height - 10} textAnchor="end" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          t → s
        </text>
        <text x={(ml + width - mr) / 2} y={height - 10} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
          σ→0 / numerical blow-up
        </text>
      </svg>
    </div>
  );
};

const ChainNode: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  active: boolean;
  grad: boolean;
  dim?: boolean;
}> = ({ x, y, w, h, label, active, grad, dim = false }) => (
  <g opacity={dim ? 0.5 : 1}>
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={active ? 'rgba(31,59,224,0.06)' : INK.paper}
      stroke={active ? INK.blue : INK.lineStrong}
      strokeWidth={active ? 1.8 : 1}
    />
    <text x={x + 10} y={y + 20} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
      {label}
    </text>
    <text x={x + 10} y={y + 46} fontFamily={INK_FONT.sans} fontSize="16" fill={INK.ink}>
      去噪步
    </text>
    <text x={x + 10} y={y + 66} fontFamily={INK_FONT.mono} fontSize="12" fill={grad ? INK.red : INK.gray}>
      {grad ? '∂ recorded' : '∂ = 0'}
    </text>
  </g>
);

export const SGTSChain: React.FC<{
  width?: number;
  reveal?: number;
  frame?: number;
  style?: React.CSSProperties;
}> = ({ width = 760, reveal = 1, frame = 0, style }) => {
  const r = clamp(reveal, 0, 1);
  const j = 1 + Math.floor((frame / 42) % 4);
  const nodeW = 138;
  const gap = 26;
  const startX = 28;
  const y = 120;
  const xFor = (i: number) => startX + i * (nodeW + gap);
  return (
    <div style={{ width, height: 630, opacity: r, position: 'relative', ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0 }}>
        <Mono style={{ color: INK.red }}>DMD2 / STOCHASTIC GRADIENT TRUNCATION</Mono>
        <div style={{ marginTop: 8, fontFamily: INK_FONT.serif, fontSize: 32, fontWeight: 600, letterSpacing: '-0.03em', color: INK.ink }}>
          四步链，只让一步记梯度。
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 28,
          top: 76,
          width: 4 * nodeW + 3 * gap,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          color: INK.red,
          letterSpacing: '0.08em',
        }}
      >
        <span>FULL UNROLL / MEMORY ×4</span>
        <span>forward graph ≠ backward graph</span>
      </div>
      <div style={{ position: 'absolute', left: 28, top: 88, width: 4 * nodeW + 3 * gap, height: 1, background: INK.red }} />
      <svg width={width} height={360} viewBox={`0 0 ${width} 360`} style={{ position: 'absolute', left: 0, top: 70 }}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <ChainNode x={xFor(i)} y={y} w={nodeW} h={86} label={`step ${i + 1}`} active={i === j - 1} grad={i === j - 1} dim={i > j - 1} />
            {i < 3 ? (
              <g>
                <line x1={xFor(i) + nodeW + 3} y1={y + 43} x2={xFor(i + 1) - 5} y2={y + 43} stroke={INK.lineStrong} strokeWidth="1" />
                <path d={`M ${xFor(i + 1) - 5} ${y + 43} L ${xFor(i + 1) - 10} ${y + 40} L ${xFor(i + 1) - 10} ${y + 46} Z`} fill={INK.lineStrong} />
              </g>
            ) : null}
          </g>
        ))}
        <rect x={xFor(j - 1) - 5} y={y - 8} width={nodeW + 10} height={102} fill="none" stroke={INK.red} strokeWidth="1.2" strokeDasharray="4 4" />
        <text x={xFor(j - 1) + nodeW / 2} y={y - 18} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
          j = {j} → only this ∂
        </text>
        <text x={xFor(0) + 6} y={y + 112} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
          forward: j steps
        </text>
        <text x={xFor(0) + 6} y={y + 128} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
          backward: 1 step (truncated)
        </text>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 28,
          top: 330,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 28,
        }}
      >
        <div style={{ width: 300 }}>
          <div style={{ border: `1px solid ${INK.lineStrong}`, padding: '14px 16px', background: INK.paper }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
              DICE / EACH ITERATION
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12 }}>
              <div
                style={{
                  width: 50,
                  height: 50,
                  border: `1.5px solid ${INK.red}`,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gridTemplateRows: '1fr 1fr',
                  padding: 7,
                  gap: 5,
                  transform: 'rotate(-4deg)',
                }}
              >
                {[0, 1, 2, 3].map((k) => (
                  <span key={k} style={{ background: k < 1 ? INK.red : INK.lineStrong, borderRadius: '50%' }} />
                ))}
              </div>
              <div>
                <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>随机抽 j</div>
                <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red, marginTop: 5 }}>j = 1 → one-step update</div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ width: 330 }}>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
            j=1 时，整条多步链退化成
            <span style={{ color: INK.red, fontWeight: 600 }}> 一次一步 DMD</span>
            ；重复出现，就丢多样性。
          </div>
          <div style={{ marginTop: 14, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.6, color: INK.muted }}>
            SGTS 省显存，但它优化的是截断后的代理目标，不是完整多步梯度。
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 28, bottom: 8, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.08em' }}>
        SCHEMATIC / PAPER'S SGTS DESCRIPTION
      </div>
    </div>
  );
};

export const PhasePartition: React.FC<{
  width?: number;
  reveal?: number;
  style?: React.CSSProperties;
}> = ({ width = 760, reveal = 1, style }) => {
  const r = clamp(reveal, 0, 1);
  const rows = [
    { band: '01', name: '结构', en: 'STRUCTURE', expert: 'E1', old: [] as string[] },
    { band: '02', name: '分叉', en: 'SPLIT', expert: 'E2', old: ['E1'] },
    { band: '03', name: '锐化', en: 'SHARPEN', expert: 'E3', old: ['E1', 'E2'] },
    { band: '04', name: '细节', en: 'DETAIL', expert: 'E4', old: ['E1', 'E2', 'E3'] },
  ];
  return (
    <div style={{ width, height: 630, opacity: r, position: 'relative', ...style }}>
      <Mono style={{ color: INK.green }}>PHASED / ONE EXPERT PER SNR BAND</Mono>
      <div style={{ marginTop: 8, fontFamily: INK_FONT.serif, fontSize: 32, fontWeight: 600, letterSpacing: '-0.03em', color: INK.ink }}>
        四段责任，四个短跳。
      </div>
      <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{ width: 26, height: 1, background: INK.green }} />
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
          NOT ONE DEEP CHAIN / FROZEN EARLIER EXPERTS
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 116 }}>
        {rows.map((row, i) => (
          <div
            key={row.band}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: i * 104,
              height: 92,
              borderTop: `1px solid ${INK.line}`,
              opacity: r,
            }}
          >
            <div style={{ position: 'absolute', left: 0, top: 12, width: 80 }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
                BAND {row.band}
              </div>
              <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink, marginTop: 6 }}>{row.name}</div>
            </div>
            <div style={{ position: 'absolute', left: 92, top: 16, width: 88, height: 52, border: `1px solid ${INK.line}`, background: 'rgba(31,59,224,0.04)' }}>
              <BandIcon band={i} active={false} />
            </div>
            <div
              style={{
                position: 'absolute',
                left: 202,
                top: 20,
                border: `1px solid ${INK.orange}`,
                color: INK.orange,
                padding: '5px 10px',
                fontFamily: INK_FONT.mono,
                fontSize: 14,
                letterSpacing: '0.1em',
              }}
            >
              {row.expert}
            </div>
            <div style={{ position: 'absolute', left: 268, top: 22, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.orange }}>
              ∂G{row.expert.slice(1)} recorded
            </div>
            <div style={{ position: 'absolute', left: 268, top: 40, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
              1 gradient step
            </div>
            <div style={{ position: 'absolute', right: 0, top: 20, width: 220, textAlign: 'right' }}>
              {row.old.length === 0 ? (
                <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>no earlier expert</span>
              ) : (
                <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
                  frozen: {row.old.join(' · ')}
                </span>
              )}
              <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end', gap: 5 }}>
                {row.old.map((g) => (
                  <span
                    key={g}
                    style={{
                      border: `1px solid ${INK.lineStrong}`,
                      color: INK.muted,
                      padding: '2px 5px',
                      fontFamily: INK_FONT.mono,
                      fontSize: 14,
                    }}
                  >
                    {g} / FROZEN
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 28, height: 1, background: INK.green }} />
        <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.green }}>
          梯度深度 = 每段 1 步；容量来自分工，不是来自整链反传。 / SCHEMATIC
        </div>
      </div>
    </div>
  );
};

export const PhasePipeline: React.FC<{
  width?: number;
  reveal?: number;
  frame?: number;
  style?: React.CSSProperties;
}> = ({ width = 1660, reveal = 1, frame = 0, style }) => {
  const r = clamp(reveal, 0, 1);
  const colW = 360;
  const gap = 52;
  const xFor = (i: number) => 20 + i * (colW + gap);
  const phaseReveal = (i: number) => clamp((r - i * 0.16) / 0.34, 0, 1);
  const active = Math.min(3, Math.floor(frame / 55));
  return (
    <div style={{ width, height: 430, opacity: r, position: 'relative', ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 38, border: `1px solid ${INK.blue}`, background: 'rgba(31,59,224,0.035)' }}>
        <div style={{ position: 'absolute', left: 14, top: 12, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>
          TEACHER Tθ̂ / FROZEN
        </div>
        <div style={{ position: 'absolute', right: 14, top: 12, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
          supplies scores · no real video data
        </div>
      </div>
      <svg width={width} height={40} viewBox={`0 0 ${width} 40`} style={{ position: 'absolute', left: 0, top: 36 }}>
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1={xFor(i) + colW / 2}
            y1={0}
            x2={xFor(i) + colW / 2}
            y2={16}
            stroke={INK.blue}
            strokeWidth="1"
            strokeDasharray="3 4"
          />
        ))}
      </svg>
      {[0, 1, 2, 3].map((i) => {
        const pr = phaseReveal(i);
        const isActive = i === active;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: xFor(i),
              top: 58,
              width: colW,
              height: 352,
              border: `1px solid ${isActive ? INK.blue : INK.lineStrong}`,
              background: isActive ? 'rgba(31,59,224,0.035)' : 'transparent',
              opacity: pr,
              transform: `translateY(${mix(12, 0, pr)}px)`,
            }}
          >
            <div style={{ position: 'absolute', left: 14, top: 12, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: isActive ? INK.blue : INK.muted }}>
              PHASE {i + 1}
            </div>
            <div style={{ position: 'absolute', left: 14, top: 31, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
              {`t${['₀', '₁', '₂', '₃'][i]} → t${['₁', '₂', '₃', '₄'][i]}`}
            </div>
            <div style={{ position: 'absolute', left: 14, right: 14, top: 54, height: 44, border: `1.5px solid ${INK.orange}`, background: 'rgba(232,117,43,0.05)' }}>
              <div style={{ position: 'absolute', left: 10, top: 8, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.orange }}>
                G{i + 1} / expert
              </div>
              <div style={{ position: 'absolute', left: 10, top: 26, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
                init ← teacher · LoRA r=64
              </div>
            </div>
            <div style={{ position: 'absolute', left: 14, right: 14, top: 112 }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.red }}>
                {i + 1} FAKE MODEL{i > 0 ? 'S' : ''} / TRAINABLE
              </div>
              <div style={{ display: 'flex', gap: 5, marginTop: 8 }}>
                {Array.from({ length: i + 1 }, (_, k) => (
                  <span
                    key={k}
                    style={{
                      border: `1px solid ${INK.red}`,
                      color: INK.red,
                      padding: '4px 6px',
                      fontFamily: INK_FONT.mono,
                      fontSize: 14,
                    }}
                  >
                    F{k + 1}
                  </span>
                ))}
              </div>
              <div style={{ marginTop: 8, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, lineHeight: 1.5 }}>
                init ← teacher, not previous phase
              </div>
            </div>
            <div style={{ position: 'absolute', left: 14, right: 14, top: 204 }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>
                EARLIER GENERATORS / FROZEN
              </div>
              <div style={{ display: 'flex', gap: 5, marginTop: 8 }}>
                {i === 0 ? (
                  <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>none yet</span>
                ) : (
                  Array.from({ length: i }, (_, k) => (
                    <span
                      key={k}
                      style={{
                        border: `1px solid ${INK.lineStrong}`,
                        color: INK.muted,
                        padding: '4px 6px',
                        fontFamily: INK_FONT.mono,
                        fontSize: 14,
                      }}
                    >
                      G{k + 1} / FROZEN
                    </span>
                  ))
                )}
              </div>
            </div>
            <div style={{ position: 'absolute', left: 14, right: 14, bottom: 14, borderTop: `1px solid ${INK.line}`, paddingTop: 10 }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green }}>
                1 recorded step / phase
              </div>
            </div>
            {i < 3 ? (
              <div style={{ position: 'absolute', right: -gap + 8, top: 170, fontFamily: INK_FONT.mono, fontSize: 20, color: INK.lineStrong }}>
                →
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export const ScoreCompassMini: React.FC<{
  reveal?: number;
  width?: number;
  height?: number;
  label?: boolean;
}> = ({ reveal = 1, width = 250, height = 180, label = true }) => {
  const r = clamp(reveal, 0, 1);
  const cx = width / 2;
  const cy = height / 2;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ opacity: r }}>
      <defs>
        <marker id="mini-blue-arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="2.8" orient="auto">
          <path d="M0,0 L5.5,2.8 L0,5.6" fill="none" stroke={INK.blue} strokeWidth="1.1" />
        </marker>
        <marker id="mini-red-arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="2.8" orient="auto">
          <path d="M0,0 L5.5,2.8 L0,5.6" fill="none" stroke={INK.red} strokeWidth="1.1" />
        </marker>
        <marker id="mini-orange-arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="2.8" orient="auto">
          <path d="M0,0 L5.5,2.8 L0,5.6" fill="none" stroke={INK.orange} strokeWidth="1.1" />
        </marker>
      </defs>
      <circle cx={cx} cy={cy} r="5" fill={INK.ink} />
      <line x1={cx} y1={cy} x2={cx + 62} y2={cy - 42} stroke={INK.blue} strokeWidth="2" markerEnd="url(#mini-blue-arrow)" />
      <line x1={cx} y1={cy} x2={cx + 50} y2={cy - 18} stroke={INK.red} strokeWidth="1.8" markerEnd="url(#mini-red-arrow)" />
      <line x1={cx} y1={cy} x2={cx + 68} y2={cy - 2} stroke={INK.orange} strokeWidth="2" markerEnd="url(#mini-orange-arrow)" />
      {label ? (
        <>
          <text x={cx + 66} y={cy - 50} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>T</text>
          <text x={cx + 44} y={cy - 24} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>Fₖ</text>
          <text x={cx + 72} y={cy + 8} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.orange}>Δ</text>
        </>
      ) : null}
    </svg>
  );
};
