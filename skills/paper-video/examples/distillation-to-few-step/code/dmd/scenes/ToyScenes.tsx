import React from 'react';
import { useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../../video-kit/ink/theme';
import { InkKicker, Stamp, MarginNote } from '../../../../../video-kit/ink/kit';
import { toyMap, PriorCloud, StudentCloud, CleanlinessRibbon } from '../../../../../video-kit/ink/toy';
import { mix, progress } from '../../../../../anim';
import {
  ToySheet,
  ToyLegend,
  YFlow,
  bezB,
  ProbeAt,
  EmptyMode,
  ScoreCompass,
  AnchorPairs,
  StepNote,
  PRIOR_PTS,
  A_PTS,
  PARTIAL_PTS,
  BOTH_PTS,
  lerpPts,
} from '../components';

export const ToyExample: React.FC = () => {
  const frame = useCurrentFrame();
  const header = progress(frame, 0, 20);
  const collapse = progress(frame, 40, 150);
  const compass = progress(frame, 158, 190);
  const partial = progress(frame, 170, 300);
  const anchor = progress(frame, 292, 320);
  const restore = progress(frame, 312, 462);
  const takeaway = progress(frame, 458, 480);
  const stamp = progress(frame, 510, 528);
  const probe = progress(frame, 518, 592);
  const empty = progress(frame, 118, 142) * (1 - progress(frame, 300, 330));
  const pts = lerpPts(
    lerpPts(lerpPts(PRIOR_PTS, A_PTS, collapse), PARTIAL_PTS, partial),
    BOTH_PTS,
    restore,
  );
  const pb = bezB(probe);
  const probeX = mix(0, pb.x, probe);
  const probeY = mix(0, pb.y, probe);
  const activeStep = frame < 160 ? 0 : frame < 292 ? 1 : 2;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <InkKicker index="03" start={0} style={{ position: 'absolute', left: 120, top: 150 }} >TOY / ONE SMALL EXAMPLE</InkKicker>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 188,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1.2,
          letterSpacing: '-0.04em',
          color: INK.ink,
          opacity: header,
          transform: `translateY(${mix(14, 0, header)}px)`,
        }}
      >
        两个岛，只准留住一个？
      </div>
      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 252,
          width: 900,
          fontFamily: INK_FONT.sans,
          fontSize: 20,
          lineHeight: 1.7,
          color: INK.muted,
          opacity: header,
        }}
      >
        同一个二维小实验，先只看分布匹配；再加上成对回归。参数是本系列的示意图，不是论文实验。
      </div>

      <div style={{ position: 'absolute', left: 120, top: 300 }}>
        <ToySheet
          width={640}
          height={640}
          label="TOY / DISTRIBUTION MATCHING + ANCHOR"
          index="FIG. 02 / SCHEMATIC"
          showPrior={false}
          caption="A=(−2,0) · B=(+2,0) · σ=0.35 · ORANGE=student"
        >
          <YFlow opacity={0.85} />
          <PriorCloud opacity={0.85 * (1 - 0.4 * collapse)} />
          <StudentCloud points={pts} opacity={0.5 + 0.28 * collapse} radius={2.05} />
          <EmptyMode opacity={empty} />
          <ScoreCompass draw={compass} showUpdate label={frame > 180} />
          <AnchorPairs opacity={anchor} />
          <ProbeAt x={probeX} y={probeY} />
        </ToySheet>
        <div style={{ marginTop: 9 }}>
          <ToyLegend compact />
          <div style={{ marginTop: 6 }}>
            <CleanlinessRibbon width={640} progress={0.45} />
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 820, top: 300, width: 980 }}>
        <StepNote
          n="01"
          title="DISTRIBUTION MATCHING ALONE"
          body="反向 KL 重罚“学生有、教师没有”，却允许漏掉一个模态。橙色粒子全挤到 A，B 空着。"
          active={activeStep === 0}
          color={INK.red}
        />
        <StepNote
          n="02"
          title="ADD THE SCORE DIFFERENCE"
          body="蓝箭头指向真实密度，红箭头指向学生自己的堆积处。两者之差把质量往 B 推；只靠它，B 仍然不稳。"
          active={activeStep === 1}
          color={INK.blue}
          style={{ marginTop: 8 }}
        />
        <StepNote
          n="03"
          title="ADD THE PAIRED LPIPS ANCHOR"
          body="教师预先跑好的 (z, y) 成对出现。回归把每个噪声锚到一个具体端点，两个岛都被占住。"
          active={activeStep === 2}
          color={INK.green}
          style={{ marginTop: 8 }}
        />

        <div
          style={{
            marginTop: 34,
            paddingTop: 18,
            borderTop: `1px solid ${INK.lineStrong}`,
            opacity: takeaway,
            transform: `translateY(${mix(10, 0, takeaway)}px)`,
          }}
        >
          <div style={{ fontFamily: INK_FONT.serif, fontSize: 27, lineHeight: 1.55, color: INK.ink }}>
            分布匹配移动质量；
            <span style={{ color: INK.green }}>回归守住模态。</span>
          </div>
          <div style={{ marginTop: 12, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.muted, maxWidth: 700 }}>
            这个玩具只回答“为什么要两项”。下一章再把两项写成可反传的梯度。
          </div>
        </div>

        <div style={{ marginTop: 24, opacity: stamp }}>
          <Stamp start={510} color={INK.green}>BOTH MODES / KEPT</Stamp>
        </div>
      </div>

      <MarginNote start={0} accent={INK.red} style={{ right: 120, bottom: 52, width: 330 }}>
        反向 KL 是 mode-seeking 的：覆盖一个教师模态的收益有限，漏掉一个模态的惩罚却可以很小。这是“只做 DM 会丢岛”的直觉。
      </MarginNote>
    </div>
  );
};

const pairMarks = [
  { s: { x: -1.68, y: 0.35 }, y: { x: -2.12, y: -0.12 } },
  { s: { x: -1.86, y: -0.32 }, y: { x: -1.74, y: 0.26 } },
  { s: { x: -2.2, y: 0.18 }, y: { x: -2.35, y: 0.3 } },
  { s: { x: -1.5, y: -0.1 }, y: { x: -1.55, y: -0.35 } },
];

const crossMarks = [
  { s: { x: -1.8, y: 0.2 }, y: { x: 2.1, y: 0.2 } },
  { s: { x: 1.82, y: -0.22 }, y: { x: -1.92, y: -0.2 } },
  { s: { x: -2.15, y: -0.1 }, y: { x: 1.75, y: 0.28 } },
  { s: { x: 2.18, y: 0.24 }, y: { x: -2.1, y: 0.3 } },
];

export const Motivation: React.FC = () => {
  const frame = useCurrentFrame();
  const head = progress(frame, 0, 20);
  const leftIn = progress(frame, 4, 26);
  const rightIn = progress(frame, 30, 54);
  const lines = progress(frame, 60, 92);
  const bottom = progress(frame, 150, 175);
  const next = progress(frame, 240, 266);
  const stamp = progress(frame, 380, 400);
  const dashShift = (frame * 0.45) % 10;
  const rightPts = BOTH_PTS.slice(0, 52).map((p, i) => ({
    x: p.x + 0.015 * Math.sin(frame / 27 + i * 1.5),
    y: p.y + 0.012 * Math.cos(frame / 33 + i * 1.1),
  }));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <InkKicker index="04" start={0} style={{ position: 'absolute', left: 120, top: 150 }} >RE-MOTIVATE / WHY NOT COPY THE PATH?</InkKicker>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 190,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 54,
          lineHeight: 1.2,
          letterSpacing: '-0.045em',
          color: INK.ink,
          opacity: head,
          transform: `translateY(${mix(16, 0, head)}px)`,
        }}
      >
        复制轨迹，贵；也没有必要。
      </div>
      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 264,
          width: 1100,
          fontFamily: INK_FONT.sans,
          fontSize: 20,
          lineHeight: 1.75,
          color: INK.muted,
          opacity: head,
        }}
      >
        教师可以把一个噪声带到某个具体端点；但“把整个分布教会学生”不需要逐点复制这条路。
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 330,
          width: 800,
          height: 450,
          background: 'rgba(235,228,213,0.42)',
          borderTop: `2px solid ${INK.blue}`,
          opacity: leftIn,
          transform: `translateY(${mix(16, 0, leftIn)}px)`,
        }}
      >
        <ToySheet
          width={390}
          height={390}
          label="COPY / 1:1 PAIRS"
          index="A / TRAJECTORY / SCHEMATIC"
          showPrior={false}
          showAxes={false}
          style={{ position: 'absolute', left: 16, top: 34 }}
          caption="z_i → y_i: one teacher endpoint per noise sample"
        >
          <YFlow opacity={0.5} />
          {pairMarks.map((m, i) => {
            const s = toyMap(m.s.x, m.s.y);
            const e = toyMap(m.y.x, m.y.y);
            return (
              <g key={i}>
                <line
                  x1={s.x}
                  y1={s.y}
                  x2={e.x}
                  y2={e.y}
                  stroke={INK.muted}
                  strokeWidth="0.9"
                  strokeDasharray="3 4"
                  strokeDashoffset={dashShift}
                  opacity={lines * 0.8}
                />
                <circle cx={s.x} cy={s.y} r="3.2" fill={INK.orange} opacity="0.9" />
                <path
                  d={`M ${e.x} ${e.y - 5} L ${e.x + 5} ${e.y} L ${e.x} ${e.y + 5} L ${e.x - 5} ${e.y} Z`}
                  fill={INK.paper}
                  stroke={INK.green}
                  strokeWidth="1.2"
                  opacity={lines}
                />
              </g>
            );
          })}
          <text x={toyMap(-2.55, -1.5).x} y={toyMap(-2.55, -1.5).y} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted} opacity={lines}>
            one z → one y
          </text>
        </ToySheet>
        <div style={{ position: 'absolute', left: 430, top: 62, width: 330 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.blue }}>COPY THE TRAJECTORY</div>
          <div style={{ marginTop: 14, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.8, color: INK.ink2 }}>
            每个噪声样本，教师都要跑一次 ODE，生成一个配对的 y。
          </div>
          <div style={{ marginTop: 14, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.muted }}>
            存储、计算、配对，都按样本计。路径越细，成本越高。
          </div>
          <div style={{ marginTop: 22, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red, letterSpacing: '0.08em' }}>
            COST ∝ PAIRS × ODE STEPS
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 1000,
          top: 330,
          width: 800,
          height: 450,
          background: 'rgba(46,107,86,0.045)',
          borderTop: `2px solid ${INK.green}`,
          opacity: rightIn,
          transform: `translateY(${mix(16, 0, rightIn)}px)`,
        }}
      >
        <ToySheet
          width={390}
          height={390}
          label="MATCH / DISTRIBUTION"
          index="B / p_fake ≈ p_real / SCHEMATIC"
          showPrior={false}
          showAxes={false}
          style={{ position: 'absolute', left: 16, top: 34 }}
          caption="no 1:1 map required: only the two clouds must agree"
        >
          <YFlow opacity={0.5} />
          <StudentCloud points={rightPts} opacity={0.65} radius={1.9} />
          {crossMarks.map((m, i) => {
            const s = toyMap(m.s.x, m.s.y);
            const e = toyMap(m.y.x, m.y.y);
            return (
              <line
                key={i}
                x1={s.x}
                y1={s.y}
                x2={e.x}
                y2={e.y}
                stroke={INK.red}
                strokeWidth="0.9"
                strokeDasharray="3 4"
                strokeDashoffset={-dashShift}
                opacity={lines * 0.55}
              />
            );
          })}
          <text x={toyMap(0.2, -1.55).x} y={toyMap(0.2, -1.55).y} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green} opacity={lines}>
            many-to-many is fine
          </text>
        </ToySheet>
        <div style={{ position: 'absolute', left: 430, top: 62, width: 330 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.green }}>MATCH THE DISTRIBUTION</div>
          <div style={{ marginTop: 14, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.8, color: INK.ink2 }}>
            学生只要把质量放到两个岛上；哪个橙色点对应哪个绿色点，不重要。
          </div>
          <div style={{ marginTop: 14, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.muted }}>
            约束更少，自由度更大。路径可以不同，分布必须对上。
          </div>
          <div style={{ marginTop: 22, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green, letterSpacing: '0.08em' }}>
            GOAL: p_fake ≈ p_real
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 820,
          width: 1680,
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          opacity: bottom,
          transform: `translateY(${mix(12, 0, bottom)}px)`,
        }}
      >
        <div style={{ height: 1, width: 90, background: INK.blue }} />
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 24, color: INK.ink }}>
          轨迹只是教师的中间产物；目标分布才是要学的东西。
        </div>
        <div style={{ marginLeft: 'auto', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: next > 0 ? INK.blue : INK.muted, opacity: next }}>
          NEXT → SCORE
        </div>
      </div>

      <div style={{ position: 'absolute', right: 120, top: 896, opacity: stamp }}>
        <Stamp start={380} color={INK.green}>NO 1:1 MAP / DISTRIBUTION ONLY</Stamp>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 122,
          bottom: 48,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.08em',
          color: INK.muted,
          opacity: bottom,
        }}
      >
        PAIR PRECOMPUTE / 18 ODE STEPS CIFAR-10 · 256 IMAGENET · 50 LAION (PAPER SETTINGS; USED FOR LPIPS REGRESSION)
      </div>
    </div>
  );
};
