import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT, Stamp } from '../../../../video-kit/ink';
import { clamp, progress } from '../../../../anim';
import { BandRibbon, FourBandToy, Mono, SceneHead } from './visuals';

const CriticGap: React.FC<{ reveal: number }> = ({ reveal }) => {
  const r = clamp(reveal, 0, 1);
  return (
    <svg width={250} height={160} viewBox="0 0 250 160" style={{ opacity: r }}>
      <defs>
        <marker id="syn-blue" markerWidth="7" markerHeight="7" refX="5.5" refY="2.8" orient="auto">
          <path d="M0,0 L5.5,2.8 L0,5.6" fill="none" stroke={INK.blue} strokeWidth="1.1" />
        </marker>
        <marker id="syn-red" markerWidth="7" markerHeight="7" refX="5.5" refY="2.8" orient="auto">
          <path d="M0,0 L5.5,2.8 L0,5.6" fill="none" stroke={INK.red} strokeWidth="1.1" />
        </marker>
      </defs>
      <circle cx="112" cy="92" r="5" fill={INK.ink} />
      <line x1="112" y1="92" x2="186" y2="38" stroke={INK.blue} strokeWidth="2" markerEnd="url(#syn-blue)" />
      <line x1="112" y1="92" x2="196" y2="58" stroke={INK.red} strokeWidth="2" markerEnd="url(#syn-red)" />
      <path d="M 186 38 Q 198 46 196 58" fill="none" stroke={INK.red} strokeWidth="1.2" strokeDasharray="3 3" />
      <text x="200" y="42" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.blue}>T</text>
      <text x="204" y="64" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>Fₖ</text>
      <text x="198" y="82" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.red}>e</text>
      <text x="12" y="140" fontFamily={INK_FONT.mono} fontSize="12" fill={INK.muted}>CRITIC ERROR REMAINS</text>
    </svg>
  );
};

const FamilyNode: React.FC<{
  code: string;
  role: string;
  state: 'past' | 'now' | 'next';
  x: number;
}> = ({ code, role, state, x }) => {
  const color = state === 'now' ? INK.green : state === 'next' ? INK.red : INK.muted;
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: 220 }}>
      <div style={{ width: 9, height: 9, borderRadius: '50%', background: state === 'past' ? INK.lineStrong : color, marginBottom: 12 }} />
      <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.08em', color }}>{code}</div>
      <div style={{ marginTop: 5, fontFamily: INK_FONT.sans, fontSize: 16, color: INK.muted, lineHeight: 1.45 }}>{role}</div>
    </div>
  );
};

export const Synthesis: React.FC = () => {
  const frame = useCurrentFrame();
  const toy = progress(frame, 0, 26);
  const ribbons = progress(frame, 56, 100);
  const timeline = progress(frame, 120, 168);
  const caveats = progress(frame, 220, 268);
  const handoff = progress(frame, 340, 390);
  const next = progress(frame, 420, 458);
  return (
    <AbsoluteFill>
      <SceneHead
        index="08"
        kicker="SYNTHESIS / CAPACITY ACROSS SNR"
        title={
          <span>
            时间也是容量：<span style={{ color: INK.green }}>把责任切开</span>，不靠一个学生硬扛。
          </span>
        }
        start={2}
        size={46}
      />

      <div style={{ position: 'absolute', left: 120, top: 252, opacity: toy }}>
        <FourBandToy
          width={380}
          height={380}
          mode="four"
          bandFloat={3}
          probeU={1}
          caption="FINAL STATE / BOTH ISLANDS + DETAIL / SCHEMATIC"
        />
      </div>

      <div style={{ position: 'absolute', left: 520, top: 258, width: 180, opacity: ribbons }}>
        <Mono style={{ color: INK.orange }}>FOUR STAMPS / FINAL STATE</Mono>
        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 7 }}>
          {['E1', 'E2', 'E3', 'E4'].map((e, i) => (
            <Stamp key={e} start={96 + i * 8} color={INK.orange} style={{ fontSize: 14, padding: '4px 7px' }}>
              {e} / OWN BAND
            </Stamp>
          ))}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 670, width: 600, opacity: ribbons }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.red, marginBottom: 32 }}>
          ONE EXPERT / FOUR RESPONSIBILITIES
        </div>
        <BandRibbon width={560} mode="single" compact reveal={ribbons} />
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.green, marginTop: 18, marginBottom: 36 }}>
          FOUR EXPERTS / FOUR SHORT JUMPS
        </div>
        <BandRibbon width={560} mode="four" compact active={3} reveal={ribbons} />
      </div>

      <div style={{ position: 'absolute', left: 760, top: 260, width: 1040, opacity: timeline }}>
        <Mono style={{ color: INK.green }}>POSITION IN THE FAMILY / SCHEMATIC</Mono>
        <div style={{ position: 'relative', height: 130, marginTop: 26 }}>
          <div style={{ position: 'absolute', left: 4, right: 100, top: 4, height: 1, background: INK.line }} />
          <FamilyNode code="D-01 / DMD" role="匹配分布" state="past" x={0} />
          <FamilyNode code="D-02 / DECOUPLED" role="CFG + DM / 两个时钟" state="past" x={250} />
          <FamilyNode code="D-03 / PHASED" role="按 SNR 分区" state="now" x={500} />
          <FamilyNode code="D-04 / PDMD" role="清理更新方向" state="next" x={750} />
        </div>
        <div style={{ marginTop: 6, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2, width: 940 }}>
          Phased DMD 的新轴不是“把单个学生做大”，而是<span style={{ color: INK.green }}>“按 SNR 分工”</span>：
          每个专家只在一个 SNR 段里做分布匹配。
        </div>
      </div>

      <div style={{ position: 'absolute', left: 760, top: 500, width: 1040, opacity: caveats }}>
        <div style={{ borderTop: `1px solid ${INK.ink}`, paddingTop: 12, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>
          THE COST / WHAT TO WATCH
        </div>
        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '13px 32px' }}>
          {[
            ['阶段数 / 边界', '新的超参数；不是免费的容量开关。'],
            ['专家开销', '部署要带多个专家；显存和路由成本上升。'],
            ['训练复杂度', '多阶段串行；fake 数量随阶段增加。'],
            ['证据边界', '主要是 Wan/Qwen 视频与多样性；没有标准图像 FID。'],
          ].map(([h, b], i) => (
            <div key={h} style={{ display: 'flex', gap: 12 }}>
              <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, color: i === 3 ? INK.red : INK.blue, paddingTop: 3 }}>0{i + 1}</span>
              <div>
                <div style={{ fontFamily: INK_FONT.sans, fontSize: 20, color: INK.ink }}>{h}</div>
                <div style={{ marginTop: 3, fontFamily: INK_FONT.sans, fontSize: 16, lineHeight: 1.5, color: INK.muted }}>{b}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 760, top: 720, width: 1040, opacity: handoff }}>
        <div style={{ height: 1, background: INK.line }} />
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'flex-start', gap: 32 }}>
          <CriticGap reveal={handoff} />
          <div style={{ width: 740 }}>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.red }}>WHAT IT DOES NOT FIX</div>
            <div style={{ marginTop: 9, fontFamily: INK_FONT.serif, fontSize: 31, fontWeight: 600, letterSpacing: '-0.03em', color: INK.ink }}>
              分段缓解了容量瓶颈，也让每段只记一个梯度步；但主结果仍用 SGTS，F<sub>k</sub> 仍会错。
            </div>
            <div style={{ marginTop: 10, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.65, color: INK.ink2 }}>
              评论家的误差还会顺着更新累积。下一集不增加专家，而是
              <span style={{ color: INK.red }}> 把错误方向投影掉</span>。
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: next }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 38, height: 2, background: INK.red }} />
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.11em', color: INK.red }}>NEXT / D-04</span>
          <span style={{ fontFamily: INK_FONT.serif, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em', color: INK.ink }}>把错误方向投影掉</span>
        </div>
        <Stamp start={430} color={INK.green} style={{ fontSize: 14 }}>CAPACITY ACROSS SNR</Stamp>
      </div>

    </AbsoluteFill>
  );
};
