import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import {
  Chip,
  InkFormula,
  InkKicker,
  InkRule,
  Marker,
  SectionHead,
  Stamp,
  ToyFrame,
} from '../../../../video-kit/ink/kit';
import { CleanlinessRibbon } from '../../../../video-kit/ink/toy';
import { mix, progress } from '../../../../anim';
import {
  FrameSequence,
  ModeMap,
  ProjectionGeometry,
  RestoredToySheet,
  ScoreCompass,
} from './visuals';

const BODY: React.CSSProperties = {
  fontFamily: INK_FONT.sans,
  color: INK.ink2,
  fontSize: 22,
  lineHeight: 1.72,
};

const MONO: React.CSSProperties = {
  fontFamily: INK_FONT.mono,
  fontSize: 14,
  letterSpacing: '0.1em',
  color: INK.muted,
};

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ overflow: 'hidden' }}>{children}</AbsoluteFill>
);

const redRule: React.CSSProperties = { height: 2, background: INK.red, border: 'none' };

/* ------------------------------------------------------------------ */
/* 01 — COLD OPEN                                                      */
/* ------------------------------------------------------------------ */

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = progress(frame, 0, 18);
  const subIn = progress(frame, 22, 60);
  const noteIn = progress(frame, 66, 100);
  const errorIn = progress(frame, 128, 174);
  const verdictIn = progress(frame, 222, 258);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 145, opacity: 0.35 + enter * 0.65 }}>
        <InkKicker index="01" color={INK.red}>COLD OPEN / VIDEO DRIFT</InkKicker>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 190,
          width: 1120,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 76,
          lineHeight: 1.04,
          letterSpacing: '-0.045em',
          color: INK.ink,
          opacity: 0.24 + enter * 0.76,
          transform: `translateY(${mix(14, 0, enter)}px)`,
        }}
      >
        训练越久，
        <br />
        <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontWeight: 400, color: INK.red }}>
          颜色越艳。
        </span>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 360, width: 840, ...BODY, opacity: subIn }}>
        同一提示词、同一学生，只把 DMD 训练往前推。高饱和和高频噪点不是随机纹理；它们朝着评论家
        给错的方向反复累积。
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 495,
          width: 1356,
          opacity: 0.16 + enter * 0.84,
          transform: `translateY(${mix(16, 0, enter)}px)`,
        }}
      >
        <FrameSequence width={1356} height={322} stabilize={0} frame={frame} />
      </div>

      <div style={{ position: 'absolute', left: 1534, top: 478, width: 264, opacity: noteIn }}>
        <div style={{ ...MONO, color: INK.red, letterSpacing: '0.13em' }}>CRITIC LAGS THE TEACHER</div>
        <div
          style={{
            marginTop: 11,
            position: 'relative',
            height: 208,
            borderTop: `1px solid ${INK.line}`,
          }}
        >
          <ScoreCompass width={264} height={204} split={errorIn} />
        </div>
        <div style={{ marginTop: 9, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.muted }}>
          在线评论家不是真值。它还在追教师；误差在同一个查询上留下方向。
        </div>
        <div style={{ marginTop: 12, ...MONO, color: INK.red }}>SCHEMATIC / NOT MODEL OUTPUT</div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 886, display: 'flex', alignItems: 'flex-end', gap: 28 }}>
        <div
          style={{
            fontFamily: INK_FONT.serif,
            fontSize: 44,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            color: INK.ink,
            opacity: verdictIn,
          }}
        >
          不是容量不够。
          <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.red }}> 是方向错了。</span>
        </div>
        <div style={{ width: 110 + 300 * errorIn, height: 1, background: INK.red, marginBottom: 17, opacity: 0.7 }} />
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 02 — TITLE                                                          */
/* ------------------------------------------------------------------ */

export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const markIn = progress(frame, 0, 12);
  const thesisIn = progress(frame, 36, 72);
  const questionIn = progress(frame, 62, 95);
  const statusIn = progress(frame, 18, 40);
  const rIn = progress(frame, 30, 76);
  const dIn = progress(frame, 52, 96);
  const splitIn = progress(frame, 92, 145);
  const removeIn = progress(frame, 146, 195);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 145 }}>
        <InkKicker index="02" color={INK.red}>TITLE / ONE-LINE UPDATE FILTER</InkKicker>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 182, width: 1010 }}>
        <div
          style={{
            fontFamily: INK_FONT.display,
            fontStyle: 'italic',
            fontSize: 154,
            lineHeight: 0.76,
            letterSpacing: '-0.035em',
            color: INK.ink,
            transform: `scale(${mix(1.035, 1, markIn)})`,
            transformOrigin: 'left bottom',
          }}
        >
          PDMD
        </div>
        <div
          style={{
            marginTop: 23,
            fontFamily: INK_FONT.sans,
            fontWeight: 500,
            fontSize: 26,
            lineHeight: 1.4,
            letterSpacing: '-0.015em',
            color: INK.ink,
          }}
        >
          Projected Distribution Matching Distillation
          <br />
          <span style={{ color: INK.muted }}>for Video Diffusion Models</span>
        </div>
        <div
          style={{
            marginTop: 31,
            fontFamily: INK_FONT.serif,
            fontWeight: 600,
            fontSize: 94,
            lineHeight: 1.08,
            letterSpacing: '-0.05em',
            color: INK.ink,
          }}
        >
          把错误方向
          <br />
          <span style={{ color: INK.red }}>投影掉。</span>
        </div>
        <div style={{ width: 650, marginTop: 24, ...redRule, opacity: 0.8 }} />
        <div style={{ width: 880, marginTop: 20, ...BODY, fontSize: 24, opacity: thesisIn }}>
          评论家会错。用 DMD 已经算出的端点残差，把更新里平行于错误的分量去掉；不新增损失、网络、数据或阶段。
        </div>
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            opacity: questionIn,
          }}
        >
          <span style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.muted }}>这一集回答</span>
          <span style={{ width: 40, height: 1, background: INK.blue }} />
          <span style={{ fontFamily: INK_FONT.serif, fontSize: 31, fontWeight: 600, color: INK.ink }}>
            <Marker>去掉哪个方向？</Marker>
          </span>
        </div>
        <div
          style={{
            marginTop: 32,
            display: 'inline-block',
            border: `1.5px solid ${INK.red}`,
            color: INK.red,
            padding: '10px 14px 9px',
            fontFamily: INK_FONT.mono,
            fontSize: 16,
            lineHeight: 1.6,
            letterSpacing: '0.1em',
            opacity: statusIn,
            transform: `rotate(-0.5deg) scale(${mix(1.03, 1, statusIn)})`,
          }}
        >
          ICLR 2027 SUBMISSION · UNDER REVIEW · NOT ACCEPTED
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1190, top: 176, width: 610 }}>
        <ToyFrame
          label="TOY QUERY / PROJECTION"
          index="FIG. T-01"
          style={{ width: 610, height: 540 }}
          caption="S / student endpoint · C / critic endpoint · SCHEMATIC, ANGLE EXAGGERATED"
        >
          <ProjectionGeometry
            width={610}
            height={520}
            residual={rIn}
            update={dIn}
            split={splitIn}
            remove={removeIn}
          />
        </ToyFrame>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
          <span style={{ ...MONO }}>ONE NOISY QUERY q</span>
          <span style={{ ...MONO, color: INK.red }}>REMOVE ∥ r · KEEP ⊥ r</span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 121, bottom: 86, display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 24, color: INK.muted }}>D-04</span>
        <span style={{ width: 56, height: 1, background: INK.line }} />
        <span style={{ ...MONO }}>ARXIV:2609.35768 · 4 NFE · NOT 1-STEP</span>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 03 — TOY                                                            */
/* ------------------------------------------------------------------ */

export const ToyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const headline = progress(frame, 0, 18);
  const residual = progress(frame, 55, 120);
  const update = progress(frame, 105, 165);
  const split = progress(frame, 150, 225);
  const remove = progress(frame, 235, 302);
  const stabilize = progress(frame, 270, 380);
  const recovery = progress(frame, 355, 480);
  const noteIn = progress(frame, 335, 390);
  const capIn = progress(frame, 30, 74);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 145 }}>
        <InkKicker index="03" color={INK.red}>TOY / ONE QUERY, TWO MODES</InkKicker>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 188,
          width: 1240,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 53,
          lineHeight: 1.15,
          letterSpacing: '-0.035em',
          color: INK.ink,
          opacity: 0.45 + headline * 0.55,
        }}
      >
        评论家站偏了，<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.red }}>学生就跟着偏。</span>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 268, width: 910, ...BODY, fontSize: 20, lineHeight: 1.55, opacity: capIn }}>
        还是同一张纸。左边是一个查询上的端点差；右上用同一组检查点看更新前后；右下是两种动力学。
      </div>

      <div style={{ position: 'absolute', left: 120, top: 330 }}>
        <RestoredToySheet
          width={560}
          height={560}
          recovery={recovery}
          residual={residual}
          update={update}
          split={split}
          remove={remove}
          frame={frame}
          caption="ORANGE / STUDENT · RED / CRITIC GAP · GREEN / KEEP · SCHEMATIC, NOT A PAPER FIGURE"
        />
      </div>

      <div style={{ position: 'absolute', left: 734, top: 320, width: 1066 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span style={{ ...MONO, color: INK.red }}>SAME CHECKPOINTS / PROJECTION OFF → ON</span>
          <span style={{ ...MONO }}>TRAIN STEP INDEX →</span>
        </div>
        <FrameSequence width={1066} height={150} stabilize={stabilize} frame={frame} compact />
        <div
          style={{
            marginTop: 18,
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            opacity: progress(frame, 60, 100),
          }}
        >
          <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 42, lineHeight: 0.9, color: INK.red }}>r</span>
          <span style={{ width: 1, height: 34, background: INK.line }} />
          <span style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink2 }}>
            评论家端点 <span style={{ color: INK.red }}>−</span> 学生端点：这是评论家在这一查上多出来的落点。
          </span>
        </div>
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 0, opacity: progress(frame, 190, 235) }}>
          <span style={{ ...MONO, width: 180 }}>SPLIT THE UPDATE d</span>
          <div style={{ height: 30, width: 120, background: 'rgba(216,71,43,0.72)', display: 'flex', alignItems: 'center', paddingLeft: 9 }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.paper }}>∥ r / REMOVE</span>
          </div>
          <div style={{ height: 30, flex: 1, background: 'rgba(46,107,86,0.76)', display: 'flex', alignItems: 'center', paddingLeft: 10 }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.paper }}>⊥ r / KEEP THE USEFUL DIRECTION</span>
          </div>
          <span style={{ ...MONO, marginLeft: 12, color: INK.muted }}>WIDTHS SCHEMATIC</span>
        </div>
        <div style={{ display: 'flex', gap: 22, marginTop: 22 }}>
          <ModeMap
            mode="dmd"
            width={508}
            height={145}
            title="DMD"
            count="14 / 20 seeds"
            note="在论文的 2-D 滞后评论家测试里，常锁在一个岛；训练继续，也不回来。"
          />
          <ModeMap
            mode="pdmd"
            recovery={recovery}
            width={508}
            height={145}
            title="PDMD"
            count="3 / 20 seeds"
            note="也可能先塌，但质量被送回去；最后两个岛都有橙色学生粒子。"
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
          <span style={{ ...MONO }}>PAPER 2-D / 20 SEEDS / STUDENT LR 2e-3</span>
          <span style={{ ...MONO, color: INK.green }}>TOY PARAMETERS ARE OURS / COUNTS ARE PAPER-REPORTED</span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 913, opacity: noteIn }}>
        <CleanlinessRibbon width={520} progress={0.18 + 0.72 * stabilizationForRibbon(frame)} tLabel="t ↓" />
      </div>
      <div style={{ position: 'absolute', left: 720, top: 919, width: 1070, ...BODY, fontSize: 16, lineHeight: 1.55, opacity: noteIn }}>
        先塌、再回来：恢复不是靠更多教师步数，而是把误差方向从每次更新里减掉。探针 P、两个岛、颜色语义都不变。
      </div>
    </Page>
  );
};

const stabilizationForRibbon = (frame: number) => progress(frame, 300, 470);

/* ------------------------------------------------------------------ */
/* 04 — RE-MOTIVATE                                                    */
/* ------------------------------------------------------------------ */

export const MotivationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const eqIn = progress(frame, 0, 20);
  const criticIn = progress(frame, 35, 78);
  const barsIn = progress(frame, 60, 140);
  const videoIn = progress(frame, 100, 150);
  const branchIn = progress(frame, 315, 365);
  const verdictIn = progress(frame, 400, 442);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 145 }}>
        <InkKicker index="04" color={INK.red}>RE-MOTIVATE / ERROR ACCUMULATION</InkKicker>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 186,
          width: 1450,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1.14,
          letterSpacing: '-0.04em',
          color: INK.ink,
        }}
      >
        错误不是一次性的。
        <br />
        <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.red }}>它会被反复加进去。</span>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 316, width: 1450, ...BODY, fontSize: 20, lineHeight: 1.55 }}>
        DMD 每个训练步都问同一个问题：在线评论家与冻结教师的分数差，指向哪里？如果评论家落后，
        这个差就带上一块固定偏向。
      </div>

      <div style={{ position: 'absolute', left: 120, top: 398, width: 660, opacity: eqIn }}>
        <div style={{ ...MONO, color: INK.blue }}>THE EXISTING DIRECTION</div>
        <InkFormula
          tex={'d(x_t,t,c)=s_{\\mathrm{critic}}(x_t,t,c)-s_{\\mathrm{teacher}}(x_t,t,c)'}
          label="DMD UPDATE SIGNAL / UP TO TIMESTEP WEIGHTS"
          size={27}
          color={INK.ink}
          start={0}
          caption="问题不在教师；教师冻结。问题在还在追的评论家。"
          style={{ marginTop: 10 }}
        />
        <div style={{ marginTop: 8, display: 'flex', gap: 9, flexWrap: 'wrap' }}>
          <Chip active color={INK.red}>CRITIC ERROR ENTERS d</Chip>
          <Chip>NO TRUE ENDPOINT</Chip>
          <Chip>ONLINE, IMPERFECT</Chip>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 122, top: 620, width: 655, opacity: criticIn }}>
        <div style={{ position: 'relative', height: 158, borderTop: `1px solid ${INK.line}` }}>
          <ScoreCompass width={398} height={172} split={criticIn} />
          <div style={{ position: 'absolute', left: 422, top: 22, width: 208, ...BODY, fontSize: 16, lineHeight: 1.55 }}>
            同一次查询，两个分数方向。蓝色是教师，朱红是滞后评论家。
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 820, top: 396, width: 500, opacity: barsIn }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div style={{ ...MONO, color: INK.red }}>WHAT REPEATS IN THE UPDATE</div>
          <div style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 22, color: INK.muted }}>same sign</div>
        </div>
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 13 }}>
          {[0.055, 0.11, 0.18, 0.27, 0.38].map((w, i) => {
            const p = progress(frame, 80 + i * 24, 108 + i * 24);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ ...MONO, width: 66 }}>STEP {String(i + 1).padStart(2, '0')}</span>
                <div style={{ position: 'relative', width: 320, height: 16, background: 'rgba(24,24,18,0.07)' }}>
                  <div style={{ position: 'absolute', inset: 0, width: '100%', background: 'rgba(24,24,18,0.16)' }} />
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 0,
                      bottom: 0,
                      width: `${w * 100 * p}%`,
                      background: INK.red,
                      opacity: 0.68,
                    }}
                  />
                </div>
                <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>{i === 4 ? 'artifacts' : '+ error'}</span>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 15, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>
          视频里，同一偏向会进入整段潜变量；重复更新把症状推成过饱和与高频噪点。
          <span style={{ color: INK.red }}> conceptual schematic</span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1370, top: 396, width: 430, opacity: videoIn }}>
        <div style={{ ...MONO, color: INK.red }}>THE VIDEO-ONLY FAILURE MODE</div>
        <FrameSequence width={430} height={102} stabilize={0} frame={frame} compact />
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            ['01', '评论家落后', '它与学生一起在线训练，不是标准答案。'],
            ['02', '一次更新覆盖整段', '同一偏向在帧与帧之间重复。'],
            ['03', '学生反复放大', '颜色、纹理与运动一起变坏。'],
          ].map(([n, t, s]) => (
            <div key={n} style={{ display: 'flex', gap: 11, borderTop: `1px solid ${INK.line}`, paddingTop: 8 }}>
              <span style={{ ...MONO, color: INK.red, width: 20 }}>{n}</span>
              <div>
                <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>{t}</div>
                <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.5, color: INK.muted, marginTop: 2 }}>{s}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 806, width: 1680, opacity: branchIn }}>
        <div style={{ display: 'flex', gap: 52 }}>
          <div style={{ width: 650, borderTop: `1px solid ${INK.lineStrong}`, paddingTop: 13 }}>
            <div style={{ ...MONO, color: INK.muted }}>PRIOR ENGINEERING / DMD2-STYLE RESPONSE</div>
            <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 22, color: INK.ink2 }}>
              把评论家练得更勤，再加一个 GAN 目标。代价是更多计算与一个额外目标。
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 11 }}>
              <Chip>MORE CRITIC UPDATES</Chip>
              <Chip>EXTRA OBJECTIVE</Chip>
            </div>
          </div>
          <div style={{ width: 940, borderTop: `2px solid ${INK.red}`, paddingTop: 12 }}>
            <div style={{ ...MONO, color: INK.red }}>THIS PAPER / PDMD</div>
            <div style={{ marginTop: 7, fontFamily: INK_FONT.serif, fontSize: 24, lineHeight: 1.3, color: INK.ink }}>
              不改损失，不加网络；用 DMD 已经算出的两个端点，减掉一个方向。
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <Chip active color={INK.red}>NO EXTRA FORWARD</Chip>
              <Chip active color={INK.red}>NO NEW STAGE</Chip>
              <Chip active>ONE-LINE CHANGE</Chip>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 820,
          top: 742,
          width: 500,
          fontFamily: INK_FONT.serif,
          fontSize: 30,
          fontWeight: 600,
          lineHeight: 1.18,
          letterSpacing: '-0.03em',
          color: INK.ink,
          opacity: verdictIn,
        }}
      >
        不改步长，<span style={{ color: INK.red }}>改方向。</span>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 05 — METHOD I                                                       */
/* ------------------------------------------------------------------ */

export const MethodOneScene: React.FC = () => {
  const frame = useCurrentFrame();
  const residual = progress(frame, 145, 230);
  const update = progress(frame, 220, 305);
  const split = progress(frame, 365, 455);
  const remove = progress(frame, 535, 620);
  const estimatorIn = progress(frame, 640, 700);
  const caveatIn = progress(frame, 715, 770);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 145 }}>
        <InkKicker index="05" color={INK.red}>METHOD I / THE PROJECTION</InkKicker>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 187,
          width: 1480,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 52,
          lineHeight: 1.13,
          letterSpacing: '-0.04em',
          color: INK.ink,
        }}
      >
        残差指向评论家错的地方，<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.blue }}>投影只删它的平行分量。</span>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 318 }}>
        <RestoredToySheet
          width={590}
          height={590}
          recovery={1}
          residual={residual}
          update={update}
          split={split}
          remove={remove}
          frame={frame}
          caption="TOY / ONE QUERY · S = STUDENT ENDPOINT · C = CRITIC ENDPOINT · SCHEMATIC"
        />
        <div style={{ display: 'flex', gap: 9, marginTop: 10 }}>
          <Chip active color={INK.red}>REMOVE ∥ r</Chip>
          <Chip active color={INK.green}>KEEP ⊥ r</Chip>
          <Chip>r = 0 → d UNCHANGED</Chip>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 790, top: 310, width: 1000 }}>
        <div style={{ display: 'flex', gap: 22, alignItems: 'flex-start' }}>
          <div style={{ width: 46, paddingTop: 3, ...MONO, color: INK.blue }}>01</div>
          <div style={{ flex: 1 }}>
            <div style={{ ...MONO }}>STUDENT ENDPOINT → NOISY QUERY</div>
            <InkFormula
              tex={'x_t=\\alpha_t x_0^s+\\sigma_t\\epsilon,\\qquad x_0^s=G_\\theta(z,c)'}
              label="RE-NOISE, AS IN DMD"
              size={24}
              color={INK.ink}
              start={0}
              style={{ marginTop: 5 }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 22, alignItems: 'flex-start', marginTop: 15 }}>
          <div style={{ width: 46, paddingTop: 3, ...MONO, color: INK.blue }}>02</div>
          <div style={{ flex: 1 }}>
            <div style={{ ...MONO }}>SCORE DIFFERENCE / THE EXISTING UPDATE</div>
            <InkFormula
              tex={'d=s_{\\mathrm{critic}}(x_t,t,c)-s_{\\mathrm{teacher}}(x_t,t,c)'}
              label="d IS USED AS AN ENDPOINT-SPACE DESCENT SIGNAL"
              size={25}
              color={INK.ink}
              start={80}
              style={{ marginTop: 4 }}
              caption="这里的高亮只是概念位置；投影的几何按论文的端点空间写法展示。"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 22, alignItems: 'flex-start', marginTop: 16 }}>
          <div style={{ width: 46, paddingTop: 3, ...MONO, color: INK.red }}>03</div>
          <div style={{ flex: 1 }}>
            <div style={{ ...MONO }}>CRITIC ENDPOINT FROM THE SAME FORWARD PASS</div>
            <div style={{ display: 'flex', gap: 22, alignItems: 'flex-end', marginTop: 4 }}>
              <InkFormula
                tex={'x_0^c=\\frac{x_t+\\sigma_t^2 s_{\\mathrm{critic}}(x_t,t,c)}{\\alpha_t}'}
                size={27}
                color={INK.red}
                start={190}
              />
              <InkFormula
                tex={'r=x_0^c-x_0^s'}
                size={29}
                color={INK.ink}
                start={255}
                style={{ paddingBottom: 9 }}
              />
            </div>
            <div style={{ marginTop: 2, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green, letterSpacing: '0.08em' }}>
              SAME CRITIC PASS · NO EXTRA NETWORK FORWARD
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 18,
            padding: '14px 18px 16px',
            borderLeft: `3px solid ${INK.red}`,
            background: 'rgba(231,184,43,0.14)',
            opacity: progress(frame, 330, 370),
          }}
        >
          <div style={{ ...MONO, color: INK.red }}>04 / PROJECT THE UPDATE · P_r⊥ = I − rrᵀ/‖r‖²</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 4 }}>
            <InkFormula
              tex={'d_\\perp=P_r^\\perp d=d-\\frac{\\langle d,r\\rangle}{\\|r\\|^2}r'}
              size={37}
              color={INK.blue}
              start={370}
            />
            <div style={{ ...MONO, color: INK.red, lineHeight: 1.6 }}>
              REMOVE<br />
              <span style={{ color: INK.green }}>KEEP</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 15, display: 'flex', gap: 22, opacity: estimatorIn }}>
          <div style={{ width: 46, ...MONO, color: INK.blue }}>05</div>
          <div style={{ flex: 1 }}>
            <div style={{ ...MONO }}>WHY r ESTIMATES THE CRITIC ERROR</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 4 }}>
              <InkFormula
                tex={'R=x_0^c-S=e-\\xi,\\qquad \\mathbb{E}[\\xi\\mid q]=0'}
                size={22}
                color={INK.ink}
                start={640}
              />
              <InkFormula
                tex={'\\mathbb{E}[R\\mid q]=e'}
                size={29}
                color={INK.red}
                start={652}
              />
            </div>
            <div style={{ marginTop: 2, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>
              固定查询 q 上，c*(q)=E[S|q]；e 是评论家端点相对它的误差。E[R|q]=e 是期望意义；观察到的是一次 r，不是精确的 e。
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 13,
            paddingTop: 9,
            borderTop: `1px solid ${INK.line}`,
            fontFamily: INK_FONT.sans,
            fontSize: 16,
            lineHeight: 1.55,
            color: INK.red,
            opacity: caveatIn,
          }}
        >
          caveat：投影不是免费的。视频里中位删掉 12% 的更新范数；论文 2-D 设置里是 42%。
          当残差被学生方差主导时，它也会删掉有用信号。
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 06 — METHOD II                                                      */
/* ------------------------------------------------------------------ */

const CodeLine: React.FC<{
  children: React.ReactNode;
  color?: string;
  highlight?: boolean;
  start: number;
  frame: number;
  marker?: string;
}> = ({ children, color = INK.ink2, highlight = false, start, frame, marker }) => {
  const p = progress(frame, start, start + 14);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        minHeight: 30,
        background: highlight ? 'rgba(231,184,43,0.24)' : 'transparent',
        padding: '3px 8px 3px 10px',
        opacity: p,
        transform: `translateX(${mix(-7, 0, p)}px)`,
      }}
    >
      <span style={{ width: 36, flexShrink: 0, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>{marker}</span>
      <span style={{ fontFamily: INK_FONT.mono, fontSize: 20, letterSpacing: '-0.015em', color }}>{children}</span>
    </div>
  );
};

export const MethodTwoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const codeIn = progress(frame, 0, 20);
  const line5 = progress(frame, 150, 180);
  const noExtra = progress(frame, 205, 250);
  const configIn = progress(frame, 300, 350);
  const inferenceIn = progress(frame, 390, 435);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 145 }}>
        <InkKicker index="06" color={INK.red}>METHOD II / THE MACHINERY</InkKicker>
      </div>
      <SectionHead
        title={
          <>
            只换一行，
            <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.red }}>不换训练管线。</span>
          </>
        }
        sub="学生、评论家、教师、数据、阶段照旧；只把 d 换成投影后的版本。"
        start={0}
        size={50}
        style={{ position: 'absolute', left: 120, top: 187, width: 1440 }}
      />

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 348,
          width: 930,
          border: `1px solid ${INK.lineStrong}`,
          background: 'rgba(235,228,213,0.62)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 14px',
            borderBottom: `1px solid ${INK.line}`,
            background: INK.paper2,
          }}
        >
          <span style={{ ...MONO, color: INK.ink }}>EXISTING DMD TRAIN STEP / PSEUDOCODE</span>
          <span style={{ ...MONO, color: INK.red }}>TRAIN-TIME ONLY</span>
        </div>
        <div style={{ padding: '12px 0 14px', opacity: 0.35 + codeIn * 0.65 }}>
          <CodeLine start={0} frame={frame} marker="00" color={INK.muted}>
            # no new loss, network, data or stage
          </CodeLine>
          <CodeLine start={18} frame={frame} marker="01">
            x_s = G(z, c)
          </CodeLine>
          <CodeLine start={34} frame={frame} marker="02">
            x_t = alpha[t] * x_s + sigma[t] * eps
          </CodeLine>
          <CodeLine start={56} frame={frame} marker="03">
            d = s_critic(x_t, t, c) - s_teacher(x_t, t, c)
          </CodeLine>
          <CodeLine start={78} frame={frame} marker="04">
            x_c = (x_t + sigma[t]**2 * s_critic(x_t, t, c)) / alpha[t]
          </CodeLine>
          <CodeLine start={100} frame={frame} marker="05">
            r = x_c - x_s
          </CodeLine>
          <CodeLine
            start={125}
            frame={frame}
            marker="06"
            color={INK.ink}
            highlight
          >
            d = d - (dot(d, r) / (dot(r, r) + 1e-8)) * r   # the only change
          </CodeLine>
          <CodeLine start={170} frame={frame} marker="07">
            student_update(d); critic_update(...)
          </CodeLine>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '9px 14px 11px',
            borderTop: `1px solid ${INK.line}`,
            background: 'rgba(231,184,43,0.14)',
            opacity: line5,
          }}
        >
          <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>
            r=0 → skip projection · denominator guarded with eps
          </span>
          <span style={{ ...MONO, color: INK.red }}>ONE LINE / NO NEW OBJECT</span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1100, top: 342, width: 700 }}>
        <div style={{ ...MONO, color: INK.blue }}>THE LOOP / FROZEN VS TRAINABLE</div>
        <div style={{ marginTop: 12, borderTop: `1px solid ${INK.lineStrong}` }}>
          {[
            ['TEACHER', 'T', 'frozen', INK.blue],
            ['STUDENT', 'Gθ', 'trainable · full / LoRA', INK.orange],
            ['CRITIC', 'C', 'trainable · DSM on detached samples', INK.red],
          ].map(([role, symbol, note, color]) => (
            <div key={role} style={{ display: 'flex', alignItems: 'baseline', gap: 14, padding: '10px 0', borderBottom: `1px solid ${INK.line}` }}>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted, width: 62 }}>{role}</span>
              <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 30, color, width: 44 }}>{symbol}</span>
              <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>{note}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8, opacity: noExtra }}>
          {['NEW LOSS 0', 'NEW NETWORK 0', 'EXTRA FORWARD 0', 'NEW DATA 0', 'NEW STAGE 0'].map((x) => (
            <Chip key={x} active color={INK.green}>{x}</Chip>
          ))}
        </div>
        <div style={{ marginTop: 14, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.muted, opacity: noExtra }}>
          Endpoint 由同一次 critic score 换算。教师与评论家各一次前向，和原 DMD 一样。
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 790,
          width: 1680,
          display: 'flex',
          gap: 40,
          opacity: configIn,
        }}
      >
        <div style={{ width: 730, borderTop: `1px solid ${INK.line}`, paddingTop: 12 }}>
          <div style={{ ...MONO }}>TRAINING CONFIG / AS REPORTED</div>
          <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.ink2 }}>
            Wan2.1：学生全参数训练。 MiniMax-H3：student 与 critic 都在 attention projections + FF 上加 rank-128 LoRA。
          </div>
        </div>
        <div style={{ width: 600, borderTop: `1px solid ${INK.line}`, paddingTop: 12 }}>
          <div style={{ ...MONO }}>INFERENCE / UNCHANGED</div>
          <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.ink2 }}>
            投影只在训练里发生。采样仍是标准 DMD student；结果用 4 NFE，不是 1 NFE。
          </div>
        </div>
        <div style={{ alignSelf: 'flex-start', opacity: inferenceIn }}>
          <Stamp color={INK.red} start={430}>PROJECTION OFF AT INFERENCE</Stamp>
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 07 — EVIDENCE                                                       */
/* ------------------------------------------------------------------ */

const MetricRow: React.FC<{ k: string; v: string; hot?: boolean }> = ({ k, v, hot }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${INK.line}`, padding: '5px 0 4px' }}>
    <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.05em', color: hot ? INK.red : INK.muted }}>{k}</span>
    <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: hot ? INK.red : INK.ink, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
  </div>
);

export const EvidenceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const wanIn = progress(frame, 0, 22);
  const h3In = progress(frame, 42, 75);
  const humanIn = progress(frame, 115, 170);
  const audioIn = progress(frame, 150, 220);
  const bottomIn = progress(frame, 300, 370);
  const statusIn = progress(frame, 0, 14);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 145 }}>
        <InkKicker index="07" color={INK.red}>EVIDENCE / AUTOMATIC VS HUMAN</InkKicker>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 184,
          width: 1280,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 55,
          lineHeight: 1.1,
          letterSpacing: '-0.04em',
          color: INK.ink,
        }}
      >
        自动总分更高，
        <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.red }}>人还没有被说服。</span>
      </div>
      <div style={{ position: 'absolute', left: 122, top: 290, width: 1500, ...BODY, fontSize: 20, lineHeight: 1.55 }}>
        Wan2.1 与 MiniMax-H3 的 4-NFE 结果。自动 VBench 总分高于各自的多步教师；人类偏好相反。所有数字为论文自报。
      </div>
      <div style={{ position: 'absolute', right: 120, top: 152, opacity: statusIn }}>
        <Stamp color={INK.red} start={0} style={{ fontSize: 14 }}>UNDER REVIEW / NOT ACCEPTED</Stamp>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 358, width: 500, opacity: 0.34 + wanIn * 0.66 }}>
        <div style={{ width: 86, height: 3, background: INK.red }} />
        <div style={{ ...MONO, marginTop: 12, color: INK.red }}>WAN 2.1-T2V-1.3B / 4 NFE</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 5 }}>
          <span style={{ fontFamily: INK_FONT.display, fontSize: 92, lineHeight: 0.86, color: INK.ink }}>83.73</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>VBench total %</span>
        </div>
        <div style={{ marginTop: 14, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>
          <span style={{ color: INK.red, fontWeight: 600 }}>+1.03</span> over matched DMD† 82.70
        </div>
        <div style={{ marginTop: 8, fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 1.8, color: INK.muted }}>
          TEACHER 50×2 NFE .................. 83.06
          <br />
          DMD† ........................................ 82.70
        </div>
        <div style={{ marginTop: 12, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>
          944 AnyFlow-augmented VBench prompts · 480p · five seeds per prompt.
        </div>
      </div>

      <div style={{ position: 'absolute', left: 660, top: 358, width: 620, opacity: h3In }}>
        <div style={{ width: 86, height: 3, background: INK.red }} />
        <div style={{ ...MONO, marginTop: 12, color: INK.red }}>MINIMAX-H3-33B / 4 NFE / VIDEO + AUDIO</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 5 }}>
          <span style={{ fontFamily: INK_FONT.display, fontSize: 92, lineHeight: 0.86, color: INK.ink }}>83.17</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>video total %</span>
        </div>
        <div style={{ marginTop: 14, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>
          <span style={{ color: INK.red, fontWeight: 600 }}>+0.41</span> over matched DMD† 82.76
        </div>
        <div style={{ marginTop: 8, fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 1.8, color: INK.muted }}>
          TEACHER 50 NFE ...................... 82.41
          <br />
          DMD† ........................................ 82.76
        </div>
        <div style={{ marginTop: 10, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>
          387 VideoGen-Eval prompts · 544p · mixed aspect ratios · seed 42.
        </div>
        <div style={{ marginTop: 18, borderTop: `1px solid ${INK.red}`, paddingTop: 8, opacity: audioIn }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ ...MONO, color: INK.red }}>AUDIO / 6 METRICS</span>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.green }}>6/6 BEST AMONG 4-NFE METHODS</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', columnGap: 18 }}>
            <MetricRow k="PQ" v="6.530" />
            <MetricRow k="CE" v="4.062" />
            <MetricRow k="CU" v="6.180" />
            <MetricRow k="IS" v="4.98" />
            <MetricRow k="IB" v="0.195" />
            <MetricRow k="DeSync ↓" v="0.802" />
          </div>
          <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
            PQ/CE/CU Audiobox · IS PaSST · IB ImageBind · 50-step teacher is a different sampling budget.
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 1340,
          top: 348,
          width: 460,
          borderTop: `2px solid ${INK.red}`,
          paddingTop: 12,
          opacity: humanIn,
        }}
      >
        <div style={{ ...MONO, color: INK.red }}>HUMAN STUDY / 50-STEP H3 TEACHER</div>
        <div style={{ marginTop: 16, display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontFamily: INK_FONT.display, fontSize: 76, lineHeight: 0.84, color: INK.red }}>+37.0</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.red }}>pp</span>
        </div>
        <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>教师总体更受偏好</div>
        <div style={{ marginTop: 16, display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontFamily: INK_FONT.display, fontSize: 56, lineHeight: 0.84, color: INK.red }}>+35.4</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.red }}>pp</span>
        </div>
        <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink2 }}>视觉质量更受偏好</div>
        <div style={{ marginTop: 18, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.muted }}>
          自动总分不是人眼判断。这里没有“全面超过教师”的结论。
        </div>
        <Stamp start={210} color={INK.red} style={{ marginTop: 15, fontSize: 14, position: 'relative' }}>
          NOT A CLEAN WIN
        </Stamp>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 760, width: 1680, opacity: bottomIn }}>
        <InkRule />
        <div style={{ display: 'flex', gap: 44, marginTop: 14 }}>
          <div style={{ width: 500 }}>
            <div style={{ ...MONO, color: INK.blue }}>PAPER 2-D LAGGING-CRITIC TEST / 20 SEEDS / LR 2e-3</div>
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span style={{ fontFamily: INK_FONT.display, fontSize: 39, color: INK.red }}>14/20</span>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>→</span>
              <span style={{ fontFamily: INK_FONT.display, fontSize: 39, color: INK.green }}>3/20</span>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>collapse</span>
            </div>
            <div style={{ marginTop: 4, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>
              RING OF 8 · ENERGY 0.0273 → 0.0080 ↓ · ON-MODE 0.838 → 0.903 ↑
            </div>
          </div>
          <div style={{ width: 690, paddingTop: 1 }}>
            <div style={{ ...MONO, color: INK.red }}>LIMITS / READ THE FINE PRINT</div>
            <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.ink2 }}>
              4 NFE，不是一步。1-NFE 质量仍有限；2-NFE 仍有油画感、过饱和与音频退化。
              Wan2.1 代码不在已发布仓库里；† 表示作者重训的基线。
            </div>
          </div>
          <div style={{ width: 380, paddingTop: 1 }}>
            <div style={{ ...MONO, color: INK.red }}>STATUS</div>
            <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.ink2 }}>
              arXiv preprint · ICLR 2027 submission · under review · not accepted.
            </div>
            <div style={{ marginTop: 8, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
              NOT A “CLEAN WIN” / NOT ONE-STEP
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 08 — SYNTHESIS                                                      */
/* ------------------------------------------------------------------ */

export const SynthesisScene: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = progress(frame, 0, 22);
  const auditIn = progress(frame, 70, 135);
  const nextIn = progress(frame, 225, 290);
  const railIn = progress(frame, 330, 390);
  const teacherOut = progress(frame, 390, 470);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 145 }}>
        <InkKicker index="08" color={INK.red}>SYNTHESIS / CLEAN THE UPDATE</InkKicker>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 186,
          width: 1320,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 58,
          lineHeight: 1.1,
          letterSpacing: '-0.045em',
          color: INK.ink,
          opacity: 0.35 + reveal * 0.65,
        }}
      >
        清理更新，<span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', color: INK.red }}>不清理采样器。</span>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 300, width: 700, ...BODY, fontSize: 20, lineHeight: 1.55 }}>
        虚线探针 P 仍从原点出发；两个岛都回来了，残留误差短得多。
      </div>

      <div style={{ position: 'absolute', left: 120, top: 366 }}>
        <RestoredToySheet
          width={560}
          height={560}
          recovery={1}
          residual={0.3}
          update={0.55}
          split={0.9}
          remove={0.9}
          frame={frame}
          caption="SAME TOY · BOTH MODES · ORANGE STUDENT"
        />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 935 }}>
        <CleanlinessRibbon width={560} progress={0.96} tLabel="t ↓" />
      </div>

      <div style={{ position: 'absolute', left: 780, top: 356, width: 1020 }}>
        <div
          style={{
            fontFamily: INK_FONT.display,
            fontStyle: 'italic',
            fontSize: 39,
            lineHeight: 1.08,
            color: INK.blue,
            letterSpacing: '-0.02em',
          }}
        >
          from an update direction to the geometry of that direction.
        </div>
        <div style={{ marginTop: 14, height: 2, width: 232 + 510 * reveal, background: INK.red, opacity: 0.65 }} />
        <div style={{ marginTop: 19, display: 'flex', gap: 26, opacity: auditIn }}>
          <div style={{ width: 300 }}>
            <div style={{ ...MONO, color: INK.green }}>CHANGED</div>
            <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.ink2 }}>
              训练时多一次点积、一次减法；把 d 换成 d⊥。
            </div>
          </div>
          <div style={{ width: 330 }}>
            <div style={{ ...MONO, color: INK.muted }}>UNCHANGED</div>
            <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.ink2 }}>
              损失、网络、数据、阶段都不变；推理仍是 4 NFE。
            </div>
          </div>
          <div style={{ width: 310 }}>
            <div style={{ ...MONO, color: INK.red }}>STILL OPEN</div>
            <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.ink2 }}>
              单步质量、人类偏好差距、Wan2.1 发布与更广验证。
            </div>
          </div>
        </div>

        <div style={{ marginTop: 24, borderTop: `1px solid ${INK.line}`, paddingTop: 13, opacity: nextIn }}>
          <div style={{ ...MONO, color: INK.red }}>THE NEXT QUESTION / D-05</div>
          <div style={{ marginTop: 7, display: 'flex', alignItems: 'baseline', gap: 16 }}>
            <span style={{ fontFamily: INK_FONT.serif, fontSize: 30, fontWeight: 600, color: INK.ink }}>
              一定要有教师和评论家吗？
            </span>
            <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 24, color: INK.muted }}>
              NO TEACHER. NO CRITIC.
            </span>
          </div>
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 20, opacity: nextIn }}>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.09em', color: INK.blue, textDecoration: teacherOut > 0.5 ? 'line-through' : 'none' }}>FROZEN TEACHER</span>
            <span style={{ width: 30, height: 1, background: INK.line }} />
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.09em', color: INK.red, textDecoration: teacherOut > 0.5 ? 'line-through' : 'none' }}>ONLINE CRITIC</span>
            <span style={{ width: 30, height: 1, background: INK.line }} />
            <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
              PDMD 仍然两者都要。
            </span>
          </div>
        </div>

        <div style={{ marginTop: 24, opacity: railIn }}>
          <div style={{ display: 'flex', gap: 0, alignItems: 'stretch' }}>
            {[
              ['D-01', 'DMD', false],
              ['D-02', 'DECOUPLED', false],
              ['D-03', 'PHASED', false],
              ['D-04', 'PDMD', true],
              ['D-05', 'MEANFLOW', false],
              ['D-06', 'DEC. MEANFLOW', false],
            ].map(([n, name, active]) => (
              <div
                key={n as string}
                style={{
                  width: 163,
                  borderTop: active ? `3px solid ${INK.red}` : `1px solid ${INK.line}`,
                  paddingTop: 7,
                  paddingRight: 8,
                  opacity: active ? 1 : 0.42,
                }}
              >
                <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: active ? INK.red : INK.muted }}>{n}</div>
                <div style={{ marginTop: 3, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink }}>{name}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 13, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>
            PDMD 属于 DMD 家族；它清理给定容量下的更新，和 Phased DMD 的“加专家”正交。下一集离开教师–学生框架。
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', right: 120, top: 894, opacity: 0.7 }}>
        <div style={{ ...MONO, color: INK.red }}>UNDER REVIEW / NOT ACCEPTED</div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 09 — CITATION                                                       */
/* ------------------------------------------------------------------ */

export const CitationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const p = 0.82 + 0.18 * progress(frame, 0, 8);
  return (
    <Page>
      <div style={{ position: 'absolute', left: 120, top: 146, opacity: p }}>
        <InkKicker index="09" color={INK.red}>CITATION / SOURCE CARD</InkKicker>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 210, width: 1050, opacity: p }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.red }}>
          arXiv:2609.35768 · v1 2026-09-28
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: INK_FONT.serif,
            fontSize: 39,
            lineHeight: 1.22,
            letterSpacing: '-0.025em',
            color: INK.ink,
            maxWidth: 980,
          }}
        >
          PDMD: Projected Distribution Matching Distillation for Video Diffusion Models
        </div>
        <div style={{ marginTop: 21, width: 170, height: 3, background: INK.red }} />
        <div style={{ marginTop: 20, fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 1.75, color: INK.ink2, maxWidth: 1000 }}>
          Zimo Wang, Junkun Yuan, Angtian Wang, Haotian Yang, Canyu Zhang, Siyuan Yuan, Xingchang Huang,
          Bo Liu, Yizhi Wang, Yiding Yang, Chongyang Ma, Gordon Guocheng Qian
        </div>
        <div style={{ marginTop: 18, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.muted }}>
          ByteDance Inc. · University of California, San Diego
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1240, top: 210, width: 560, opacity: p }}>
        <div style={{ borderTop: `2px solid ${INK.red}`, paddingTop: 12 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, letterSpacing: '0.13em', color: INK.red }}>
            ICLR 2027 SUBMISSION
          </div>
          <div style={{ marginTop: 8, fontFamily: INK_FONT.serif, fontSize: 28, color: INK.ink }}>
            Under review. Not accepted.
          </div>
          <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.muted }}>
            arXiv preprint, 2026. Do not cite this as an accepted ICLR 2027 paper.
          </div>
        </div>
        <div style={{ marginTop: 28, borderTop: `1px solid ${INK.line}`, paddingTop: 12 }}>
          <div style={{ ...MONO, color: INK.blue }}>OFFICIAL LINKS</div>
          <div style={{ marginTop: 8, fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 2, color: INK.ink2 }}>
            https://arxiv.org/abs/2609.35768
            <br />
            https://pdmd2026.github.io/
            <br />
            https://github.com/ZeamoxWang/pdmd
          </div>
        </div>
        <div style={{ marginTop: 26, borderTop: `1px solid ${INK.line}`, paddingTop: 12 }}>
          <div style={{ ...MONO, color: INK.red }}>SCOPE / DISCLAIMER</div>
          <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>
            Schematic diagrams; not paper figures. Toy parameters are ours, not paper experiments.
            The 2-D counts and energy numbers are paper-reported.
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, bottom: 86, display: 'flex', alignItems: 'center', gap: 24, opacity: p }}>
        <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 26, color: INK.ink }}>D-04</span>
        <span style={{ width: 76, height: 1, background: INK.red }} />
        <span style={{ ...MONO, color: INK.ink }}>4 NFE · VIDEO + AUDIO · PROJECTION IS TRAIN-TIME ONLY</span>
        <span style={{ ...MONO }}>09 / 09</span>
      </div>
      <div style={{ position: 'absolute', right: 120, bottom: 86, ...MONO, color: INK.muted }}>
        SCHEMATIC DIAGRAMS; NOT PAPER FIGURES
      </div>
    </Page>
  );
};
