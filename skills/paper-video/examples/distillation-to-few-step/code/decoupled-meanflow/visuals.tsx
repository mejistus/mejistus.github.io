import React from 'react';
import { useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import { ToyFrame } from '../../../../video-kit/ink/kit';
import { InkMath } from '../../../../video-kit/ink/InkMath';
import { PriorCloud, TargetIslands, ToyAxes, toyMap } from '../../../../video-kit/ink/toy';
import { mix, progress } from '../../../../anim';

export type Point = { x: number; y: number };
export type Branch = 'A' | 'B';

const BRANCHES: Record<Branch, readonly [Point, Point, Point, Point]> = {
  A: [
    { x: 0, y: 0 },
    { x: -0.58, y: 1.38 },
    { x: -1.5, y: 1.18 },
    { x: -2.02, y: 0.02 },
  ],
  B: [
    { x: 0, y: 0 },
    { x: 0.58, y: 1.38 },
    { x: 1.5, y: 1.18 },
    { x: 2.02, y: 0.02 },
  ],
};

export const branchPoint = (branch: Branch, t: number): Point => {
  const [p0, p1, p2, p3] = BRANCHES[branch];
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
};

export const branchTangent = (branch: Branch, t: number): Point => {
  const [p0, p1, p2, p3] = BRANCHES[branch];
  const u = 1 - t;
  return {
    x: 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
    y: 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y),
  };
};

const screenPoint = (p: Point) => toyMap(p.x, p.y);

const pathD = (branch: Branch) => {
  const [p0, p1, p2, p3] = BRANCHES[branch];
  const a = screenPoint(p0);
  const b = screenPoint(p1);
  const c = screenPoint(p2);
  const d = screenPoint(p3);
  return `M ${a.x} ${a.y} C ${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}`;
};

export const YPaths: React.FC<{
  opacity?: number;
  labels?: boolean;
  stroke?: string;
  dash?: string;
}> = ({ opacity = 1, labels = true, stroke = INK.blue, dash = '5 8' }) => (
  <g opacity={opacity}>
    {(['A', 'B'] as const).map((branch) => {
      const mid = screenPoint(branchPoint(branch, 0.58));
      return (
        <g key={branch}>
          <path d={pathD(branch)} fill="none" stroke={stroke} strokeWidth="1.45" strokeDasharray={dash} opacity="0.7" />
          {labels && (
            <text
              x={mid.x + (branch === 'A' ? -34 : 12)}
              y={mid.y - 12}
              fontFamily={INK_FONT.mono}
              fontSize="12"
              letterSpacing="0.08em"
              fill={INK.blue}
              paintOrder="stroke"
              stroke={INK.paper}
              strokeWidth="4"
            >
              {branch === 'A' ? 'PATH / A' : 'PATH / B'}
            </text>
          )}
        </g>
      );
    })}
  </g>
);

export const TargetLabels: React.FC = () => {
  const a = screenPoint({ x: -2.02, y: 0.02 });
  const b = screenPoint({ x: 2.02, y: 0.02 });
  return (
    <g fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
      <text x={a.x - 27} y={a.y + 42}>TARGET A</text>
      <text x={b.x - 15} y={b.y + 42}>TARGET B</text>
      <text x={34} y={565} fill={INK.muted}>PRIOR</text>
    </g>
  );
};

export const FlowArrowHeadDefs: React.FC<{ id: string; color: string }> = ({ id, color }) => (
  <defs>
    <marker id={id} markerWidth="8" markerHeight="8" refX="6.2" refY="3" orient="auto">
      <path d="M0,0 L6,3 L0,6" fill="none" stroke={color} strokeWidth="1.2" />
    </marker>
  </defs>
);

export const FlowArrow: React.FC<{
  from: Point;
  to: Point;
  color?: string;
  width?: number;
  dashed?: boolean;
  label?: string;
  labelDx?: number;
  labelDy?: number;
  id: string;
  opacity?: number;
}> = ({
  from,
  to,
  color = INK.blue,
  width = 1.8,
  dashed = false,
  label,
  labelDx = 8,
  labelDy = -7,
  id,
  opacity = 1,
}) => {
  const a = screenPoint(from);
  const b = screenPoint(to);
  return (
    <g opacity={opacity}>
      <FlowArrowHeadDefs id={id} color={color} />
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? '4 5' : undefined}
        markerEnd={`url(#${id})`}
      />
      {label ? (
        <text
          x={(a.x + b.x) / 2 + labelDx}
          y={(a.y + b.y) / 2 + labelDy}
          fontFamily={INK_FONT.mono}
          fontSize="12"
          fill={color}
          paintOrder="stroke"
          stroke={INK.paper}
          strokeWidth="4"
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};

export const TangentField: React.FC<{
  branch?: Branch;
  count?: number;
  opacity?: number;
  color?: string;
  startAt?: number;
}> = ({ branch = 'A', count = 7, opacity = 1, color = INK.blue, startAt = 0.12 }) => {
  const arrows = Array.from({ length: count }, (_, i) => {
    const t = startAt + (i / Math.max(1, count - 1)) * 0.74;
    const p = screenPoint(branchPoint(branch, t));
    const v = branchTangent(branch, t);
    const norm = Math.hypot(v.x, v.y) || 1;
    const dx = (v.x / norm) * 25;
    const dy = (-v.y / norm) * 25;
    return { p, dx, dy };
  });
  return (
    <g opacity={opacity}>
      <FlowArrowHeadDefs id="toy-tangent-head" color={color} />
      {arrows.map(({ p, dx, dy }, i) => (
        <line
          key={i}
          x1={p.x - dx * 0.42}
          y1={p.y - dy * 0.42}
          x2={p.x + dx * 0.58}
          y2={p.y + dy * 0.58}
          stroke={color}
          strokeWidth="1.1"
          markerEnd="url(#toy-tangent-head)"
          opacity="0.62"
        />
      ))}
    </g>
  );
};

export const ProbeMark: React.FC<{
  branch?: Branch;
  at: number;
  label?: string;
  labelSide?: 'left' | 'right';
  opacity?: number;
  accent?: string;
}> = ({ branch = 'A', at = 0.32, label = 'P', labelSide = 'left', opacity = 1, accent = INK.blue }) => {
  const p = screenPoint(branchPoint(branch, at));
  const tx = labelSide === 'left' ? -29 : 16;
  return (
    <g opacity={opacity}>
      <circle cx={p.x} cy={p.y} r="16" fill="rgba(31,59,224,0.06)" />
      <circle cx={p.x} cy={p.y} r="9" fill={INK.paper} stroke={accent} strokeWidth="1.4" />
      <circle cx={p.x} cy={p.y} r="3.8" fill={accent} />
      <text
        x={p.x + tx}
        y={p.y - 12}
        fontFamily={INK_FONT.mono}
        fontSize="12"
        fill={accent}
        paintOrder="stroke"
        stroke={INK.paper}
        strokeWidth="4"
      >
        {label}
      </text>
    </g>
  );
};

export const StopRing: React.FC<{
  branch: Branch;
  at: number;
  label: string;
  color?: string;
  dashed?: boolean;
}> = ({ branch, at, label, color = INK.orange, dashed = true }) => {
  const p = screenPoint(branchPoint(branch, at));
  return (
    <g>
      <circle cx={p.x} cy={p.y} r="10" fill={INK.paper} stroke={color} strokeWidth="1.6" strokeDasharray={dashed ? '3 3' : undefined} />
      <circle cx={p.x} cy={p.y} r="2.6" fill={color} />
      <text
        x={p.x + 15}
        y={p.y + 3}
        fontFamily={INK_FONT.mono}
        fontSize="12"
        fill={color}
        paintOrder="stroke"
        stroke={INK.paper}
        strokeWidth="4"
      >
        {label}
      </text>
    </g>
  );
};

export const ToyPanel: React.FC<{
  label?: string;
  index?: string;
  width?: number;
  height?: number;
  showPaths?: boolean;
  showPrior?: boolean;
  showTargetLabels?: boolean;
  showTangentField?: boolean;
  caption?: React.ReactNode;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  label = 'TOY UNIVERSE / TWO ISLANDS',
  index = 'TOY / 2-D',
  width = 600,
  height = 600,
  showPaths = true,
  showPrior = true,
  showTargetLabels = true,
  showTangentField = false,
  caption = 'SCHEMATIC / OUR TWO-ISLAND EXAMPLE, NOT A PAPER FIGURE',
  children,
  style,
}) => (
  <ToyFrame label={label} index={index} style={{ width, height, ...style }} caption={caption}>
    <svg viewBox="0 0 600 600" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <TargetIslands />
      {showPrior && <PriorCloud />}
      <ToyAxes />
      {showPaths && <YPaths />}
      {showTangentField && <TangentField />}
      {showTargetLabels && <TargetLabels />}
      {children}
    </svg>
  </ToyFrame>
);

export const GateDiagram: React.FC<{
  width?: number;
  start?: number;
  showQuestion?: boolean;
  style?: React.CSSProperties;
}> = ({ width = 900, start = 0, showQuestion = false, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 22);
  return (
    <div style={{ width, opacity: p, transform: `translateY(${mix(8, 0, p)}px)`, ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 242, borderTop: `1px solid ${INK.blue}`, paddingTop: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.blue }}>
            <span>ENCODER / fθ</span>
            <span>CURRENT t</span>
          </div>
          <div style={{ marginTop: 18, border: `1px solid ${INK.blue}`, background: INK.washBlue, padding: '20px 16px 17px' }}>
            <InkMath tex={'f_\\theta(x_t,t)'} size={26} color={INK.blue} />
            <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>
              “我在哪？” / where am I
            </div>
          </div>
          <div style={{ marginTop: 7, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
            INPUT  x_t, t  ·  NO r
          </div>
        </div>

        <div style={{ width: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
          <svg width="58" height="16" viewBox="0 0 58 16">
            <line x1="1" y1="8" x2="49" y2="8" stroke={INK.ink2} strokeWidth="1.2" />
            <path d="M49 4 L55 8 L49 12" fill="none" stroke={INK.ink2} strokeWidth="1.2" />
          </svg>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.ink }}>h</span>
        </div>

        <div style={{ width: 242, borderTop: `1px solid ${INK.green}`, paddingTop: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.green }}>
            <span>DECODER / gθ</span>
            <span>TARGET r / SUBSEQUENT</span>
          </div>
          <div style={{ marginTop: 18, border: `1px solid ${INK.green}`, background: INK.washGreen, padding: '20px 16px 17px' }}>
            <InkMath tex={'g_\\theta(h,r)'} size={26} color={INK.green} />
            <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>
              “我去哪？” / where to land
            </div>
          </div>
          <div style={{ marginTop: 7, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
            INPUT  h, r  ·  NO t
          </div>
        </div>

        <div style={{ width: 74, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
          <svg width="66" height="16" viewBox="0 0 66 16">
            <line x1="1" y1="8" x2="57" y2="8" stroke={INK.ink2} strokeWidth="1.2" />
            <path d="M57 4 L63 8 L57 12" fill="none" stroke={INK.ink2} strokeWidth="1.2" />
          </svg>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.ink }}>uθ</span>
        </div>
      </div>

      <div
        style={{
          marginTop: 12,
          display: 'flex',
          gap: 16,
          alignItems: 'center',
          fontFamily: INK_FONT.sans,
          fontSize: 16,
          color: INK.muted,
        }}
      >
        <span>同一个 timestep embedding</span>
        <span style={{ width: 22, height: 1, background: INK.lineStrong }} />
        <span>切分已有 DiT，不加新主干</span>
        {showQuestion && <span style={{ color: INK.red, fontFamily: INK_FONT.mono, fontSize: 14 }}>r ≠ 类别 / r 是目标时刻</span>}
      </div>
    </div>
  );
};

export const StepComparison: React.FC<{
  width?: number;
  start?: number;
  label?: string;
  style?: React.CSSProperties;
}> = ({ width = 820, start = 0, label = 'ONE CONVERTED MODEL / SAME ENDPOINTS', style }) => {
  const frame = useCurrentFrame();
  const p = Math.max(0, progress(frame, start, start + 20));
  const x0 = 118;
  const x1 = 728;
  const rows = [
    { n: 1, y: 50, text: '1 NFE' },
    { n: 2, y: 124, text: '2 NFE' },
    { n: 4, y: 198, text: '4 NFE' },
  ];
  const visibleRows = rows.filter((_, i) => p >= [0, 0.18, 0.38][i] || p >= 1);
  return (
    <div style={{ width, ...style }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: `1px solid ${INK.line}`, paddingTop: 8 }}>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>{label}</span>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.06em', color: INK.muted }}>SAME WEIGHTS · SCHEMATIC</span>
      </div>
      <svg viewBox="0 0 820 236" width={width} height={Math.round((width * 236) / 820)} style={{ display: 'block', overflow: 'visible' }}>
        <FlowArrowHeadDefs id="step-end-head" color={INK.green} />
        <FlowArrowHeadDefs id="step-run-head" color={INK.orange} />
        <line x1={x0} y1="22" x2={x0} y2="216" stroke={INK.lineStrong} strokeDasharray="2 6" />
        <line x1={x1} y1="22" x2={x1} y2="216" stroke={INK.green} strokeDasharray="2 6" opacity="0.7" />
        <text x={x0} y="16" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.ink2}>x_t</text>
        <text x={x1} y="16" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>x_r / target</text>

        {visibleRows.map((row) => {
          const xs = Array.from({ length: row.n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / row.n);
          return (
            <g key={row.n}>
              <text x="18" y={row.y + 4} fontFamily={INK_FONT.mono} fontSize="12" fill={row.n === 1 ? INK.orange : INK.ink2} letterSpacing="0.07em">
                {row.text}
              </text>
              <text x="18" y={row.y + 17} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
                {row.n === 1 ? 'one jump' : `${row.n} jumps`}
              </text>
              {xs.slice(0, -1).map((x, i) => (
                <line
                  key={i}
                  x1={x + (i === 0 ? 9 : 0)}
                  y1={row.y}
                  x2={xs[i + 1] - (i === xs.length - 2 ? 0 : 0)}
                  y2={row.y}
                  stroke={INK.orange}
                  strokeWidth={row.n === 1 ? 2.1 : 1.5}
                  opacity={0.9}
                  markerEnd={i === xs.length - 2 ? 'url(#step-run-head)' : undefined}
                />
              ))}
              {xs.map((x, i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={row.y}
                  r={i === 0 ? 5 : i === xs.length - 1 ? 6 : 3.2}
                  fill={i === xs.length - 1 ? INK.green : i === 0 ? INK.paper : INK.paper}
                  stroke={i === xs.length - 1 ? INK.green : i === 0 ? INK.blue : INK.orange}
                  strokeWidth="1.5"
                />
              ))}
              {row.n > 1 && xs.slice(1, -1).map((x, i) => (
                <text key={i} x={x} y={row.y - 9} textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.orange}>
                  {i + 1}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.05em' }}>
        <span>START / NOISE STATE</span>
        <span>SAME CONVERTED MODEL, DIFFERENT NUMBER OF EVALUATIONS</span>
      </div>
    </div>
  );
};

export const NetworkStack: React.FC<{
  mode: 'meanflow' | 'decoupled';
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}> = ({ mode, width = 620, height = 580, style }) => {
  const n = 12;
  const x = 176;
  const w = 254;
  const top = 82;
  const h = 22;
  const gap = 10;
  const step = h + gap;
  const split = 9;
  const splitY = top + split * step - gap / 2;
  const bottom = top + n * step - gap;
  return (
    <svg viewBox="0 0 640 600" width={width} height={height} style={{ display: 'block', overflow: 'visible', ...style }}>
      <text x="16" y="29" fontFamily={INK_FONT.mono} fontSize="12" letterSpacing="0.12em" fill={mode === 'decoupled' ? INK.green : INK.red}>
        {mode === 'decoupled' ? 'DECOUPLED / ONE CUT' : 'MEANFLOW / NO REUSE'}
      </text>
      <text x="16" y="45" fontFamily={INK_FONT.mono} fontSize="12" letterSpacing="0.06em" fill={INK.muted}>
        {mode === 'decoupled' ? 'SAME BLOCKS · RE-ROUTE TIME' : 'EVERY BLOCK SEES BOTH TIMES'}
      </text>

      {mode === 'meanflow' ? (
        <>
          <rect x="165" y="67" width="360" height="22" fill={INK.washRed} stroke="none" />
          <text x="345" y="82" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>from scratch / new interface</text>
          {Array.from({ length: n }, (_, i) => {
            const y = top + i * step;
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} fill={INK.paper2} stroke={INK.lineStrong} strokeWidth="0.8" />
                <text x={x + 10} y={y + 14} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>DiT block {String(i + 1).padStart(2, '0')}</text>
                <rect x={x + w - 51} y={y + 4} width="15" height="14" fill="rgba(31,59,224,0.08)" stroke={INK.blue} strokeWidth="0.8" />
                <text x={x + w - 46.5} y={y + 14.5} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>t</text>
                <rect x={x + w - 31} y={y + 4} width="15" height="14" fill="rgba(46,107,86,0.08)" stroke={INK.green} strokeWidth="0.8" />
                <text x={x + w - 26.5} y={y + 14.5} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>r</text>
              </g>
            );
          })}
          <path d={`M 149 ${top + 2} V ${bottom - 2}`} stroke={INK.red} strokeWidth="1" />
          <path d={`M 143 ${top + 2} H 149 M 143 ${bottom - 2} H 149`} stroke={INK.red} strokeWidth="1" />
          <text x="112" y={(top + bottom) / 2 - 9} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>ALL</text>
          <text x="104" y={(top + bottom) / 2 + 1} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>t + r</text>
          <text x={x + w + 22} y={top + 42} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>pretrained</text>
          <text x={x + w + 22} y={top + 54} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>flow model</text>
          <text x={x + w + 22} y={top + 76} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>✕ not reusable</text>
          <text x={x + w + 22} y={top + 88} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>as-is</text>
        </>
      ) : (
        <>
          <rect x="165" y="67" width="360" height="22" fill={INK.washGreen} stroke="none" />
          <text x="345" y="82" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>converted / same parameters</text>
          {Array.from({ length: n }, (_, i) => {
            const y = top + i * step;
            const isEncoder = i < split;
            const chip = isEncoder ? 't' : 'r';
            const chipColor = isEncoder ? INK.blue : INK.green;
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} fill={isEncoder ? 'rgba(31,59,224,0.055)' : 'rgba(46,107,86,0.065)'} stroke={chipColor} strokeOpacity="0.58" strokeWidth="0.8" />
                <text x={x + 10} y={y + 14} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>DiT block {String(i + 1).padStart(2, '0')}</text>
                <rect x={x + w - 26} y={y + 4} width="15" height="14" fill={INK.paper} stroke={chipColor} strokeWidth="0.9" />
                <text x={x + w - 21.5} y={y + 14.5} fontFamily={INK_FONT.mono} fontSize="12" fill={chipColor}>{chip}</text>
              </g>
            );
          })}
          <line x1="158" y1={splitY} x2="524" y2={splitY} stroke={INK.red} strokeWidth="1.1" strokeDasharray="5 5" />
          <text x="524" y={splitY - 6} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>cut / d</text>

          <path d={`M 149 ${top + 2} V ${top + (split - 1) * step + h - 2}`} stroke={INK.blue} strokeWidth="1.2" />
          <path d={`M 143 ${top + 2} H 149 M 143 ${top + (split - 1) * step + h - 2} H 149`} stroke={INK.blue} strokeWidth="1.2" />
          <text x="78" y={top + 58} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>ENCODER</text>
          <text x="78" y={top + 70} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>sees t only</text>

          <path d={`M 149 ${top + split * step + 2} V ${bottom - 2}`} stroke={INK.green} strokeWidth="1.2" />
          <path d={`M 143 ${top + split * step + 2} H 149 M 143 ${bottom - 2} H 149`} stroke={INK.green} strokeWidth="1.2" />
          <text x="78" y={top + split * step + 22} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>DECODER</text>
          <text x="78" y={top + split * step + 34} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>sees r only</text>

          <text x={x + w + 22} y={top + 42} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>weights</text>
          <text x={x + w + 22} y={top + 54} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>reused</text>
          <text x={x + w + 22} y={top + 76} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>no new</text>
          <text x={x + w + 22} y={top + 88} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>backbone</text>
        </>
      )}
      <text x="16" y="574" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>SCHEMATIC / 12 BLOCKS SHOWN, NOT THE PAPER'S ACTUAL DEPTH</text>
    </svg>
  );
};

export const ArrowBetween: React.FC<{ label?: string; color?: string; width?: number }> = ({
  label,
  color = INK.ink2,
  width = 74,
}) => (
  <div style={{ width, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0 }}>
    <svg width={width - 8} height="14" viewBox={`0 0 ${width - 8} 14`}>
      <line x1="2" y1="7" x2={width - 14} y2="7" stroke={color} strokeWidth="1.1" />
      <path d={`M${width - 14} 3 L${width - 8} 7 L${width - 14} 11`} fill="none" stroke={color} strokeWidth="1.1" />
    </svg>
    {label ? <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.05em' }}>{label}</span> : null}
  </div>
);

export const TimeChip: React.FC<{ kind: 't' | 'r'; text?: string; style?: React.CSSProperties }> = ({
  kind,
  text,
  style,
}) => {
  const isT = kind === 't';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        border: `1px solid ${isT ? INK.blue : INK.green}`,
        background: isT ? 'rgba(31,59,224,0.055)' : 'rgba(46,107,86,0.06)',
        color: isT ? INK.blue : INK.green,
        padding: '3px 6px',
        fontFamily: INK_FONT.mono,
        fontSize: 14,
        letterSpacing: '0.04em',
        ...style,
      }}
    >
      <span style={{ fontWeight: 700 }}>{kind}</span>
      {text ? <span style={{ color: INK.muted }}>{text}</span> : null}
    </span>
  );
};

export const SchematicNote: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({
  children = 'SCHEMATIC / OUR EXPLANATORY DRAWING, NOT A PAPER FIGURE',
  style,
}) => (
  <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.5, letterSpacing: '0.06em', color: INK.muted, ...style }}>
    {children}
  </div>
);
