import React from 'react';
import { useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../../video-kit/ink/theme';
import { InkKicker, InkFormula, Marker, Stamp, MarginNote } from '../../../../../video-kit/ink/kit';
import { InkMath } from '../../../../../video-kit/ink/InkMath';
import { CleanlinessRibbon, PriorCloud, StudentCloud, toyMap } from '../../../../../video-kit/ink/toy';
import { mix, progress } from '../../../../../anim';
import {
  ToySheet,
  ToyLegend,
  YFlow,
  ScoreCompass,
  NoiseHalo,
  ProbeAt,
  A_PTS,
  PARTIAL_PTS,
  lerpPts,
  WireLayer,
} from '../components';

const rail = [
  { n: '01', t: 'KL' },
  { n: '02', t: 'SCORES' },
  { n: '03', t: 'DIFFUSE' },
  { n: '04', t: 'UPDATE' },
];

export const MethodOne: React.FC = () => {
  const frame = useCurrentFrame();
  const step = frame < 195 ? 0 : frame < 390 ? 1 : frame < 600 ? 2 : 3;
  const stepStart = [0, 195, 390, 600][step];
  const sp = progress(frame, stepStart, stepStart + 18);
  const head = progress(frame, 0, 18);
  const drift = progress(frame, 195, 500);
  const compass = progress(frame, 195, 228);
  const halo = progress(frame, 390, 420);
  const ribbon = progress(frame, 390, 600);
  const pts = lerpPts(A_PTS, PARTIAL_PTS, drift * 0.58).map((p, i) => ({
    x: p.x + 0.016 * Math.sin(frame / 23 + i * 1.7),
    y: p.y + 0.013 * Math.cos(frame / 29 + i * 1.3),
  }));
  const railP = progress(frame, 0, 18);
  const back = ((frame - 600) % 72) / 72;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <InkKicker index="05" start={0} style={{ position: 'absolute', left: 120, top: 150 }} >METHOD I / THE FORCE</InkKicker>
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
        把“像不像”写成两个分数之差。
      </div>

      <div style={{ position: 'absolute', left: 120, top: 256, width: 900 }}>
        <div style={{ position: 'relative', display: 'flex', gap: 0 }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 18,
              width: 900 * railP,
              height: 1,
              background: INK.line,
            }}
          />
          {rail.map((r, i) => {
            const active = i === step;
            const passed = i < step;
            return (
              <div key={r.n} style={{ width: 225, position: 'relative', paddingRight: 16 }}>
                <div
                  style={{
                    width: active ? 42 : 12,
                    height: 2,
                    background: active ? INK.blue : passed ? INK.ink2 : INK.lineStrong,
                  }}
                />
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: active ? INK.blue : INK.muted }}>{r.n}</span>
                  <span
                    style={{
                      fontFamily: INK_FONT.mono,
                      fontSize: 14,
                      letterSpacing: '0.12em',
                      color: active ? INK.blue : passed ? INK.ink2 : INK.muted,
                    }}
                  >
                    {r.t}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 330, width: 980, opacity: sp, transform: `translateY(${mix(10, 0, sp)}px)` }}>
        {step === 0 && (
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.muted }}>
              APPROXIMATE REVERSE KL / THE TARGET
            </div>
            <InkFormula
              tex={'D_{\\mathrm{KL}}\\left(p_{\\mathrm{fake}}\\,\\|\\,p_{\\mathrm{real}}\\right)=\\mathbb{E}_{x\\sim p_{\\mathrm{fake}}}\\left[\\log\\frac{p_{\\mathrm{fake}}(x)}{p_{\\mathrm{real}}(x)}\\right]'}
              label=""
              size={31}
              start={stepStart}
              style={{ marginTop: 16 }}
            />
            <div style={{ marginTop: 26, display: 'flex', gap: 40 }}>
              <div style={{ width: 430 }}>
                <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.orange }}>p_fake</div>
                <div style={{ marginTop: 6, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
                  一步生成器输出 <span style={{ color: INK.orange }}>x = Gθ(z)</span> 的分布。
                </div>
              </div>
              <div style={{ width: 430 }}>
                <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.green }}>p_real</div>
                <div style={{ marginTop: 6, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
                  冻结教师所代表的数据分布；不要求逐点对应。
                </div>
              </div>
            </div>
            <div style={{ marginTop: 34, paddingLeft: 16, borderLeft: `2px solid ${INK.red}`, maxWidth: 820 }}>
              <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.75, color: INK.ink2 }}>
                直觉：反向 KL 重罚“学生有、教师没有”，却允许“教师有、学生没有”。
                只做这一项，学生可以丢掉一个模态。
              </div>
              <div style={{ marginTop: 7, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
                INTUITION / WHY THE REGRESSION TERM IS NEEDED
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.muted }}>
              EXACT GRADIENT / BEFORE DIFFUSION
            </div>
            <InkFormula
              tex={'\\nabla_\\theta D_{\\mathrm{KL}}=\\mathbb{E}_{z\\sim\\mathcal{N}(0,I),\\;x=G_\\theta(z)}\\left[-\\left(s_{\\mathrm{real}}(x)-s_{\\mathrm{fake}}(x)\\right)\\frac{\\partial G_\\theta(z)}{\\partial\\theta}\\right]'}
              size={24}
              start={stepStart}
              style={{ marginTop: 18 }}
            />
            <div style={{ marginTop: 24, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.8, color: INK.ink2 }}>
              等价写法：<Marker><span style={{ fontFamily: INK_FONT.mono, fontSize: 20 }}>(s_fake − s_real) · ∂G/∂θ</span></Marker>
            </div>
            <div style={{ marginTop: 18, display: 'flex', gap: 34 }}>
              <div style={{ width: 460 }}>
                <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.blue, letterSpacing: '0.1em' }}>TWO SCORES</div>
                <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.75, color: INK.muted }}>
                  score = ∇ₓ log p(x)。真分数指向真实密度，假分数指向学生自己的密度。
                </div>
              </div>
              <div style={{ width: 460 }}>
                <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.blue, letterSpacing: '0.1em' }}>STOP-GRAD</div>
                <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.75, color: INK.muted }}>
                  两项分数都当常数；只有 ∂G/∂θ 把梯度带回学生。梯度下降沿负方向，实际位移是 s_real − s_fake。
                </div>
              </div>
            </div>
            <div style={{ marginTop: 30, paddingTop: 14, borderTop: `1px solid ${INK.line}`, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.blue }}>
              NO BACKPROP THROUGH THE TEACHER OR THE FAKE MODEL
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.muted }}>
              DIFFUSE / COMPARE AT NOISE LEVEL t
            </div>
            <InkFormula
              tex={'x_t=\\alpha_t x+\\sigma_t\\epsilon,\\qquad x=G_\\theta(z),\\qquad \\epsilon\\sim\\mathcal{N}(0,I)'}
              size={24}
              start={stepStart}
              style={{ marginTop: 18 }}
            />
            <div style={{ marginTop: 14, paddingLeft: 14, borderLeft: `1px solid ${INK.line}` }}>
              <InkFormula
                tex={'s_{\\mathrm{real}}(x_t,t)=-\\frac{x_t-\\alpha_t\\mu_{\\mathrm{base}}(x_t,t)}{\\sigma_t^2}'}
                size={21}
                start={stepStart + 3}
              />
              <div style={{ marginTop: 10 }}>
                <InkFormula
                  tex={'s_{\\mathrm{fake}}(x_t,t)=-\\frac{x_t-\\alpha_t\\mu_{\\mathrm{fake}}^\\phi(x_t,t)}{\\sigma_t^2}'}
                  size={21}
                  start={stepStart + 6}
                />
              </div>
            </div>
            <div style={{ marginTop: 26, display: 'flex', gap: 34 }}>
              <div style={{ width: 460 }}>
                <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.blue, letterSpacing: '0.1em' }}>μ_base / FROZEN TEACHER</div>
                <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.75, color: INK.muted }}>
                  均值预测模型，用来读真实分数。
                </div>
              </div>
              <div style={{ width: 460 }}>
                <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red, letterSpacing: '0.1em' }}>μ_fake^φ / ONLINE</div>
                <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.75, color: INK.muted }}>
                  跟着当前学生更新；下一章讲它怎么训。
                </div>
              </div>
            </div>
            <div style={{ marginTop: 24, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.ink2 }}>
              t ~ U(0.02T, 0.98T) · T = 1000 · PAPER SETTINGS
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.muted }}>
              PRACTICAL / DIFFUSED GRADIENT
            </div>
            <InkFormula
              tex={'\\nabla_\\theta D_{\\mathrm{KL}}\\simeq\\mathbb{E}_{z,t,x,x_t}\\left[w_t\\,\\alpha_t\\left(s_{\\mathrm{fake}}(x_t,t)-s_{\\mathrm{real}}(x_t,t)\\right)\\frac{\\partial G_\\theta(z)}{\\partial\\theta}\\right]'}
              size={24}
              start={stepStart}
              style={{ marginTop: 18 }}
            />
            <div style={{ marginTop: 20, paddingTop: 14, borderTop: `1px solid ${INK.line}` }}>
              <InkFormula
                tex={'w_t=\\frac{\\sigma_t^2}{\\alpha_t}\\frac{C\\,S}{\\left\\|\\mu_{\\mathrm{base}}(x_t,t)-x\\right\\|_1}'}
                size={21}
                start={stepStart + 4}
              />
              <div style={{ marginTop: 10, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.muted, maxWidth: 760 }}>
                C = 通道数，S = 空间位置数；分母是教师的 L1 去噪误差。论文说这一权重比两个常见选择在 CIFAR-10 上把 FID 改善了 0.9（Table 2 右）。
              </div>
            </div>
            <div style={{ marginTop: 22, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.blue }}>
              ONE GENERATION → ONE RE-NOISE → TWO SCORE CALLS → ONE BACKPROP
            </div>
          </div>
        )}
      </div>

      <div style={{ position: 'absolute', right: 120, top: 250 }}>
        <ToySheet
          width={620}
          height={620}
          label="TOY / SCORE DIFFERENCE"
          index="FIG. 03 / SCHEMATIC"
          showPrior={false}
          caption="ORANGE = one-step student · BLUE = s_real · RED = s_fake · INK = descent direction"
        >
          <YFlow opacity={0.8} />
          <PriorCloud opacity={0.55} />
          <StudentCloud points={pts} opacity={0.7} radius={2.05} />
          {step === 0 && (
            <g>
              <text x={toyMap(-2.6, 0.78).x} y={toyMap(-2.6, 0.78).y} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.orange}>
                p_fake
              </text>
              <text x={toyMap(1.55, 0.78).x} y={toyMap(1.55, 0.78).y} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
                p_real
              </text>
              <path
                d={`M ${toyMap(0.2, 1.35).x} ${toyMap(0.2, 1.35).y} Q ${toyMap(1.1, 1.55).x} ${toyMap(1.1, 1.55).y} ${toyMap(1.95, 0.62).x} ${toyMap(1.95, 0.62).y}`}
                fill="none"
                stroke={INK.green}
                strokeWidth="1.1"
                strokeDasharray="3 4"
              />
              <text x={toyMap(0.4, 1.62).x} y={toyMap(0.4, 1.62).y} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
                teacher mass exists here too
              </text>
            </g>
          )}
          {step >= 1 && <ScoreCompass draw={compass} showUpdate label={step >= 1} />}
          {step >= 2 && <NoiseHalo x={0.5} y={1.25} opacity={halo} />}
          {step === 3 && (
            <g>
              <line
                x1={toyMap(-0.92, 0.92).x}
                y1={toyMap(-0.92, 0.92).y}
                x2={toyMap(0, 0).x}
                y2={toyMap(0, 0).y}
                stroke={INK.ink}
                strokeWidth="1"
                strokeDasharray="4 5"
                opacity="0.55"
              />
              <circle
                cx={mix(toyMap(-0.92, 0.92).x, toyMap(0, 0).x, back)}
                cy={mix(toyMap(-0.92, 0.92).y, toyMap(0, 0).y, back)}
                r="3.2"
                fill={INK.ink}
              />
              <text x={toyMap(-0.62, 0.62).x + 6} y={toyMap(-0.62, 0.62).y - 5} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.ink2}>
                ∂G/∂θ
              </text>
            </g>
          )}
          <ProbeAt x={0} y={0} />
        </ToySheet>
        {step >= 2 ? (
          <CleanlinessRibbon
            width={620}
            progress={step === 3 ? 0.58 + 0.08 * Math.sin((frame - 600) / 20) : 0.24 + 0.34 * ribbon}
            tLabel="DMD: larger t = noisier"
            style={{ marginTop: 10 }}
          />
        ) : (
          <ToyLegend compact style={{ marginTop: 12, marginLeft: 2 }} />
        )}
      </div>
    </div>
  );
};

const MiniPFake: React.FC = () => (
  <svg
    width={92}
    height={70}
    viewBox="0 0 92 70"
    style={{ position: 'absolute', right: 10, bottom: 8, opacity: 0.95 }}
  >
    <ellipse cx="25" cy="38" rx="14" ry="10" fill="rgba(46,107,86,0.08)" stroke={INK.green} strokeWidth="0.8" />
    <ellipse cx="68" cy="38" rx="14" ry="10" fill="rgba(46,107,86,0.05)" stroke={INK.green} strokeWidth="0.8" strokeDasharray="2 2" />
    {[
      [21, 35],
      [27, 33],
      [24, 41],
      [30, 39],
      [19, 39],
      [28, 44],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="2.1" fill={INK.orange} opacity="0.85" />
    ))}
    <text x="4" y="13" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.orange}>
      p_fake
    </text>
    <text x="55" y="63" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
      B empty
    </text>
  </svg>
);

const RoleBox: React.FC<{
  x: number;
  accent: string;
  eyebrow: string;
  formula: string;
  role: string;
  body: string;
  chip: string;
  start: number;
  glyph?: React.ReactNode;
}> = ({ x, accent, eyebrow, formula, role, body, chip, start, glyph }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: 300,
        width: 400,
        height: 186,
        borderTop: `3px solid ${accent}`,
        borderLeft: `1px solid ${INK.line}`,
        borderRight: `1px solid ${INK.line}`,
        borderBottom: `1px solid ${INK.line}`,
        background: 'rgba(235,228,213,0.38)',
        opacity: p,
        transform: `translateY(${mix(14, 0, p)}px)`,
      }}
    >
      <div style={{ padding: '13px 16px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: accent }}>{eyebrow}</span>
          <span
            style={{
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              letterSpacing: '0.08em',
              color: accent,
              border: `1px solid ${accent}`,
              padding: '2px 5px',
            }}
          >
            {chip}
          </span>
        </div>
        <div style={{ marginTop: 9 }}>
          <InkMath tex={formula} display={false} size={22} color={INK.ink} />
        </div>
        <div style={{ marginTop: 2, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>{role}</div>
        <div style={{ marginTop: 8, maxWidth: 268, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.ink2 }}>{body}</div>
      </div>
      {glyph}
    </div>
  );
};

const LoopStation: React.FC<{
  x: number;
  n: string;
  title: string;
  tex: string;
  note: string;
  color: string;
  start: number;
}> = ({ x, n, title, tex, note, color, start }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 16);
  return (
    <div style={{ position: 'absolute', left: x, top: 574, width: 280, opacity: p, transform: `translateY(${mix(10, 0, p)}px)` }}>
      <div style={{ height: 1, background: p > 0.2 ? color : INK.line }} />
      <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color }}>{n}</span>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.ink2 }}>{title}</span>
      </div>
      <div style={{ marginTop: 8, minHeight: 46 }}>
        <InkMath tex={tex} display={false} size={15} color={INK.ink} />
      </div>
      <div style={{ marginTop: 3, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.5, color: INK.muted }}>{note}</div>
    </div>
  );
};

export const MethodTwo: React.FC = () => {
  const frame = useCurrentFrame();
  const head = progress(frame, 0, 18);
  const loopIn = progress(frame, 90, 110);
  const streams = progress(frame, 320, 350);
  const formulas = progress(frame, 390, 416);
  const stamp = progress(frame, 450, 468);
  const loopArrow = progress(frame, 235, 270);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <InkKicker index="06" start={0} style={{ position: 'absolute', left: 120, top: 150 }} >METHOD II / THE LOOP</InkKicker>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 188,
          width: 1020,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 42,
          lineHeight: 1.2,
          letterSpacing: '-0.04em',
          color: INK.ink,
          opacity: head,
          transform: `translateY(${mix(12, 0, head)}px)`,
        }}
      >
        谁冻结，谁训练，数据从哪来。
      </div>

      <div style={{ position: 'absolute', right: 120, top: 150, width: 480, textAlign: 'right', opacity: head }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.09em', lineHeight: 1.8, color: INK.muted }}>
          INIT / COPY TEACHER WEIGHTS · G DROPS TIME CONDITIONING · G(z)=μ_base(z,T−1)
          <br />
          INFERENCE / x = Gθ(z) · NO SAMPLER · ONE CALL
        </div>
      </div>
      <div style={{ position: 'absolute', right: 120, top: 224, opacity: stamp }}>
        <Stamp start={450} color={INK.blue}>1 NFE / INFERENCE</Stamp>
      </div>

      <RoleBox
        x={120}
        accent={INK.blue}
        eyebrow="REAL SCORE / TEACHER"
        formula={'\\mu_{\\mathrm{base}}(x_t,t)'}
        role="MEAN PREDICTOR"
        body="提供 s_real；权重从初始化到结束都不更新。"
        chip="FROZEN"
        start={0}
      />
      <RoleBox
        x={760}
        accent={INK.orange}
        eyebrow="STUDENT / GENERATOR"
        formula={'G_\\theta(z)'}
        role="ONE-STEP MAP"
        body="去掉时间条件；一次前向；初始化时复制教师权重。"
        chip="TRAINABLE"
        start={24}
      />
      <RoleBox
        x={1400}
        accent={INK.red}
        eyebrow="FAKE SCORE / ONLINE"
        formula={'\\mu_{\\mathrm{fake}}^\\phi(x_t,t)'}
        role="ONLINE MEAN PREDICTOR"
        body="初始化复制教师；在去梯度的学生样本上训练，追当前 p_fake。"
        chip="TRAINABLE"
        start={48}
        glyph={<MiniPFake />}
      />

      <div style={{ position: 'absolute', left: 120, top: 520, width: 1300, opacity: loopIn }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: INK.blue }}>LOOP / ONE GENERATOR UPDATE + ONE FAKE UPDATE / SCHEMATIC</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>NO CURRICULUM / 1:1 UPDATES</span>
        </div>
      </div>

      <LoopStation
        x={120}
        n="①"
        title="SAMPLE"
        tex={'z\\sim\\mathcal{N}(0,I)\\qquad x=G_\\theta(z)'}
        note="无条件噪声；文生图时再加提示词。"
        color={INK.orange}
        start={92}
      />
      <LoopStation
        x={470}
        n="②"
        title="RE-NOISE"
        tex={'x_t=\\alpha_t x+\\sigma_t\\epsilon'}
        note="x 先 detach；t ~ U(0.02T, 0.98T), T=1000。"
        color={INK.blue}
        start={112}
      />
      <LoopStation
        x={820}
        n="③"
        title="UPDATE G"
        tex={'\\nabla_\\theta(D_{\\mathrm{KL}}+0.25L_{\\mathrm{reg}})'}
        note="DM 项内含 w_t α_t(s_fake−s_real)∂G/∂θ；回归用预计算 pairs。"
        color={INK.orange}
        start={132}
      />
      <LoopStation
        x={1170}
        n="④"
        title="UPDATE φ"
        tex={'\\left\\|\\mu_{\\mathrm{fake}}^\\phi(x_t,t)-x_0\\right\\|_2^2'}
        note="x_0 = sg(Gθ(z))；只在去噪损失上更新假模型。"
        color={INK.red}
        start={152}
      />

      <div style={{ position: 'absolute', left: 405, top: 620, fontFamily: INK_FONT.mono, fontSize: 20, color: INK.muted, opacity: loopIn }}>→</div>
      <div style={{ position: 'absolute', left: 755, top: 620, fontFamily: INK_FONT.mono, fontSize: 20, color: INK.muted, opacity: loopIn }}>→</div>
      <div style={{ position: 'absolute', left: 1105, top: 620, fontFamily: INK_FONT.mono, fontSize: 20, color: INK.muted, opacity: loopIn }}>→</div>

      <WireLayer
        paths={[
          {
            d: 'M 1310 700 C 1310 742, 1260 754, 1190 754 L 650 754 C 600 754, 610 724, 610 700',
            color: INK.ink2,
            draw: loopArrow,
          },
        ]}
      />

      <div style={{ position: 'absolute', left: 120, top: 772, width: 760, opacity: streams }}>
        <div style={{ borderTop: `1px solid ${INK.lineStrong}`, paddingTop: 10 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.orange }}>STREAM A / UNPAIRED</div>
          <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.ink2 }}>
            z → x → x_t → s_fake &amp; s_real → DM grad
          </div>
          <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
            蒸馏循环里不取新的真实图像。
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 920, top: 772, width: 880, opacity: streams }}>
        <div style={{ borderTop: `1px solid ${INK.lineStrong}`, paddingTop: 10 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.green }}>STREAM B / PAIRED</div>
          <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.ink2 }}>
            (z_ref, y_ref) ~ D → x_ref = Gθ(z_ref) → LPIPS
          </div>
          <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
            y 是教师 ODE 预计算输出：CIFAR 18 步 / ImageNet 256 步 / LAION 50 步。
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 876, width: 740, opacity: formulas }}>
        <InkFormula
          tex={'\\mathcal{L}_{\\mathrm{denoise}}^\\phi=\\left\\|\\mu_{\\mathrm{fake}}^\\phi(x_t,t)-x_0\\right\\|_2^2,\\qquad x_0=\\mathrm{sg}(G_\\theta(z))'}
          size={18}
          start={390}
          label="FAKE MODEL / DENOISING LOSS"
        />
      </div>
      <div style={{ position: 'absolute', left: 920, top: 876, width: 860, opacity: formulas }}>
        <InkFormula
          tex={'\\mathcal{L}_G=D_{\\mathrm{KL}}+0.25\\,\\mathbb{E}_{(z,y)\\sim\\mathcal{D}}\\left[\\mathrm{LPIPS}(G_\\theta(z),y)\\right]'}
          size={18}
          start={400}
          label="GENERATOR / λ_reg = 0.25"
        />
      </div>

      <MarginNote start={0} accent={INK.red} style={{ right: 120, top: 560, width: 280 }}>
        <span style={{ color: INK.red, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em' }}>COST</span>
        <br />
        生成器和假分数模型都要微调，两个扩散模型同时在显存。论文把显存列为限制。
      </MarginNote>
    </div>
  );
};
