import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../video-kit/ink';
import { progress } from '../../../../anim';
import { Mono, PhasePipeline, SceneHead } from './visuals';

const Panel: React.FC<{ label: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  label,
  children,
  style,
}) => (
  <div style={{ border: `1px solid ${INK.lineStrong}`, background: 'rgba(255,255,255,0.12)', padding: '13px 15px', position: 'relative', ...style }}>
    <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.11em', color: INK.muted }}>{label}</div>
    {children}
  </div>
);

const UpdateMetronome: React.FC<{ frame: number }> = ({ frame }) => {
  const tick = Math.floor(frame / 11) % 6;
  return (
    <>
      <div style={{ display: 'flex', gap: 5, marginTop: 15 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 37,
              border: `1px solid ${i === tick ? INK.red : INK.line}`,
              background: i === tick ? 'rgba(216,71,43,0.14)' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: INK_FONT.mono,
              fontSize: 16,
              color: i === tick ? INK.red : INK.muted,
            }}
          >
            F
          </div>
        ))}
        <div
          style={{
            width: 42,
            height: 37,
            border: `1.5px solid ${tick === 5 ? INK.orange : INK.line}`,
            background: tick === 5 ? 'rgba(232,117,43,0.14)' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: INK_FONT.mono,
            fontSize: 16,
            color: tick === 5 ? INK.orange : INK.muted,
          }}
        >
          G
        </div>
      </div>
      <div style={{ marginTop: 10, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>
        5 次 fake 更新，换 1 次 generator 更新。
      </div>
      <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
        fake lr 4e-7 · G lr 5e-5 · AdamW β1=0
      </div>
    </>
  );
};

const FrozenLegend: React.FC = () => (
  <>
    <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
      {[
        { c: INK.blue, t: 'T / frozen' },
        { c: INK.gray, t: 'G<k / frozen' },
        { c: INK.orange, t: 'G_k / LoRA r=64' },
        { c: INK.red, t: 'F_1…F_k / full' },
      ].map((x) => (
        <div key={x.t} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ width: 9, height: 9, background: x.c }} />
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.ink2 }}>{x.t}</span>
        </div>
      ))}
    </div>
    <div style={{ marginTop: 10, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.5, color: INK.muted }}>
      无真实视频：提示词 + 教师分数。fake 每阶段从教师重新初始化。
    </div>
  </>
);

const RouteStrip: React.FC<{ frame: number }> = ({ frame }) => {
  const four = progress(frame, 380, 410) > 0.5;
  const expert = (i: number) => (four ? i + 1 : i < 2 ? 1 : 2);
  return (
    <>
      <div style={{ marginTop: 13, display: 'flex', gap: 6 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ flex: 1 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, textAlign: 'center', marginBottom: 4 }}>
              STEP {i + 1}
            </div>
            <div
              style={{
                height: 46,
                border: `1px solid ${expert(i) === 1 ? INK.orange : INK.green}`,
                background: expert(i) === 1 ? 'rgba(232,117,43,0.075)' : 'rgba(46,107,86,0.075)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: INK_FONT.mono,
                fontSize: 16,
                color: expert(i) === 1 ? INK.orange : INK.green,
              }}
            >
              E{expert(i)}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 9, display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
        <span style={{ color: four ? INK.muted : INK.green }}>2-PHASE / MAIN</span>
        <span style={{ color: four ? INK.blue : INK.muted }}>4-PHASE / ABLATION</span>
      </div>
      <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.45, color: INK.ink2 }}>
        按 SNR 顺序硬路由；不是学出来的 gate。
      </div>
      <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.45, color: INK.red }}>
        主结果 2-phase 每个专家覆盖两步，内部仍用 SGTS；4-phase 才一步一专家。
      </div>
    </>
  );
};

export const MethodTwo: React.FC = () => {
  const frame = useCurrentFrame();
  const pipe = progress(frame, 20, 210);
  const strip = progress(frame, 240, 290);
  const route = progress(frame, 350, 400);
  const note = progress(frame, 468, 505);
  return (
    <AbsoluteFill>
      <SceneHead
        index="06"
        kicker="METHOD II / PHASES, EXPERTS, UPDATES / SCHEMATIC"
        title={
          <span>
            先生成，再冻结；每段<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontWeight: 400 }}>重新校准</span> fake。
          </span>
        }
        start={2}
        size={46}
      />

      <div style={{ position: 'absolute', right: 120, top: 188, display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{ border: `1px solid ${INK.green}`, color: INK.green, padding: '6px 10px', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em' }}>
          MAIN RESULT / 4 STEPS · 2 PHASES
        </div>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>K=4 SHOWN FOR CLARITY</div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 252, width: 1660 }}>
        <PhasePipeline width={1660} reveal={pipe} frame={frame} />
      </div>

      <div style={{ position: 'absolute', left: 120, top: 724, width: 470, opacity: strip }}>
        <Panel label="UPDATE RATIO / PER ITERATION">
          <UpdateMetronome frame={frame} />
        </Panel>
      </div>
      <div style={{ position: 'absolute', left: 620, top: 724, width: 500, opacity: strip }}>
        <Panel label="WHAT IS FROZEN / TRAINED">
          <FrozenLegend />
        </Panel>
      </div>
      <div style={{ position: 'absolute', left: 1150, top: 724, width: 630, opacity: route }}>
        <Panel label="INFERENCE / COMPOSE EXPERTS BY SNR">
          <RouteStrip frame={frame} />
        </Panel>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 956,
          display: 'flex',
          justifyContent: 'space-between',
          opacity: note,
          borderTop: `1px solid ${INK.line}`,
          paddingTop: 8,
        }}
      >
        <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
          Wan2.2 phase 2：高噪声与低噪声两个 fake 都可训练；更早的 generator 冻结。
        </span>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
          64 GPUs · FSDP · CONTEXT PARALLEL · BATCH 64
        </span>
      </div>

    </AbsoluteFill>
  );
};
