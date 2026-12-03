import React from 'react';
import { useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from './theme';
import { INK_FPS } from './timing';
import { mix, progress } from './lib/motion';
import { InkMath } from './InkMath';
import type { InkEpisodeMeta } from './types';

export const InkKicker: React.FC<{
  children: React.ReactNode;
  index?: string;
  start?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, index, start = 0, color = INK.blue, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 14);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        opacity: p,
        transform: `translateY(${mix(7, 0, p)}px)`,
        ...style,
      }}
    >
      {index && (
        <span
          style={{
            fontFamily: INK_FONT.mono,
            fontSize: 12,
            letterSpacing: '0.08em',
            color,
            borderRight: `1px solid ${INK.line}`,
            paddingRight: 11,
          }}
        >
          {index}
        </span>
      )}
      <span style={{ width: 22, height: 1, background: color }} />
      <span
        style={{
          fontFamily: INK_FONT.mono,
          fontSize: 12,
          letterSpacing: '0.15em',
          color,
          textTransform: 'uppercase',
        }}
      >
        {children}
      </span>
    </div>
  );
};

export const SectionHead: React.FC<{
  index?: string;
  kicker?: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  start?: number;
  style?: React.CSSProperties;
  size?: number;
}> = ({ index, kicker, title, sub, start = 0, style, size = 66 }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  return (
    <div style={{ ...style }}>
      {kicker && <InkKicker index={index} start={start - 2}>{kicker}</InkKicker>}
      <div
        style={{
          marginTop: 23,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.18,
          letterSpacing: '-0.035em',
          color: INK.ink,
          opacity: p * 0.55 + 0.45,
          transform: `translateY(${mix(14, 0, p)}px)`,
          filter: `blur(${mix(2, 0, p)}px)`,
        }}
      >
        {title}
      </div>
      {sub && (
        <div
          style={{
            marginTop: 19,
            maxWidth: 880,
            fontFamily: INK_FONT.sans,
            fontSize: 26,
            lineHeight: 1.7,
            color: INK.muted,
            opacity: progress(frame, start + 6, start + 26),
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

export const Marker: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = INK.yellow,
}) => (
  <span
    style={{
      position: 'relative',
      display: 'inline-block',
      padding: '0 2px',
    }}
  >
    <span
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 2,
        height: '0.5em',
        background: color,
        opacity: 0.42,
        transform: 'rotate(-0.5deg)',
      }}
    />
    <span style={{ position: 'relative' }}>{children}</span>
  </span>
);

export const ToyFrame: React.FC<{
  label?: string;
  index?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  caption?: React.ReactNode;
  gridSize?: number;
  accent?: string;
}> = ({ label = 'TOY EXAMPLE', index, children, style, caption, gridSize = 24, accent = INK.blue }) => {
  return (
    <div
      style={{
        position: 'relative',
        border: `1px solid ${INK.lineStrong}`,
        background: `linear-gradient(rgba(31,59,224,0.075) 1px, transparent 1px), linear-gradient(90deg, rgba(31,59,224,0.075) 1px, transparent 1px), ${INK.paper}`,
        backgroundSize: `${gridSize}px ${gridSize}px`,
        overflow: 'hidden',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 14,
          top: 11,
          right: 14,
          display: 'flex',
          justifyContent: 'space-between',
          zIndex: 5,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontFamily: INK_FONT.mono,
            fontSize: 12,
            letterSpacing: '0.13em',
            color: accent,
            background: INK.paper,
            padding: '2px 5px',
          }}
        >
          {label}
        </span>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 11, letterSpacing: '0.1em', color: INK.muted }}>
          {index}
        </span>
      </div>
      {children}
      {caption && (
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 12,
            fontFamily: INK_FONT.mono,
            fontSize: 18,
            letterSpacing: '0.05em',
            lineHeight: 1.5,
            color: INK.muted,
            background: INK.paper,
            padding: '3px 6px',
            zIndex: 5,
          }}
        >
          {caption}
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 11, height: 11, borderTop: `1px solid ${accent}`, borderLeft: `1px solid ${accent}` }} />
      <div style={{ position: 'absolute', right: 0, bottom: 0, width: 11, height: 11, borderBottom: `1px solid ${accent}`, borderRight: `1px solid ${accent}` }} />
    </div>
  );
};

export const MarginNote: React.FC<{
  children: React.ReactNode;
  start?: number;
  style?: React.CSSProperties;
  accent?: string;
}> = ({ children, start = 0, style, accent = INK.red }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 16);
  return (
    <div
      style={{
        position: 'absolute',
        width: 300,
        opacity: p,
        transform: `translateX(${mix(8, 0, p)}px)`,
        ...style,
      }}
    >
      <div style={{ width: 26, height: 1, background: accent, marginBottom: 10 }} />
      <div
        style={{
          fontFamily: INK_FONT.sans,
          fontSize: 20,
          lineHeight: 1.65,
          color: INK.muted,
          letterSpacing: '0.01em',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const InkFormula: React.FC<{
  tex: string;
  label?: string;
  caption?: React.ReactNode;
  start?: number;
  display?: boolean;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ tex, label, caption, start = 0, display = true, size = 32, color = INK.blue, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 16);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${mix(10, 0, p)}px)`,
        ...style,
      }}
    >
      {label && (
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.muted, marginBottom: 9 }}>
          {label}
        </div>
      )}
      <InkMath tex={tex} display={display} size={size} color={color} />
      {caption && (
        <div style={{ marginTop: 9, fontFamily: INK_FONT.sans, fontSize: 18, lineHeight: 1.6, color: INK.muted }}>
          {caption}
        </div>
      )}
    </div>
  );
};

export const Stat: React.FC<{
  value: string;
  unit?: string;
  label: string;
  start?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ value, unit, label, start = 0, color = INK.ink, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${mix(12, 0, p)}px)`,
        borderTop: `1px solid ${INK.line}`,
        paddingTop: 12,
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span
          style={{
            fontFamily: INK_FONT.display,
            fontSize: 68,
            lineHeight: 0.9,
            color,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </span>
        {unit && <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>{unit}</span>}
      </div>
      <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 18, lineHeight: 1.5, color: INK.muted }}>{label}</div>
    </div>
  );
};

export const Stamp: React.FC<{
  children: React.ReactNode;
  start?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, start = 0, color = INK.red, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 10);
  return (
    <div
      style={{
        display: 'inline-block',
        border: `2px solid ${color}`,
        color,
        padding: '7px 13px',
        fontFamily: INK_FONT.mono,
        fontSize: 13,
        letterSpacing: '0.14em',
        transform: `rotate(-2.5deg) scale(${mix(1.25, 1, p)})`,
        opacity: p * 0.9,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; active?: boolean; color?: string; style?: React.CSSProperties }> = ({
  children,
  active = false,
  color = INK.blue,
  style,
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      border: `1px solid ${active ? color : INK.line}`,
      color: active ? color : INK.ink2,
      background: active ? 'rgba(31,59,224,0.055)' : 'transparent',
      padding: '5px 9px',
      fontFamily: INK_FONT.sans,
      fontSize: 15,
      ...style,
    }}
  >
    {children}
  </span>
);

export const InkRule: React.FC<{ style?: React.CSSProperties; color?: string }> = ({ style, color = INK.line }) => (
  <div style={{ height: 1, background: color, width: '100%', ...style }} />
);

export const HandArrow: React.FC<{
  d: string;
  color?: string;
  width?: number;
  progress?: number;
  style?: React.CSSProperties;
}> = ({ d, color = INK.blue, width = 1.6, progress: p = 1, style }) => (
  <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', ...style }}>
    <defs>
      <marker id={`inkhead-${color.replace('#', '')}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6" fill="none" stroke={color} strokeWidth="1.2" />
      </marker>
    </defs>
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeDasharray="1200"
      strokeDashoffset={1200 * (1 - p)}
      markerEnd={`url(#inkhead-${color.replace('#', '')})`}
    />
  </svg>
);

export const PaperCitation: React.FC<{ meta: InkEpisodeMeta; start?: number; style?: React.CSSProperties }> = ({
  meta,
  start = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  return (
    <div style={{ opacity: p, ...style }}>
      <div style={{ fontFamily: INK_FONT.mono, fontSize: 11, letterSpacing: '0.13em', color: INK.blue }}>
        {meta.venue} / PAPER
      </div>
      <div
        style={{
          marginTop: 9,
          maxWidth: 700,
          fontFamily: INK_FONT.serif,
          fontSize: 21,
          lineHeight: 1.35,
          color: INK.ink,
        }}
      >
        {meta.paper}
      </div>
      <div style={{ marginTop: 7, fontFamily: INK_FONT.mono, fontSize: 12, lineHeight: 1.6, color: INK.muted }}>
        {meta.authors}
      </div>
    </div>
  );
};

export const pageStamp: React.FC<{ n: string; style?: React.CSSProperties }> = ({ n, style }) => (
  <span style={{ fontFamily: INK_FONT.display, fontSize: 24, color: INK.muted, ...style }}>{n}</span>
);
