import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  InkKicker,
  SectionHead,
  InkFormula,
  Stamp,
  Chip,
  InkRule,
} from '../../../../video-kit/ink/kit';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import { TOY, toyMap, TwoIslandSheet, StudentCloud, Probe } from '../../../../video-kit/ink/toy';
import { progress, mix } from '../../../../anim';
import {
  Pt,
  blendCloud,
  ParticleCloud,
  SpearShield,
  Emblem,
  ClockStrip,
  QualityGauge,
  NamingNote,
  ModeChip,
  ForceDiagram,
  ReNoiseDiagram,
  STUDENT_PRIOR,
  STUDENT_TARGET,
  STUDENT_STALLED,
  STUDENT_COLLAPSED_A,
} from './components';

const FPS = 30;
const at = (start: number, seconds: number) => start + Math.round(seconds * FPS);

const body: React.CSSProperties = {
  fontFamily: INK_FONT.sans,
  fontSize: 22,
  lineHeight: 1.72,
  color: INK.ink2,
};

const mono: React.CSSProperties = {
  fontFamily: INK_FONT.mono,
  fontSize: 14,
  letterSpacing: '0.08em',
  color: INK.muted,
};

const eqDM = String.raw`\textcolor{#1F3BE0}{\Delta_{\mathrm{DM}}}=s^{\mathrm{real}}_{\mathrm{cond}}(x_{\tau_{\mathrm{DM}}})-s^{\mathrm{fake}}_{\mathrm{cond}}(x_{\tau_{\mathrm{DM}}})`;
const eqCA = String.raw`\textcolor{#D8472B}{\Delta_{\mathrm{CA}}}=(\alpha-1)\left(s^{\mathrm{real}}_{\mathrm{cond}}(x_{\tau_{\mathrm{CA}}})-s^{\mathrm{real}}_{\mathrm{uncond}}(x_{\tau_{\mathrm{CA}}})\right)`;
const eqGradCompact = String.raw`\nabla_\theta\mathcal{L}_{\mathrm{d\text{-}DMD}}=\mathbb{E}\left[-\left(\Delta_{\mathrm{DM}}+\Delta_{\mathrm{CA}}\right)\frac{\partial G_\theta(z_t)}{\partial\theta}\right]`;

/* ------------------------------------------------------------------ */
/* 01 COLD OPEN                                                        */
/* ------------------------------------------------------------------ */

export const ColdOpen: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const f = local + start;
  const flip = progress(f, at(start, 3.1), at(start, 4.4));
  const stall = progress(f, at(start, 3.55), at(start, 6.7));
  const stampIn = progress(f, at(start, 7.0), at(start, 7.5));
  const headline = progress(f, 8, 32);
  const pts = blendCloud(STUDENT_TARGET, STUDENT_STALLED, stall);
  const center = toyMap(0, 0);
  const status = stall > 0.55;
  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px' }}>
      <div style={{ position: 'absolute', left: 120, top: 170, width: 650 }}>
        <InkKicker index="01" start={4} color={INK.red}>
          COLD OPEN / ONE SWITCH
        </InkKicker>
        <div
          style={{
            marginTop: 26,
            fontFamily: INK_FONT.serif,
            fontWeight: 600,
            fontSize: 62,
            lineHeight: 1.18,
            letterSpacing: '-0.04em',
            color: INK.ink,
            opacity: headline,
            transform: `translateY(${mix(12, 0, headline)}px)`,
          }}
        >
          把 CFG 关掉，
          <br />
          少步就垮了。
        </div>
        <div style={{ ...body, marginTop: 26, opacity: progress(f, 26, 50) }}>
          同一套 DMD 训练。教师分数去掉 CFG 之后，学生停在中间：
          两个岛都没有被解开。
        </div>

        <div style={{ marginTop: 38, opacity: progress(f, 42, 62) }}>
          <div style={{ ...mono, marginBottom: 9 }}>THE SWITCH / CFG AUGMENTATION</div>
          <div
            style={{
              position: 'relative',
              width: 318,
              height: 58,
              border: `1px solid ${INK.lineStrong}`,
              background: 'rgba(235,228,213,0.6)',
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: mix(232, 8, flip),
                top: 6,
                width: 74,
                height: 44,
                background: flip > 0.5 ? INK.gray : INK.red,
                opacity: 0.9,
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: 18,
                top: 20,
                fontFamily: INK_FONT.mono,
                fontSize: 16,
                letterSpacing: '0.08em',
                color: flip > 0.5 ? INK.paper : INK.muted,
              }}
            >
              OFF · α=1
            </span>
            <span
              style={{
                position: 'absolute',
                right: 18,
                top: 20,
                fontFamily: INK_FONT.mono,
                fontSize: 16,
                letterSpacing: '0.08em',
                color: flip > 0.5 ? INK.muted : INK.paper,
              }}
            >
              ON · α=5
            </span>
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
            <Chip active={!status} color={INK.red}>
              CFG ON
            </Chip>
            <Chip active={status} color={INK.red}>
              CFG OFF
            </Chip>
            <span style={{ ...mono, alignSelf: 'center' }}>same weights · same data</span>
          </div>
        </div>

        <div style={{ marginTop: 44, opacity: stampIn }}>
          <Stamp start={210} color={INK.red}>
            {status ? 'STALLED / NO CONVERSION' : 'RUNNING'}
          </Stamp>
          <div style={{ ...body, marginTop: 18, fontSize: 20, color: INK.muted }}>
            可是在推导里，CFG 这一项根本不应该出现。
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 900, top: 168 }}>
        <TwoIslandSheet
          width={810}
          height={740}
          label="TOY UNIVERSE / TWO ISLANDS"
          index="COLD OPEN"
          caption="SCHEMATIC / DIDACTIC PARTICLE SIMULATION · TOY PARAMETERS ARE ILLUSTRATIVE, NOT A PAPER EXPERIMENT"
        >
          <ParticleCloud points={pts} artifacts={stall * 0.55} />
          <text x={toyMap(TOY.A.x, TOY.A.y).x - 4} y={toyMap(TOY.A.x, TOY.A.y).y - 46} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
            A
          </text>
          <text x={toyMap(TOY.B.x, TOY.B.y).x - 4} y={toyMap(TOY.B.x, TOY.B.y).y - 46} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
            B
          </text>
          {stall > 0.18 && (
            <g opacity={stall}>
              <ellipse
                cx={center.x}
                cy={center.y}
                rx={mix(20, 92, stall)}
                ry={mix(16, 76, stall)}
                fill="rgba(216,71,43,0.05)"
                stroke={INK.red}
                strokeWidth="1.4"
                strokeDasharray="7 6"
              />
              <text x={center.x + 102} y={center.y + 4} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
                no conversion
              </text>
            </g>
          )}
          {stall > 0.7 && (
            <text x={center.x - 58} y={center.y - 104} fontFamily={INK_FONT.mono} fontSize="14" letterSpacing="0.1em" fill={INK.red}>
              STUDENT STALLS
            </text>
          )}
        </TwoIslandSheet>
      </div>

      <div style={{ position: 'absolute', left: 904, top: 930, ...mono, color: INK.muted }}>
        ORANGE / STUDENT · GREEN / TARGET · DASHED RED / FAILURE
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 02 TITLE                                                            */
/* ------------------------------------------------------------------ */

export const TitleScene: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const f = local + start;
  const title = progress(local, 8, 34);
  const spear = progress(local, 24, 56);
  const shield = progress(local, 34, 66);
  const note = at(start, 2.2);
  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px' }}>
      <div style={{ position: 'absolute', left: 120, top: 156, width: 1000 }}>
        <InkKicker index="D-02" start={4} color={INK.red}>
          ICLR 2026 POSTER / A SIX-PART FIELD GUIDE
        </InkKicker>
        <div
          style={{
            marginTop: 26,
            fontFamily: INK_FONT.display,
            fontStyle: 'italic',
            fontSize: 132,
            lineHeight: 0.84,
            letterSpacing: '-0.035em',
            color: INK.ink,
            opacity: 0.18 + 0.82 * title,
            transform: `translateY(${mix(16, 0, title)}px)`,
          }}
        >
          Decoupled
          <br />
          DMD
        </div>
        <div style={{ position: 'relative', height: 10, marginTop: 22, width: 510 }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 2,
              height: 5,
              width: `${progress(local, 28, 54) * 100}%`,
              background: INK.yellow,
              opacity: 0.55,
              transform: 'rotate(-0.4deg)',
              transformOrigin: 'left center',
            }}
          />
        </div>
        <div style={{ marginTop: 14, fontFamily: INK_FONT.serif, fontSize: 48, fontWeight: 600, letterSpacing: '-0.03em', color: INK.ink }}>
          谁在真正做蒸馏
        </div>
        <div style={{ ...body, marginTop: 20, width: 820, fontSize: 22 }}>
          CFG 项是少步转换的 <span style={{ color: INK.red }}>引擎</span>；分布匹配是
          <span style={{ color: INK.blue }}> 稳定器</span>。
        </div>
        <div
          style={{
            marginTop: 26,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            opacity: progress(local, 50, 72),
          }}
        >
          <span style={{ width: 34, height: 2, background: INK.red }} />
          <span style={{ fontFamily: INK_FONT.serif, fontSize: 24, color: INK.red }}>
            哪一项在真正把多步变少步？
          </span>
        </div>
        <div
          style={{
            marginTop: 12,
            width: 430,
            height: 2,
            background: INK.red,
            transform: `scaleX(${progress(local, 150, 180)})`,
            transformOrigin: 'left center',
          }}
        />
        <div style={{ ...mono, marginTop: 14, opacity: progress(local, 190, 214) }}>
          ONE QUESTION / TWO TERMS / TWO CLOCKS
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 1210,
          top: 150,
          width: 560,
          height: 560,
          transform: `translateY(${Math.sin(local / 38) * 3}px)`,
        }}
      >
        <Emblem spear={spear} shield={shield} />
        <div style={{ position: 'absolute', right: 12, top: 8, opacity: progress(local, 60, 80) }}>
          <Stamp start={60} color={INK.red}>
            ICLR 2026
          </Stamp>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1218, top: 700, width: 540, opacity: progress(local, 70, 92) }}>
        <div style={{ ...mono, marginBottom: 7 }}>WHAT YOU WILL SEE</div>
        <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.ink2 }}>
          toy → 梯度分解 → 两个时钟 → SDXL 4 NFE
        </div>
        <div style={{ ...mono, marginTop: 8, color: INK.red }}>NOT DMD2</div>
      </div>

      <NamingNote frame={f} start={note} style={{ position: 'absolute', left: 120, top: 842, width: 1190 }} />
      <div style={{ position: 'absolute', left: 1380, top: 854, ...mono, width: 420, lineHeight: 1.6 }}>
        ILLUSTRATIVE SCHEMATIC · NOT A PAPER FIGURE
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 03 TOY                                                              */
/* ------------------------------------------------------------------ */

export const ToyScene: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const f = local + start;
  const caMove = progress(f, at(start, 0.35), at(start, 2.3));
  const caCollapse = progress(f, at(start, 3.7), at(start, 5.9));
  const dmMove = progress(f, at(start, 6.1), at(start, 11.8));
  const comboMove = progress(f, at(start, 12.2), at(start, 14.6));
  const comboScan = progress(f, at(start, 14.8), at(start, 17.4));
  const mode: 'ca' | 'dm' | 'combo' = f < at(start, 6.0) ? 'ca' : f < at(start, 12.0) ? 'dm' : 'combo';

  let pts: Pt[] = STUDENT_PRIOR;
  let artifacts = 0;
  if (mode === 'ca') {
    const moved = blendCloud(STUDENT_PRIOR, STUDENT_TARGET, caMove);
    pts = blendCloud(moved, STUDENT_COLLAPSED_A, caCollapse);
    artifacts = caMove * 0.82;
  } else if (mode === 'dm') {
    pts = blendCloud(STUDENT_PRIOR, STUDENT_TARGET, dmMove * 0.36);
  } else {
    pts = blendCloud(STUDENT_PRIOR, STUDENT_TARGET, mix(0.36, 1, comboMove));
  }

  const quality = mode === 'ca' ? mix(0.62, 0.18, caCollapse) : mode === 'dm' ? 0.36 + dmMove * 0.08 : mix(0.5, 0.9, comboMove);
  const spear = mode === 'ca' ? progress(f, at(start, 0.4), at(start, 1.8)) : mode === 'combo' ? 1 : 0;
  const shield = mode === 'dm' ? progress(f, at(start, 6.2), at(start, 8.4)) : mode === 'combo' ? 1 : 0;
  const scan = mode === 'dm' ? dmMove : comboScan;

  const rows = [
    {
      key: 'ca',
      tag: '01 / CA ONLY',
      color: INK.red,
      title: '矛：跳得快，留下噪点',
      text: '两个岛都到达；红色高频伪影出现。训练更久，粒子塌向一个岛。',
    },
    {
      key: 'dm',
      tag: '02 / DM ONLY',
      color: INK.blue,
      title: '盾：稳定，但转换很慢',
      text: '没有红色噪点，训练稳定；粒子走不到清晰端点，两个岛都模糊。',
    },
    {
      key: 'combo',
      tag: '03 / CA + DM',
      color: INK.green,
      title: '矛负责跳，盾负责擦',
      text: '两个岛都到达，边缘干净；引擎和盾牌各自看自己的时钟。',
    },
  ];

  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px' }}>
      <SectionHead
        index="03"
        kicker="TOY / TWO ISLANDS + TWO CLOCKS"
        title="两件武器，两个时钟"
        sub="长矛决定往哪跳；盾牌决定画面干不干净。所有粒子参数为示意，不是论文实验。"
        start={4}
        size={54}
      />

      <div style={{ position: 'absolute', left: 120, top: 350 }}>
        <TwoIslandSheet
          width={700}
          height={610}
          label="SCHEMATIC / MODE SIMULATION"
          index="TOY / D-02"
          caption="ORANGE / STUDENT · GREEN / TARGET · RED / CFG ARTIFACTS · EACH MODE IS A SEPARATE DIDACTIC RUN, NOT A PAPER FIGURE"
        >
          <ParticleCloud points={pts} artifacts={artifacts} />
          <SpearShield spear={spear} shield={shield} scan={scan} />
          <text x={toyMap(TOY.A.x, TOY.A.y).x - 4} y={toyMap(TOY.A.x, TOY.A.y).y - 44} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
            A
          </text>
          <text x={toyMap(TOY.B.x, TOY.B.y).x - 4} y={toyMap(TOY.B.x, TOY.B.y).y - 44} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>
            B
          </text>
          {mode === 'ca' && caCollapse > 0.55 && (
            <text x={toyMap(TOY.A.x, TOY.A.y).x - 28} y={toyMap(TOY.A.x, TOY.A.y).y + 96} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>
              mode collapse
            </text>
          )}
        </TwoIslandSheet>
      </div>

      <div style={{ position: 'absolute', left: 884, top: 345, width: 900 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          {rows.map((r) => (
            <ModeChip key={r.key} label={r.tag} active={mode === r.key} color={r.color} />
          ))}
        </div>

        {rows.map((r) => {
          const active = mode === r.key;
          return (
            <div
              key={r.key}
              style={{
                opacity: active ? 1 : 0.28,
                transform: `translateX(${active ? 0 : -4}px)`,
                borderTop: `1px solid ${active ? r.color : INK.line}`,
                padding: '13px 0 13px',
                display: 'flex',
                gap: 22,
              }}
            >
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.09em', color: r.color, width: 110, flexShrink: 0 }}>
                {r.tag}
              </span>
              <div>
                <div style={{ fontFamily: INK_FONT.serif, fontSize: 24, fontWeight: 600, color: INK.ink, letterSpacing: '-0.02em' }}>
                  {r.title}
                </div>
                <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.muted, marginTop: 4 }}>
                  {r.text}
                </div>
              </div>
            </div>
          );
        })}

        <div style={{ marginTop: 22 }}>
          <QualityGauge value={quality} frame={f} start={at(start, 0.4)} width={840} />
        </div>

        <div style={{ marginTop: 30, display: 'flex', gap: 34 }}>
          <ClockStrip kind="engine" frame={f} start={at(start, 0.4)} width={402} active={mode !== 'dm'} compact />
          <ClockStrip kind="shield" frame={f} start={at(start, 6.0)} width={402} active={mode !== 'ca'} compact />
        </div>
        <div style={{ ...mono, marginTop: 7 }}>τ = 0 / NOISE → τ = 1 / CLEAN · PAPER CONVENTION</div>

        <div style={{ marginTop: 22, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.7, color: INK.muted }}>
          盾牌不是“没用”：它不决定跳多远，但没有它，长矛的伪影会盖住两个岛。
        </div>

        {mode === 'combo' && comboScan > 0.4 && (
          <Stamp start={468} color={INK.green} style={{ marginTop: 18 }}>
            CLEAN EDGES / BOTH ISLANDS
          </Stamp>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 04 RE-MOTIVATE                                                      */
/* ------------------------------------------------------------------ */

export const RemotivateScene: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const f = local + start;
  const q = progress(f, at(start, 4.3), at(start, 5.2));
  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px' }}>
      <SectionHead
        index="04"
        kicker="RE-MOTIVATE / THE ASYMMETRY"
        title="理论上不该出现的项"
        sub="理论匹配两个分布；代码只给教师加 CFG，假模型不加。这个不对称就是起点。"
        start={4}
        size={54}
      />

      <div style={{ position: 'absolute', left: 120, top: 330, width: 748, borderTop: `2px solid ${INK.blue}`, paddingTop: 14, opacity: progress(f, at(start, 0.5), at(start, 1.2)) }}>
        <div style={{ ...mono, color: INK.blue }}>THEORY / MATCH TWO DISTRIBUTIONS</div>
        <div style={{ marginTop: 16 }}>
          <InkFormula
            tex={String.raw`\nabla_\theta\mathcal{L}=\mathbb{E}\left[-\left(s^{\mathrm{real}}_{\mathrm{cond}}(x_\tau)-s^{\mathrm{fake}}_{\mathrm{cond}}(x_\tau)\right)\frac{\partial G_\theta(z_t)}{\partial\theta}\right]`}
            size={16.5}
            color={INK.blue}
            start={16}
          />
        </div>
        <div style={{ ...body, marginTop: 16, fontSize: 20 }}>
          用条件教师的分数，对比学生自己的假分数。
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 1030,
          top: 330,
          width: 770,
          borderTop: `2px solid ${INK.red}`,
          paddingTop: 14,
          opacity: progress(f, at(start, 2.2), at(start, 2.9)),
        }}
      >
        <div style={{ ...mono, color: INK.red }}>PRACTICE / WHAT THE CODE EVALUATES</div>
        <div style={{ marginTop: 16 }}>
          <InkFormula
            tex={String.raw`\nabla_\theta\mathcal{L}=\mathbb{E}\left[-\left(s^{\mathrm{real}}_{\mathrm{cfg}}(x_\tau)-s^{\mathrm{fake}}_{\mathrm{cond}}(x_\tau)\right)\frac{\partial G_\theta(z_t)}{\partial\theta}\right]`}
            size={16.5}
            color={INK.red}
            start={16}
          />
        </div>
        <div style={{ marginTop: 18 }}>
          <InkFormula
            tex={String.raw`s^{\mathrm{real}}_{\mathrm{cfg}}=s^{\mathrm{real}}_{\mathrm{uncond}}+\alpha\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{real}}_{\mathrm{uncond}}\right),\quad \alpha>1`}
            size={19}
            color={INK.ink}
            start={40}
          />
        </div>
        <div style={{ ...body, marginTop: 12, fontSize: 20 }}>
          教师跑两次：条件 + 无条件，再把差值放大。假模型没有 CFG。
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 892,
          top: 360,
          width: 100,
          textAlign: 'center',
          opacity: progress(f, at(start, 3.1), at(start, 3.7)),
        }}
      >
        <div
          style={{
            fontFamily: INK_FONT.display,
            fontStyle: 'italic',
            fontSize: 108,
            lineHeight: 1,
            color: INK.red,
            transform: `scale(${1 + 0.035 * Math.sin(local / 17)})`,
          }}
        >
          ?
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 560, width: 420, transform: `translateY(${Math.sin(local / 44) * 3}px)` }}>
        <ForceDiagram width={420} height={380} />
      </div>

      <div style={{ position: 'absolute', left: 600, top: 700, width: 660 }}>
        {[
          ['01', '教师侧：条件分 + 无条件分，做 CFG。'],
          ['02', '假模型侧：只看条件分，没有 CFG。'],
          ['03', '学生更新：于是多出一个 (α−1) 方向。'],
        ].map(([n, t], i) => (
          <div
            key={n}
            style={{
              display: 'flex',
              gap: 16,
              borderTop: `1px solid ${INK.line}`,
              padding: '11px 0',
              opacity: progress(f, at(start, 4.0 + i * 0.55), at(start, 4.6 + i * 0.55)),
            }}
          >
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>{n}</span>
            <span style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.5, color: INK.ink2 }}>{t}</span>
          </div>
        ))}
        <div style={{ marginTop: 14, fontFamily: INK_FONT.serif, fontSize: 22, color: INK.red, opacity: q }}>
          多出来的这一项，是噪声还是发动机？
        </div>
        <div
          style={{
            marginTop: 10,
            width: 430,
            height: 2,
            background: INK.red,
            transform: `scaleX(${progress(f, at(start, 8.0), at(start, 8.6))})`,
            transformOrigin: 'left center',
          }}
        />
        <div style={{ marginTop: 18, opacity: progress(f, at(start, 12.0), at(start, 12.6)) }}>
          <Stamp start={360} color={INK.red}>
            ASYMMETRY / TEACHER HAS CFG
          </Stamp>
        </div>
        <div style={{ ...mono, marginTop: 12, color: INK.red, opacity: progress(f, at(start, 15.5), at(start, 16.1)) }}>
          NEXT / ONE GRADIENT, TWO TERMS →
        </div>
      </div>

      <NamingNote frame={f} start={at(start, 6.6)} compact style={{ position: 'absolute', left: 1300, top: 706, width: 500 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 05 METHOD I                                                         */
/* ------------------------------------------------------------------ */

export const MethodOneScene: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const f = local + start;
  const eqC = String.raw`\nabla_\theta\mathcal{L}_{\mathrm{DMD}}=\mathbb{E}\left[-\left(\underbrace{\textcolor{#1F3BE0}{s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{fake}}_{\mathrm{cond}}}}_{\textcolor{#1F3BE0}{\Delta^{\mathrm{real-fake}}\;(\mathrm{DM})}}+(\alpha-1)\underbrace{\textcolor{#D8472B}{\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{real}}_{\mathrm{uncond}}\right)}}_{\textcolor{#D8472B}{\Delta^{\mathrm{real}}_{\mathrm{cfg}}\;(\mathrm{CA})}}\right)\frac{\partial G_\theta(z_t)}{\partial\theta}\right]`;
  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px' }}>
      <SectionHead
        index="05"
        kicker="METHOD I / DECOMPOSITION"
        title="一个梯度，两项工作"
        sub="从 CFG 的教师分数出发，代数上拆成分布匹配项与 CFG 增强项。"
        start={4}
        size={54}
      />

      <div style={{ position: 'absolute', left: 120, top: 324, width: 680, opacity: progress(f, at(start, 1.0), at(start, 1.6)) }}>
        <div style={{ ...mono, marginBottom: 10 }}>STEP 1 / THE PRACTICAL TEACHER SCORE</div>
        <InkFormula
          tex={String.raw`s^{\mathrm{real}}_{\mathrm{cfg}}=s^{\mathrm{real}}_{\mathrm{uncond}}+\alpha\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{real}}_{\mathrm{uncond}}\right)`}
          size={26}
          color={INK.red}
          start={30}
        />
        <div style={{ ...body, marginTop: 12, fontSize: 20 }}>
          把条件方向放大 α 倍；α &gt; 1，假模型没有这一步。
        </div>
      </div>

      <div style={{ position: 'absolute', left: 850, top: 324, width: 930, opacity: progress(f, at(start, 2.6), at(start, 3.2)) }}>
        <div style={{ ...mono, marginBottom: 10 }}>SUBSTITUTE / ONE ALGEBRA LINE</div>
        <InkFormula
          tex={String.raw`s^{\mathrm{real}}_{\mathrm{cfg}}-s^{\mathrm{fake}}_{\mathrm{cond}}=\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{fake}}_{\mathrm{cond}}\right)+\color{#D8472B}{(\alpha-1)}\left(s^{\mathrm{real}}_{\mathrm{cond}}-s^{\mathrm{real}}_{\mathrm{uncond}}\right)`}
          size={20}
          color={INK.ink}
          start={38}
        />
        <div style={{ ...body, marginTop: 12, fontSize: 20 }}>
          <span style={{ color: INK.red }}>α−1</span> 是油门；α=1 时这一项消失，退化回理论项。
        </div>
        <div style={{ display: 'flex', gap: 18, marginTop: 12, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.6, color: INK.muted }}>
          <span><span style={{ color: INK.blue }}>s_real_cond</span> 条件教师</span>
          <span><span style={{ color: INK.blue2 }}>s_real_uncond</span> 无条件教师</span>
          <span><span style={{ color: INK.orange }}>s_fake_cond</span> 假模型</span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 492, width: 1080, opacity: progress(f, at(start, 4.4), at(start, 5.0)) }}>
        <div style={{ ...mono, marginBottom: 8 }}>STEP 2 / THE DMD UPDATE, SPLIT INTO TWO TERMS (DDMD-5)</div>
        <InkFormula tex={eqC} size={24} color={INK.ink} start={150} />
      </div>

      <div style={{ position: 'absolute', left: 120, top: 690, width: 1010 }}>
        <div style={{ display: 'flex', gap: 18, opacity: progress(f, at(start, 7.4), at(start, 8.0)) }}>
          <span style={{ width: 5, height: 58, background: INK.blue, flexShrink: 0 }} />
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, letterSpacing: '0.1em', color: INK.blue }}>
              DM / DISTRIBUTION MATCHING / SHIELD
            </div>
            <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.ink2, marginTop: 4 }}>
              真实条件分 − 假分数：把分布拉正、压掉伪影。它不决定往哪个岛跳。
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 18, marginTop: 18, opacity: progress(f, at(start, 8.6), at(start, 9.2)) }}>
          <span style={{ width: 5, height: 58, background: INK.red, flexShrink: 0 }} />
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, letterSpacing: '0.1em', color: INK.red }}>
              CA / CFG AUGMENTATION / SPEAR
            </div>
            <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.ink2, marginTop: 4 }}>
              条件方向 − 无条件方向：把 CFG 的方向直接灌给学生。论文的实验里，少步转换主要靠它。
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 22, opacity: progress(f, at(start, 10.0), at(start, 10.6)) }}>
          <Stamp start={300} color={INK.ink2}>
            IDENTITY / NOT A NEW LOSS
          </Stamp>
          <span style={{ ...mono }}>NO NEW ESTIMATOR · NO NEW MODEL</span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1250, top: 600, width: 380, transform: `translateY(${Math.sin(local / 42) * 3}px)` }}>
        <ForceDiagram width={380} height={380} />
      </div>

      <div style={{ position: 'absolute', left: 120, top: 910, display: 'flex', gap: 46, width: 1080 }}>
        <div style={{ opacity: progress(f, at(start, 12.0), at(start, 12.6)) }}>
          <div style={{ ...mono, color: INK.red }}>CA / ENGINE</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted, marginTop: 2 }}>
            (α−1) is the throttle; it moves the student.
          </div>
        </div>
        <div style={{ opacity: progress(f, at(start, 15.0), at(start, 15.6)) }}>
          <div style={{ ...mono, color: INK.blue }}>DM / SHIELD</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted, marginTop: 2 }}>
            It filters the distribution; it does not choose the island.
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 850, top: 910, ...mono, color: INK.muted, opacity: progress(f, at(start, 18.0), at(start, 18.6)) }}>
        CHECK / α=1 RECOVERS THE THEORY TERM
      </div>

      <div style={{ position: 'absolute', left: 850, top: 950, ...mono, color: INK.red, opacity: progress(f, at(start, 22.0), at(start, 22.6)) }}>
        NEXT / WHERE DO THE TWO CLOCKS ENTER? →
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 06 METHOD II                                                        */
/* ------------------------------------------------------------------ */

export const MethodTwoScene: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const f = local + start;
  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px' }}>
      <SectionHead
        index="06"
        kicker="METHOD II / TWO SCHEDULES"
        title="引擎看未解决，盾牌看全局"
        sub="同一条训练循环。唯一的结构改动，是两项各自采样一个加噪时钟。"
        start={4}
        size={50}
      />

      <div style={{ position: 'absolute', left: 120, top: 324, width: 1120 }}>
        <div style={{ opacity: progress(f, at(start, 0.8), at(start, 1.4)) }}>
          <div style={{ ...mono, marginBottom: 5 }}>ENGINE TERM / RE-NOISED ON THE UNRESOLVED RANGE</div>
          <InkFormula tex={eqCA} size={20} color={INK.ink} start={24} />
        </div>
        <div style={{ marginTop: 14, opacity: progress(f, at(start, 1.8), at(start, 2.4)) }}>
          <div style={{ ...mono, marginBottom: 5 }}>SHIELD TERM / RE-NOISED OVER THE FULL RANGE</div>
          <InkFormula tex={eqDM} size={20} color={INK.ink} start={54} />
        </div>
        <div style={{ marginTop: 14, opacity: progress(f, at(start, 2.8), at(start, 3.4)) }}>
          <InkFormula tex={eqGradCompact} size={19} color={INK.ink} start={84} />
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 560, width: 700 }}>
        <ClockStrip kind="engine" frame={f} start={at(start, 3.4)} width={670} />
        <div style={{ height: 18 }} />
        <ClockStrip kind="shield" frame={f} start={at(start, 3.8)} width={670} />
        <div style={{ height: 18 }} />
        <ClockStrip kind="shared" frame={f} start={at(start, 4.6)} width={670} active={false} />
        <div style={{ ...mono, marginTop: 10, lineHeight: 1.6 }}>
          PAPER CONVENTION: τ=0 NOISE · τ=1 CLEAN. TWO DRAWS, ONE SAMPLE.
        </div>
        <div
          style={{
            marginTop: 16,
            borderLeft: `3px solid ${INK.red}`,
            paddingLeft: 12,
            fontFamily: INK_FONT.sans,
            fontSize: 16,
            lineHeight: 1.65,
            color: INK.ink2,
            opacity: progress(f, at(start, 11.0), at(start, 11.6)),
          }}
        >
          如果共用一个时钟：直觉上，引擎会在已经干净的区域浪费预算，盾牌也不再独享全局覆盖。
          <span style={{ color: INK.red }}> 论文的 Coupled-Shared 基线就是这一行。</span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 860,
          top: 560,
          width: 500,
          border: `1px solid ${INK.lineStrong}`,
          background: 'rgba(235,228,213,0.55)',
          opacity: progress(f, at(start, 3.2), at(start, 3.8)),
        }}
      >
        <div style={{ padding: '10px 14px', borderBottom: `1px solid ${INK.line}`, display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.ink }}>TRAINING LOOP</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>ONE STAGE</span>
        </div>
        <div style={{ padding: '12px 14px', fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 1.75, color: INK.ink2 }}>
          <div>01&nbsp; copy teacher → Gθ, s_fake; freeze teacher</div>
          <div>02&nbsp; sample step t; build z_t if needed</div>
          <div>03&nbsp; x = Gθ(z_t)</div>
          <div>04&nbsp; τ_CA ~ U(t,1); τ_DM ~ U(0,1)</div>
          <div>05&nbsp; re-noise x twice; scores detach</div>
          <div>06&nbsp; Δ_total = Δ_DM + Δ_CA</div>
          <div>07&nbsp; L_proxy = || x − sg(x + λΔ_total) ||²</div>
          <div>08&nbsp; update Gθ; update s_fake</div>
        </div>
        <div style={{ padding: '8px 14px 11px', borderTop: `1px solid ${INK.line}`, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.6, color: INK.muted }}>
          FROZEN: s_real &nbsp;·&nbsp; TRAINABLE: Gθ, s_fake
          <br />
          s_fake CAN TAKE MULTIPLE UPDATES PER G STEP
          <br />
          DATA: ONLINE x = Gθ(z_t); SDXL ADDS REAL DATA + GAN
          <br />
          DM ALT: MEAN–VAR KL OR GAN; STABILITY DIFFERS
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1390, top: 495, width: 400 }}>
        <ReNoiseDiagram width={400} height={430} frame={f} start={at(start, 3.4)} />
      </div>

      <div style={{ position: 'absolute', left: 450, top: 930 }}>
        <Stamp start={480} color={INK.green}>
          NO EXTRA STAGE
        </Stamp>
      </div>

      <div style={{ position: 'absolute', left: 1392, top: 942, ...mono, width: 400, lineHeight: 1.5 }}>
        SCHEMATIC · NOT A PAPER FIGURE · TEACHER SCORES ARE DETACHED
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 07 EVIDENCE                                                         */
/* ------------------------------------------------------------------ */

const SDXL_ROWS: { metric: string; dmd2: string; dec: string; better: 'up' | 'down' | 'worse' }[] = [
  { metric: 'FID ↓', dmd2: '18.95', dec: '17.80', better: 'down' },
  { metric: 'CLIP-S ↑', dmd2: '33.14', dec: '33.62', better: 'up' },
  { metric: 'ImageReward ↑', dmd2: '71.01', dec: '78.61', better: 'up' },
  { metric: 'HPS V2.1 ↑', dmd2: '30.64', dec: '30.34', better: 'worse' },
  { metric: 'HPS V3 ↑', dmd2: '9.64', dec: '9.79', better: 'up' },
];

const LUMINA_ROWS = [
  { tag: '①', name: 'Coupled-Shared (DMD baseline)', dpg: 83.9, hps: 30.61 },
  { tag: '②', name: 'Decoupled-Full', dpg: 83.77, hps: 30.69 },
  { tag: '③', name: 'Decoupled-Constrained', dpg: 85.64, hps: 31.71 },
  { tag: '④', name: 'Decoupled-Hybrid', dpg: 85.85, hps: 32.29 },
];

export const EvidenceScene: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const f = local + start;
  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px' }}>
      <div style={{ position: 'absolute', left: 120, top: 156, width: 1120 }}>
        <InkKicker index="07" start={4} color={INK.red}>
          EVIDENCE / SECOND DROP
        </InkKicker>
        <div style={{ fontFamily: INK_FONT.serif, fontWeight: 600, fontSize: 52, letterSpacing: '-0.035em', marginTop: 18, color: INK.ink }}>
          四项更好，一项更差
        </div>
        <div style={{ ...mono, marginTop: 8 }}>SDXL · 4 NFE · 10K COCO2014-VAL PROMPTS · PAPER-REPORTED</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 18 }}>
          <div style={{ fontFamily: INK_FONT.display, fontSize: 54, color: INK.muted }}>18.95</div>
          <div style={{ fontFamily: INK_FONT.display, fontSize: 40, color: INK.muted, paddingBottom: 6 }}>→</div>
          <div style={{ fontFamily: INK_FONT.display, fontSize: 72, color: INK.red, lineHeight: 1 }}>17.80</div>
          <div style={{ ...mono, color: INK.ink2, lineHeight: 1.5 }}>
            FID ↓
            <br />
            <span style={{ color: INK.muted }}>DMD2 2024 → Decoupled</span>
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 404, width: 1120 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '310px 1fr 1fr',
            borderTop: `2px solid ${INK.ink}`,
            borderBottom: `1px solid ${INK.ink}`,
            fontFamily: INK_FONT.mono,
            fontSize: 16,
            letterSpacing: '0.06em',
            color: INK.muted,
          }}
        >
          <div style={{ padding: '9px 0' }}>METRIC</div>
          <div style={{ padding: '9px 0' }}>DMD2 · 2024 RECIPE (COMPARATOR)</div>
          <div style={{ padding: '9px 0', color: INK.red }}>DECOUPLED · THIS PAPER</div>
        </div>
        {SDXL_ROWS.map((r, i) => {
          const p = progress(f, at(start, 0.4 + i * 0.42), at(start, 0.8 + i * 0.42));
          const worse = r.better === 'worse';
          const negP = progress(f, at(start, 12.0), at(start, 12.6));
          return (
            <div
              key={r.metric}
              style={{
                display: 'grid',
                gridTemplateColumns: '310px 1fr 1fr',
                alignItems: 'baseline',
                borderBottom: `1px solid ${INK.line}`,
                background: worse ? 'rgba(216,71,43,0.06)' : 'transparent',
                boxShadow: worse ? `inset 4px 0 0 rgba(216,71,43,${negP})` : 'none',
                opacity: p,
                transform: `translateY(${mix(7, 0, p)}px)`,
              }}
            >
              <div style={{ padding: '10px 0', fontFamily: INK_FONT.sans, fontSize: 20, color: worse ? INK.red : INK.ink2 }}>
                {r.metric}
              </div>
              <div style={{ padding: '10px 0', fontFamily: INK_FONT.mono, fontSize: 20, color: INK.muted }}>{r.dmd2}</div>
              <div style={{ padding: '10px 0', fontFamily: INK_FONT.mono, fontSize: 20, color: worse ? INK.red : INK.ink }}>
                {r.dec}
                {r.better === 'up' ? ' ↑' : ' ↓'}
                {worse && <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, marginLeft: 8 }}>below DMD2</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: 'absolute', left: 120, top: 690, width: 1120, opacity: progress(f, at(start, 3.6), at(start, 4.2)) }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: `1px solid ${INK.ink}`, paddingTop: 10 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.ink }}>
            LUMINA-IMAGE-2.0 / 4-STEP / SCHEDULE ABLATION · DPG OVERALL ↑
          </div>
          <div style={{ ...mono }}>HPS V2.1 IN PARENTHESES</div>
        </div>
        {LUMINA_ROWS.map((r, i) => {
          const p = progress(f, at(start, 3.8 + i * 0.32), at(start, 4.2 + i * 0.32));
          const w = Math.max(0.02, (r.dpg - 82) / 4.6);
          const hot = r.tag === '④';
          return (
            <div key={r.tag} style={{ display: 'flex', alignItems: 'center', gap: 14, height: 42, opacity: p }}>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: hot ? INK.red : INK.muted, width: 14 }}>{r.tag}</span>
              <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: hot ? INK.ink : INK.muted, width: 270 }}>{r.name}</span>
              <div style={{ position: 'relative', width: 560, height: 7, background: 'rgba(24,24,18,0.08)' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${w * 100 * p}%`, background: hot ? INK.red : INK.blue, opacity: hot ? 0.9 : 0.55 }} />
              </div>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: hot ? INK.red : INK.ink2, width: 55 }}>{r.dpg.toFixed(2)}</span>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted, width: 45 }}>({r.hps.toFixed(2)})</span>
            </div>
          );
        })}
        <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.ink2, marginTop: 4 }}>
          ② 与 ① 基本持平：<span style={{ color: INK.red }}>只是“解耦”不够</span>；收益来自限制引擎、同时让盾牌保持全局（④）。
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1300, top: 170, width: 500 }}>
        <div style={{ borderTop: `2px solid ${INK.red}`, paddingTop: 8, opacity: progress(f, at(start, 0.2), at(start, 0.8)) }}>
          <div style={{ ...mono, color: INK.red }}>COLUMN 1 IS A DIFFERENT PAPER</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.ink2, marginTop: 4 }}>
            DMD2 = Tianwei Yin et al. · 2024 · arXiv:2405.14867 · NeurIPS 2024.
            这里的 DMD2 数字只作为对照，不是本论文的结果。
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${INK.line}`, paddingTop: 10, marginTop: 18, opacity: progress(f, at(start, 4.0), at(start, 4.6)) }}>
          <div style={{ ...mono }}>SETTING / INHERITED RECIPE</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.ink2, marginTop: 4 }}>
            Decoupled 沿用 DMD2 的训练配置，<span style={{ color: INK.red }}>包括它的 GAN loss 与真实数据</span>；
            只改 re-noising schedule。所以收益不能全部归给这篇论文。
          </div>
        </div>

        <div style={{ marginTop: 14, opacity: progress(f, at(start, 6.0), at(start, 6.6)) }}>
          <Stamp start={180} color={INK.red}>
            GAIN NOT SOLELY THIS PAPER
          </Stamp>
        </div>

        <div style={{ borderTop: `1px solid ${INK.line}`, paddingTop: 10, marginTop: 20, opacity: progress(f, at(start, 8.0), at(start, 8.6)) }}>
          <div style={{ ...mono, color: INK.green }}>Z-IMAGE / DEPLOYMENT SIGNAL</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.ink2, marginTop: 4 }}>
            论文称 Decoupled-DMD 被 Z-Image 采用，用于 8-step 模型。
            这是采用信号，<span style={{ color: INK.green }}>不是受控 benchmark</span>；也没有独立训练代码。
          </div>
          <div style={{ ...mono, color: INK.green, marginTop: 5, opacity: progress(f, at(start, 15.5), at(start, 16.1)) }}>
            NO STANDALONE TRAINING RELEASE
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${INK.line}`, paddingTop: 10, marginTop: 18, opacity: progress(f, at(start, 10.0), at(start, 10.6)) }}>
          <div style={{ ...mono, color: INK.red }}>LIMITS ON THE CLAIM</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.ink2, marginTop: 4 }}>
            HPS V2.1 低于 DMD2；用户研究只有 15 名标注者。两处都是论文自己报告的。
          </div>
          <div style={{ ...mono, marginTop: 5, color: INK.red, opacity: progress(f, at(start, 12.5), at(start, 13.0)) }}>
            15 ANNOTATORS / SMALL n
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 930,
          ...mono,
          opacity: progress(f, at(start, 19.0), at(start, 19.6)),
        }}
      >
        ALL VALUES PAPER-REPORTED · NOT INDEPENDENTLY REPRODUCED · HPS V2.1 IS THE NEGATIVE RESULT
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 08 SYNTHESIS                                                        */
/* ------------------------------------------------------------------ */

export const SynthesisScene: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const f = local + start;
  const travel = progress(f, at(start, 2.2), at(start, 4.6));
  const path: Pt[] = [];
  for (let i = 0; i <= 34; i++) {
    const u = (i / 34) * travel;
    const x = mix(-1.35, TOY.B.x, u);
    const y = mix(-0.55, TOY.B.y, u) - Math.sin(u * Math.PI) * 0.95;
    path.push({ x, y });
  }
  const tip = path[path.length - 1];
  const segments = [0, 1, 2, 3];
  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px' }}>
      <SectionHead
        index="08"
        kicker="SYNTHESIS / WHAT CHANGED"
        title="CFG 是引擎，DM 是盾牌"
        sub="这篇论文改变的是因果理解：少步转换主要靠 CFG 增强；分布匹配负责不崩。"
        start={4}
        size={52}
      />

      <div style={{ position: 'absolute', left: 120, top: 318, width: 620, transform: `translateY(${Math.sin(local / 46) * 2}px)` }}>
        <TwoIslandSheet
          width={620}
          height={600}
          label="SCHEMATIC / CLEAN END STATE"
          index="SYNTHESIS"
          caption="SCHEMATIC / ILLUSTRATIVE · BOTH ISLANDS, CLEAN EDGES · NOT A PAPER FIGURE"
        >
          <StudentCloud points={STUDENT_TARGET} opacity={0.82} />
          {path.length > 1 && (
            <polyline
              points={path.map((p) => `${toyMap(p.x, p.y).x},${toyMap(p.x, p.y).y}`).join(' ')}
              fill="none"
              stroke={INK.blue}
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
          )}
          <Probe x={tip.x} y={tip.y} label="P" />
        </TwoIslandSheet>
      </div>

      <div style={{ position: 'absolute', left: 790, top: 318, width: 1010 }}>
        {[
          ['01', 'CA 不是实现细节。', '它把 CFG 的条件方向直接灌给学生；论文的实验里，少步转换主要靠它。'],
          ['02', 'DM 不是主驱动。', '它对比学生与教师的分数，压掉伪影、稳住训练；但不决定往哪个岛跳。'],
          ['03', '两个时钟必须分开。', '引擎只看当前步之后未解决的范围；盾牌覆盖整个噪声范围。'],
        ].map(([n, head, text], i) => {
          const p = progress(f, at(start, 1.2 + i * 1.1), at(start, 1.8 + i * 1.1));
          return (
            <div
              key={n}
              style={{
                display: 'grid',
                gridTemplateColumns: '38px 1fr',
                gap: 14,
                borderTop: `1px solid ${INK.line}`,
                padding: '13px 0',
                opacity: p,
                transform: `translateX(${mix(8, 0, p)}px)`,
              }}
            >
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.red }}>{n}</span>
              <div>
                <div style={{ fontFamily: INK_FONT.serif, fontSize: 24, fontWeight: 600, color: INK.ink }}>{head}</div>
                <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.muted, marginTop: 3 }}>{text}</div>
              </div>
            </div>
          );
        })}

        <div style={{ marginTop: 18, display: 'flex', gap: 26, opacity: progress(f, at(start, 4.8), at(start, 5.4)) }}>
          <ClockStrip kind="engine" frame={f} start={at(start, 4.8)} width={470} compact />
          <ClockStrip kind="shield" frame={f} start={at(start, 5.0)} width={470} compact />
        </div>
        <div style={{ ...mono, marginTop: 6, opacity: progress(f, at(start, 5.2), at(start, 5.8)) }}>
          τ = 0 / NOISE → τ = 1 / CLEAN · ENGINE τ_CA &gt; t · SHIELD τ_DM ∈ [0, 1]
        </div>

        <div
          style={{
            marginTop: 24,
            borderLeft: `3px solid ${INK.red}`,
            paddingLeft: 14,
            opacity: progress(f, at(start, 6.0), at(start, 6.6)),
          }}
        >
          <div style={{ ...mono, color: INK.red }}>OPEN / STILL UNANSWERED</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2, marginTop: 4 }}>
            为什么 CA 能转换：论文只给假设，没有证明。4 步之外的容量、视频、独立训练代码，也都没有解决。
          </div>
        </div>

        <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 20, opacity: progress(f, at(start, 7.2), at(start, 7.8)) }}>
          <div>
            <div style={{ ...mono, color: INK.muted }}>NEXT / D-03</div>
            <div style={{ fontFamily: INK_FONT.serif, fontSize: 26, fontWeight: 600, color: INK.ink, marginTop: 2 }}>
              把时间去分段
            </div>
          </div>
          <div style={{ display: 'flex', width: 300, height: 34, border: `1px solid ${INK.lineStrong}` }}>
            {segments.map((s) => (
              <div
                key={s}
                style={{
                  flex: 1,
                  borderRight: s < 3 ? `1px solid ${INK.line}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: INK_FONT.mono,
                  fontSize: 14,
                  color: s === 0 ? INK.blue : s === 3 ? INK.green : INK.muted,
                  background: s === 0 ? 'rgba(31,59,224,0.05)' : s === 3 ? 'rgba(46,107,86,0.06)' : 'transparent',
                  opacity: progress(f, at(start, 8.0 + s * 0.65), at(start, 8.4 + s * 0.65)),
                }}
              >
                {s + 1}/4
              </div>
            ))}
          </div>
          <Stamp start={360} color={INK.red}>
            D-03 / SEGMENTED TIME
          </Stamp>
        </div>

        <div style={{ ...mono, marginTop: 60, opacity: progress(f, at(start, 14.0), at(start, 14.6)) }}>
          END OF D-02 · CITATION NEXT
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 09 END CARD                                                         */
/* ------------------------------------------------------------------ */

export const EndCard: React.FC<{ start: number }> = ({ start }) => {
  const local = useCurrentFrame();
  const p = progress(local, 6, 26);
  return (
    <AbsoluteFill style={{ padding: '150px 120px 86px', opacity: 0.18 + 0.82 * p }}>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1030 }}>
        <div style={{ ...mono, color: INK.red }}>CITATION / D-02 / DISTILLATION NOTES</div>
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 27, lineHeight: 1.3, color: INK.ink, marginTop: 12 }}>
          Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield
        </div>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 1.75, color: INK.ink2, marginTop: 14 }}>
          Dongyang Liu, Peng Gao, David Liu, Ruoyi Du, Zhen Li, Qilong Wu, Xin Jin, Sihan Cao, Shifeng Zhang, Hongsheng Li, Steven Hoi
        </div>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 1.8, color: INK.ink2, marginTop: 10 }}>
          ICLR 2026 Poster · arXiv:2511.22677
          <br />
          arxiv.org/abs/2511.22677 · openreview.net/forum?id=jBztvOiCKE
          <br />
          github.com/Tongyi-MAI/Z-Image
        </div>
        <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.muted, marginTop: 8 }}>
          Z-Image is an adoption/inference release; no standalone Decoupled-DMD training code.
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 468, width: 1030 }}>
        <InkRule color={INK.lineStrong} />
        <div style={{ marginTop: 18, fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 52, lineHeight: 1.1, color: INK.ink }}>
          CA is the engine.
          <br />
          DM is the shield.
        </div>
        <div style={{ ...mono, marginTop: 12 }}>THE ONE-SENTENCE VERSION / OUR READING OF THE PAPER'S TITLE METAPHOR</div>
      </div>

      <div style={{ position: 'absolute', left: 1230, top: 150, width: 570 }}>
        <NamingNote frame={local} start={10} compact />
        <div style={{ marginTop: 18, borderTop: `1px solid ${INK.line}`, paddingTop: 10 }}>
          <div style={{ ...mono, color: INK.ink2 }}>DMD2 / FOR DISAMBIGUATION ONLY</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.muted, marginTop: 4 }}>
            “Improved Distribution Matching Distillation for Fast Image Synthesis”
            <br />
            Tianwei Yin et al. · NeurIPS 2024 · arXiv:2405.14867
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <Stamp start={14} color={INK.red}>
            NOT DMD2
          </Stamp>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 900, width: 1250, borderTop: `1px solid ${INK.line}`, paddingTop: 10 }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.7, color: INK.muted }}>
          Schematic diagrams; not paper figures. Toy dynamics and particle parameters are illustrative, not paper experiments.
          <br />
          D-02 · DECOUPLED DMD · 2′30″ · 4500 FRAMES
        </div>
      </div>
    </AbsoluteFill>
  );
};
