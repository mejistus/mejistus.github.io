import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT, MarginNote, Marker, Stamp } from '../../../../video-kit/ink';
import { mix, progress } from '../../../../anim';
import { BandRibbon, Mono } from './visuals';

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const kicker = progress(frame, 2, 18);
  const en = progress(frame, 8, 30);
  const cn = progress(frame, 22, 44);
  const thesis = progress(frame, 48, 74);
  const question = progress(frame, 74, 100);
  const ribbon = progress(frame, 96, 138);
  const note = progress(frame, 120, 150);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 120, top: 148, opacity: kicker }}>
        <Mono style={{ color: INK.green }}>D-03 / PHASED DMD / CVPR 2026</Mono>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 112,
          top: 196,
          opacity: en,
          transform: `translateY(${mix(14, 0, en)}px)`,
          fontFamily: INK_FONT.serif,
          fontSize: 146,
          fontWeight: 600,
          letterSpacing: '-0.06em',
          lineHeight: 0.98,
          color: INK.ink,
        }}
      >
        Phased{' '}
        <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontWeight: 400, letterSpacing: '-0.03em' }}>
          DMD
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 360,
          opacity: cn,
          transform: `translateY(${mix(12, 0, cn)}px)`,
          fontFamily: INK_FONT.serif,
          fontSize: 108,
          fontWeight: 600,
          letterSpacing: '-0.05em',
          lineHeight: 1.05,
          color: INK.ink,
        }}
      >
        把时间<span style={{ color: INK.green }}>去分段</span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 124,
          top: 528,
          width: 900,
          opacity: thesis,
          fontFamily: INK_FONT.sans,
          fontSize: 27,
          lineHeight: 1.65,
          color: INK.ink2,
        }}
      >
        把 SNR 切成子区间，每段一个专家，各学一小跳。
        <br />
        <span style={{ color: INK.muted, fontSize: 22 }}>
          分布匹配不再只发生在干净端，而是发生在每个中间时刻。
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 124,
          top: 650,
          width: 900,
          opacity: question,
          transform: `translateY(${mix(8, 0, question)}px)`,
        }}
      >
        <div style={{ width: 42, height: 1, background: INK.blue, marginBottom: 13 }} />
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 30, fontWeight: 600, color: INK.blue, letterSpacing: '-0.02em' }}>
          每一段怎么训练，才不会把分数学歪？
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 790, width: 1620 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 38 }}>
          <Mono>THE NEW LAYER / FOUR SNR BANDS, FOUR EXPERTS</Mono>
          <Mono>SCHEMATIC</Mono>
        </div>
        <BandRibbon width={1620} mode="four" active={1} reveal={ribbon} />
      </div>

      <MarginNote start={132} accent={INK.red} style={{ right: 118, top: 560, width: 356 }}>
        <span style={{ color: INK.ink, fontFamily: INK_FONT.sans }}>不是 progressive distillation。</span>
        <br />
        progressive 会逐轮减少采样步数；这里切的是
        <span style={{ color: INK.red }}> SNR 区间</span>，每段仍是一次短的分布匹配。
      </MarginNote>

      <div style={{ position: 'absolute', right: 120, top: 214, display: 'flex', gap: 12, alignItems: 'center', opacity: note }}>
        <Stamp start={126} color={INK.green} style={{ fontSize: 16 }}>4 NFE</Stamp>
        <Stamp start={138} color={INK.blue} style={{ fontSize: 16 }}>CVPR 2026</Stamp>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 124,
          bottom: 72,
          opacity: note,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.08em',
          color: INK.muted,
        }}
      >
        <Marker color={INK.yellow}>ONE IDEA</Marker> / SPLIT THE NOISE RANGE, NOT THE STEP COUNT
      </div>
    </AbsoluteFill>
  );
};
