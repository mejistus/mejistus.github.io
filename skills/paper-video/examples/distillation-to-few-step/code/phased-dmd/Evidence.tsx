import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT, Stamp, Stat } from '../../../../video-kit/ink';
import { clamp, mix, progress } from '../../../../anim';
import { Mono, SceneHead } from './visuals';

const Dumbbell: React.FC<{
  label: string;
  a: number;
  b: number;
  max: number;
  unit: string;
  format?: (v: number) => string;
}> = ({ label, a, b, max, unit, format = (v) => v.toFixed(2) }) => (
  <div style={{ width: 390 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.09em', color: INK.muted }}>
      <span>{label}</span>
      <span>{unit}</span>
    </div>
    <div style={{ position: 'relative', height: 34, marginTop: 8, borderBottom: `1px solid ${INK.line}` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 8, height: 1, background: INK.line }} />
      <div style={{ position: 'absolute', left: `${(a / max) * 100}%`, top: 13, width: 11, height: 11, marginLeft: -5, borderRadius: '50%', background: INK.red, opacity: 0.9 }} />
      <div style={{ position: 'absolute', left: `${(b / max) * 100}%`, top: 13, width: 11, height: 11, marginLeft: -5, borderRadius: '50%', background: INK.green }} />
      <div
        style={{
          position: 'absolute',
          left: `${(b / max) * 100}%`,
          top: 18,
          width: `${((a - b) / max) * 100}%`,
          height: 1,
          background: INK.green,
        }}
      />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 14 }}>
      <span style={{ color: INK.red }}>DMD2 {format(a)}</span>
      <span style={{ color: INK.green }}>Phased {format(b)}</span>
    </div>
  </div>
);

const MotionBar: React.FC<{
  label: string;
  value: number;
  max: number;
  color: string;
  suffix?: string;
}> = ({ label, value, max, color, suffix = '' }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 9 }}>
    <span style={{ width: 72, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>{label}</span>
    <div style={{ flex: 1, height: 9, background: 'rgba(24,24,18,0.08)', position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(value / max) * 100}%`, background: color }} />
    </div>
    <span style={{ width: 64, textAlign: 'right', fontFamily: INK_FONT.mono, fontSize: 14, color, fontVariantNumeric: 'tabular-nums' }}>
      {value.toFixed(2)}
      {suffix}
    </span>
  </div>
);

const MetricGroup: React.FC<{
  title: string;
  max: number;
  suffix?: string;
  values: { base: number; dmd2: number; phased: number };
}> = ({ title, max, suffix, values }) => (
  <div style={{ width: 348 }}>
    <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>{title}</div>
    <MotionBar label="BASE" value={values.base} max={max} color={INK.gray} suffix={suffix} />
    <MotionBar label="DMD2" value={values.dmd2} max={max} color={INK.red} suffix={suffix} />
    <MotionBar label="PHASED" value={values.phased} max={max} color={INK.green} suffix={suffix} />
  </div>
);

const DiversityRow: React.FC<{
  model: string;
  dmd2: string;
  phased: string;
  good: boolean;
  note: string;
}> = ({ model, dmd2, phased, good, note }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '300px 300px 300px 400px', alignItems: 'center', borderTop: `1px solid ${INK.line}`, padding: '13px 0' }}>
    <span style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>{model}</span>
    <span style={{ fontFamily: INK_FONT.mono, fontSize: 20, color: INK.muted }}>{dmd2}</span>
    <span style={{ fontFamily: INK_FONT.mono, fontSize: 20, color: good ? INK.green : INK.red }}>{phased}</span>
    <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.45, color: good ? INK.muted : INK.red }}>{note}</span>
  </div>
);

export const Evidence: React.FC = () => {
  const frame = useCurrentFrame();
  const main = progress(frame, 8, 40);
  const motion = progress(frame, 62, 100);
  const setting = progress(frame, 170, 208);
  const secondary = progress(frame, 306, 344);
  const divOut = progress(frame, 440, 458);
  const divIn = progress(frame, 458, 478);
  const qwen = progress(frame, 520, 548);
  const caveat = progress(frame, 580, 610);
  const ordinal = main * (1 - divOut);
  return (
    <AbsoluteFill>
      <SceneHead
        index="07"
        kicker="EVIDENCE / WAN 2.2 · 4 NFE"
        title={
          <span>
            更近基座，也更会动；<span style={{ color: INK.red }}>但不是全赢。</span>
          </span>
        }
        start={2}
        size={46}
      />

      <div style={{ opacity: ordinal }}>
        <div style={{ position: 'absolute', left: 120, top: 286, width: 760, opacity: main }}>
          <div style={{ display: 'flex', gap: 46 }}>
            <Stat value="47.24" unit="FID-to-base ↓" label="Wan2.2 T2V · 4-step / 2-phase" color={INK.green} start={0} />
            <Stat value="700.9" unit="FVD-to-base ↓" label="Wan2.2 T2V · 4-step / 2-phase" color={INK.green} start={8} />
          </div>
          <div style={{ marginTop: 22, display: 'flex', gap: 28 }}>
            <Dumbbell label="FID-TO-BASE" a={55.7} b={47.24} max={62} unit="LOWER IS BETTER" />
            <Dumbbell label="FVD-TO-BASE" a={763.1} b={700.9} max={820} unit="LOWER IS BETTER" format={(v) => v.toFixed(1)} />
          </div>
        </div>

        <div style={{ position: 'absolute', left: 980, top: 286, width: 760, opacity: motion }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <Mono style={{ color: INK.green }}>MOTION / CLOSER TO THE 40-STEP BASE</Mono>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>220 PROMPTS</span>
          </div>
          <div style={{ display: 'flex', gap: 36, marginTop: 12 }}>
            <MetricGroup title="OF / MEAN OPTICAL FLOW ↑" max={11} values={{ base: 10.26, dmd2: 3.23, phased: 9.3 }} />
            <MetricGroup title="DD / DYNAMIC DEGREE ↑" max={100} suffix="%" values={{ base: 79.55, dmd2: 65.45, phased: 82.27 }} />
          </div>
          <div style={{ marginTop: 18, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.ink2 }}>
            DMD2 的运动掉得很厉害；Phased DMD 把它拉回基座附近。
            <br />
            <span style={{ color: INK.muted }}>代价：4 步、CFG 1；基座是 40 步、CFG 4。</span>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 120, right: 120, top: 632, opacity: setting }}>
          <div style={{ height: 1, background: INK.line }} />
          <div style={{ marginTop: 11, display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.06em', color: INK.muted }}>
            <span>WAN 2.2-T2V-A14B · 4 NFE · CFG 1 · 220 PROMPTS · SEED 42</span>
            <span>BASE: 40 STEPS · CFG 4</span>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 120, right: 120, top: 676, opacity: setting, border: `1px solid ${INK.red}`, background: 'rgba(216,71,43,0.035)', padding: '12px 16px' }}>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.ink2 }}>
            <span style={{ color: INK.red, fontWeight: 600 }}>FID-to-base / FVD-to-base</span>
            {' '}是蒸馏模型与<span style={{ color: INK.red }}>基座模型输出</span>之间的距离，不是对真实数据集的常规 FID/FVD。
            <span style={{ color: INK.muted }}> 不可与 DMD 的 COCO FID 或 MeanFlow 的 ImageNet FID 直接比较。</span>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 120, top: 762, width: 760, opacity: secondary }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>I2V / SAME 4-STEP BUDGET</div>
          <div style={{ marginTop: 11, display: 'flex', gap: 30, alignItems: 'baseline' }}>
            <div>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>DMD2</div>
              <div style={{ fontFamily: INK_FONT.display, fontSize: 40, color: INK.muted, lineHeight: 1 }}>18.45 / 370.0</div>
            </div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 20, color: INK.lineStrong }}>→</div>
            <div>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green }}>PHASED</div>
              <div style={{ fontFamily: INK_FONT.display, fontSize: 40, color: INK.green, lineHeight: 1 }}>17.47 / 334.7</div>
            </div>
          </div>
          <div style={{ marginTop: 4, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>FID-to-base / FVD-to-base</div>
        </div>

        <div style={{ position: 'absolute', right: 120, top: 756, width: 760, opacity: secondary }}>
          <div style={{ border: `1px solid ${INK.yellow}`, padding: '13px 16px', background: 'rgba(231,184,43,0.08)' }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.ink2 }}>4-PHASE ABLATION / NOT THE MAIN RESULT</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 6 }}>
              <span style={{ fontFamily: INK_FONT.display, fontSize: 38, color: INK.ink }}>45.40 / 578.2</span>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>FID / FVD TO BASE</span>
            </div>
            <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.45, color: INK.muted }}>
              比 2-phase 更好，但专家更多、系统更复杂；论文把 2-phase 放在主表。
            </div>
          </div>
        </div>
      </div>

      <div style={{ opacity: divIn }}>
        <div style={{ position: 'absolute', left: 120, top: 270, width: 1600 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <Mono style={{ color: INK.blue }}>IMAGE DIVERSITY / 21 PROMPTS × 8 SEEDS</Mono>
              <div style={{ marginTop: 7, fontFamily: INK_FONT.serif, fontSize: 30, fontWeight: 600, letterSpacing: '-0.03em', color: INK.ink }}>
                多样性更接近基座；Qwen 上不是。
              </div>
            </div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, textAlign: 'right', lineHeight: 1.6 }}>
              4 STEPS · CFG 1
              <br />
              DINOv3 ↓ / LPIPS ↑
            </div>
          </div>

          <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: '300px 300px 300px 400px', paddingBottom: 8, borderBottom: `1px solid ${INK.ink}` }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>BASE MODEL</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>DMD2</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green }}>PHASED DMD</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>READING</span>
          </div>
          <DiversityRow model="Wan2.1-T2V-14B" dmd2="0.826 / 0.521" phased="0.782 / 0.544" good note="更分散，也更远" />
          <DiversityRow model="Wan2.2-T2V-A14B" dmd2="0.828 / 0.447" phased="0.768 / 0.481" good note="更分散，也更远" />
          <div style={{ background: qwen > 0.5 ? 'rgba(216,71,43,0.055)' : 'transparent', outline: qwen > 0.5 ? `1px solid ${INK.red}` : 'none' }}>
            <DiversityRow model="Qwen-Image-20B" dmd2="0.941 / 0.309" phased="0.958 / 0.322" good={false} note="DINOv3 更差；LPIPS 略好；论文称 marginal" />
          </div>

          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ width: 1050, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.ink2 }}>
              <span style={{ color: INK.muted }}>Base 参考：</span> Wan2.1 0.708 / 0.607 · Wan2.2 0.732 / 0.531 · Qwen 0.907 / 0.483。
              <br />
              Qwen 上 DINOv3 相似度 0.958，比 DMD2 的 0.941 更差；不要把它说成全面胜出。
            </div>
            <Stamp start={560} color={INK.red} style={{ fontSize: 16 }}>NOT A CLEAN SWEEP</Stamp>
          </div>

          <div style={{ marginTop: 18, paddingTop: 11, borderTop: `1px solid ${INK.line}`, opacity: caveat, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.6, color: INK.red }}>
            NO STANDARD IMAGE FID IS REPORTED. DO NOT BORROW DMD'S COCO FID OR MEANFLOW'S IMAGENET FID.
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, bottom: 78, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.07em', color: INK.muted, opacity: clamp((frame - 160) / 50, 0, 1) }}>
        ALL VALUES PAPER-REPORTED (ARXIV V3, TABLES 2–3, 6) / NOT INDEPENDENTLY REPRODUCED
      </div>
    </AbsoluteFill>
  );
};
