import React from 'react';
import { Sequence } from 'remotion';
import { InkShell } from '../../../../video-kit/ink/InkShell';
import { INK } from '../../../../video-kit/ink/theme';
import type { InkEpisodeMeta } from '../../../../video-kit/ink/types';
import {
  ColdOpen,
  TitleScene,
  ToyScene,
  RemotivateScene,
  MethodOneScene,
  MethodTwoScene,
  EvidenceScene,
  SynthesisScene,
  EndCard,
} from './scenes';

const CHAPTER_STARTS = [0, 10.124, 23, 43, 60, 87, 105.349, 128, 145.2];
const F = CHAPTER_STARTS.map((s) => Math.ceil(s * 30));

export const episodeMeta: InkEpisodeMeta = {
  id: 'decoupled-dmd',
  number: 'D-02',
  code: 'DECOUPLED DMD',
  title: 'DECOUPLED DMD',
  titleCn: '谁在真正做蒸馏',
  paper: 'Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield',
  paperShort: 'Decoupled DMD · Liu et al. · ICLR 2026',
  authors:
    'Dongyang Liu, Peng Gao, David Liu, Ruoyi Du, Zhen Li, Qilong Wu, Xin Jin, Sihan Cao, Shifeng Zhang, Hongsheng Li, Steven Hoi',
  venue: 'ICLR 2026 Poster',
  year: '2026',
  durationInSeconds: 150,
  chapters: [
    { start: 0, short: 'OPEN', label: '冷开场' },
    { start: 10.124, short: 'TITLE', label: '标题' },
    { start: 23, short: 'TOY', label: '小例子' },
    { start: 43, short: 'MOTIVE', label: '重讲动机' },
    { start: 60, short: 'METHOD I', label: '梯度分解' },
    { start: 87, short: 'METHOD II', label: '两个时钟' },
    { start: 105.349, short: 'EVIDENCE', label: '证据' },
    { start: 128, short: 'SYNTHESIS', label: '综合' },
    { start: 145.2, short: 'END', label: '引用' },
  ],
  accent: INK.red,
};

const seq = (i: number) => ({
  from: F[i],
  durationInFrames: (i < F.length - 1 ? F[i + 1] : 4500) - F[i],
});

export const Episode: React.FC = () => (
  <InkShell meta={episodeMeta}>
    <Sequence from={seq(0).from} durationInFrames={seq(0).durationInFrames}>
      <ColdOpen start={F[0]} />
    </Sequence>
    <Sequence from={seq(1).from} durationInFrames={seq(1).durationInFrames}>
      <TitleScene start={F[1]} />
    </Sequence>
    <Sequence from={seq(2).from} durationInFrames={seq(2).durationInFrames}>
      <ToyScene start={F[2]} />
    </Sequence>
    <Sequence from={seq(3).from} durationInFrames={seq(3).durationInFrames}>
      <RemotivateScene start={F[3]} />
    </Sequence>
    <Sequence from={seq(4).from} durationInFrames={seq(4).durationInFrames}>
      <MethodOneScene start={F[4]} />
    </Sequence>
    <Sequence from={seq(5).from} durationInFrames={seq(5).durationInFrames}>
      <MethodTwoScene start={F[5]} />
    </Sequence>
    <Sequence from={seq(6).from} durationInFrames={seq(6).durationInFrames}>
      <EvidenceScene start={F[6]} />
    </Sequence>
    <Sequence from={seq(7).from} durationInFrames={seq(7).durationInFrames}>
      <SynthesisScene start={F[7]} />
    </Sequence>
    <Sequence from={seq(8).from} durationInFrames={seq(8).durationInFrames}>
      <EndCard start={F[8]} />
    </Sequence>
  </InkShell>
);
