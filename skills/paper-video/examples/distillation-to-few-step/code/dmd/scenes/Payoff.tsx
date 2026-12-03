import React from 'react';
import { useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../../video-kit/ink/theme';
import { InkKicker, Stamp } from '../../../../../video-kit/ink/kit';
import { StudentCloud, PriorCloud } from '../../../../../video-kit/ink/toy';
import { easeOutExpo, mix, progress } from '../../../../../anim';
import {
  ToySheet,
  ToyLegend,
  YFlow,
  ProbeAt,
  EmptyMode,
  AnchorPairs,
  bezB,
  A_PTS,
  BOTH_PTS,
} from '../components';
import {
  PAPER_TITLE,
  PAPER_AUTHORS,
  PAPER_VENUE,
  PAPER_PAGES,
  PAPER_ARXIV,
  PAPER_PROJECT,
} from '../meta';

const BigStat: React.FC<{
  value: string;
  start: number;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ value, start, size = 126, color = INK.ink, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18, easeOutExpo);
  return (
    <div
      style={{
        opacity: Math.min(1, p * 1.6),
        transform: `translateY(${mix(26, 0, p)}px)`,
        filter: `blur(${mix(10, 0, p)}px)`,
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: INK_FONT.display,
          fontSize: size,
          lineHeight: 0.84,
          letterSpacing: '-0.035em',
          color,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </span>
    </div>
  );
};

export const Evidence: React.FC = () => {
  const frame = useCurrentFrame();
  const head = progress(frame, 0, 18);
  const coco = progress(frame, 35, 55);
  const latency = progress(frame, 115, 145);
  const table = progress(frame, 200, 225);
  const mini = progress(frame, 250, 275);
  const limits = progress(frame, 325, 350);
  const take = progress(frame, 500, 528);
  const note = progress(frame, 580, 600);
  const pulse = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(frame / 11));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <InkKicker index="07" start={0} style={{ position: 'absolute', left: 120, top: 150 }} >EVIDENCE / PAPER-REPORTED, NOT REPRODUCED</InkKicker>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 188,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 44,
          lineHeight: 1.2,
          letterSpacing: '-0.04em',
          color: INK.ink,
          opacity: head,
          transform: `translateY(${mix(12, 0, head)}px)`,
        }}
      >
        一次前向，离教师还有多远？
      </div>

      <div style={{ position: 'absolute', left: 120, top: 272, width: 570 }}>
        <BigStat value="2.62" start={0} size={132} />
        <div style={{ marginTop: 10, width: 260 * Math.min(1, progress(frame, 4, 28)), height: 3, background: INK.blue }} />
        <div style={{ marginTop: 14, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.ink2 }}>
          FID-50K / IMAGENET-64×64 / CLASS-CONDITIONAL / 1 NFE
        </div>
        <div style={{ marginTop: 18, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.muted }}>
          EDM teacher: <span style={{ color: INK.ink2 }}>2.32 @ 512 NFE</span>
          <span style={{ marginLeft: 12, color: INK.green }}>within 0.30</span>
        </div>
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} style={{ width: 3, height: i === 23 ? 20 : 14, background: i === 23 ? INK.blue : 'rgba(31,59,224,0.22)' }} />
          ))}
          <span style={{ marginLeft: 8, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>512 EVALS</span>
          <span style={{ margin: '0 4px', fontFamily: INK_FONT.mono, fontSize: 16, color: INK.ink2 }}>→</span>
          <span style={{ width: 9, height: 20, background: INK.orange }} />
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.orange }}>1</span>
        </div>
        <div style={{ marginTop: 7, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>
          EVALUATIONS, SCHEMATIC / NOT LATENCY
        </div>
      </div>

      <div style={{ position: 'absolute', left: 720, top: 272, width: 600, opacity: coco, transform: `translateY(${mix(12, 0, coco)}px)` }}>
        <BigStat value="11.49" start={35} size={112} />
        <div style={{ marginTop: 10, width: 220 * Math.min(1, progress(frame, 40, 62)), height: 3, background: INK.green }} />
        <div style={{ marginTop: 14, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', lineHeight: 1.7, color: INK.ink2 }}>
          FID / MS COCO-30k / 512×512 / ZERO-SHOT
          <br />
          SD1.5 / CFG 3 / 1 NFE
        </div>
        <div style={{ marginTop: 18, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.muted }}>
          Teacher: <span style={{ color: INK.ink2 }}>8.78</span>
          <span style={{ marginLeft: 14, color: INK.red }}>gap remains</span>
        </div>
      </div>

      <div style={{ position: 'absolute', right: 120, top: 268, width: 380, opacity: latency, transform: `translateY(${mix(12, 0, latency)}px)` }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.blue }}>THROUGHPUT</div>
        <div style={{ marginTop: 2, fontFamily: INK_FONT.display, fontSize: 64, lineHeight: 0.9, color: INK.ink }}>
          20 <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>FPS</span>
        </div>
        <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.5, color: INK.muted }}>
          512×512 / FP16 / hardware not specified
        </div>
        <div style={{ marginTop: 22, paddingTop: 10, borderTop: `1px solid ${INK.line}` }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontFamily: INK_FONT.display, fontSize: 38, color: INK.blue }}>0.09s</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>vs 2.59s</span>
          </div>
          <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>≈30× lower latency (Table 3)</div>
        </div>
        <div style={{ marginTop: 18 }}>
          <Stamp start={115} color={INK.red}>100× = NFE, NOT LATENCY</Stamp>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 588, width: 980, opacity: table, transform: `translateY(${mix(12, 0, table)}px)` }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.blue }}>ABLATION / 1 NFE / FID-50K</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>LOWER IS BETTER</span>
        </div>
        <div style={{ marginTop: 8, display: 'flex', borderBottom: `1px solid ${INK.lineStrong}`, paddingBottom: 7 }}>
          <span style={{ width: 460, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>CONFIG</span>
          <span style={{ width: 240, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>IMAGENET-64</span>
          <span style={{ width: 240, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>CIFAR-10</span>
        </div>
        {[
          { label: 'full DMD', a: '2.62', b: '2.66', color: INK.ink, start: 205 },
          { label: 'w/o regression', a: '5.61', b: '5.58', color: INK.red, start: 225 },
          { label: 'w/o distribution matching', a: '9.21', b: '3.82', color: INK.red, start: 245 },
        ].map((r) => {
          const p = progress(frame, r.start, r.start + 14);
          return (
            <div
              key={r.label}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                padding: '9px 0',
                borderBottom: `1px solid ${INK.line}`,
                opacity: p,
                transform: `translateX(${mix(-10, 0, p)}px)`,
              }}
            >
              <span style={{ width: 460, fontFamily: INK_FONT.sans, fontSize: 20, color: r.color }}>{r.label}</span>
              <span style={{ width: 240, fontFamily: INK_FONT.display, fontSize: 27, color: r.color }}>{r.a}</span>
              <span style={{ width: 240, fontFamily: INK_FONT.display, fontSize: 27, color: r.color }}>{r.b}</span>
            </div>
          );
        })}
      </div>

      <div style={{ position: 'absolute', left: 1130, top: 570, width: 310, opacity: mini, transform: `translateY(${mix(14, 0, mini)}px)` }}>
        <ToySheet
          width={300}
          height={300}
          label="w/o REGRESSION"
          index="1 MODE"
          showPrior={false}
          showAxes={false}
          caption="same toy / schematic"
        >
          <YFlow opacity={0.4} />
          <StudentCloud points={A_PTS.slice(0, 42)} opacity={0.8} radius={2.2} />
          <EmptyMode opacity={mini * pulse} label="" />
        </ToySheet>
        <div style={{ marginTop: 8, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.06em', color: INK.red }}>
          B EMPTY → FID 5.61 (IMAGENET-64)
        </div>
      </div>

      <div style={{ position: 'absolute', right: 120, top: 570, width: 360, opacity: limits, transform: `translateY(${mix(12, 0, limits)}px)` }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.red }}>LIMITS / KEEP THEM ON SCREEN</div>
        <div style={{ marginTop: 12, display: 'grid', rowGap: 12 }}>
          {[
            'COCO teacher 8.78 still beats 11.49.',
            'Two diffusion models in memory.',
            'Fixed guidance; one-step only.',
            '20 FPS: the GPU is not named.',
            'Quality gap to finer discretizations remains.',
          ].map((t, i) => {
            const li = progress(frame, 325 + i * 10, 340 + i * 10);
            return (
              <div
                key={t}
                style={{
                  display: 'flex',
                  gap: 9,
                  fontFamily: INK_FONT.sans,
                  fontSize: 16,
                  lineHeight: 1.55,
                  color: INK.muted,
                  opacity: li,
                  transform: `translateX(${mix(8, 0, li)}px)`,
                }}
              >
                <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red, paddingTop: 2 }}>{String(i + 1).padStart(2, '0')}</span>
                <span>{t}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 792, width: 940, opacity: take, transform: `translateY(${mix(10, 0, take)}px)` }}>
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 24, lineHeight: 1.55, color: INK.ink }}>
          消融就是论据：<span style={{ color: INK.red }}>去掉回归，第二个岛消失。</span>
        </div>
        <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.muted }}>
          ImageNet-64 上 FID 从 2.62 退到 5.61；CIFAR-10 从 2.66 退到 5.58。论文的 LPIPS vs L2 是 2.66 vs 2.78。
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          bottom: 48,
          width: 1680,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.05em',
          color: INK.muted,
          opacity: note,
        }}
      >
        <span>ALL NUMBERS PAPER-REPORTED. FID SETTINGS DIFFER BY ROW; DO NOT COMPARE ACROSS DATASETS.</span>
        <span>NFE = NETWORK FUNCTION EVALUATIONS</span>
      </div>
    </div>
  );
};

const SynthNote: React.FC<{
  n: string;
  title: string;
  body: string;
  start: number;
  color: string;
}> = ({ n, title, body, start, color }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  return (
    <div
      style={{
        display: 'flex',
        gap: 18,
        paddingTop: 14,
        paddingBottom: 14,
        borderTop: `1px solid ${p > 0.2 ? color : INK.line}`,
        opacity: p,
        transform: `translateX(${mix(14, 0, p)}px)`,
      }}
    >
      <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color, paddingTop: 3 }}>{n}</span>
      <div>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color }}>{title}</div>
        <div style={{ marginTop: 6, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>{body}</div>
      </div>
    </div>
  );
};

export const Synthesis: React.FC = () => {
  const frame = useCurrentFrame();
  const head = progress(frame, 0, 18);
  const probe = progress(frame, 28, 110);
  const q1 = progress(frame, 150, 172);
  const q2 = progress(frame, 178, 198);
  const next = progress(frame, 250, 278);
  const foot = progress(frame, 320, 342);
  const finalIn = progress(frame, 430, 452);
  const pb = bezB(probe);
  const driftPts = BOTH_PTS.map((p, i) => ({
    x: p.x + 0.016 * Math.sin(frame / 25 + i * 1.6),
    y: p.y + 0.013 * Math.cos(frame / 31 + i * 1.2),
  }));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <InkKicker index="08" start={0} style={{ position: 'absolute', left: 120, top: 150 }} >SYNTHESIS / WHAT DMD CHANGED</InkKicker>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 188,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 44,
          lineHeight: 1.2,
          letterSpacing: '-0.04em',
          color: INK.ink,
          opacity: head,
          transform: `translateY(${mix(12, 0, head)}px)`,
        }}
      >
        把“一步”从轨迹问题，改成分布问题。
      </div>

      <div style={{ position: 'absolute', left: 120, top: 268 }}>
        <ToySheet
          width={590}
          height={590}
          label="TOY / BOTH MODES KEPT"
          index="FIG. 04 / SCHEMATIC"
          showPrior={false}
          caption="The probe can now take the other branch; both islands carry probability mass."
        >
          <YFlow opacity={0.85} />
          <PriorCloud opacity={0.34} />
          <StudentCloud points={driftPts} opacity={0.78} radius={2.02} />
          <AnchorPairs opacity={0.8} />
          <ProbeAt x={pb.x} y={pb.y} />
        </ToySheet>
        <ToyLegend compact style={{ marginTop: 8, marginLeft: 2 }} />
      </div>

      <div style={{ position: 'absolute', left: 800, top: 270, width: 1000 }}>
        <SynthNote n="01" title="MATCH, NOT COPY" body="学生不必复现教师的某一条轨迹；只要输出分布靠近教师。" start={0} color={INK.blue} />
        <SynthNote n="02" title="TWO SCORES, ONE GRADIENT" body="冻结真分数、在线假分数；差值经 ∂G/∂θ 回到学生。两项分数都不回传。" start={36} color={INK.orange} />
        <SynthNote n="03" title="ANCHOR THE MODES" body="LPIPS 回归把两个岛都钉住；λ_reg = 0.25，报告里不能省。" start={72} color={INK.green} />

        <div style={{ marginTop: 22, paddingTop: 16, borderTop: `1px solid ${INK.lineStrong}`, opacity: q1 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.blue }}>LEFT OPEN / NEXT TWO EPISODES</div>
          <div style={{ marginTop: 10, display: 'flex', gap: 50 }}>
            <div style={{ fontFamily: INK_FONT.serif, fontSize: 22, color: INK.ink, opacity: q1 }}>CFG 为什么在实践里是引擎？</div>
            <div style={{ fontFamily: INK_FONT.serif, fontSize: 22, color: INK.ink, opacity: q2 }}>一步的容量够不够？</div>
          </div>
        </div>

        <div style={{ marginTop: 20, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.muted, opacity: q2, maxWidth: 900 }}>
          边界：只做一步；CFG 固定；两个扩散模型进显存；文本到图像仍与教师有差距。
        </div>

        <div
          style={{
            marginTop: 26,
            width: 960,
            background: 'rgba(31,59,224,0.045)',
            borderTop: `2px solid ${INK.blue}`,
            padding: '13px 16px 15px',
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            opacity: next,
            transform: `translateY(${mix(14, 0, next)}px)`,
          }}
        >
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>NEXT / D-02</div>
          <div style={{ fontFamily: INK_FONT.serif, fontSize: 24, color: INK.ink }}>谁在真正做蒸馏</div>
          <div style={{ marginLeft: 'auto', fontFamily: INK_FONT.display, fontSize: 30, color: INK.blue }}>→</div>
        </div>

        <div style={{ marginTop: 20, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.05em', color: INK.muted, opacity: foot }}>
          NAMING / THIS IS DMD (CVPR 2024). DMD2 IS A DIFFERENT FOLLOW-UP PAPER.
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 884, opacity: foot }}>
        <Stamp start={320} color={INK.green}>BOTH MODES / KEPT</Stamp>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 932,
          fontFamily: INK_FONT.display,
          fontStyle: 'italic',
          fontSize: 24,
          color: INK.blue,
          opacity: finalIn,
          transform: `translateY(${mix(8, 0, finalIn)}px)`,
        }}
      >
        方向 + 覆盖 = 一步的分布。
      </div>
    </div>
  );
};

export const Citation: React.FC = () => {
  const frame = useCurrentFrame();
  const p = progress(frame, 0, 8);
  const rule = progress(frame, 0, 14);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p }}>
      <div
        style={{
          position: 'absolute',
          left: 160,
          top: 196,
          width: 1600,
          height: 2,
          background: INK.blue,
          transform: `scaleX(${rule})`,
          transformOrigin: 'left',
        }}
      />
      <div style={{ position: 'absolute', left: 162, top: 224, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.16em', color: INK.blue }}>
        09 / CITATION — D-01
      </div>

      <div
        style={{
          position: 'absolute',
          left: 160,
          top: 286,
          width: 1300,
          fontFamily: INK_FONT.display,
          fontSize: 48,
          lineHeight: 1.2,
          letterSpacing: '-0.015em',
          color: INK.ink,
        }}
      >
        {PAPER_TITLE}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 162,
          top: 418,
          width: 1320,
          fontFamily: INK_FONT.sans,
          fontSize: 20,
          lineHeight: 1.8,
          color: INK.ink2,
        }}
      >
        {PAPER_AUTHORS}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 162,
          top: 540,
          fontFamily: INK_FONT.mono,
          fontSize: 16,
          letterSpacing: '0.06em',
          color: INK.blue,
        }}
      >
        {PAPER_VENUE} · {PAPER_PAGES} · {PAPER_ARXIV}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 162,
          top: 584,
          display: 'grid',
          rowGap: 8,
          fontFamily: INK_FONT.mono,
          fontSize: 16,
          lineHeight: 1.5,
          color: INK.ink2,
        }}
      >
        <div>
          <span style={{ color: INK.muted, display: 'inline-block', width: 78 }}>project</span>
          {PAPER_PROJECT}
        </div>
        <div>
          <span style={{ color: INK.muted, display: 'inline-block', width: 78 }}>paper</span>
          arxiv.org/abs/2311.18828
        </div>
        <div>
          <span style={{ color: INK.muted, display: 'inline-block', width: 78 }}>record</span>
          openaccess.thecvf.com · CVPR 2024 · pp. 6613–6623
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 162,
          top: 742,
          width: 1250,
          fontFamily: INK_FONT.sans,
          fontSize: 16,
          lineHeight: 1.7,
          color: INK.muted,
        }}
      >
        Schematic diagrams; not paper figures. Toy parameters are illustrative, not the paper’s experiment.
        All numbers are paper-reported; FID depends on dataset, resolution, teacher, guidance, and evaluation code.
      </div>

      <div
        style={{
          position: 'absolute',
          left: 162,
          bottom: 64,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.1em',
          color: INK.muted,
        }}
      >
        DISTILLATION NOTES / D-01 OF 06 / PAGE 01
      </div>

      <div
        style={{
          position: 'absolute',
          right: 70,
          top: 470,
          fontFamily: INK_FONT.display,
          fontSize: 300,
          lineHeight: 0.8,
          color: INK.blue,
          opacity: 0.045,
          letterSpacing: '-0.04em',
        }}
      >
        D-01
      </div>
    </div>
  );
};
