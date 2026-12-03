import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT, Stamp } from '../../../../video-kit/ink';
import { clamp, mix, progress } from '../../../../anim';
import { BandRibbon, FourBandToy, OneDInset, SceneHead } from './visuals';

const TASK_ROWS = [
  { e: 'E1', name: '结构', en: 'STRUCTURE', color: INK.orange },
  { e: 'E2', name: '分叉', en: 'SPLIT', color: INK.orange },
  { e: 'E3', name: '锐化', en: 'SHARPEN', color: INK.orange },
  { e: 'E4', name: '细节 / 运动', en: 'DETAIL', color: INK.orange },
];

export const ToyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const failMode = frame < 260;
  const fourIn = progress(frame, 238, 280);
  const failOut = 1 - progress(frame, 220, 268);
  const failProbe = clamp(frame / 220, 0, 1) * 0.9;
  const fourProbe = clamp((frame - 272) / 238, 0, 1);
  const bandFloat = clamp(((frame - 300) / 210) * 3, 0, 3);
  const activeBand = fourIn > 0.2 ? Math.round(bandFloat) : -1;
  const probeU = failMode ? failProbe : fourProbe;
  const ribbonReveal = progress(frame, 0, 24);
  const insetReveal = progress(frame, 356, 396);
  const takeaway = progress(frame, 510, 548);
  return (
    <AbsoluteFill>
      <SceneHead
        index="03"
        kicker="TOY / SAME ISLANDS, FOUR NOISE BANDS / SCHEMATIC"
        title={
          <span>
            一条时间带，
            <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontWeight: 400 }}>四段清洁度。</span>
          </span>
        }
        start={2}
        size={50}
      />

      <div style={{ position: 'absolute', left: 120, top: 274, opacity: ribbonReveal }}>
        <FourBandToy
          width={552}
          height={552}
          mode={failMode ? 'fail' : 'four'}
          bandFloat={bandFloat}
          probeU={probeU}
          caption={failMode ? 'ONE EXPERT TRIES ALL FOUR BANDS / SCHEMATIC' : 'FOUR EXPERTS, ONE SHORT JUMP EACH / SCHEMATIC'}
        />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 856 }}>
        <BandRibbon
          width={552}
          mode={failMode ? 'single' : 'four'}
          active={activeBand}
          reveal={ribbonReveal}
          compact
        />
      </div>

      <div style={{ position: 'absolute', left: 742, top: 268, width: 1040 }}>
        <div style={{ opacity: failOut, position: 'absolute', left: 0, top: 0, width: 1040 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.red }}>
              ONE EXPERT / ALL BANDS
            </div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>CAPACITY WALL</div>
          </div>
          <div style={{ marginTop: 12, fontFamily: INK_FONT.serif, fontSize: 36, fontWeight: 600, letterSpacing: '-0.035em', color: INK.ink }}>
            想一次学完，就两头都顾不好。
          </div>
          <div style={{ marginTop: 18, display: 'flex', gap: 12 }}>
            {['高噪声段：要结构', '低噪声段：要细节', '中间段：要分叉', '视频：还要运动'].map((t, i) => (
              <div
                key={t}
                style={{
                  flex: 1,
                  borderTop: `2px solid ${i === 1 || i === 3 ? INK.red : INK.line}`,
                  paddingTop: 9,
                  fontFamily: INK_FONT.sans,
                  fontSize: 16,
                  lineHeight: 1.5,
                  color: i === 1 || i === 3 ? INK.red : INK.ink2,
                }}
              >
                {t}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 26, height: 14, background: 'rgba(24,24,18,0.1)', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${mix(22, 100, failProbe)}%`, background: INK.red, opacity: 0.72 }} />
            <div style={{ position: 'absolute', left: '100%', top: -5, width: 1, height: 24, background: INK.ink }} />
          </div>
          <div style={{ marginTop: 7, display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
            <span>ONE FORWARD PASS</span>
            <span style={{ color: INK.red }}>OVER CAPACITY</span>
          </div>
          <div style={{ marginTop: 18, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
            橙色学生把质量摊在中间：两个岛都糊，细小的运动箭头被抹平。
          </div>
        </div>

        <div style={{ opacity: fourIn, position: 'absolute', left: 0, top: 0, width: 1040 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.green }}>
              FOUR EXPERTS / ONE BAND EACH
            </div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>HARD ROUTE BY SNR</div>
          </div>
          <div style={{ marginTop: 12, fontFamily: INK_FONT.serif, fontSize: 36, fontWeight: 600, letterSpacing: '-0.035em', color: INK.ink }}>
            每段只学自己的<span style={{ color: INK.green }}>一小跳</span>。
          </div>
          <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {TASK_ROWS.map((r, i) => {
              const on = frame > 300 + i * 38;
              return (
                <div
                  key={r.e}
                  style={{
                    border: `1px solid ${on ? r.color : INK.line}`,
                    padding: '11px 10px',
                    background: on ? 'rgba(232,117,43,0.045)' : 'transparent',
                    opacity: on ? 1 : 0.42,
                    minHeight: 104,
                  }}
                >
                  <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: r.color }}>{r.e}</div>
                  <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink }}>{r.name}</div>
                  <div style={{ marginTop: 3, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>{r.en}</div>
                  <div style={{ marginTop: 10, height: 2, background: on ? r.color : INK.line }} />
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 20, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
            探针按顺序穿过四段；每个专家只负责一短段，两个岛和细节都能保住。
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 742, top: 624, width: 1020, opacity: insetReveal }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.muted }}>
            PAPER'S 1-D CHECK / INTRO
          </div>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
            WE WILL USE THIS AGAIN
          </div>
        </div>
        <OneDInset width={1020} height={236} mode="setup" reveal={insetReveal} />
      </div>

      <div style={{ position: 'absolute', left: 742, bottom: 76, opacity: takeaway }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 34, height: 2, background: INK.green }} />
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.green }}>
            同一张纸，同一批岛；新增的只是四段 SNR 带。
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', right: 120, top: 190, display: 'flex', gap: 9, opacity: fourIn }}>
        {['E1', 'E2', 'E3', 'E4'].map((e, i) => (
          <Stamp key={e} start={500 + i * 9} color={INK.orange} style={{ fontSize: 14, padding: '5px 8px' }}>
            {e} / OWN BAND
          </Stamp>
        ))}
      </div>

      <div style={{ position: 'absolute', left: 120, top: 960, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted, opacity: clamp((frame - 340) / 50, 0, 1) }}>
        FOUR PHASES / FOUR EXPERTS / FOUR SHORT JUMPS / SCHEMATIC
      </div>
    </AbsoluteFill>
  );
};
