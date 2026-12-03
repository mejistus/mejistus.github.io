import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT, Stamp } from '../../../../video-kit/ink';
import { clamp, mix, progress } from '../../../../anim';
import { BandRibbon, FourBandToy, Mono } from './visuals';

const MiniPanel: React.FC<{
  label: string;
  title: string;
  accent: string;
  start: number;
  children: React.ReactNode;
}> = ({ label, title, accent, start, children }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 24);
  return (
    <div
      style={{
        width: 306,
        height: 214,
        border: `1px solid ${INK.lineStrong}`,
        background: INK.paper,
        position: 'relative',
        opacity: p,
        transform: `translateY(${mix(10, 0, p)}px)`,
      }}
    >
      <div style={{ position: 'absolute', left: 12, top: 9, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.11em', color: accent }}>
        {label}
      </div>
      <div style={{ position: 'absolute', left: 12, top: 27, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>
        {title}
      </div>
      {children}
    </div>
  );
};

const OneStepMini: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 12, right: 12, top: 66, height: 54, border: `1px solid ${INK.orange}`, background: 'rgba(232,117,43,0.06)' }}>
      <div style={{ position: 'absolute', left: 10, top: 10, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.orange }}>G</div>
      <div style={{ position: 'absolute', right: 10, top: 12, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>1 forward</div>
    </div>
    <div style={{ position: 'absolute', left: 12, right: 12, top: 138 }}>
      <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>CAPACITY</div>
      <div style={{ marginTop: 5, height: 9, background: 'rgba(24,24,18,0.12)', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '100%', background: INK.red, opacity: 0.85 }} />
      </div>
      <div style={{ marginTop: 6, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.red }}>细节 + 运动超载</div>
    </div>
  </>
);

const UnrollMini: React.FC = () => (
  <>
    <svg width={280} height={58} viewBox="0 0 280 58" style={{ position: 'absolute', left: 12, top: 62 }}>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={i * 70} y={12} width="48" height="30" fill="rgba(232,117,43,0.06)" stroke={INK.orange} />
          <text x={i * 70 + 20} y={32} fontFamily={INK_FONT.mono} fontSize="14" fill={INK.orange}>
            {i + 1}
          </text>
          {i < 3 ? <path d={`M ${i * 70 + 52} 27 L ${i * 70 + 66} 27`} stroke={INK.lineStrong} strokeWidth="1" /> : null}
        </g>
      ))}
    </svg>
    <div style={{ position: 'absolute', left: 12, right: 12, top: 132, borderTop: `1px solid ${INK.red}`, paddingTop: 7, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>
      activation memory ×4
    </div>
    <div style={{ position: 'absolute', left: 12, right: 12, top: 154, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>
      整链反传：显存/计算上升，训练更不稳定。
    </div>
  </>
);

const TruncateMini: React.FC = () => (
  <>
    <svg width={280} height={58} viewBox="0 0 280 58" style={{ position: 'absolute', left: 12, top: 62 }}>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={i * 70} y={12} width="48" height="30" fill={i === 3 ? 'rgba(216,71,43,0.06)' : 'transparent'} stroke={i === 3 ? INK.red : INK.lineStrong} strokeDasharray={i < 3 ? '3 3' : undefined} />
          <text x={i * 70 + 20} y={32} fontFamily={INK_FONT.mono} fontSize="14" fill={i === 3 ? INK.red : INK.gray}>
            {i === 3 ? '∂' : '·'}
          </text>
        </g>
      ))}
    </svg>
    <div style={{ position: 'absolute', left: 12, right: 12, top: 132, display: 'flex', alignItems: 'center', gap: 9 }}>
      <div style={{ width: 26, height: 26, border: `1.5px solid ${INK.red}`, transform: 'rotate(-5deg)', position: 'relative' }}>
        <span style={{ position: 'absolute', left: 5, top: 4, width: 4, height: 4, background: INK.red, borderRadius: '50%' }} />
      </div>
      <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>j = 1 → 又退化成一步</div>
    </div>
    <div style={{ position: 'absolute', left: 12, right: 12, top: 162, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>
      随机截断省显存，但多样性被削掉。
    </div>
  </>
);

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const head = progress(frame, 8, 34);
  const sub = progress(frame, 22, 52);
  const question = progress(frame, 238, 276);
  const toy = progress(frame, 0, 22);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 120, top: 84, opacity: 0.9 }}>
        <Mono>D-03 / COLD OPEN / THE CAPACITY WALL / SCHEMATIC</Mono>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 172, opacity: toy }}>
        <FourBandToy
          width={552}
          height={552}
          mode="fail"
          probeU={0}
          caption="SCHEMATIC / SHARED TWO-ISLAND TOY + FOUR SNR BANDS"
        />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 770 }}>
        <BandRibbon width={552} mode="single" compact active={-1} reveal={toy} />
      </div>

      <div style={{ position: 'absolute', left: 760, top: 154, width: 1020 }}>
        <div
          style={{
            fontFamily: INK_FONT.serif,
            fontSize: 66,
            fontWeight: 600,
            letterSpacing: '-0.055em',
            lineHeight: 1.12,
            color: INK.ink,
            opacity: head,
            transform: `translateY(${mix(12, 0, head)}px)`,
          }}
        >
          一个学生，
          <br />
          装不下四个噪声段。
        </div>
        <div
          style={{
            marginTop: 22,
            maxWidth: 900,
            fontFamily: INK_FONT.sans,
            fontSize: 22,
            lineHeight: 1.72,
            color: INK.ink2,
            opacity: sub,
          }}
        >
          复杂图像和视频里，结构、分叉、细节、运动，都要在同一次前向里学完。
          <br />
          <span style={{ color: INK.muted }}>视频还要多一个时间轴：运动不能糊。</span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 760, top: 438, display: 'flex', gap: 26 }}>
        <MiniPanel label="ONE STUDENT / 1 NFE" title="容量：一次前向" accent={INK.orange} start={54}>
          <OneStepMini />
        </MiniPanel>
        <MiniPanel label="UNROLL / 4 NFE" title="深度：整链反传" accent={INK.red} start={112}>
          <UnrollMini />
        </MiniPanel>
        <MiniPanel label="TRUNCATE / SGTS" title="随机：又退回一步" accent={INK.red} start={170}>
          <TruncateMini />
        </MiniPanel>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 760,
          top: 706,
          width: 1020,
          opacity: question,
          transform: `translateY(${mix(10, 0, question)}px)`,
        }}
      >
        <div style={{ width: 54, height: 2, background: INK.blue, marginBottom: 16 }} />
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 38, fontWeight: 600, letterSpacing: '-0.04em', color: INK.ink }}>
          能不能<span style={{ color: INK.blue }}>分段学</span>，
          <br />
          却不把整条链一起反传？
        </div>
      </div>

      <Stamp start={64} color={INK.red} style={{ position: 'absolute', right: 140, top: 118, fontSize: 16 }}>
        CAPACITY WALL
      </Stamp>

      <div style={{ position: 'absolute', right: 140, bottom: 82, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted, opacity: clamp((frame - 200) / 60, 0, 1) }}>
        SAME TWO ISLANDS / NEW LAYER: FOUR SNR BANDS
      </div>
    </AbsoluteFill>
  );
};
