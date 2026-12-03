import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../video-kit/ink/theme';
import { Chip, InkKicker, Stamp, ToyFrame } from '../../../../video-kit/ink/kit';
import { InkMath } from '../../../../video-kit/ink/InkMath';
import { TwoIslandSheet, toyMap } from '../../../../video-kit/ink/toy';
import { clamp, mix, progress, rand } from '../../../../anim';
import {
  CrossMark,
  FidAxis,
  ISLAND_A,
  ISLAND_B,
  InkPath,
  IntervalBar,
  LandingRing,
  MID_A,
  PATH_A,
  PATH_B,
  PROBE_START,
  ProbeDot,
  SimpleRibbon,
  SvgText,
  TangentArrows,
  ToyArrow,
  TwoTimePlane,
  along,
  cubicPoint,
  cubicTangent,
  tangentAt,
} from './figures';

const Page: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ overflow: 'hidden', ...style }}>{children}</AbsoluteFill>
);

const SceneTag: React.FC<{ index: string; label: string; style?: React.CSSProperties }> = ({ index, label, style }) => (
  <div style={{ position: 'absolute', left: 120, top: 150, ...style }}>
    <InkKicker index={index} start={0}>
      {label}
    </InkKicker>
  </div>
);

const ErasedTag: React.FC<{ label: string; detail: string; p: number; style?: React.CSSProperties }> = ({
  label,
  detail,
  p,
  style,
}) => (
  <div
    style={{
      position: 'relative',
      width: 196,
      padding: '12px 13px 11px',
      border: `1px solid ${p > 0.45 ? 'rgba(216,71,43,0.45)' : INK.lineStrong}`,
      background: p > 0.45 ? 'rgba(216,71,43,0.045)' : 'transparent',
      opacity: mix(1, 0.55, p),
      ...style,
    }}
  >
    <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, letterSpacing: '0.12em', color: INK.ink }}>{label}</div>
    <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>{detail}</div>
    <div
      style={{
        position: 'absolute',
        left: 8,
        top: '50%',
        height: 1.5,
        width: `${clamp(p) * 88}%`,
        background: INK.red,
        transform: 'rotate(-4deg)',
        transformOrigin: 'left center',
      }}
    />
    {p > 0.78 ? (
      <div
        style={{
          position: 'absolute',
          right: 7,
          top: -9,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.1em',
          color: INK.red,
          background: INK.paper,
          padding: '1px 4px',
          border: `1px solid ${INK.red}`,
        }}
      >
        REMOVED
      </div>
    ) : null}
  </div>
);

const ObsRow: React.FC<{
  color: string;
  title: string;
  body: string;
  start: number;
  style?: React.CSSProperties;
}> = ({ color, title, body, start, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  return (
    <div style={{ display: 'flex', gap: 14, opacity: p, transform: `translateY(${mix(10, 0, p)}px)`, ...style }}>
      <div style={{ width: 3, minHeight: 52, background: color, marginTop: 3 }} />
      <div>
        <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, fontWeight: 600, color: INK.ink }}>{title}</div>
        <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.muted }}>{body}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 01 — cold open                                                      */
/* ------------------------------------------------------------------ */

const TANGENT_TIP = along(PROBE_START, cubicTangent(PATH_A, 0), 1.78);
const CHORD_TIP = ISLAND_A;

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const eraseP = progress(frame, 18, 62);
  const pathP = progress(frame, 28, 122);
  const tangentP = progress(frame, 104, 166);
  const failP = progress(frame, 148, 206);
  const chordP = progress(frame, 196, 252);
  const moveP = progress(frame, 246, 296);

  return (
    <Page>
      <SceneTag index="01" label="COLD OPEN / NO TEACHER" />
      <div style={{ position: 'absolute', left: 120, top: 208, width: 850 }}>
        <div
          style={{
            fontFamily: INK_FONT.serif,
            fontWeight: 600,
            fontSize: 74,
            lineHeight: 1.17,
            letterSpacing: '-0.04em',
            color: INK.ink,
            opacity: progress(frame, 2, 26) * 0.55 + 0.45,
          }}
        >
          把老师拿掉，
          <br />
          只剩一条<span style={{ color: INK.blue }}>弯路</span>。
        </div>
        <div
          style={{
            marginTop: 30,
            width: 690,
            fontFamily: INK_FONT.sans,
            fontSize: 22,
            lineHeight: 1.75,
            color: INK.muted,
            opacity: progress(frame, 18, 52),
          }}
        >
          同一张纸，同一个探针 P。弯曲的边际路径通向两个岛；沿第一个切线走一大步，会落在半路。
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 44 }}>
          <ErasedTag label="TEACHER" detail="多步教师 · 分数目标" p={eraseP} />
          <ErasedTag label="FAKE CRITIC" detail="在线评论家 · 分布匹配" p={Math.max(0, eraseP - 0.06)} />
        </div>
        <div
          style={{
            marginTop: 34,
            display: 'flex',
            alignItems: 'center',
            gap: 13,
            fontFamily: INK_FONT.mono,
            fontSize: 14,
            letterSpacing: '0.12em',
            color: INK.muted,
            opacity: progress(frame, 60, 90),
          }}
        >
          <span style={{ width: 24, height: 1, background: INK.red }} />
          NO TEACHER · NO DISTILLATION · NO CURRICULUM
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1070, top: 168 }}>
        <TwoIslandSheet
          width={700}
          height={700}
          label="TOY / CURVED MARGINAL PATH"
          index="FIG. 01"
          caption="SCHEMATIC / TOY PARAMETERS OURS / NOT A PAPER EXPERIMENT"
        >
          <InkPath path={PATH_B} p={pathP} color={INK.green} width={1.4} dashed opacity={0.22} showTip={false} />
          <InkPath path={PATH_A} p={pathP} color={INK.blue} width={2.2} />
          <TangentArrows path={PATH_A} params={[0.04, 0.18, 0.34, 0.52, 0.7, 0.86]} length={0.3} p={tangentP} width={1.3} />
          <ToyArrow
            from={PROBE_START}
            to={TANGENT_TIP}
            color={INK.red}
            width={2.2}
            dashed
            p={failP}
            label="one tangent step"
            labelDx={-118}
            labelDy={-12}
          />
          <CrossMark at={TANGENT_TIP} p={failP} size={10} />
          <ToyArrow
            from={PROBE_START}
            to={CHORD_TIP}
            color={INK.orange}
            width={3.2}
            p={chordP}
            label="u / chord"
            labelDx={-10}
            labelDy={-14}
            labelSize={12}
          />
          <ProbeDot at={PROBE_START} opacity={1 - moveP * 0.75} />
          <ProbeDot at={{ x: mix(PROBE_START.x, CHORD_TIP.x, moveP), y: mix(PROBE_START.y, CHORD_TIP.y, moveP) }} opacity={moveP} />
          <LandingRing at={CHORD_TIP} p={moveP} />
          <SvgText at={{ x: -2.22, y: 0.22 }} color={INK.green} size={12}>A / target</SvgText>
          <SvgText at={{ x: 2.1, y: 0.22 }} color={INK.green} size={12}>B / target</SvgText>
          <SvgText at={{ x: 0.12, y: -0.18 }} color={INK.blue} size={11}>prior</SvgText>
          <SvgText at={{ x: TANGENT_TIP.x + 0.02, y: TANGENT_TIP.y + 0.17 }} color={INK.red} size={10}>miss</SvgText>
        </TwoIslandSheet>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 770,
          width: 780,
          borderTop: `1px solid ${INK.lineStrong}`,
          paddingTop: 18,
          opacity: progress(frame, 220, 250),
        }}
      >
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 33, lineHeight: 1.3, color: INK.ink }}>
          一步，怎么走完这条弯路？
        </div>
        <div style={{ marginTop: 10, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
          2-D SCHEMATIC · PROBE P IS THE SAME EVERY EPISODE
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 02 — title                                                          */
/* ------------------------------------------------------------------ */

const TitleChord: React.FC<{ p: number }> = ({ p }) => {
  const frame = useCurrentFrame();
  const draw = progress(frame, 6, 26);
  const chord = progress(frame, 14, 38);
  const tangent = progress(frame, 30, 52);
  return (
    <div style={{ position: 'relative', width: 480, height: 480 }}>
      <svg viewBox="0 0 480 480" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path
          d="M 70 378 C 118 104, 356 104, 404 378"
          fill="none"
          stroke={INK.blue}
          strokeWidth="2"
          strokeDasharray="560"
          strokeDashoffset={560 * (1 - draw)}
        />
        <line
          x1="70"
          y1="378"
          x2="70"
          y2="190"
          stroke={INK.blue}
          strokeWidth="1.5"
          strokeDasharray="4 5"
          opacity={0.65 * tangent}
        />
        <line
          x1="70"
          y1="378"
          x2={mix(70, 386, chord)}
          y2={mix(378, 312, chord)}
          stroke={INK.orange}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <circle cx="70" cy="378" r="5" fill={INK.blue} />
        <circle cx="386" cy="312" r="4" fill={INK.orange} opacity={chord} />
        <text x="80" y="174" fontFamily={INK_FONT.mono} fontSize="14" fill={INK.blue} opacity={tangent}>
          v / tangent
        </text>
        <text x="228" y="352" fontFamily={INK_FONT.mono} fontSize="14" fill={INK.orange} opacity={chord}>
          u / chord
        </text>
        <text x="214" y="414" fontFamily={INK_FONT.sans} fontSize="14" fill={INK.muted} textAnchor="middle">
          displacement ÷ time
        </text>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.08em',
          color: INK.muted,
        }}
      >
        SCHEMATIC / CHORD IS NOT TANGENT
      </div>
      <div
        style={{
          position: 'absolute',
          right: 8,
          top: 12,
          fontFamily: INK_FONT.display,
          fontStyle: 'italic',
          fontSize: 40,
          color: 'rgba(31,59,224,0.22)',
          opacity: p,
        }}
      >
        u ≠ v
      </div>
    </div>
  );
};

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const p = progress(frame, 0, 22);

  return (
    <Page>
      <SceneTag index="02" label="TITLE / MEANFLOW" />
      <div style={{ position: 'absolute', left: 120, top: 220, width: 1030 }}>
        <div
          style={{
            fontFamily: INK_FONT.serif,
            fontWeight: 600,
            fontSize: 118,
            lineHeight: 1.06,
            letterSpacing: '-0.05em',
            color: INK.ink,
            opacity: p * 0.55 + 0.45,
            transform: `translateY(${mix(18, 0, p)}px)`,
          }}
        >
          不用老师的
          <br />
          一步生成
        </div>
        <div
          style={{
            marginTop: 18,
            display: 'flex',
            alignItems: 'baseline',
            gap: 22,
            opacity: progress(frame, 12, 34),
          }}
        >
          <span style={{ fontFamily: INK_FONT.display, fontStyle: 'italic', fontSize: 116, lineHeight: 0.9, color: INK.blue }}>
            MeanFlow
          </span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.muted }}>
            MEAN FLOWS FOR ONE-STEP GENERATIVE MODELING
          </span>
        </div>
        <div style={{ marginTop: 44, width: 760, fontFamily: INK_FONT.sans, fontSize: 27, lineHeight: 1.62, color: INK.ink2 }}>
          不学瞬时速度，学一段时间里的<span style={{ color: INK.orange }}>平均速度</span>。
          <br />
          <span style={{ fontSize: 22, color: INK.muted }}>一次网络评估，走完弯曲路径。</span>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 30 }}>
          <Chip active>NO TEACHER</Chip>
          <Chip active>NO DISTILLATION</Chip>
          <Chip active>NO CURRICULUM</Chip>
        </div>
        <div
          style={{
            marginTop: 40,
            display: 'flex',
            alignItems: 'baseline',
            gap: 18,
            opacity: progress(frame, 30, 52),
          }}
        >
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.red }}>THE OPEN QUESTION</span>
          <span style={{ fontFamily: INK_FONT.serif, fontSize: 28, color: INK.ink }}>平均速度的监督信号，从哪里来？</span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 1230, top: 220 }}>
        <TitleChord p={p} />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 120,
          bottom: 150,
          fontFamily: INK_FONT.display,
          fontSize: 190,
          lineHeight: 0.8,
          color: 'rgba(24,24,18,0.055)',
        }}
      >
        05
      </div>
      <div
        style={{
          position: 'absolute',
          left: 120,
          bottom: 150,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.14em',
          color: INK.muted,
        }}
      >
        D-05 · 2′30″ · NEURIPS 2025 ORAL
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 03 — toy                                                            */
/* ------------------------------------------------------------------ */

export const ToyChapter: React.FC = () => {
  const frame = useCurrentFrame();
  const pathP = progress(frame, 18, 112);
  const tangentP = progress(frame, 92, 164);
  const failP = progress(frame, 154, 220);
  const chordP = progress(frame, 208, 270);
  const moveP = progress(frame, 264, 332);
  const fanP = progress(frame, 338, 430);
  const noteP = progress(frame, 428, 500);

  const tangentTip = along(PROBE_START, cubicTangent(PATH_A, 0), 1.6);
  const fanToB = progress(frame, 350, 400);
  const fanToMid = progress(frame, 396, 446);

  return (
    <Page>
      <SceneTag index="03" label="TOY / AVERAGE VELOCITY" />
      <div style={{ position: 'absolute', left: 118, top: 250, width: 720 }}>
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 62, fontWeight: 600, letterSpacing: '-0.04em', color: INK.ink }}>
          弦，不是切线。
        </div>
        <div style={{ marginTop: 18, width: 660, fontFamily: INK_FONT.sans, fontSize: 22, lineHeight: 1.7, color: INK.muted }}>
          切线告诉你此刻往哪走；弦告诉你，从 P 到岛 A，这一整段时间平均往哪走。
        </div>
      </div>

      <div style={{ position: 'absolute', left: 118, top: 380 }}>
        <TwoIslandSheet
          width={560}
          height={560}
          label="TOY / TANGENT VS CHORD"
          index="FIG. 03"
          caption="SCHEMATIC / TOY PARAMETERS OURS"
        >
          <InkPath path={PATH_B} p={pathP} color={INK.green} width={1.4} dashed opacity={0.22} showTip={false} />
          <InkPath path={PATH_A} p={pathP} color={INK.blue} width={2.2} />
          <TangentArrows path={PATH_A} params={[0.03, 0.16, 0.31, 0.48, 0.66, 0.84]} length={0.3} p={tangentP} width={1.3} labelled={0} />
          <ToyArrow
            from={PROBE_START}
            to={tangentTip}
            color={INK.red}
            width={2}
            dashed
            p={failP}
            label="one tangent step"
            labelDx={-120}
            labelDy={-13}
          />
          <CrossMark at={tangentTip} p={failP} size={9} />
          <ToyArrow from={PROBE_START} to={ISLAND_A} color={INK.orange} width={3.3} p={chordP} label="u" labelDx={-8} labelDy={-13} labelSize={13} />
          <ToyArrow from={PROBE_START} to={ISLAND_B} color={INK.orange} width={2} dashed p={fanToB} opacity={0.55} label="r → B" labelDx={6} labelDy={-10} labelSize={10} />
          <ToyArrow from={PROBE_START} to={MID_A} color={INK.orange} width={2} dashed p={fanToMid} opacity={0.7} label="r → earlier" labelDx={6} labelDy={-9} labelSize={10} />
          <SvgText at={MID_A} dx={-26} dy={-10} color={INK.orange} size={9} opacity={fanToMid}>
            r closer to t
          </SvgText>
          <ProbeDot at={PROBE_START} opacity={1 - moveP * 0.7} />
          <ProbeDot at={{ x: mix(PROBE_START.x, ISLAND_A.x, moveP), y: mix(PROBE_START.y, ISLAND_A.y, moveP) }} opacity={moveP} />
          <LandingRing at={ISLAND_A} p={moveP} />
          <SvgText at={{ x: -2.28, y: 0.22 }} color={INK.green} size={12}>A</SvgText>
          <SvgText at={{ x: 2.08, y: 0.22 }} color={INK.green} size={12}>B</SvgText>
          <SvgText at={{ x: 0.13, y: -0.2 }} color={INK.blue} size={11}>prior</SvgText>
          <SvgText at={{ x: -0.62, y: 1.28 }} color={INK.orange} size={10} opacity={noteP}>
            chord ≠ tangent
          </SvgText>
        </TwoIslandSheet>
      </div>

      <div style={{ position: 'absolute', left: 888, top: 260, width: 850 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          <ObsRow
            color={INK.blue}
            title="切线 v"
            body="瞬时速度。Flow Matching 每走一小步，都要重新评估一次网络。"
            start={110}
          />
          <ObsRow
            color={INK.orange}
            title="平均速度 u"
            body="弦 = 位移 ÷ 时间。一步从 P 到 A，不需要沿途每个点。"
            start={250}
          />
          <ObsRow
            color={INK.green}
            title="双时间 (r, t)"
            body="同一个 P，去 A、去 B、或早一点停，弦都不同；u 依赖现在 t 和目的地 r。"
            start={380}
          />
        </div>
        <div style={{ marginTop: 46, width: 780, borderTop: `1px solid ${INK.lineStrong}`, paddingTop: 18, opacity: noteP }}>
          <div style={{ fontFamily: INK_FONT.serif, fontSize: 28, lineHeight: 1.4, color: INK.ink }}>
            平均速度不是把切线加长；它把整段路径<span style={{ color: INK.blue }}>压成一条弦</span>。
          </div>
          <div style={{ marginTop: 12, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.muted }}>
            所以网络要接三个东西：当前位置 z_t、现在的时间 t、想去的时间 r。
          </div>
        </div>
        <div style={{ marginTop: 30, opacity: progress(frame, 500, 550) }}>
          <SimpleRibbon width={760} progress={0.62} label="paper t: 1 → 0" />
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 04 — re-motivate                                                    */
/* ------------------------------------------------------------------ */

const Panel: React.FC<{
  label: string;
  index: string;
  title: string;
  body: string;
  children?: React.ReactNode;
  accent?: string;
  start: number;
  style?: React.CSSProperties;
}> = ({ label, index, title, body, children, accent = INK.blue, start, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  return (
    <div style={{ position: 'absolute', opacity: p, transform: `translateY(${mix(14, 0, p)}px)`, ...style }}>
      <ToyFrame label={label} index={index} accent={accent} style={{ width: 500, height: 454 }} caption="SCHEMATIC / NOT TO SCALE">
        <div style={{ position: 'absolute', left: 17, top: 30, right: 17 }}>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 22, fontWeight: 600, color: INK.ink }}>{title}</div>
          <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>{body}</div>
        </div>
        {children}
      </ToyFrame>
    </div>
  );
};

export const WhyChapter: React.FC = () => {
  const frame = useCurrentFrame();
  const manyP = progress(frame, 40, 150);
  const failP = progress(frame, 170, 246);
  const chainP = progress(frame, 270, 380);

  return (
    <Page>
      <SceneTag index="04" label="WHY / THE COST OF CURVATURE" />
      <div style={{ position: 'absolute', left: 120, top: 198, width: 1500 }}>
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 58, fontWeight: 600, letterSpacing: '-0.04em', color: INK.ink }}>
          弯路，为什么要走很多步？
        </div>
        <div style={{ marginTop: 13, fontFamily: INK_FONT.sans, fontSize: 22, color: INK.muted }}>
          边际速度场是弯的；Flow Matching 只学每一点的切线，采样只能靠积分。
        </div>
      </div>

      <Panel
        label="FLOW MATCHING"
        index="01"
        title="很多小步，沿切线积分"
        body="每一步都要重新算一次 v；常见多步采样要几百次评估。"
        start={30}
        style={{ left: 120, top: 330 }}
      >
        <div style={{ position: 'absolute', left: 0, top: 106, width: 500, height: 330 }}>
          <svg viewBox="0 0 600 600" style={{ width: '100%', height: '100%' }} preserveAspectRatio="xMidYMid meet">
            <InkPath path={PATH_A} p={1} color={INK.blue} width={2} />
            <TangentArrows
              path={PATH_A}
              params={[0.04, 0.16, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88]}
              length={0.25}
              p={manyP}
              width={1.2}
            />
            {Array.from({ length: 24 }, (_, i) => {
              const a = i / 23;
              const q = cubicPoint(PATH_A, a);
              const r = toyMap(q.x, q.y);
              return <circle key={i} cx={r.x} cy={r.y} r="2" fill={INK.blue} opacity={0.5 + 0.4 * manyP} />;
            })}
            <SvgText at={{ x: -2.25, y: 0.18 }} color={INK.green} size={11}>A</SvgText>
            <SvgText at={{ x: -0.1, y: -0.18 }} color={INK.blue} size={10}>P</SvgText>
          </svg>
        </div>
        <div style={{ position: 'absolute', left: 18, right: 18, bottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>dz/dt = v(z,t)</span>
          <span style={{ fontFamily: INK_FONT.display, fontSize: 26, color: INK.blue }}>250×2 NFE</span>
        </div>
      </Panel>

      <Panel
        label="ONE BIG EULER STEP"
        index="02"
        title="粗步长，只信第一个切线"
        body="切线离开曲线；步长越大，落点越偏。"
        accent={INK.red}
        start={160}
        style={{ left: 650, top: 330 }}
      >
        <div style={{ position: 'absolute', left: 0, top: 106, width: 500, height: 330 }}>
          <svg viewBox="0 0 600 600" style={{ width: '100%', height: '100%' }} preserveAspectRatio="xMidYMid meet">
            <InkPath path={PATH_A} p={1} color={INK.blue} width={1.6} opacity={0.35} />
            <ToyArrow
              from={PROBE_START}
              to={along(PROBE_START, cubicTangent(PATH_A, 0), 2.08)}
              color={INK.red}
              width={2.4}
              dashed
              p={failP}
              label="one step"
              labelDx={-52}
              labelDy={-10}
            />
            <CrossMark at={along(PROBE_START, cubicTangent(PATH_A, 0), 2.08)} p={failP} size={10} />
            <SvgText at={{ x: -2.18, y: 0.18 }} color={INK.green} size={11}>A</SvgText>
            <SvgText at={{ x: 0.12, y: -0.18 }} color={INK.blue} size={10}>P</SvgText>
          </svg>
        </div>
        <div style={{ position: 'absolute', left: 18, right: 18, bottom: 20, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>
          DISCRETIZATION ERROR · 离散误差
        </div>
      </Panel>

      <Panel
        label="CONSISTENCY / FLOW MAP"
        index="03"
        title="自约束 + 时间课程"
        body="不改采样器，而是加网络约束与训练课程；链条更长。"
        accent={INK.orange}
        start={270}
        style={{ left: 1180, top: 330 }}
      >
        <div style={{ position: 'absolute', left: 30, right: 30, top: 148, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          {[
            ['网络自约束', 'uθ 自己满足边界'],
            ['时间课程', '从短区间到长区间'],
            ['多阶段训练', '稳定但更敏感'],
          ].map(([t, s], i) => {
            const local = clamp((chainP - i * 0.22) / 0.34);
            return (
              <React.Fragment key={t}>
                {i > 0 ? <div style={{ width: 1, height: 12, background: INK.lineStrong, opacity: local }} /> : null}
                <div
                  style={{
                    width: 330,
                    border: `1px solid ${i === 2 ? 'rgba(216,71,43,0.4)' : INK.lineStrong}`,
                    padding: '9px 12px',
                    opacity: local,
                    background: i === 2 ? 'rgba(216,71,43,0.04)' : 'transparent',
                  }}
                >
                  <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>{t}</div>
                  <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, marginTop: 3 }}>{s}</div>
                </div>
              </React.Fragment>
            );
          })}
          <div style={{ marginTop: 12, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red, letterSpacing: '0.06em' }}>
            MORE MOVING PARTS
          </div>
        </div>
      </Panel>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 820,
          width: 1660,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: `1px solid ${INK.lineStrong}`,
          paddingTop: 20,
          opacity: progress(frame, 380, 430),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>THE TURN</span>
          <span style={{ fontFamily: INK_FONT.serif, fontSize: 34, color: INK.ink }}>
            能不能直接学「一段时间的平均速度」？
          </span>
        </div>
        <div style={{ display: 'flex', gap: 9 }}>
          <Chip active>NO TEACHER</Chip>
          <Chip active>NO CURRICULUM</Chip>
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 05 — method I                                                       */
/* ------------------------------------------------------------------ */

const FormulaBeat: React.FC<{
  label: string;
  tex: string;
  secondTex?: string;
  caption: React.ReactNode;
  start: number;
  dim?: boolean;
  size?: number;
  secondSize?: number;
  marker?: boolean;
  style?: React.CSSProperties;
}> = ({ label, tex, secondTex, caption, start, dim = false, size = 34, secondSize = 24, marker = false, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  const markerP = progress(frame, start + 4, start + 26);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        opacity: p * (dim ? 0.34 : 1),
        transform: `translateY(${mix(8, 0, p)}px)`,
        transition: 'opacity 140ms linear',
        ...style,
      }}
    >
      <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.14em', color: dim ? INK.muted : INK.blue }}>{label}</div>
      <div style={{ position: 'relative', display: 'inline-block', marginTop: 3 }}>
        <InkMath tex={tex} display size={size} color={dim ? INK.muted : INK.blue} />
        {marker ? (
          <div
            style={{
              position: 'absolute',
              left: 2,
              bottom: -3,
              height: 6,
              width: `${markerP * 42}%`,
              background: INK.yellow,
              opacity: 0.4,
              transform: 'rotate(-0.4deg)',
            }}
          />
        ) : null}
      </div>
      {secondTex ? (
        <div style={{ marginTop: 2 }}>
          <InkMath tex={secondTex} display size={secondSize} color={dim ? INK.muted : INK.blue} />
        </div>
      ) : null}
      <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.45, color: INK.muted }}>{caption}</div>
    </div>
  );
};

export const MethodOne: React.FC = () => {
  const frame = useCurrentFrame();
  const chordP = progress(frame, 20, 94);
  const intervalP = progress(frame, 24, 90);
  const triangleP = progress(frame, 190, 276);
  const tangentP = progress(frame, 350, 446);
  const netP = progress(frame, 536, 610);
  const active = frame < 178 ? 0 : frame < 352 ? 1 : frame < 536 ? 2 : 3;

  const vTip = tangentAt(PATH_A, 0, 1.35);
  const chordLabel = 'u';

  return (
    <Page>
      <SceneTag index="05" label="METHOD I / THE MEANFLOW IDENTITY" />
      <div style={{ position: 'absolute', left: 120, top: 190, width: 1500 }}>
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 54, fontWeight: 600, letterSpacing: '-0.04em', color: INK.ink }}>
          把弦写成可训练的对象。
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 292 }}>
        <TwoIslandSheet
          width={560}
          height={560}
          label="TOY / INTERVAL [r, t]"
          index="FIG. 05"
          caption="SCHEMATIC / SAME TWO-ISLAND TOY"
        >
          <InkPath path={PATH_A} p={1} color={INK.blue} width={2.1} opacity={0.9} />
          <ToyArrow from={PROBE_START} to={ISLAND_A} color={INK.orange} width={3.1} p={chordP} label={chordLabel} labelDx={-8} labelDy={-12} labelSize={13} />
          <ToyArrow from={PROBE_START} to={vTip} color={INK.blue} width={2.2} p={triangleP} label="v" labelDx={8} labelDy={-7} labelSize={12} />
          <ToyArrow from={ISLAND_A} to={vTip} color={INK.red} width={1.8} dashed p={triangleP} opacity={0.82} />
          <SvgText at={{ x: -1.02, y: 0.82 }} color={INK.red} size={9} opacity={triangleP}>
            (t−r) du/dt
          </SvgText>
          <SvgText at={{ x: 0.1, y: -0.2 }} color={INK.blue} size={11}>P = z_t</SvgText>
          <SvgText at={{ x: -2.3, y: 0.22 }} color={INK.green} size={11}>z_r = A</SvgText>
          <SvgText at={{ x: -0.96, y: -0.32 }} color={INK.orange} size={10}>u = chord</SvgText>
          <TangentArrows path={PATH_A} params={[0.06, 0.22, 0.42, 0.62, 0.82, 0.95]} length={0.25} p={tangentP} width={1.1} />
        </TwoIslandSheet>
        <div style={{ width: 560, marginTop: 8, opacity: intervalP }}>
          <IntervalBar width={560} tPct={8} rPct={64} compact />
        </div>
        <div style={{ width: 560, marginTop: 10, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.05em', lineHeight: 1.5, color: INK.muted, opacity: netP }}>
          NO INTEGRAL AT TRAINING · 训练只算恒等式与 JVP
        </div>
      </div>

      <div style={{ position: 'absolute', left: 760, top: 286, width: 1000, height: 674 }}>
        <FormulaBeat
          label="AVERAGE VELOCITY / 定义"
          tex={'u(z_t,r,t)=\\frac{1}{t-r}\\int_r^t v(z_\\tau,\\tau)\\,d\\tau'}
          caption={
            <>
              位移 ÷ 时间。<span style={{ color: INK.ink }}>u 不是切线，是弦。</span>
            </>
          }
          start={0}
          dim={active !== 0}
          size={31}
          marker
          style={{ top: 0 }}
        />
        <FormulaBeat
          label="MEANFLOW IDENTITY / 恒等式"
          tex={'u(z_t,r,t)=v(z_t,t)-\\textcolor{#D8472B}{(t-r)\\frac{d}{dt}u(z_t,r,t)}'}
          secondTex={'\\frac{d}{dt}\\left[(t-r)u(z_t,r,t)\\right]=v(z_t,t)'}
          secondSize={19}
          caption="对 (t−r)u 求导，再移项；不需要近似。"
          start={178}
          dim={active !== 1}
          size={31}
          marker
          style={{ top: 172 }}
        />
        <FormulaBeat
          label="TOTAL DERIVATIVE / 全导数"
          tex={'\\frac{d}{dt}u(z_t,r,t)=v(z_t,t)\\,\\partial_z u+\\partial_t u'}
          caption="沿 JVP 切线 (v, 0, 1)：z 动、r 固定、t 动。"
          start={352}
          dim={active !== 2}
          size={31}
          style={{ top: 344 }}
        />
        <FormulaBeat
          label="TRAINING OBJECTIVE / 目标"
          tex={'\\mathcal{L}(\\theta)=\\mathbb{E}\\left\\|u_\\theta(z_t,r,t)-\\operatorname{sg}(u_{\\mathrm{tgt}})\\right\\|_2^2'}
          secondTex={'u_{\\mathrm{tgt}}=v_t-(t-r)\\left(v_t\\,\\partial_z u_\\theta+\\partial_t u_\\theta\\right)'}
          caption={
            <>
              <span style={{ color: INK.red }}>sg = stop-gradient</span>；v_t = ε − x。训练从不计算积分。
            </>
          }
          start={536}
          dim={active !== 3}
          size={29}
          secondSize={20}
          marker
          style={{ top: 516 }}
        />
      </div>

      <div style={{ position: 'absolute', left: 760, top: 282, width: 1000, display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ opacity: progress(frame, 380, 420) }}>
          <Stamp color={INK.blue} start={380}>
            JVP · ONE FORWARD-MODE DERIVATIVE
          </Stamp>
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 06 — method II                                                      */
/* ------------------------------------------------------------------ */

const Stage: React.FC<{
  n: string;
  title: React.ReactNode;
  children: React.ReactNode;
  start: number;
  style?: React.CSSProperties;
}> = ({ n, title, children, start, style }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 18);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: 1080,
        borderTop: `1px solid ${INK.lineStrong}`,
        paddingTop: 12,
        opacity: p,
        transform: `translateY(${mix(10, 0, p)}px)`,
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.blue }}>{n}</span>
        <span style={{ fontFamily: INK_FONT.sans, fontSize: 22, fontWeight: 600, color: INK.ink }}>{title}</span>
      </div>
      {children}
    </div>
  );
};

const NotUsed: React.FC<{ label: string; n: string; start: number }> = ({ label, n, start }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + 15);
  return (
    <div
      style={{
        position: 'relative',
        width: 380,
        border: `1px solid rgba(216,71,43,0.35)`,
        padding: '11px 14px',
        opacity: p * 0.86,
        background: 'rgba(216,71,43,0.035)',
      }}
    >
      <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red, letterSpacing: '0.12em' }}>{n}</div>
      <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>{label}</div>
      <div
        style={{
          position: 'absolute',
          left: 10,
          top: '54%',
          width: '78%',
          height: 1.4,
          background: INK.red,
          transform: 'rotate(-3deg)',
        }}
      />
      <div style={{ position: 'absolute', right: 10, top: 10, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>×</div>
    </div>
  );
};

export const MethodTwo: React.FC = () => {
  const frame = useCurrentFrame();
  const row2 = progress(frame, 150, 230);
  const sampleP = progress(frame, 390, 470);
  const noUseP = progress(frame, 430, 500);

  return (
    <Page>
      <SceneTag index="06" label="METHOD II / TRAINING LOOP" />
      <div style={{ position: 'absolute', left: 120, top: 190, width: 1600 }}>
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 52, fontWeight: 600, letterSpacing: '-0.04em', color: INK.ink }}>
          一个网络，一次 JVP，没有老师。
        </div>
        <div style={{ marginTop: 11, fontFamily: INK_FONT.sans, fontSize: 22, color: INK.muted }}>
          参数化 u_θ(z_t, r, t)；只用真实图像和高斯噪声，不用教师轨迹 · SCHEMATIC
        </div>
      </div>

      <Stage n="01" title="采样数据与两个时间" start={46} style={{ top: 292, left: 120 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.ink2 }}>
          <span style={{ border: `1px solid ${INK.line}`, padding: '4px 9px' }}>x ~ p_data</span>
          <span>+</span>
          <span style={{ border: `1px solid ${INK.line}`, padding: '4px 9px' }}>ε ~ N(0, I)</span>
          <span style={{ color: INK.blue }}>→</span>
          <InkMath tex={'z_t=(1-t)x+t\\epsilon'} display={false} size={22} color={INK.blue} />
          <span style={{ color: INK.muted }}>·</span>
          <InkMath tex={'v_t=\\epsilon-x'} display={false} size={22} color={INK.blue} />
        </div>
        <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
          取 t &gt; r；默认 75% 的样本取 r = t，25% 取 r ≠ t（B/4 消融里最好）。v_t 由真实图像和噪声构造，不是教师输出。
        </div>
      </Stage>

      <Stage n="02" title="网络输出平均速度；JVP 给出它自己的时间导数" start={150} style={{ top: 442, left: 120 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 12 }}>
          <div style={{ border: `1.5px solid ${INK.blue}`, padding: '8px 16px', fontFamily: INK_FONT.mono, fontSize: 20, color: INK.blue }}>
            u_θ(z_t, r, t)
          </div>
          <span style={{ color: INK.blue }}>→</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.ink2 }}>JVP tangent</span>
          <InkMath tex={'(v_t,0,1)'} display={false} size={21} color={INK.blue} />
          <span style={{ color: INK.blue }}>→</span>
          <InkMath tex={'\\frac{d}{dt}u_\\theta=v_t\\,\\partial_z u_\\theta+\\partial_t u_\\theta'} display={false} size={21} color={INK.blue} />
        </div>
        <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
          r 固定，所以没有 ∂r 项；这就是一次前向模式微分，不是有限差分。
        </div>
      </Stage>

      <Stage n="03" title="目标用 stop-gradient；只更新 u_θ" start={270} style={{ top: 606, left: 120 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10 }}>
          <InkMath tex={'u_{\\mathrm{tgt}}=v_t-(t-r)\\left(v_t\\,\\partial_z u_\\theta+\\partial_t u_\\theta\\right)'} display={false} size={20} color={INK.blue} />
          <span style={{ color: INK.muted }}>·</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.red }}>sg(u_tgt)</span>
          <span style={{ color: INK.blue }}>→</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.ink2 }}>L2 loss</span>
        </div>
        <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
          sg 阻止对 JVP 的二阶反传；r = t 时目标退化为 v_t，网络同时学会瞬时速度。
        </div>
      </Stage>

      <div style={{ position: 'absolute', left: 1260, top: 292, width: 520 }}>
        <div style={{ opacity: sampleP, transform: `translateY(${mix(10, 0, sampleP)}px)` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Stamp color={INK.blue} start={390}>1 NFE</Stamp>
            <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>INFERENCE</span>
          </div>
          <div style={{ marginTop: 14, borderTop: `1px solid ${INK.line}`, paddingTop: 10 }}>
            <InkMath tex={'z_0=z_1-u_\\theta(z_1,0,1)'} display={false} size={22} color={INK.blue} />
            <div style={{ marginTop: 4, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
              z_1 = ε ~ prior · one network call
            </div>
            <div style={{ marginTop: 4, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted }}>
              general r: z_r = z_t − (t−r) u_θ(z_t,r,t)
            </div>
          </div>
        </div>

        <div style={{ marginTop: 22, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <TwoTimePlane size={196} p={row2} />
          <div style={{ width: 270, marginTop: 8 }}>
            <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.ink2 }}>
              <span style={{ color: INK.green }}>r = t</span>：u = v，JVP 项为 0，退化成 Flow Matching。
            </div>
            <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.muted }}>
              对角线锚住瞬时速度；非对角样本教它跨区间。
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18, borderTop: `1px solid ${INK.line}`, paddingTop: 10, opacity: noUseP }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.red }}>CFG / GUIDANCE</div>
          <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.ink2 }}>
            训练时 10% 丢类别；引导场直接学进网络。采样仍是一次前向。
          </div>
        </div>
        <div style={{ marginTop: 12, fontFamily: INK_FONT.mono, fontSize: 14, lineHeight: 1.6, color: INK.muted, opacity: noUseP }}>
          JVP overhead &lt; 20% training wall-clock (JAX / TPU)
          <br />
          trainable: all of u_θ · nothing frozen
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 786, width: 1660, opacity: noUseP }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.red }}>NOT USED IN MEANFLOW</div>
          <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>没有交替更新、课程或预计算对</div>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <NotUsed n="01" label="教师模型 / teacher" start={430} />
          <NotUsed n="02" label="假评论家 / fake critic" start={438} />
          <NotUsed n="03" label="预计算配对 / precomputed pairs" start={446} />
          <NotUsed n="04" label="课程 / curriculum" start={454} />
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 07 — evidence                                                       */
/* ------------------------------------------------------------------ */

const Caveat: React.FC<{ k: string; v: string; color?: string }> = ({ k, v, color = INK.ink2 }) => (
  <div style={{ display: 'flex', gap: 9, alignItems: 'baseline' }}>
    <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: color, minWidth: 74 }}>{k}</span>
    <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted, lineHeight: 1.5 }}>{v}</span>
  </div>
);

export const Evidence: React.FC = () => {
  const frame = useCurrentFrame();
  const numP = progress(frame, 18, 58);
  const chartP = progress(frame, 42, 130);
  const tableP = progress(frame, 170, 240);
  const negP = progress(frame, 300, 360);
  const caveatP = progress(frame, 390, 450);

  return (
    <Page>
      <SceneTag index="07" label="EVIDENCE / ONE FORWARD" />
      <div style={{ position: 'absolute', left: 120, top: 190, width: 1600 }}>
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 56, fontWeight: 600, letterSpacing: '-0.045em', color: INK.ink }}>
          一次前向，<span style={{ color: INK.orange }}>3.43</span>。
        </div>
        <div style={{ marginTop: 9, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.muted }}>
          ImageNet-256×256 · class-conditional · FID-50K · lower is better
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 300, width: 560, opacity: numP, transform: `translateY(${mix(14, 0, numP)}px)` }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={{ fontFamily: INK_FONT.display, fontSize: 172, lineHeight: 0.82, color: INK.ink }}>3.43</span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>FID-50K</span>
        </div>
        <div style={{ marginTop: 12, fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 1.75, color: INK.ink2 }}>
          1 NFE · XL/2 · 676M · 240 epochs
          <br />
          trained from scratch
        </div>
        <div
          style={{
            marginTop: 18,
            border: `1px solid ${INK.red}`,
            background: 'rgba(216,71,43,0.04)',
            padding: '10px 12px',
            width: 430,
          }}
        >
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.red }}>
            CFG FOLDED INTO THE FIELD
          </div>
          <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.55, color: INK.ink2 }}>
            不是 unguided；仍是一次网络评估。别把它读成「无引导的 3.43」。
          </div>
        </div>
        <div style={{ marginTop: 12, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.6, color: INK.muted }}>
          CFG 消融（B/4 · 80 epochs）：无 CFG（ω=1）→ 61.06；ω=3 → 15.53。
        </div>
      </div>

      <div style={{ position: 'absolute', left: 760, top: 260, width: 1000 }}>
        <div style={{ display: 'flex', gap: 18, fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.06em' }}>
          <span><span style={{ color: INK.orange }}>●</span> 1 NFE</span>
          <span><span style={{ color: INK.blue }}>●</span> 2 NFE</span>
          <span><span style={{ color: INK.muted }}>●</span> multi-step reference</span>
        </div>
        <FidAxis width={1000} p={chartP} highlight={3.43} style={{ marginTop: 4 }} />
      </div>

      <div style={{ position: 'absolute', left: 760, top: 574, width: 1000, opacity: tableP }}>
        <div style={{ display: 'flex', gap: 30, borderTop: `1px solid ${INK.lineStrong}`, paddingTop: 12 }}>
          <div style={{ width: 300 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.orange, letterSpacing: '0.08em' }}>1 NFE LADDER</div>
            <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.muted }}>
              B/2 6.17 · M/2 5.01
              <br />
              L/2 3.84 · XL/2 3.43
            </div>
          </div>
          <div style={{ width: 310 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.blue, letterSpacing: '0.08em' }}>2 NFE</div>
            <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.muted }}>
              XL/2 2.93
              <br />
              XL/2+ 2.20（1000 epochs）
            </div>
          </div>
          <div style={{ width: 320 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.muted, letterSpacing: '0.08em' }}>REFERENCE</div>
            <div style={{ marginTop: 4, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.65, color: INK.muted }}>
              DiT-XL/2 2.27 @ 250×2
              <br />
              SiT-XL/2 2.06 @ 250×2
            </div>
          </div>
        </div>
        <div style={{ marginTop: 10, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.red }}>
          still behind strong multi-step systems：3.43 vs 2.06，差距缩小但没有消失。
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 742, width: 1660, opacity: negP }}>
        <div style={{ display: 'flex', gap: 26 }}>
          <div style={{ width: 520, borderTop: `1px solid ${INK.red}`, paddingTop: 11 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.red }}>NEGATIVE RESULT / ABLATION</div>
            <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>
              0% r ≠ t → FID <span style={{ color: INK.red }}>328.91</span>
            </div>
            <div style={{ marginTop: 3, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.5, color: INK.muted }}>
              B/4 · 80 epochs · off the chart。两时间目标在承担主要工作。
            </div>
          </div>
          <div style={{ width: 470, borderTop: `1px solid ${INK.lineStrong}`, paddingTop: 11 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.ink2 }}>CIFAR-10</div>
            <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>
              1 NFE · FID 2.92 · ~55M U-Net
            </div>
            <div style={{ marginTop: 3, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
              unconditional；no EDM preconditioner。
            </div>
          </div>
          <div style={{ width: 560, opacity: caveatP }}>
            <Caveat k="JVP" v="训练需要 JVP；论文报 <20% wall-clock（JAX / TPU），不是推理成本。" />
            <Caveat k="SCOPE" v="ImageNet / CIFAR only；没有 text-to-image 或 video。" />
            <Caveat k="CODE" v="论文和 OpenReview 都没有链接官方实现。" />
          </div>
        </div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 08 — synthesis                                                      */
/* ------------------------------------------------------------------ */

export const Synthesis: React.FC = () => {
  const frame = useCurrentFrame();
  const p1 = progress(frame, 20, 60);
  const p2 = progress(frame, 90, 140);
  const p3 = progress(frame, 210, 270);
  const p4 = progress(frame, 330, 390);

  return (
    <Page>
      <SceneTag index="08" label="SYNTHESIS / TEACHER-FREE BRANCH" />
      <div style={{ position: 'absolute', left: 120, top: 190, width: 1600 }}>
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 56, fontWeight: 600, letterSpacing: '-0.04em', color: INK.ink }}>
          老师被拿掉之后。
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 296, width: 720 }}>
        <ToyFrame label="TEACHER-FREE / SCHEMATIC" index="FIG. 08" style={{ width: 700, height: 480 }} caption="SCHEMATIC / FIELD LEARNING, NOT DISTILLATION">
          <svg viewBox="0 0 700 480" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <g opacity={p1}>
              <rect x="470" y="44" width="170" height="58" fill="none" stroke={INK.red} strokeDasharray="5 5" />
              <text x="555" y="68" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>TEACHER</text>
              <text x="555" y="84" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>NOT USED</text>
              <line x1="486" y1="50" x2="624" y2="96" stroke={INK.red} strokeWidth="1.6" />
            </g>
            <g opacity={p2}>
              <rect x="40" y="168" width="170" height="92" fill="none" stroke={INK.lineStrong} />
              <text x="125" y="196" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>PRIOR</text>
              <text x="125" y="214" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>ε ~ N(0,I)</text>
              {Array.from({ length: 16 }, (_, i) => (
                <circle
                  key={i}
                  cx={80 + rand(50 + i * 3.1) * 90}
                  cy={232 + rand(90 + i * 4.7) * 20}
                  r="2.2"
                  fill={INK.gray}
                  opacity="0.55"
                />
              ))}
              <line x1="212" y1="214" x2="278" y2="214" stroke={INK.blue} strokeWidth="1.6" markerEnd="url(#syn-arrow)" />
              <defs>
                <marker id="syn-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L6.5,3 L0,6" fill="none" stroke={INK.blue} strokeWidth="1.2" />
                </marker>
              </defs>
              <rect x="282" y="174" width="180" height="80" fill="rgba(31,59,224,0.05)" stroke={INK.blue} />
              <text x="372" y="205" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="14" fill={INK.blue}>u_θ(z, r, t)</text>
              <text x="372" y="224" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>average velocity</text>
              <text x="372" y="240" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>one network</text>
              <line x1="464" y1="214" x2="522" y2="214" stroke={INK.orange} strokeWidth="2.4" markerEnd="url(#syn-arrow2)" />
              <defs>
                <marker id="syn-arrow2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L6.5,3 L0,6" fill="none" stroke={INK.orange} strokeWidth="1.2" />
                </marker>
              </defs>
              <circle cx="590" cy="214" r="20" fill="rgba(46,107,86,0.10)" stroke={INK.green} />
              <circle cx="590" cy="214" r="5" fill={INK.green} />
              <text x="590" y="252" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.green}>ONE STEP</text>
            </g>
            <g opacity={p1}>
              <text x="40" y="330" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>DATA + NOISE</text>
              <text x="40" y="350" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>NO TEACHER TRAJECTORIES</text>
            </g>
            <g opacity={p3}>
              <text x="40" y="420" fontFamily={INK_FONT.sans} fontSize="14" fill={INK.ink2}>
                学的是场，不是老师的输出分布。
              </text>
            </g>
          </svg>
        </ToyFrame>
      </div>

      <div style={{ position: 'absolute', left: 900, top: 300, width: 880 }}>
        <div style={{ opacity: p2 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>WHAT CHANGED</div>
          <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
            一步模型可以从零训练：不需要教师、假评论家或蒸馏。目标从「模仿分布」变成「满足场的恒等式」。
          </div>
        </div>
        <div style={{ marginTop: 30, opacity: p3 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.red }}>WHAT IT LEAVES OPEN</div>
          <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
            从零训练很贵；网络从第一层就要接 (z, r, t)；论文只覆盖 ImageNet / CIFAR。
          </div>
        </div>
        <div style={{ marginTop: 30, borderTop: `1px solid ${INK.lineStrong}`, paddingTop: 16, opacity: p4 }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.blue }}>NEXT / D-06</div>
          <div style={{ marginTop: 7, fontFamily: INK_FONT.serif, fontSize: 27, lineHeight: 1.4, color: INK.ink }}>
            已经很强的流模型，能不能直接改造成流映射？
          </div>
          <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.6, color: INK.muted }}>
            下一集把同一个网络切成 encoder / decoder：一个只看现在，一个只看目的地。
          </div>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color: INK.muted, marginBottom: 4 }}>D-06 PRE-FLASH / SCHEMATIC</div>
            <svg viewBox="0 0 430 86" style={{ width: 430, height: 86 }}>
              <rect x="2" y="8" width="426" height="54" fill="none" stroke={INK.lineStrong} />
              <line x1="214" y1="8" x2="214" y2="62" stroke={INK.blue} strokeDasharray="5 4" />
              <text x="108" y="30" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.ink}>ENCODER</text>
              <text x="108" y="46" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>only t</text>
              <text x="322" y="30" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.ink}>DECODER</text>
              <text x="322" y="46" textAnchor="middle" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>only r</text>
              <line x1="146" y1="72" x2="214" y2="72" stroke={INK.blue} strokeWidth="1.2" markerEnd="url(#syn-split)" />
              <defs>
                <marker id="syn-split" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto">
                  <path d="M0,0 L5.5,2.5 L0,5" fill="none" stroke={INK.blue} strokeWidth="1" />
                </marker>
              </defs>
              <text x="222" y="76" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>reuse weights</text>
            </svg>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 820,
          width: 1660,
          borderTop: `1px solid ${INK.lineStrong}`,
          paddingTop: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: p4,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.red }}>DMD FAMILY</span>
          <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>teacher → student</span>
          <span style={{ width: 60, height: 1, background: INK.lineStrong }} />
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: INK.blue }}>MEANFLOW</span>
          <span style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>data → average velocity → flow map</span>
        </div>
        <div style={{ fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>same goal: fewer calls</div>
      </div>
    </Page>
  );
};

/* ------------------------------------------------------------------ */
/* 09 — citation                                                       */
/* ------------------------------------------------------------------ */

export const Citation: React.FC = () => {
  const frame = useCurrentFrame();
  const p = progress(frame, 0, 6);

  return (
    <Page>
      <SceneTag index="09" label="CITATION / SOURCE" />
      <div style={{ position: 'absolute', left: 120, top: 270, width: 1600, opacity: p }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.blue }}>
          NEURIPS 2025 ORAL / PAPER
        </div>
        <div style={{ marginTop: 12, fontFamily: INK_FONT.serif, fontSize: 52, lineHeight: 1.18, letterSpacing: '-0.035em', color: INK.ink, maxWidth: 1450 }}>
          Mean Flows for One-step Generative Modeling
        </div>
        <div style={{ marginTop: 18, fontFamily: INK_FONT.mono, fontSize: 16, lineHeight: 1.7, color: INK.ink2 }}>
          Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He
        </div>
        <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>NeurIPS 2025 oral</span>
          <span style={{ width: 1, height: 15, background: INK.lineStrong }} />
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 20, color: INK.blue }}>arXiv:2505.13447</span>
        </div>
        <div style={{ marginTop: 14, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.red }}>
          NO OFFICIAL CODE LINKED FROM THE PAPER OR OPENREVIEW
        </div>
        <div style={{ marginTop: 8, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted }}>
          第三方仓库不是作者官方实现，不要标 official。
        </div>
        <div style={{ position: 'absolute', left: 0, top: 470, width: 1660, borderTop: `1px solid ${INK.line}`, paddingTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: INK_FONT.mono, fontSize: 16, letterSpacing: '0.08em', color: INK.muted }}>
            <span>SCHEMATIC DIAGRAMS / NOT PAPER FIGURES · 示意图为解释用，不是论文原图</span>
            <span>D-05 · MEANFLOW · 2′30″</span>
          </div>
        </div>
      </div>
    </Page>
  );
};
