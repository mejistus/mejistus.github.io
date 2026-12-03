import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT, InkFormula, InkMath, Marker } from '../../../../video-kit/ink';
import { clamp, progress } from '../../../../anim';
import {
  ClampCurve,
  FourBandToy,
  OneDInset,
  SceneHead,
  ScoreCompassMini,
  SubintervalAxis,
} from './visuals';

const STAGES = [
  { n: '01', label: 'SUBNET' },
  { n: '02', label: 'GRADIENT' },
  { n: '03', label: 'TARGET' },
  { n: '04', label: 'CLAMP' },
];

const stageOpacity = (frame: number, start: number, end: number) =>
  Math.min(progress(frame, start - 14, start + 8), 1 - progress(frame, end - 4, end + 12));

const SymbolChip: React.FC<{ symbol: string; text: string; color: string }> = ({ symbol, text, color }) => (
  <div style={{ border: `1px solid ${color}`, padding: '6px 9px', display: 'flex', gap: 8, alignItems: 'baseline' }}>
    <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color }}>{symbol}</span>
    <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>{text}</span>
  </div>
);

export const MethodOne: React.FC = () => {
  const frame = useCurrentFrame();
  const sA = stageOpacity(frame, 0, 204);
  const sB = stageOpacity(frame, 204, 444);
  const sC = stageOpacity(frame, 444, 634);
  const sD = stageOpacity(frame, 634, 810);
  const activeStage = frame < 204 ? 0 : frame < 444 ? 1 : frame < 634 ? 2 : 3;
  const toyIn = progress(frame, 0, 24);
  const insetIn = progress(frame, 682, 714);
  const axisIn = progress(frame, 24, 54);
  return (
    <AbsoluteFill>
      <SceneHead
        index="05"
        kicker="METHOD I / DISTRIBUTION MATCHING INSIDE A BAND / SCHEMATIC"
        title={
          <span>
            先把子区间的分数，<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontWeight: 400 }}>学对。</span>
          </span>
        }
        start={2}
        size={48}
      />

      <div style={{ position: 'absolute', left: 120, top: 258, width: 500, opacity: toyIn }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.11em', color: INK.muted }}>
            SAME TOY / PHASE k HIGHLIGHTED
          </span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.blue }}>k = 2 EXAMPLE</span>
        </div>
        <FourBandToy
          width={500}
          height={500}
          mode="four"
          bandFloat={1.15}
          probeU={0.42}
          showLabels={false}
          caption="SCHEMATIC / THE TOY IS NOT A PAPER FIGURE"
        />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 804, opacity: axisIn }}>
        <SubintervalAxis width={500} activeBand={1} reveal={axisIn} />
      </div>

      <div style={{ position: 'absolute', left: 120, top: 916, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted, width: 500, opacity: axisIn }}>
        s = t₂ 是这个例子的干净边界；假模型的重加噪区间一直延伸回 t=1。
      </div>

      <div style={{ position: 'absolute', left: 680, top: 254, width: 1120 }}>
        <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          {STAGES.map((s, i) => {
            const isActive = i === activeStage;
            const done = i < activeStage;
            return (
              <div key={s.n} style={{ display: 'flex', alignItems: 'center', gap: 7, opacity: isActive ? 1 : done ? 0.75 : 0.4 }}>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: `1px solid ${isActive ? INK.blue : INK.lineStrong}`,
                    background: isActive ? INK.blue : 'transparent',
                    color: isActive ? INK.paper : INK.muted,
                    fontFamily: INK_FONT.mono,
                    fontSize: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {s.n}
                </span>
                <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: isActive ? INK.blue : INK.muted }}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 12, height: 1, background: INK.line, position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              height: 1,
              width: `${((activeStage + 1) / 4) * 100}%`,
              background: INK.blue,
              transition: 'none',
            }}
          />
        </div>

        <div style={{ position: 'absolute', left: 0, top: 58, width: 1120, height: 650, opacity: sA }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>
            01 / ONE PHASE = ONE SUBINTERVAL
          </div>
          <div style={{ marginTop: 10, fontFamily: INK_FONT.serif, fontSize: 31, fontWeight: 600, letterSpacing: '-0.03em', color: INK.ink }}>
            第 k 个专家，只把分布从 t<sub>k−1</sub> 推到 t<sub>k</sub>。
          </div>
          <div style={{ marginTop: 26, display: 'flex', gap: 28 }}>
            <div style={{ width: 690 }}>
              <InkFormula
                tex={'x_t=\\alpha_{t\\mid s}x_s+\\sigma_{t\\mid s}\\epsilon,\\qquad s=t_k'}
                label="SUBINTERVAL TRANSITION"
                size={31}
                start={0}
              />
              <div style={{ marginTop: 16, paddingLeft: 2 }}>
                <InkMath
                  tex={'\\alpha_{t\\mid s}=\\frac{\\alpha_t}{\\alpha_s},\\qquad \\sigma_{t\\mid s}^2=\\sigma_t^2-\\alpha_{t\\mid s}^2\\sigma_s^2'}
                  display
                  size={25}
                  color={INK.ink2}
                />
              </div>
            </div>
            <div style={{ width: 360, borderLeft: `1px solid ${INK.line}`, paddingLeft: 24 }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.1em' }}>READ THE RIBBON</div>
              <div style={{ marginTop: 10, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
                左端 t=1 最噪，右端 t=0 最干净。
                <br />
                第 k 段从较噪的 t<sub>k−1</sub> 走向较干净的 t<sub>k</sub>。
              </div>
            </div>
          </div>
          <div style={{ marginTop: 34, borderTop: `1px solid ${INK.line}`, paddingTop: 22, display: 'flex', gap: 24 }}>
            <div style={{ width: 660, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.72, color: INK.ink2 }}>
              重加噪时，t 从 <Marker color={INK.yellow}>t<sub>k</sub> 一直取到 1</Marker>，不是只取自己那段
              (t<sub>k</sub>, t<sub>k−1</sub>)。这叫 <span style={{ color: INK.blue, fontWeight: 600 }}>reverse nested interval</span>：
              假模型要能在更噪的层级上估计分数。
            </div>
            <div style={{ width: 390, border: `1px solid ${INK.red}`, padding: '11px 13px', background: 'rgba(216,71,43,0.035)' }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red, letterSpacing: '0.1em' }}>NOT THIS</div>
              <div style={{ marginTop: 7, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted, textDecoration: 'line-through' }}>
                t ~ T(t_k, t_{'{k−1}'})
              </div>
              <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
                只在本段内取，会让 fake 看不到更噪的支撑。
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 0, top: 58, width: 1120, height: 650, opacity: sB }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>
            02 / PHASE-WISE GENERATOR GRADIENT
          </div>
          <div style={{ marginTop: 10, fontFamily: INK_FONT.serif, fontSize: 31, fontWeight: 600, letterSpacing: '-0.03em', color: INK.ink }}>
            同一个 DMD 力，换成第 k 段的假分数。
          </div>
          <div style={{ marginTop: 22, width: 1080 }}>
            <InkFormula
              tex={'\\nabla_{\\phi_k}D_{\\mathrm{KL}}\\approx\\mathbb{E}_{z,\\,x_{t_k}=\\mathrm{pipeline}_k(z),\\,t,\\,\\epsilon,\\,x_t}\\left[w_{t\\mid t_k}\\left(T_{\\hat\\theta}(x_t,t)-F_{\\theta_k}(x_t,t)\\right)\\frac{\\partial G_{\\phi_k}}{\\partial\\phi_k}\\right]'}
              label="PHASE k GENERATOR UPDATE"
              size={22}
              start={0}
            />
          </div>
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'flex-start', gap: 26 }}>
            <div style={{ width: 620 }}>
              <InkMath
                tex={'x_t=\\alpha_{t\\mid t_k}x_{t_k}+\\sigma_{t\\mid t_k}\\epsilon,\\qquad t\\sim\\mathcal{T}(t_k,1)'}
                display
                size={19}
                color={INK.ink2}
              />
              <div style={{ marginTop: 2 }}>
                <InkMath
                  tex={'w_{t\\mid t_k}=\\frac{\\alpha_t\\alpha_{t\\mid t_k}}{\\alpha_t\\sigma_t+\\sigma_t^2}'}
                  display
                  size={19}
                  color={INK.ink2}
                />
              </div>
            </div>
            <div style={{ width: 430, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <SymbolChip symbol="T" text="冻结教师；给真实分数方向" color={INK.blue} />
              <SymbolChip symbol="F_k" text="第 k 段自己的 fake；不是共享 F" color={INK.red} />
              <SymbolChip symbol="G_k" text="第 k 个专家；只训练它" color={INK.orange} />
              <SymbolChip symbol="pipeline_k" text="前面已冻结的专家，先跑到 x_tk" color={INK.gray} />
            </div>
          </div>
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 20 }}>
            <ScoreCompassMini width={240} height={170} label />
            <div style={{ width: 760, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
              教师减假分数得到的差，就是这一段的<span style={{ color: INK.blue }}>分布匹配力</span>。
              它只更新当前专家 G<sub>k</sub>；前面的专家保持冻结，不再回传。
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 0, top: 58, width: 1120, height: 650, opacity: sC }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>
            03 / SCORE MATCHING WITHIN THE SUBINTERVAL
          </div>
          <div style={{ marginTop: 10, fontFamily: INK_FONT.serif, fontSize: 31, fontWeight: 600, letterSpacing: '-0.03em', color: INK.ink }}>
            没有干净 x₀，就用 x_s 和 ε 造目标。
          </div>
          <div style={{ marginTop: 22, width: 1080 }}>
            <InkFormula
              tex={'\\mathcal{L}_{\\mathrm{sub}}=\\mathbb{E}_{x_s,t,\\epsilon,x_t}\\left[\\left\\|\\psi(x_t,t)-\\left(\\frac{\\alpha_s^2\\sigma_t+\\alpha_t\\sigma_s^2}{\\alpha_s^2\\sigma_{t\\mid s}}\\epsilon-\\frac{1}{\\alpha_s}x_s\\right)\\right\\|_2^2\\right]'}
              label="CORRECT SUBINTERVAL TARGET / FLOW-EPSILON FORM"
              size={25}
              start={0}
            />
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 28 }}>
            <div style={{ width: 660, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.75, color: INK.ink2 }}>
              这里 s = t<sub>k</sub>，t &gt; s。目标不是把噪声猜回去，而是用条件转移
              x<sub>t</sub> = α<sub>t|s</sub>x<sub>s</sub> + σ<sub>t|s</sub>ε 反解出来的
              <span style={{ color: INK.green }}>条件速度</span>。
              <br />
              这样 fake 在中间时刻仍然无偏，DMD 的假设才成立。
            </div>
            <div style={{ width: 390, border: `1px solid ${INK.red}`, padding: '14px 16px', background: 'rgba(216,71,43,0.04)' }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red, letterSpacing: '0.1em' }}>NAIVE TARGET / WRONG</div>
              <div style={{ marginTop: 10 }}>
                <InkMath tex={'\\left\\|\\psi(x_t,t)-(\\epsilon-x_s)\\right\\|^2'} display size={21} color={INK.red} />
              </div>
              <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>
                它忽略了 x<sub>t</sub> 与 x<sub>s</sub> 之间的条件转移；分数被系统性带偏。
              </div>
            </div>
          </div>
          <div style={{ marginTop: 18, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>
            {'x_t = α_{t|s} x_s + σ_{t|s} ε 的分解 / t ~ T(s, 1) / SAME TWO-ISLAND TOY, ONE PHASE'}
          </div>
        </div>

        <div style={{ position: 'absolute', left: 0, top: 58, width: 1120, height: 650, opacity: sD }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>
            04 / CLAMPED FORM + THE PAPER'S 1-D CHECK
          </div>
          <div style={{ marginTop: 8, display: 'flex', gap: 20, alignItems: 'flex-start' }}>
            <div style={{ width: 720 }}>
              <InkFormula
                tex={'\\begin{aligned}\\mathcal{L}_{\\mathrm{clamp}}&=\\operatorname{clamp}\\!\\left(\\frac{1}{\\sigma_{t\\mid s}^2}\\right)\\Bigg\\|\\sigma_{t\\mid s}\\psi(x_t,t)\\\\&\\quad-\\left(\\frac{\\alpha_s^2\\sigma_t+\\alpha_t\\sigma_s^2}{\\alpha_s^2}\\epsilon-\\frac{\\sigma_{t\\mid s}}{\\alpha_s}x_s\\right)\\Bigg\\|_2^2\\end{aligned}'}
                label="CLAMPED SUBINTERVAL LOSS / CLAMP IN [0, 10]"
                size={21}
                start={0}
              />
            </div>
            <div style={{ width: 350 }}>
              <ClampCurve width={350} height={176} reveal={sD} />
              <div style={{ marginTop: 2, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.5, color: INK.muted }}>
                t→s 时 σ<sub>t|s</sub>→0；夹住 1/σ²，避免数值爆炸。
              </div>
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, bottom: 16, width: 1080, opacity: insetIn }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 2 }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
                SAME FOUR-POINT TOY / TRAJECTORIES
              </div>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green }}>
                CORRECT ≈ FULL / NAIVE BENDS
              </div>
            </div>
            <OneDInset width={1080} height={294} mode="compare" reveal={insetIn} />
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 680, bottom: 82, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted, opacity: clamp((frame - 700) / 50, 0, 1) }}>
        4-LAYER MLP · WIDTH 512 · 200 TRAJECTORIES · 100-STEP EULER · SCHEMATIC REDRAW OF FIG. 2
      </div>
    </AbsoluteFill>
  );
};
