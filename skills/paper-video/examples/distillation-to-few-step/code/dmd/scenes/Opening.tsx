import React from 'react';
import { useCurrentFrame } from 'remotion';
import { INK, INK_FONT } from '../../../../../video-kit/ink/theme';
import { InkKicker, Stamp, Marker } from '../../../../../video-kit/ink/kit';
import { toyMap, CleanlinessRibbon } from '../../../../../video-kit/ink/toy';
import { easeOutExpo, mix, progress } from '../../../../../anim';
import {
  ToySheet,
  ToyLegend,
  YFlow,
  bezA,
  ProbeAt,
  CompassArrow,
} from '../components';

const pathFrom = (fn: (u: number) => { x: number; y: number }, n = 64) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const p = toyMap(fn(i / n).x, fn(i / n).y);
    return `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`;
  }).join(' ');

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const head = progress(frame, 0, 18);
  const body = progress(frame, 12, 34);
  const toyIn = progress(frame, 0, 22);
  const run = progress(frame, 54, 176);
  const reset = progress(frame, 196, 216);
  const jump = progress(frame, 226, 252);
  const miss = progress(frame, 250, 264);
  const question = progress(frame, 244, 266);
  const steps = Math.round(run * 50);
  const bp = bezA(run);
  const px = mix(bp.x, 0, reset);
  const py = mix(bp.y, 0, reset);
  const land = { x: 0.15, y: 1.05 };
  const jx = mix(0, land.x, jump);
  const jy = mix(0, land.y, jump);
  const nfe = jump > 0.02 ? 1 : steps;
  const nfeOpacity = progress(frame, 20, 40);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <InkKicker index="01" start={0} style={{ position: 'absolute', left: 120, top: 150 }} >COLD OPEN / ONE JUMP</InkKicker>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 212,
          width: 850,
          opacity: head,
          transform: `translateY(${mix(22, 0, head)}px)`,
        }}
      >
        <div style={{ fontFamily: INK_FONT.serif, fontWeight: 600, fontSize: 64, lineHeight: 1.28, letterSpacing: '-0.04em', color: INK.ink }}>
          五十小步，能到岛上。
          <br />
          只跳<span style={{ color: INK.orange }}>一次</span>，会落在哪？
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 430,
          width: 760,
          opacity: body,
          transform: `translateY(${mix(14, 0, body)}px)`,
          fontFamily: INK_FONT.sans,
          fontSize: 22,
          lineHeight: 1.8,
          color: INK.muted,
        }}
      >
        慢模型沿着弯曲的 Y 形路径，一小步一小步走到目标。
        <br />
        一步生成器只有一次机会：从噪声直接跳到数据。
      </div>

      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 600,
          opacity: body,
          display: 'flex',
          alignItems: 'baseline',
          gap: 16,
        }}
      >
        <span style={{ fontFamily: INK_FONT.display, fontSize: 92, lineHeight: 0.9, color: INK.ink, fontVariantNumeric: 'tabular-nums' }}>
          {String(nfe).padStart(2, '0')}
        </span>
        <div>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.16em', color: INK.muted }}>NETWORK CALLS</div>
          <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.ink2 }}>
            {jump > 0.02 ? '一次前向，必须直接给出落点' : '正在沿教师路径累积步数'}
          </div>
        </div>
        <span
          style={{
            marginLeft: 10,
            fontFamily: INK_FONT.mono,
            fontSize: 16,
            letterSpacing: '0.12em',
            color: jump > 0.02 ? INK.orange : INK.blue,
            opacity: nfeOpacity,
          }}
        >
          {jump > 0.02 ? '50 → 1' : '0 → 50'}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 752,
          width: 780,
          opacity: question,
          transform: `translateY(${mix(12, 0, question)}px)`,
        }}
      >
        <div style={{ width: 48, height: 1, background: INK.blue, marginBottom: 12 }} />
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 27, lineHeight: 1.5, color: INK.blue }}>
          如果只准调用一次网络，怎样才算“到对了地方”？
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 122,
          bottom: 54,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.13em',
          color: INK.muted,
          opacity: body,
        }}
      >
        ILLUSTRATIVE / 50 STEPS, NOT A PAPER SETTING
      </div>

      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 150,
          width: 680,
          opacity: toyIn,
          transform: `translateY(${mix(14, 0, toyIn)}px)`,
        }}
      >
        <ToySheet
          width={680}
          height={680}
          label="TOY UNIVERSE / TWO ISLANDS"
          index="FIG. 01 / SCHEMATIC"
          caption="GREEN target · GRAY prior · BLUE P · ORANGE jump"
        >
          <YFlow opacity={0.9} />
          <path
            d={pathFrom(bezA)}
            fill="none"
            stroke={INK.blue}
            strokeWidth="1.7"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - run}
            opacity="0.9"
          />
          {Array.from({ length: 50 }, (_, i) => {
            if (i > steps) return null;
            const q = bezA(i / 50);
            const p = toyMap(q.x, q.y);
            const major = i % 5 === 0;
            return <circle key={i} cx={p.x} cy={p.y} r={major ? 2 : 1} fill={INK.blue} opacity={major ? 0.72 : 0.38} />;
          })}
          <ProbeAt x={px} y={py} opacity={1 - 0.15 * jump} />
          {jump > 0.001 && (
            <g>
              <defs>
                <marker id="cold-jump-head" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6" fill="none" stroke={INK.orange} strokeWidth="1.3" />
                </marker>
              </defs>
              <line
                x1={toyMap(0, 0).x}
                y1={toyMap(0, 0).y}
                x2={toyMap(jx, jy).x}
                y2={toyMap(jx, jy).y}
                stroke={INK.orange}
                strokeWidth="2.1"
                strokeDasharray="5 4"
                markerEnd="url(#cold-jump-head)"
              />
              <circle cx={toyMap(jx, jy).x} cy={toyMap(jx, jy).y} r="5" fill={INK.orange} />
            </g>
          )}
          {miss > 0.01 && (
            <g opacity={miss}>
              <line
                x1={toyMap(land.x, land.y).x - 10}
                y1={toyMap(land.x, land.y).y - 10}
                x2={toyMap(land.x, land.y).x + 10}
                y2={toyMap(land.x, land.y).y + 10}
                stroke={INK.red}
                strokeWidth="1.5"
              />
              <line
                x1={toyMap(land.x, land.y).x - 10}
                y1={toyMap(land.x, land.y).y + 10}
                x2={toyMap(land.x, land.y).x + 10}
                y2={toyMap(land.x, land.y).y - 10}
                stroke={INK.red}
                strokeWidth="1.5"
              />
              <text
                x={toyMap(land.x, land.y).x + 16}
                y={toyMap(land.x, land.y).y - 14}
                fontFamily={INK_FONT.mono}
                fontSize="12"
                fill={INK.red}
              >
                MISS / empty space
              </text>
            </g>
          )}
        </ToySheet>
        <div style={{ marginTop: 10 }}>
          <ToyLegend compact />
          <div style={{ marginTop: 6 }}>
            <CleanlinessRibbon width={680} progress={0.4} />
          </div>
        </div>
      </div>
    </div>
  );
};

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const slam = progress(frame, 0, 16, easeOutExpo);
  const rule = progress(frame, 8, 30);
  const titleIn = progress(frame, 12, 34);
  const subIn = progress(frame, 20, 42);
  const qIn = progress(frame, 42, 62);
  const toyIn = progress(frame, 8, 30);
  const stampIn = progress(frame, 218, 234);
  const hint = progress(frame, 248, 266);
  const arrow = progress(frame, 34, 64);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <InkKicker index="02" start={0} style={{ position: 'absolute', left: 120, top: 150 }} >TITLE / ONE-SENTENCE THESIS</InkKicker>

      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 150,
          fontFamily: INK_FONT.mono,
          fontSize: 14,
          letterSpacing: '0.12em',
          color: INK.muted,
          opacity: subIn,
        }}
      >
        CVPR 2024 / arXiv:2311.18828
      </div>

      <div
        style={{
          position: 'absolute',
          left: 112,
          top: 206,
          opacity: Math.min(1, slam * 1.6),
          transform: `translateY(${mix(150, 0, slam)}px) scale(${mix(0.97, 1, slam)})`,
          filter: `blur(${mix(16, 0, slam)}px)`,
        }}
      >
        <span
          style={{
            fontFamily: INK_FONT.display,
            fontStyle: 'italic',
            fontWeight: 400,
            fontSize: 300,
            lineHeight: 0.8,
            letterSpacing: '-0.055em',
            color: INK.ink,
          }}
        >
          DMD
        </span>
        <span style={{ display: 'inline-block', width: 17, height: 17, background: INK.blue, marginLeft: 18, position: 'relative', top: -36 }} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 468,
          width: rule * 760,
          height: 1,
          background: INK.blue,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 490,
          fontFamily: INK_FONT.mono,
          fontSize: 16,
          letterSpacing: '0.2em',
          color: INK.blue,
          opacity: titleIn,
        }}
      >
        DISTRIBUTION MATCHING DISTILLATION
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 548,
          width: 900,
          opacity: titleIn,
          transform: `translateY(${mix(18, 0, titleIn)}px)`,
          fontFamily: INK_FONT.serif,
          fontWeight: 600,
          fontSize: 70,
          lineHeight: 1.34,
          letterSpacing: '-0.045em',
          color: INK.ink,
        }}
      >
        一步生成，
        <br />
        怎么学会<Marker>分布</Marker>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 122,
          top: 750,
          width: 780,
          opacity: subIn,
          transform: `translateY(${mix(12, 0, subIn)}px)`,
          fontFamily: INK_FONT.sans,
          fontSize: 22,
          lineHeight: 1.8,
          color: INK.muted,
        }}
      >
        不复制某一条去噪轨迹，而是让一步生成器的输出分布，
        <br />
        向教师靠拢；再用成对回归锚住模态。
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 852,
          width: 860,
          borderTop: `1px solid ${INK.lineStrong}`,
          borderBottom: `1px solid ${INK.lineStrong}`,
          padding: '14px 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: qIn,
          transform: `translateY(${mix(10, 0, qIn)}px)`,
        }}
      >
        <span style={{ fontFamily: INK_FONT.serif, fontSize: 26, color: INK.ink }}>
          分布像——具体怎么量？
        </span>
        <span style={{ fontFamily: INK_FONT.display, fontSize: 46, lineHeight: 1, color: INK.blue, fontStyle: 'italic' }}>
          ?
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 122,
          bottom: 54,
          fontFamily: INK_FONT.sans,
          fontSize: 16,
          color: INK.muted,
          opacity: hint,
        }}
      >
        接下来：一个小实验，让其中一个岛先消失。
      </div>

      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 206,
          opacity: toyIn,
          transform: `translateY(${mix(16, 0, toyIn)}px)`,
        }}
      >
        <ToySheet
          width={540}
          height={540}
          label="ONE GENERATOR CALL"
          index="THESIS FIG. / SCHEMATIC"
          caption="ORANGE G(z) lands somewhere sensible; the question is whether the probability mass matches."
        >
          <YFlow opacity={0.8} />
          <CompassArrow x={0} y={0} dx={2} dy={0} color={INK.orange} draw={arrow} label="G(z)" labelDx={-52} labelDy={-8} />
          <circle cx={toyMap(2, 0).x} cy={toyMap(2, 0).y} r="7" fill={INK.orange} opacity={arrow} />
          <circle cx={toyMap(2, 0).x} cy={toyMap(2, 0).y} r="20" fill="none" stroke={INK.orange} strokeWidth="1" strokeDasharray="3 4" opacity={0.7 * arrow} />
          <text x={toyMap(-0.1, -0.6).x} y={toyMap(-0.1, -0.6).y} fontFamily={INK_FONT.mono} fontSize="12" fill={INK.orange} opacity={arrow}>
            one jump / one NFE
          </text>
        </ToySheet>
      </div>

      <div style={{ position: 'absolute', right: 380, top: 790, opacity: stampIn }}>
        <Stamp start={218} color={INK.blue}>1 NFE / ONE JUMP</Stamp>
        <div
          style={{
            marginTop: 7,
            textAlign: 'right',
            fontFamily: INK_FONT.mono,
            fontSize: 14,
            letterSpacing: '0.06em',
            color: INK.muted,
          }}
        >
          NFE = ONE NETWORK FORWARD
        </div>
      </div>
    </div>
  );
};
