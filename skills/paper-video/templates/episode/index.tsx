import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import {
  INK,
  INK_FONT,
  InkFormula,
  InkShell,
  MarginNote,
  SectionHead,
  Stamp,
  ToyFrame,
} from '../../../../video-kit/ink';
import type { InkEpisodeMeta } from '../../../../video-kit/ink';

/**
 * PAPER-VIDEO EPISODE TEMPLATE
 * ----------------------------
 * 1. Replace `episodeMeta` and the nine chapter labels.
 * 2. Replace `Scene` with the real scene components, one per chapter.
 * 3. Keep every text block at or above the type-scale floor:
 *    body >= 28px, captions >= 18px, HUD >= 12px.
 * 4. If a block does not fit, split the scene; do not shrink the font.
 */

const FPS = 30;
const CHAPTER_TIMES = [0, 10.124, 23, 43, 60, 87, 105.349, 128, 145.2, 150] as const;
const CHAPTER_FRAMES = CHAPTER_TIMES.map((s) => Math.ceil(s * FPS - 1e-9));

export const episodeMeta: InkEpisodeMeta = {
  id: 'new-episode',
  number: 'D-XX',
  code: 'METHOD',
  title: 'METHOD',
  titleCn: '一句话说明这集在讲什么',
  paper: 'Full paper title',
  paperShort: 'SHORT PAPER TITLE / VENUE YEAR',
  authors: 'Author One, Author Two, Author Three',
  venue: 'VENUE YEAR',
  year: 'YEAR',
  durationInSeconds: 150,
  accent: INK.blue,
  chapters: [
    { start: 0, short: 'COLD OPEN', label: '冷开场' },
    { start: 10.124, short: 'TITLE', label: '标题与论点' },
    { start: 23, short: 'TOY', label: '小例子' },
    { start: 43, short: 'MOTIVATION', label: '重讲动机' },
    { start: 60, short: 'METHOD I', label: '方法一' },
    { start: 87, short: 'METHOD II', label: '方法二' },
    { start: 105.349, short: 'EVIDENCE', label: '证据' },
    { start: 128, short: 'SYNTHESIS', label: '综合' },
    { start: 145.2, short: 'CITATION', label: '引用' },
  ],
};

const Scene: React.FC<{ index: string; label: string }> = ({ index, label }) => (
  <AbsoluteFill style={{ padding: '150px 120px 120px' }}>
    <SectionHead
      index={index}
      kicker="REPLACE THIS CHAPTER"
      title={<span>{label}</span>}
      sub="This template exists to enforce structure, safe areas and the type floor. Replace it with a real toy example and argument."
      start={0}
      size={64}
    />
    <div style={{ display: 'flex', gap: 48, marginTop: 46 }}>
      <ToyFrame label="TOY / 2-D" index="FIG. 01" style={{ width: 620, height: 500 }} caption="SCHEMATIC / NOT A PAPER FIGURE">
        <svg viewBox="0 0 600 600" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1="48" y1="520" x2="552" y2="520" stroke={INK.ink} strokeWidth="1.5" />
          <line x1="48" y1="520" x2="48" y2="48" stroke={INK.ink} strokeWidth="1.5" />
          <circle cx="190" cy="300" r="8" fill={INK.blue} />
          <path d="M190 300 C260 190 360 190 470 300" fill="none" stroke={INK.orange} strokeWidth="2" />
          <circle cx="470" cy="300" r="8" fill={INK.green} />
          <text x="74" y="120" fontFamily={INK_FONT.mono} fontSize="16" fill={INK.muted}>PRIOR</text>
          <text x="430" y="120" fontFamily={INK_FONT.mono} fontSize="16" fill={INK.green}>TARGET</text>
        </svg>
      </ToyFrame>
      <div style={{ width: 760 }}>
        <InkFormula
          label="THE ONE EQUATION"
          tex={'x_r = x_t + (r-t)\\,u_\\theta(x_t,t,r)'}
          caption="Replace this equation with the paper's actual objective. Explain one symbol at a time."
          size={38}
          start={0}
        />
        <MarginNote start={0} style={{ position: 'relative', marginTop: 34, width: 560 }} accent={INK.red}>
          Margin note: the viewer should be able to read this at 50% scale. If not, increase it or delete it.
        </MarginNote>
        <Stamp start={0} style={{ marginTop: 30 }}>READABILITY FLOOR</Stamp>
      </div>
    </div>
  </AbsoluteFill>
);

export const Episode: React.FC = () => (
  <InkShell meta={episodeMeta}>
    {CHAPTER_FRAMES.slice(0, 9).map((from, i) => (
      <Sequence
        key={i}
        from={from}
        durationInFrames={CHAPTER_FRAMES[i + 1] - from}
        layout="none"
        name={episodeMeta.chapters[i].short}
      >
        <Scene index={String(i + 1).padStart(2, '0')} label={episodeMeta.chapters[i].label} />
      </Sequence>
    ))}
  </InkShell>
);

export default Episode;
