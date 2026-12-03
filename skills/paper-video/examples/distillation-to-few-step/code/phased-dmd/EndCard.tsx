import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { INK, INK_FONT, Stamp } from '../../../../video-kit/ink';
import { mix, progress } from '../../../../anim';

export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const p = progress(frame, 0, 20);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          right: 80,
          top: 110,
          fontFamily: INK_FONT.display,
          fontSize: 300,
          lineHeight: 1,
          color: 'rgba(24,24,18,0.045)',
          letterSpacing: '-0.06em',
          pointerEvents: 'none',
        }}
      >
        D-03
      </div>

      <div style={{ position: 'absolute', left: 120, top: 138, opacity: p }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 9, height: 9, background: INK.green }} />
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.15em', color: INK.ink }}>
            DISTILLATION NOTES / D-03 / CITATION
          </span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 198,
          width: 1500,
          opacity: p,
          transform: `translateY(${mix(10, 0, p)}px)`,
        }}
      >
        <div style={{ fontFamily: INK_FONT.serif, fontSize: 39, fontWeight: 600, lineHeight: 1.22, letterSpacing: '-0.025em', color: INK.ink }}>
          Phased DMD: Few-step Distribution Matching Distillation
          <br />
          via Score Matching within Subintervals
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 334, width: 1400, opacity: p }}>
        <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.13em', color: INK.muted }}>AUTHORS</div>
        <div style={{ marginTop: 7, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.55, color: INK.ink2 }}>
          Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin,
          <br />
          Tianxiang Ren, Dahua Lin, Ruihao Gong, Lei Yang
        </div>
        <div style={{ marginTop: 9, fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.06em', color: INK.muted }}>
          SenseTime Research · Beihang University
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 462, width: 1500, opacity: p }}>
        <div style={{ height: 1, background: INK.ink }} />
        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, letterSpacing: '0.06em', color: INK.ink }}>
            CVPR 2026 · pp. 41667–41676
          </div>
          <div style={{ fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>
            arXiv:2510.27684
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 530, width: 1500, opacity: p }}>
        <div style={{ display: 'flex', gap: 50, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.muted }}>PAPER / ARXIV</div>
            <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.blue }}>
              arxiv.org/abs/2510.27684
            </div>
          </div>
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.muted }}>PROJECT PAGE</div>
            <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.blue }}>
              x-niper.github.io/projects/Phased-DMD
            </div>
          </div>
          <div>
            <div style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.12em', color: INK.muted }}>ASSOCIATED RELEASE</div>
            <div style={{ marginTop: 5, fontFamily: INK_FONT.mono, fontSize: 16, color: INK.muted }}>
              ModelTC/Wan2.2-Lightning · inference LoRAs only
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 640, width: 1320, opacity: p }}>
        <div style={{ height: 1, background: INK.line }} />
        <div style={{ marginTop: 16, fontFamily: INK_FONT.sans, fontSize: 20, lineHeight: 1.7, color: INK.ink2 }}>
          <span style={{ color: INK.red, fontWeight: 600 }}>Numbers from arXiv v3.</span>{' '}
          FID-to-base / FVD-to-base are relative to the base model, not standard dataset FID/FVD.
          <br />
          All diagrams are <span style={{ color: INK.ink, fontWeight: 600 }}>schematic redraws</span>; they are not figures from the paper.
          <br />
          <span style={{ color: INK.muted, fontSize: 16 }}>
            The associated release provides 4-step inference LoRAs and ComfyUI workflows, not a standalone Phased-DMD training implementation.
          </span>
        </div>
      </div>

      <div style={{ position: 'absolute', right: 120, bottom: 120, opacity: p }}>
        <Stamp start={8} color={INK.red} style={{ fontSize: 16, padding: '9px 13px' }}>
          SCHEMATIC / NOT PAPER FIGURES
        </Stamp>
      </div>

      <div style={{ position: 'absolute', left: 120, bottom: 76, display: 'flex', alignItems: 'center', gap: 16, opacity: p }}>
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>D-03 · 2′30″</span>
        <span style={{ width: 28, height: 1, background: INK.lineStrong }} />
        <span style={{ fontFamily: INK_FONT.mono, fontSize: 14, letterSpacing: '0.1em', color: INK.muted }}>PAGE 09 / 09</span>
      </div>
    </AbsoluteFill>
  );
};
