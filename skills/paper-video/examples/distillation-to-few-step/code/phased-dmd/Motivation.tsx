import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../video-kit/ink';
import { progress } from '../../../../anim';
import { PhasePartition, SceneHead, SGTSChain } from './visuals';

export const Motivation: React.FC = () => {
  const frame = useCurrentFrame();
  const left = progress(frame, 16, 52);
  const right = progress(frame, 188, 224);
  const bottom = progress(frame, 392, 430);
  const caveat = progress(frame, 438, 472);
  return (
    <AbsoluteFill>
      <SceneHead
        index="04"
        kicker="MOTIVATION / THE MULTI-STEP TRAP / SCHEMATIC"
        title="直接多步：省了显存，却偷偷退回一步。"
        start={2}
        size={48}
      />

      <div style={{ position: 'absolute', left: 120, top: 254, width: 760, opacity: left }}>
        <SGTSChain width={760} reveal={left} frame={frame} />
      </div>

      <div style={{ position: 'absolute', left: 952, top: 268, width: 1, height: 610, background: INK.line }} />
      <div
        style={{
          position: 'absolute',
          left: 926,
          top: 548,
          width: 54,
          height: 54,
          borderRadius: '50%',
          border: `1px solid ${INK.lineStrong}`,
          background: INK.paper,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: INK_FONT.display,
          fontStyle: 'italic',
          fontSize: 22,
          color: INK.muted,
          opacity: right,
        }}
      >
        vs
      </div>

      <div style={{ position: 'absolute', left: 1008, top: 254, width: 760, opacity: right }}>
        <PhasePartition width={760} reveal={right} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 900,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: bottom,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 2, background: INK.blue }} />
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink2 }}>
            随机截断优化的是<span style={{ color: INK.red }}>代理目标</span>；分段把责任写进结构。
          </div>
        </div>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
          SGTS / ONE-STEP DEGENERATION / REVERSE NESTED INTERVALS
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 940,
          opacity: caveat,
          fontFamily: INK_FONT.sans,
          fontSize: 16,
          lineHeight: 1.55,
          color: INK.muted,
        }}
      >
        注意：主结果 4-step / 2-phase 仍然使用 SGTS；只有 4-phase 变体避开了它，但系统更复杂。不要把这集的主结果说成“完全不用梯度截断”。
      </div>
    </AbsoluteFill>
  );
};
