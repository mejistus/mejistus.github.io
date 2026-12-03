import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import { Chip, InkFormula, InkKicker, SectionHead, Stamp } from '../../../../video-kit/ink/kit';
import { InkMath } from '../../../../video-kit/ink/InkMath';
import { toyMap } from '../../../../video-kit/ink/toy';
import { mix, progress } from '../../../../anim';
import {
  FlowArrow,
  GateDiagram,
  NetworkStack,
  ProbeMark,
  SchematicNote,
  StepComparison,
  StopRing,
  TimeChip,
  ToyPanel,
  branchPoint,
} from './visuals';

const Page: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ padding: '150px 120px 100px 120px', ...style }}>{children}</AbsoluteFill>
);

const MonoLine: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({
  children,
  color = INK.muted,
  style,
}) => (
  <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', lineHeight: 1.55, color, ...style }}>
    {children}
  </div>
);

const reveal = (frame: number, at: number, distance = 8) => {
  const p = progress(frame, at, at + 16);
  return { opacity: p, transform: `translateY(${mix(distance, 0, p)}px)` };
};

const coldTangent = toyMap(-1.42, 2.28);

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const stepP = progress(frame, 80, 250);
  const noteP = progress(frame, 205, 270);
  const chordP = progress(frame, 195, 285);

  return (
    <Page>
      <div style={{ display: 'grid', gridTemplateColumns: '700px 1fr', gap: 48, height: '100%' }}>
        <div style={{ paddingTop: 20 }}>
          <InkKicker index="D-06 / 01" start={-12} color={INK.ink2}>
            COLD OPEN / THE WRONG OBJECT
          </InkKicker>

          <div
            style={{
              marginTop: 32,
              fontFamily: INK_FONT.serif,
              fontWeight: 600,
              fontSize: 92,
              lineHeight: 1.03,
              letterSpacing: '-0.05em',
              color: INK.ink,
            }}
          >
            它只会走
            <br />
            <span style={{ position: 'relative', display: 'inline-block' }}>
              切线。
              <span
                style={{
                  position: 'absolute',
                  left: -4,
                  right: 20,
                  bottom: 9,
                  height: '0.2em',
                  background: INK.yellow,
                  opacity: 0.42,
                  transform: 'rotate(-1deg)',
                }}
              />
            </span>
          </div>

          <div style={{ marginTop: 8, fontFamily: INK_FONT.display, fontSize: 36, fontStyle: 'italic', color: INK.green }}>
            one tangent at a time.
          </div>

          <div
            style={{
              marginTop: 28,
              width: 545,
              fontFamily: INK_FONT.sans,
              fontSize: 22,
              lineHeight: 1.75,
              color: INK.ink2,
            }}
          >
            预训练流模型给你的是每一刻的瞬时速度。
            沿它走几十小步，弯曲的路才到得了岛。
          </div>

          <div style={{ ...reveal(frame, 125, 10), marginTop: 30, width: 560 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ width: 30, height: 1, background: INK.orange }} />
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.orange }}>ONE STEP?</span>
            </div>
            <div style={{ marginTop: 9, fontFamily: INK_FONT.serif, fontSize: 28, lineHeight: 1.35, color: INK.ink }}>
              如果只允许问它一次，切线不是目的地。
            </div>
          </div>

          <div
            style={{
              ...reveal(frame, 175, 10),
              marginTop: 25,
              display: 'flex',
              gap: 18,
              alignItems: 'flex-start',
              borderTop: `1px solid ${INK.line}`,
              paddingTop: 13,
              width: 555,
            }}
          >
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.ink, lineHeight: 1.6 }}>
              PRETRAINED
              <br />
              FLOW MODEL
            </div>
            <div style={{ flex: 1, paddingTop: 1 }}>
              <InkMath tex={'(x_t,t)\\;\\longmapsto\\;v_\\theta(x_t,t)'} size={19} color={INK.ink2} />
              <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
                输出瞬时速度，不是从 t 到 r 的流映射。
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <ToyPanel
            label="TOY UNIVERSE / TWO ISLANDS"
            index="COLD OPEN / TANGENT"
            width={700}
            height={700}
            style={{ position: 'absolute', right: 0, top: 0 }}
            showTangentField
            caption="SCHEMATIC / 24PX GRAPH PAPER, OUR TWO-ISLAND EXAMPLE"
          >
            <ProbeMark branch="A" at={0} label="P" labelSide="right" />
            <g opacity={chordP}>
              <FlowArrow
                from={branchPoint('A', 0)}
                to={branchPoint('A', 1)}
                color={INK.green}
                width={1.8}
                dashed
                label="the jump we need"
                labelDx={-6}
                labelDy={26}
                id="cold-chord"
              />
            </g>
            <g opacity={noteP}>
              <FlowArrow
                from={branchPoint('A', 0)}
                to={{ x: -1.42, y: 2.28 }}
                color={INK.orange}
                width={2.2}
                label="one tangent step"
                labelDx={8}
                labelDy={-8}
                id="cold-step"
              />
              <circle cx={coldTangent.x} cy={coldTangent.y} r="5" fill={INK.paper} stroke={INK.red} strokeWidth="1.4" />
              <path d={`M ${coldTangent.x - 4} ${coldTangent.y - 4} L ${coldTangent.x + 4} ${coldTangent.y + 4}`} stroke={INK.red} strokeWidth="1.1" />
              <path d={`M ${coldTangent.x + 4} ${coldTangent.y - 4} L ${coldTangent.x - 4} ${coldTangent.y + 4}`} stroke={INK.red} strokeWidth="1.1" />
              <text x={coldTangent.x + 11} y={coldTangent.y + 17} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
                off the target
              </text>
            </g>
            <g opacity={stepP * 0.8}>
              <path
                d={`M 58 525 C 125 500 147 453 142 417`}
                fill="none"
                stroke={INK.muted}
                strokeWidth="0.8"
                strokeDasharray="2 5"
              />
              <text x="52" y="546" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
                MANY SMALL STEPS ≈ 40 NFE
              </text>
            </g>
          </ToyPanel>
          <div
            style={{
              position: 'absolute',
              right: 26,
              top: 44,
              zIndex: 6,
              background: INK.paper,
              border: `1px solid ${INK.line}`,
              padding: '6px 8px',
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              letterSpacing: '0.08em',
              color: INK.red,
            }}
          >
            TANGENT ≠ FLOW MAP
          </div>
          <SchematicNote style={{ position: 'absolute', right: 2, bottom: 34, width: 260, textAlign: 'right' }}>
            THE CURVED PATH AND PROBE P ARE SHARED ACROSS THE SERIES.
          </SchematicNote>
        </div>
      </div>
    </Page>
  );
};

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const p = progress(frame, 0, 24);
  const underline = progress(frame, 120, 180);

  return (
    <Page>
      <div style={{ display: 'grid', gridTemplateColumns: '895px 1fr', gap: 50, height: '100%' }}>
        <div style={{ paddingTop: 6 }}>
          <InkKicker index="D-06 / 02" start={-12} color={INK.green}>
            TITLE / PAPER IDENTITY
          </InkKicker>

          <div
            style={{
              marginTop: 31,
              fontFamily: INK_FONT.serif,
              fontWeight: 600,
              fontSize: 100,
              lineHeight: 1.05,
              letterSpacing: '-0.055em',
              color: INK.ink,
              opacity: 0.45 + 0.55 * p,
              transform: `translateY(${mix(12, 0, p)}px)`,
            }}
          >
            流模型本来
            <br />
            就是
            <span style={{ position: 'relative', display: 'inline-block' }}>
              流映射
              <span
                style={{
                  position: 'absolute',
                  left: 2,
                  right: -5,
                  bottom: 7,
                  height: '0.16em',
                  background: INK.green,
                  opacity: 0.3,
                  transform: `scaleX(${underline})`,
                  transformOrigin: 'left center',
                }}
              />
            </span>
            <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.green }}>.</span>
          </div>

          <div style={{ marginTop: 22, display: 'flex', alignItems: 'baseline', gap: 18 }}>
            <span style={{ fontFamily: INK_FONT.display, fontSize: 48, fontStyle: 'italic', color: INK.green }}>
              Decoupled MeanFlow
            </span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.16em', color: INK.muted }}>
              FLOW MODEL → FLOW MAP
            </span>
          </div>

          <div
            style={{
              marginTop: 25,
              maxWidth: 765,
              fontFamily: INK_FONT.sans,
              fontSize: 24,
              lineHeight: 1.72,
              color: INK.ink2,
            }}
          >
            不改主干，只把时间条件拆开：
            <span style={{ color: INK.blue }}> 编码器看现在 t</span>，
            <span style={{ color: INK.green }}>解码器看目标时刻 r</span>。
            同一个预训练流模型，被改造成能走 1 / 2 / 4 步的流映射。
          </div>

          <div
            style={{
              ...reveal(frame, 190, 10),
              marginTop: 34,
              width: 770,
              borderTop: `1px solid ${INK.lineStrong}`,
              borderBottom: `1px solid ${INK.lineStrong}`,
              padding: '15px 0 15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 22,
            }}
          >
            <div style={{ fontFamily: INK_FONT.serif, fontSize: 28, color: INK.ink }}>
              只改时间条件，信息够不够？
            </div>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.red, whiteSpace: 'nowrap' }}>
              THE QUESTION
            </span>
          </div>

          <div style={{ marginTop: 22, display: 'flex', gap: 10, alignItems: 'center' }}>
            <Chip active color={INK.green}>NO TEACHER</Chip>
            <Chip active color={INK.green}>NO NEW BACKBONE</Chip>
            <Chip>ICLR 2026 POSTER</Chip>
          </div>

          <div style={{ marginTop: 12, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.red }}>
            DECOUPLED MEANFLOW ≠ DMD / NO ONLINE CRITIC
          </div>

          <div style={{ marginTop: 12, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.7, color: INK.muted, letterSpacing: '0.04em' }}>
            Kyungmin Lee · Sihyun Yu · Jinwoo Shin / KAIST
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', right: 0, top: 20, width: 620 }}>
            <MonoLine color={INK.ink2} style={{ letterSpacing: '0.13em', marginBottom: 2 }}>
              ONE PRETRAINED BOX / ONE CUT
            </MonoLine>
            <div style={{ width: 42, height: 1, background: INK.green, margin: '7px 0 4px' }} />
            <NetworkStack mode="decoupled" width={620} height={555} />
          </div>
          <div style={{ position: 'absolute', right: 12, bottom: 42, fontFamily: INK_FONT.display, fontSize: 24, fontStyle: 'italic', color: INK.muted }}>
            “where am I” → “where to land”
          </div>
        </div>
      </div>
    </Page>
  );
};

export const ToyChapter: React.FC = () => {
  const frame = useCurrentFrame();
  const rP = progress(frame, 190, 260);
  const arrowP = progress(frame, 155, 245);

  return (
    <Page>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <SectionHead
          index="D-06 / 03"
          kicker="TOY EXAMPLE / SAME TWO ISLANDS"
          title={
            <span>
              同一个盒子，<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.green }}>两道门。</span>
            </span>
          }
          start={-12}
          size={58}
        />
        <MonoLine style={{ paddingBottom: 8 }}>NO EQUATIONS YET / WATCH THE CONDITIONING</MonoLine>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '560px 1fr', gap: 45, marginTop: 12 }}>
        <div style={{ position: 'relative' }}>
          <ToyPanel
            label="TOY EXAMPLE / P ON THE Y PATH"
            index="FIG. 03A"
            width={560}
            height={560}
            showTangentField
            caption="SCHEMATIC / SAME TWO-ISLAND UNIVERSE, NEW ENCODER–DECODER LAYER"
          >
            <ProbeMark branch="A" at={0.33} label="P" labelSide="left" />
            <g opacity={arrowP}>
              <FlowArrow
                from={branchPoint('A', 0.33)}
                to={branchPoint('A', 0.63)}
                color={INK.orange}
                width={1.8}
                label="r closer"
                labelDx={10}
                labelDy={-7}
                id="toy-r1"
              />
              <FlowArrow
                from={branchPoint('A', 0.33)}
                to={branchPoint('A', 1)}
                color={INK.green}
                width={1.8}
                label="r = 0 / data"
                labelDx={12}
                labelDy={18}
                id="toy-r0"
              />
              <StopRing branch="A" at={0.63} label="x_r (r closer)" color={INK.orange} />
              <StopRing branch="A" at={1} label="x_r (r = 0)" color={INK.green} dashed={false} />
            </g>
            <g opacity={rP}>
              <text x="310" y="340" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
                SAME h
              </text>
              <text x="310" y="352" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>
                NEW r
              </text>
            </g>
          </ToyPanel>
          <div
            style={{
              display: 'inline-block',
              marginTop: 10,
              marginLeft: 16,
              background: INK.paper,
              border: `1px solid ${INK.orange}`,
              padding: '5px 7px',
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              color: INK.orange,
              letterSpacing: '0.06em',
            }}
          >
            r CHANGES THE JUMP, NOT THE CURRENT STATE
          </div>
        </div>

        <div style={{ paddingTop: 4 }}>
          <GateDiagram width={940} start={-10} showQuestion />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 12 }}>
            <div>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>ENCODER / “WHERE AM I?”</div>
              <div style={{ marginTop: 6, maxWidth: 470, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
                只看当前噪声状态 x_t 和当前时刻 t，压出一个隐藏表征 h。
              </div>
            </div>
            <div>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.green }}>DECODER / “WHERE TO LAND?”</div>
              <div style={{ marginTop: 6, maxWidth: 470, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
                用手里的 h 和目标时刻 r，给出这个区间的平均速度；同一个 h 可以配不同的 r。
              </div>
            </div>
          </div>

          <div style={{ marginTop: 15, display: 'flex', gap: 10, alignItems: 'center' }}>
            <TimeChip kind="t" text="current" />
            <TimeChip kind="r" text="subsequent target / not class" />
            <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>先把“目标时刻”和“目标类别”分开。</span>
          </div>

          <div style={{ ...reveal(frame, 350, 8), marginTop: 13 }}>
            <StepComparison start={350} width={925} label="SAME CONVERTED MODEL / 1, 2, 4 EVALUATIONS" />
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', right: 120, bottom: 120, display: 'flex', gap: 12, alignItems: 'center' }}>
        <Stamp start={380} color={INK.green} style={{ fontSize: 14, padding: '5px 9px' }}>ONE MODEL, THREE STEP BUDGETS</Stamp>
        <SchematicNote>THE TWO GATES ARE ONE SPLIT DiT, NOT TWO NETWORKS.</SchematicNote>
      </div>
    </Page>
  );
};

export const Motivation: React.FC = () => {
  const frame = useCurrentFrame();
  const pMiddle = progress(frame, 110, 160);

  return (
    <Page>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <SectionHead
          index="D-06 / 04"
          kicker="MOTIVATION, RE-EXPLAINED / THE TIME INTERFACE"
          title={
            <span>
              难的不是损失，是<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.red }}>时间接口。</span>
            </span>
          }
          start={-12}
          size={58}
        />
        <div style={{ width: 340, paddingBottom: 12, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.muted }}>
          一个流模型只接过 t。要它回答“到 r 落在哪”，先得把 r 接进去。
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 86px 1fr', gap: 20, marginTop: 4, alignItems: 'stretch' }}>
        <div style={{ paddingTop: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: `1px solid ${INK.red}`, paddingTop: 9 }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.red }}>MEANFLOW / FROM SCRATCH</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>ALL BLOCKS, BOTH TIMES</span>
          </div>
          <NetworkStack mode="meanflow" width={600} height={505} style={{ margin: '10px auto 0' }} />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Stamp start={90} color={INK.red} style={{ fontSize: 14, padding: '5px 10px' }}>RE-ADAPT THE WHOLE STACK</Stamp>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 40 }}>
          <div style={{ writingMode: 'vertical-rl', fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.muted, marginBottom: 10 }}>
            ONE CUT
          </div>
          <div style={{ width: 1, height: 86, background: INK.lineStrong, opacity: pMiddle }} />
          <div style={{ marginTop: 8, width: 45, height: 45, border: `1px solid ${INK.green}`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: INK.green, fontFamily: INK_FONT.mono, fontSize: 14, opacity: pMiddle }}>
            d
          </div>
          <div style={{ marginTop: 9, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green, writingMode: 'vertical-rl', letterSpacing: '0.08em', opacity: pMiddle }}>
            SPLIT, DON&apos;T RETRAIN
          </div>
        </div>

        <div style={{ paddingTop: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: `1px solid ${INK.green}`, paddingTop: 9 }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.green }}>DECOUPLED MEANFLOW / CONVERT</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>SAME BLOCKS, RE-ROUTED</span>
          </div>
          <NetworkStack mode="decoupled" width={600} height={505} style={{ margin: '10px auto 0' }} />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Stamp start={155} color={INK.green} style={{ fontSize: 14, padding: '5px 10px' }}>WEIGHTS REUSED, NO TEACHER</Stamp>
          </div>
        </div>
      </div>

      <div
        style={{
          ...reveal(frame, 250, 9),
          marginTop: 8,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 32,
          borderTop: `1px solid ${INK.line}`,
          paddingTop: 14,
        }}
      >
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 24, lineHeight: 1.5, color: INK.ink }}>
          前半负责<span style={{ color: INK.blue }}>“我在哪”</span>，
          <br />
          后半负责<span style={{ color: INK.green }}>“去哪”</span>。
        </div>
        <div style={{ maxWidth: 535, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.muted }}>
          <span style={{ color: INK.red }}>不是蒸馏：</span>预训练模型是初始化，不是 teacher；训练用真实 ImageNet 图像，没有 fake critic。
        </div>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.75, color: INK.muted, letterSpacing: '0.04em' }}>
          <div>ENCODER: fθ(x_t, t)</div>
          <div>DECODER: gθ(h, r)</div>
          <div style={{ color: INK.green }}>SAME TIMESTEP EMBEDDING</div>
        </div>
      </div>
    </Page>
  );
};

export const MethodOne: React.FC = () => {
  const frame = useCurrentFrame();
  const chordP = progress(frame, 30, 125);
  const lossP = progress(frame, 220, 280);
  const decoupleP = progress(frame, 460, 520);

  return (
    <Page>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <SectionHead
          index="D-06 / 05"
          kicker="METHOD I / FROM INTEGRAL TO ONE JUMP"
          title={
            <span>
              一步，就是从 <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.blue }}>t</span> 到{' '}
              <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.green }}>r</span> 的弦。
            </span>
          }
          start={-12}
          size={57}
        />
        <MonoLine style={{ paddingBottom: 9 }}>ONE EQ PER BEAT / SYMBOLS FIRST</MonoLine>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '548px 1fr', gap: 45, marginTop: 15 }}>
        <div style={{ position: 'relative' }}>
          <ToyPanel
            label="FLOW MAP / ONE AVERAGE JUMP"
            index="FIG. 05A"
            width={548}
            height={548}
            showTangentField
            caption="SCHEMATIC / THE SAME P, THE SAME CURVED PATH"
          >
            <ProbeMark branch="A" at={0.33} label="P / x_t" labelSide="left" />
            <g opacity={chordP}>
              <FlowArrow
                from={branchPoint('A', 0.33)}
                to={branchPoint('A', 1)}
                color={INK.green}
                width={2.2}
                label="uθ: average velocity"
                labelDx={-36}
                labelDy={26}
                id="method-chord"
              />
              <StopRing branch="A" at={1} label="x_r" color={INK.green} dashed={false} />
            </g>
            <g opacity={lossP * 0.8}>
              <FlowArrow
                from={branchPoint('A', 0.33)}
                to={{ x: -2.7, y: 2.16 }}
                color={INK.blue}
                width={1.2}
                dashed
                label="v: tangent"
                labelDx={-12}
                labelDy={-8}
                id="method-tangent"
              />
            </g>
          </ToyPanel>
          <div
            style={{
              marginTop: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              letterSpacing: '0.04em',
              color: INK.muted,
            }}
          >
            <span>t = 1 / NOISE&nbsp;&nbsp;→&nbsp;&nbsp;r = 0 / DATA</span>
            <span style={{ color: INK.blue }}>r − t &lt; 0</span>
          </div>
          <div
            style={{
              display: 'inline-block',
              marginTop: 12,
              marginLeft: 14,
              background: INK.paper,
              borderLeft: `2px solid ${INK.blue}`,
              padding: '6px 9px',
              fontFamily: INK_FONT.mono,
              fontSize: 14,
              lineHeight: 1.6,
              color: INK.ink2,
            }}
          >
            FLOW MODEL:
            <br />
            <span style={{ color: INK.blue }}>integrate v over [t,r]</span>
          </div>
        </div>

        <div style={{ paddingTop: 2 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.muted, marginBottom: 7 }}>
            FLOW MODEL / INSTANTANEOUS TANGENT
          </div>
          <InkMath
            tex={'\\frac{d}{dt}x_t=v_\\theta(x_t,t),\\qquad x_r=x_t+\\int_t^r v_\\theta(x_\\tau,\\tau)\\,d\\tau'}
            size={22}
            color={INK.ink2}
          />
          <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.muted }}>
            普通流模型只会积许多小步；下面把整段积分换成一个平均速度。
          </div>

          <div style={{ marginTop: 12 }}>
            <InkFormula
              tex={'x_r=x_t+(r-t)\\,u_\\theta(x_t,t,r)'}
              label="1 / FLOW MAP / ONE JUMP"
              caption="同一个起点、同一个目标时刻，只用一次网络评估给出落点。"
              size={35}
              color={INK.blue}
              start={30}
            />
          </div>

          <div style={{ marginTop: 12 }}>
            <InkFormula
              tex={
                '\\mathcal{L}_{\\mathrm{MF}}(\\theta)=\\mathbb{E}_{x_t,r}\\left[\\left\\|u_\\theta(x_t,t,r)-v(x_t,t)-(r-t)\\frac{d}{dt}u_\\theta(x_t,t,r)\\right\\|_2^2\\right]'
              }
              label="2 / MEANFLOW OBJECTIVE / IDENTITY ON THE TARGET"
              caption="JVP 提供 du/dt；target 端 stop-gradient。目标沿用 MeanFlow，不是 DMF 新造的监督。"
              size={20}
              color={INK.blue}
              start={210}
            />
          </div>

          <div style={{ marginTop: 12 }}>
            <InkFormula
              tex={'u_\\theta(x_t,t,r)=g_\\theta\\!\\left(f_\\theta(x_t,t),r\\right)'}
              label="3 / DECOUPLED ARCHITECTURE / THE ONLY CHANGE"
              caption="fθ 是前 d 个 DiT block，只看当前 t；gθ 是余下 block，只看后续目标时刻 r。复用同一个 timestep embedding。"
              size={31}
              color={INK.blue}
              start={450}
            />
          </div>

          <div style={{ marginTop: 17, display: 'flex', gap: 24, alignItems: 'flex-start' }}>
            <div style={{ flex: 1, borderLeft: `2px solid ${INK.yellow}`, paddingLeft: 10 }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted, marginBottom: 4 }}>
                ADAPTIVE WEIGHTING / IMPLEMENTATION
              </div>
              <InkMath
                tex={'\\log\\!\\left(e^{-\\phi(t,r)}\\|e\\|_2^2+1\\right)+\\frac{\\phi(t,r)}{2}'}
                size={16}
                color={INK.ink2}
              />
            </div>
            <div style={{ width: 260, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.muted }}>
              φ(t,r)：误差尺度的 log-variance；e 是上面的残差。它只是权重，不改流映射。
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          bottom: 120,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          opacity: 0.55 + 0.45 * decoupleP,
        }}
      >
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>SAME OBJECTIVE / DIFFERENT TIME WIRING</span>
        <span style={{ width: 36, height: 1, background: INK.green }} />
        <Stamp start={470} color={INK.green} style={{ fontSize: 14, padding: '4px 8px' }}>NOT A NEW LOSS</Stamp>
      </div>
    </Page>
  );
};

const MiniSplit: React.FC = () => (
  <div style={{ width: 54, paddingTop: 2 }}>
    <div style={{ width: 36, height: 22, background: 'rgba(31,59,224,0.18)', border: '1px solid rgba(31,59,224,0.55)' }} />
    <div style={{ width: 36, height: 1, background: INK.red, margin: '2px 0' }} />
    <div style={{ width: 36, height: 8, background: 'rgba(46,107,86,0.22)', border: '1px solid rgba(46,107,86,0.6)' }} />
    <div style={{ marginTop: 3, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.04em' }}>18 / 6</div>
  </div>
);

export const MethodTwo: React.FC = () => {
  const frame = useCurrentFrame();
  const p1 = progress(frame, 30, 100);
  const p2 = progress(frame, 130, 200);
  const p3 = progress(frame, 250, 320);
  const p4 = progress(frame, 390, 460);

  const stages = [
    {
      n: '01',
      title: 'INITIALIZE / PRETRAINED FLOW MODEL',
      body: 'SiT/DiT 权重是起点；强 REPA 预训练模型是条件最好的那一档。',
      color: INK.ink2,
      show: 0,
    },
    {
      n: '02',
      title: 'WARM-UP / FLOW MATCHING',
      body: '先用标准 L_FM 热身（或直接拿已有的预训练流模型）；这是初始化，不是教师蒸馏。',
      color: INK.blue,
      show: p1,
    },
    {
      n: '03',
      title: 'SPLIT / d OF ℓ BLOCKS',
      body: '前 d 个 block 只接 t，余下只接 r；复用 timestep embedding，不加新主干。L/2 消融最佳：24 层里 18 层编码器。',
      color: INK.green,
      show: p2,
      mini: true,
    },
    {
      n: '04',
      title: 'FINE-TUNE / FM + MF',
      body: '真实 ImageNet 数据；FM 与 MF 分支各采各的噪声和时间步；class dropout + model guidance，r 常靠近 0。',
      color: INK.blue,
      show: p3,
    },
    {
      n: '05',
      title: 'DEPLOY / 1, 2, 4 STEPS',
      body: '同一套权重支持多种步数；Euler 的 FID 更好，restart 的多样性和 DINOv2 指标更好。',
      color: INK.green,
      show: p4,
    },
  ];

  return (
    <Page>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <SectionHead
          index="D-06 / 06"
          kicker="METHOD II / CONVERSION, NOT DISTILLATION"
          title={
            <span>
              切一刀，然后<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.green }}>微调。</span>
            </span>
          }
          start={-12}
          size={58}
        />
        <div style={{ width: 470, paddingBottom: 9, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.muted }}>
          两阶段：先把流模型准备好，再改变时间条件的接线，用 FM + MF 把流映射拟合出来。
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 470px', gap: 34, marginTop: 12 }}>
        <div style={{ position: 'relative', paddingLeft: 7 }}>
          <div style={{ position: 'absolute', left: 27, top: 17, bottom: 34, width: 1, background: INK.lineStrong }} />
          {stages.map((s, i) => (
            <div
              key={s.n}
              style={{
                position: 'relative',
                display: 'grid',
                gridTemplateColumns: '62px 1fr',
                gap: 14,
                minHeight: 93,
                opacity: i === 0 ? 1 : 0.28 + 0.72 * s.show,
                transform: `translateX(${i === 0 ? 0 : mix(5, 0, s.show)}px)`,
              }}
            >
              <div
                style={{
                  marginTop: 8,
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: `1px solid ${s.color}`,
                  background: INK.paper,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: INK_FONT.mono,
                  fontSize: 16,
                  color: s.color,
                  zIndex: 2,
                }}
              >
                {s.n}
              </div>
              <div style={{ borderTop: `1px solid ${INK.line}`, paddingTop: 11, paddingBottom: 7 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 18 }}>
                  <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, letterSpacing: '0.08em', color: s.color, lineHeight: 1.4 }}>
                    {s.title}
                  </div>
                  {s.mini ? <MiniSplit /> : null}
                </div>
                <div style={{ marginTop: 7, maxWidth: 730, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
                  {s.body}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ borderLeft: `1px solid ${INK.line}`, paddingLeft: 25, paddingTop: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.green }}>WHO IS TRAINED?</span>
            <Stamp start={150} color={INK.green} style={{ fontSize: 14, padding: '4px 7px' }}>NO TEACHER</Stamp>
          </div>
          <div style={{ marginTop: 13, borderTop: `2px solid ${INK.ink}`, paddingTop: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '105px 1fr', columnGap: 10, rowGap: 9 }}>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>REUSED</div>
              <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
                预训练流模型的全部 block 权重、timestep embedding。它是初始化，不是 teacher。
              </div>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>TRAINED</div>
              <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
                最终全量微调：encoder + decoder + timestep embedding 都可训练；φ(t,r) 也在训练中学习。
              </div>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>ABLATION</div>
              <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
                decoder-only：只冻 encoder 快速转换；8 步更好，但 1 步仍受限。最终结果不是这个版本。
              </div>
              <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted }}>DATA</div>
              <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
                ImageNet 真实图像。没有教师输出、没有 fake critic、没有配对蒸馏数据。
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16, borderTop: `1px solid ${INK.line}`, paddingTop: 12 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted, marginBottom: 6 }}>TWO IMPLEMENTATION DETAILS</div>
            <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.ink2 }}>
              <span style={{ color: INK.blue }}>分开采样：</span>FM 分支和 MF 分支使用独立的 noise / timesteps；共享会 destabilize。
            </div>
            <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.ink2 }}>
              <span style={{ color: INK.green }}>时间提案：</span>两个 logit-normal 取 max/min；默认 (μ1,μ2) = (0.4,−1.2)，让 r 常靠近 0。
            </div>
            <div style={{ marginTop: 9, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.7, color: INK.muted, letterSpacing: '0.03em' }}>
              512²: QK-NORM + RMSNORM
              <br />
              GUIDANCE: MODEL GUIDANCE, BAKED IN
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          bottom: 120,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          opacity: 0.55 + 0.45 * p4,
        }}
      >
        <TimeChip kind="t" text="encoder" />
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>→</span>
        <TimeChip kind="r" text="decoder" />
        <span style={{ width: 1, height: 18, background: INK.line }} />
        <SchematicNote>STAGE 2 IS FINE-TUNING THE CONVERTED FLOW MAP, NOT A SECOND MODEL.</SchematicNote>
      </div>
    </Page>
  );
};

const EvidenceStat: React.FC<{ value: string; label: string; sub: string; start: number }> = ({ value, label, sub, start }) => (
  <div style={{ borderTop: `1px solid ${INK.lineStrong}`, paddingTop: 8 }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
      <span style={{ fontFamily: INK_FONT.display, fontSize: 62, lineHeight: 0.9, color: INK.ink, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
      <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green }}>{label}</span>
    </div>
    <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.6, color: INK.muted, letterSpacing: '0.03em' }}>{sub}</div>
  </div>
);

export const Evidence: React.FC = () => {
  const frame = useCurrentFrame();
  const qualP = progress(frame, 250, 340);
  const condP = progress(frame, 360, 450);

  return (
    <Page>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <SectionHead
          index="D-06 / 07"
          kicker="EVIDENCE / IMAGENET, FID-50K"
          title={
            <span>
              1 / 2 / 4 步，<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.green }}>同一个模型。</span>
            </span>
          }
          start={-12}
          size={58}
        />
        <div style={{ paddingBottom: 9, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.red }}>
          HEADLINE NEEDS ITS CONDITIONS
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '635px 1fr', gap: 42, marginTop: 12 }}>
        <div>
          <StepComparison start={-15} width={635} label="SAME CONVERTED MODEL / SAME ENDPOINTS" />
          <div style={{ marginTop: 12, borderTop: `1px solid ${INK.line}`, paddingTop: 12, display: 'flex', alignItems: 'flex-end', gap: 15 }}>
            <div>
              <div style={{ fontFamily: INK_FONT.display, fontSize: 70, lineHeight: 0.85, color: INK.orange }}>&gt;100×</div>
              <div style={{ marginTop: 8, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.09em', color: INK.orange }}>FEWER NFE, NOT WALL-CLOCK</div>
            </div>
            <div style={{ paddingBottom: 4, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.muted, maxWidth: 320 }}>
              论文的对照是 434 NFE 的 SiT；4 NFE 对应 434 / 4 ≈ 108.5×。
              这不是在同一个 GPU 上测出的 latency。
            </div>
          </div>

          <div style={{ marginTop: 20, borderLeft: `2px solid ${INK.red}`, paddingLeft: 12, opacity: 0.75 + 0.25 * qualP }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.red }}>THE FLOOR / NOT A TIE</div>
            <div style={{ marginTop: 5, maxWidth: 600, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
              4 步最好的是 <span style={{ fontFamily: INK_FONT.mono }}>1.51</span>，仍高于参考 SiT-XL/2+REPA 的 <span style={{ fontFamily: INK_FONT.mono }}>1.37</span>（FID 越低越好）；
              1 步样本还有论文明确报告的视觉伪影。
            </div>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: `1px solid ${INK.line}`, paddingBottom: 8 }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.11em', color: INK.ink }}>DMF-XL/2+</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>FID ↓ / LOWER IS BETTER</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 35, rowGap: 17, marginTop: 15 }}>
            <EvidenceStat value="2.16" label="1 NFE" sub="ImageNet 256² · DMF-XL/2+" start={-15} />
            <EvidenceStat value="2.12" label="1 NFE" sub="ImageNet 512² · DMF-XL/2+" start={10} />
            <EvidenceStat value="1.51" label="4 NFE" sub="ImageNet 256² · DMF-XL/2+" start={35} />
            <EvidenceStat value="1.68" label="4 NFE" sub="ImageNet 512² · DMF-XL/2+" start={55} />
          </div>

          <div style={{ marginTop: 17, display: 'flex', gap: 25, borderTop: `1px solid ${INK.line}`, paddingTop: 10 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.75, color: INK.muted }}>
              <div>2 NFE / 256²: <span style={{ color: INK.ink2 }}>1.64</span></div>
              <div>2 NFE / 512²: <span style={{ color: INK.ink2 }}>1.75</span></div>
            </div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.75, color: INK.muted }}>
              <div>PLAIN DMF-XL/2 · 240 EP · 1 NFE 256²:</div>
              <div style={{ color: INK.red, fontSize: 16 }}>2.83</div>
            </div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.75, color: INK.muted }}>
              <div>SiT-XL/2+REPA REFERENCE:</div>
              <div><span style={{ color: INK.ink2, fontSize: 16 }}>1.37</span> @ 434 / 460 NFE</div>
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              background: INK.washYellow,
              border: `1px solid ${INK.yellow}`,
              padding: '12px 14px',
              opacity: 0.82 + 0.18 * condP,
            }}
          >
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.ink, marginBottom: 5 }}>
              WHAT “2.16” REQUIRES
            </div>
            <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
              强 REPA 预训练 SiT 初始化 · model guidance · 长微调（微调本身也有可观算力）。
              不是从零训练；也不是 vanilla DMF。模型继承基座的强项与弱项；512² 使用独立的 QK-norm 设置。
            </div>
            <div style={{ marginTop: 7, display: 'flex', gap: 9, alignItems: 'center' }}>
              <Stamp start={-18} color={INK.red} style={{ fontSize: 14, padding: '4px 7px' }}>NOT FROM SCRATCH</Stamp>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>IMAGENET ONLY · 1-STEP ARTIFACTS REPORTED</span>
            </div>
          </div>

          <div style={{ marginTop: 12, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.6, color: INK.muted, letterSpacing: '0.03em', opacity: 0.68 }}>
            EULER HAS BETTER FID; RESTART HAS BETTER IS / FD-DINOv2. REPORT THE SAMPLER WITH THE NUMBER.
          </div>
        </div>
      </div>

      <SchematicNote style={{ position: 'absolute', right: 120, bottom: 120 }}>
        ALL NUMBERS PAPER-REPORTED · SOURCE: arXiv v1, TABLES 1–5
      </SchematicNote>
    </Page>
  );
};

const ContrastGlyph: React.FC<{ mode: 'dmd' | 'dmf' }> = ({ mode }) => {
  const isDmd = mode === 'dmd';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 12 }}>
      <div style={{ border: `1px solid ${isDmd ? INK.blue : INK.green}`, padding: '5px 7px', fontFamily: INK_FONT.mono, fontSize: 14, color: isDmd ? INK.blue : INK.green }}>
        {isDmd ? 'TEACHER' : 'REAL DATA'}
      </div>
      <span style={{ width: 20, height: 1, background: INK.lineStrong }} />
      <div style={{ border: `1px solid ${isDmd ? INK.red : INK.blue}`, padding: '5px 7px', fontFamily: INK_FONT.mono, fontSize: 14, color: isDmd ? INK.red : INK.blue }}>
        {isDmd ? 'FAKE CRITIC' : 'FLOW MODEL'}
      </div>
      <span style={{ width: 20, height: 1, background: INK.lineStrong }} />
      <div style={{ border: `1px solid ${INK.green}`, background: INK.washGreen, padding: '5px 7px', fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green }}>
        {isDmd ? '1-STEP STUDENT' : 'FLOW MAP'}
      </div>
    </div>
  );
};

export const Synthesis: React.FC = () => {
  const frame = useCurrentFrame();
  const pQuote = progress(frame, 190, 270);
  const pEnd = progress(frame, 330, 390);

  return (
    <Page>
      <SectionHead
        index="D-06 / 08"
        kicker="SYNTHESIS / THE SERIES CLOSES"
        title={
          <span>
            两条路线，在这里<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.green }}>接上。</span>
          </span>
        }
        start={-12}
        size={62}
      />

      <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 24 }}>
        <div style={{ fontFamily: INK_FONT.display, fontSize: 30, fontStyle: 'italic', color: INK.muted }}>
          distribution distillation&nbsp;&nbsp;<span style={{ color: INK.red }}>vs</span>&nbsp;&nbsp;direct flow-map conversion
        </div>
        <SchematicNote>SCHEMATIC / RELATIONSHIP MAP, NOT A BENCHMARK</SchematicNote>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 46, marginTop: 25 }}>
        <div style={{ borderTop: `2px solid ${INK.red}`, paddingTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.11em', color: INK.red }}>DMD LINE / DISTILLATION</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>TEACHER → STUDENT</span>
          </div>
          <div style={{ marginTop: 9, fontFamily: INK_FONT.serif, fontSize: 29, lineHeight: 1.45, color: INK.ink }}>
            把教师的<span style={{ color: INK.red }}>分布</span>装进少步学生。
          </div>
          <ContrastGlyph mode="dmd" />
          <div style={{ marginTop: 13, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.72, color: INK.muted }}>
            需要教师和在线 fake critic。蒸馏出的学生继承教师的质量，也继承教师的盲区；1 NFE 是一个被蒸馏出来的学生。
          </div>
          <div style={{ display: 'flex', gap: 7, marginTop: 13 }}>
            <Chip>TEACHER</Chip>
            <Chip>FAKE CRITIC</Chip>
            <Chip>DISTRIBUTION</Chip>
          </div>
        </div>

        <div style={{ borderTop: `2px solid ${INK.green}`, paddingTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.11em', color: INK.green }}>MEANFLOW → DMF / CONVERSION</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>DATA → FLOW MAP</span>
          </div>
          <div style={{ marginTop: 9, fontFamily: INK_FONT.serif, fontSize: 29, lineHeight: 1.45, color: INK.ink }}>
            把已有流模型的<span style={{ color: INK.green }}>平均速度</span>学出来。
          </div>
          <ContrastGlyph mode="dmf" />
          <div style={{ marginTop: 13, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.72, color: INK.muted }}>
            不需要教师，也不需要 fake critic；用真实数据和预训练流模型。转换后的模型继承基座的强项与弱项；1 NFE 仍是同一个流映射的一次评估。
          </div>
          <div style={{ display: 'flex', gap: 7, marginTop: 13 }}>
            <Chip active color={INK.green}>NO TEACHER</Chip>
            <Chip active color={INK.green}>REAL DATA</Chip>
            <Chip active color={INK.green}>AVERAGE VELOCITY</Chip>
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 18,
          borderTop: `1px solid ${INK.lineStrong}`,
          borderBottom: `1px solid ${INK.lineStrong}`,
          padding: '14px 0 13px',
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          opacity: 0.4 + 0.6 * pQuote,
        }}
      >
        <div style={{ fontFamily: INK_FONT.display, fontSize: 31, fontStyle: 'italic', color: INK.red, whiteSpace: 'nowrap' }}>same goal / fewer calls</div>
        <div style={{ width: 30, height: 1, background: INK.lineStrong }} />
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 31, lineHeight: 1.55, color: INK.ink }}>
          少步不是某一个损失，而是<span style={{ color: INK.blue }}>分布</span>、<span style={{ color: INK.orange }}>时间</span>、
          <span style={{ color: INK.red }}>容量</span>、<span style={{ color: INK.muted }}>误差</span>和<span style={{ color: INK.green }}>架构</span>的共同问题。
        </div>
      </div>

      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: 0.55 + 0.45 * pEnd }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {['D-01', 'D-02', 'D-03', 'D-04', 'D-05', 'D-06'].map((d, i) => (
            <React.Fragment key={d}>
              <span
                style={{
                  fontFamily: INK_FONT.mono,
                  fontSize: 14,
                  letterSpacing: '0.08em',
                  color: i === 5 ? INK.green : INK.muted,
                  borderBottom: i === 5 ? `2px solid ${INK.green}` : `1px solid ${INK.line}`,
                  paddingBottom: 4,
                }}
              >
                {d}
              </span>
              {i < 5 ? <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>·</span> : null}
            </React.Fragment>
          ))}
        </div>
        <Stamp start={340} color={INK.green} style={{ fontSize: 14, padding: '4px 8px' }}>SERIES CLOSE / 6 OF 6</Stamp>
      </div>

      <div style={{ marginTop: 14, display: 'flex', gap: 22, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.7, color: INK.muted, letterSpacing: '0.04em' }}>
        <span>DMD: 教师分布</span>
        <span style={{ color: INK.lineStrong }}>|</span>
        <span>DMF: 直接流映射转换</span>
        <span style={{ color: INK.lineStrong }}>|</span>
        <span>相同目标：更少的网络评估，不等于零代价</span>
      </div>
    </Page>
  );
};

const CitationLine: React.FC<{ label: string; children: React.ReactNode; mono?: boolean; color?: string }> = ({
  label,
  children,
  mono = false,
  color = INK.ink2,
}) => (
  <div style={{ display: 'grid', gridTemplateColumns: '98px 1fr', gap: 12, padding: '8px 0', borderTop: `1px solid ${INK.line}` }}>
    <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted, paddingTop: mono ? 2 : 1 }}>{label}</div>
    <div style={{ fontFamily: mono ? INK_FONT.mono : INK_FONT.sans, fontSize: mono ? 14 : 15, lineHeight: 1.55, color }}>{children}</div>
  </div>
);

export const EndCard: React.FC = () => (
  <Page>
    <div style={{ display: 'grid', gridTemplateColumns: '430px 1fr', gap: 64, height: '100%' }}>
      <div style={{ borderRight: `1px solid ${INK.lineStrong}`, paddingRight: 42, paddingTop: 4 }}>
        <InkKicker index="D-06 / 09" start={-10} color={INK.green}>
          CITATION / END OF SERIES
        </InkKicker>
        <div style={{ marginTop: 30, fontFamily: INK_FONT.display, fontSize: 136, lineHeight: 0.88, color: INK.green }}>D-06</div>
        <div style={{ marginTop: 8, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.ink }}>END OF SERIES</div>
        <div style={{ marginTop: 28, fontFamily: INK_FONT.serif, fontSize: 31, lineHeight: 1.5, color: INK.ink }}>
          流模型本来
          <br />
          就是流映射。
        </div>
        <div style={{ marginTop: 20, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.muted }}>
          六集从分布蒸馏走到直接流映射转换。
          DMF 把文本/视频、单步伪影与后训练留作未来工作。
        </div>
        <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 9 }}>
          <span style={{ width: 9, height: 9, background: INK.green }} />
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.green }}>OFFICIAL CODE + WEIGHTS RELEASED</span>
        </div>
      </div>

      <div style={{ paddingTop: 2 }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.green }}>PAPER / EXACT CITATION</div>
        <div style={{ marginTop: 12, fontFamily: INK_FONT.serif, fontSize: 39, lineHeight: 1.22, color: INK.ink, maxWidth: 1010 }}>
          Decoupled MeanFlow:
          <br />
          Turning Flow Models into Flow Maps for Accelerated Sampling
        </div>
        <div style={{ marginTop: 19, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.ink2 }}>
          Kyungmin Lee, Sihyun Yu, Jinwoo Shin
        </div>
        <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 16, letterSpacing: '0.03em', color: INK.muted }}>
          KAIST · ICLR 2026 Poster · arXiv:2510.24474
        </div>

        <div style={{ marginTop: 24, maxWidth: 1050 }}>
          <CitationLine label="ARXIV" mono>arxiv.org/abs/2510.24474</CitationLine>
          <CitationLine label="CODE" mono>github.com/kyungmnlee/dmf</CitationLine>
          <CitationLine label="WEIGHTS" mono>huggingface.co/kyungmnlee/DMF</CitationLine>
          <CitationLine label="STATUS" mono color={INK.green}>ICLR 2026 POSTER · OFFICIAL CODE / WEIGHTS</CitationLine>
          <CitationLine label="NUMBERS" mono>ImageNet FID-50K · FID 2.16 (256², 1 NFE) / 2.12 (512², 1 NFE)</CitationLine>
          <CitationLine label="SCOPE" mono color={INK.red}>ImageNet only; 1-step artifacts reported; &gt;100× is NFE, not latency</CitationLine>
        </div>

        <div style={{ marginTop: 26, borderTop: `2px solid ${INK.ink}`, paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 20 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.06em', color: INK.muted, lineHeight: 1.7 }}>
            SCHEMATIC DIAGRAMS; NOT PAPER FIGURES.
            <br />
            TOY PARAMETERS ARE OUR OWN ILLUSTRATION.
          </div>
          <div style={{ fontFamily: INK_FONT.display, fontSize: 24, fontStyle: 'italic', color: INK.green }}>
            fewer calls, same questions.
          </div>
        </div>
      </div>
    </div>
  </Page>
);
