import React from 'react';
import { Sequence } from 'remotion';
import { InkShell } from '../../../../video-kit/ink/InkShell';
import { INK } from '../../../../video-kit/ink/theme';
import type { InkEpisodeMeta } from '../../../../video-kit/ink/types';
import { ColdOpen, Citation, Evidence, MethodOne, MethodTwo, Synthesis, TitleCard, ToyChapter, WhyChapter } from './scenes';

/**
 * Exact chapter starts from the series contract. The sequence boundaries are
 * the nearest frames; 105.349s is rounded up so the evidence scene and the HUD
 * chapter label change on the same frame.
 */
export const CHAPTER_FRAMES = {
  open: 0,
  title: Math.round(10.124 * 30), // 304
  toy: 23 * 30, // 690
  why: 43 * 30, // 1290
  methodOne: 60 * 30, // 1800
  methodTwo: 87 * 30, // 2610
  evidence: Math.ceil(105.349 * 30), // 3161
  synthesis: 128 * 30, // 3840
  citation: Math.round(145.2 * 30), // 4356
  end: 4500,
} as const;

export const episodeMeta: InkEpisodeMeta = {
  id: 'meanflow',
  number: 'D-05',
  code: 'MEANFLOW',
  title: 'MEANFLOW',
  titleCn: '不用老师的一步生成',
  paper: 'Mean Flows for One-step Generative Modeling',
  paperShort: 'MEANFLOW / NEURIPS 2025 ORAL',
  authors: 'Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He',
  venue: 'NeurIPS 2025 oral',
  year: '2025',
  durationInSeconds: 150,
  chapters: [
    { start: 0, short: 'OPEN', label: '开场' },
    { start: 10.124, short: 'TITLE', label: '标题' },
    { start: 23, short: 'TOY', label: '弯曲路径与弦' },
    { start: 43, short: 'WHY', label: '为什么不能一步' },
    { start: 60, short: 'METHOD I', label: '平均速度' },
    { start: 87, short: 'METHOD II', label: '无教师训练' },
    { start: 105.349, short: 'EVIDENCE', label: '1 NFE' },
    { start: 128, short: 'SYNTHESIS', label: '交接' },
    { start: 145.2, short: 'CITE', label: '引用' },
  ],
  accent: INK.blue,
};

export const Episode: React.FC = () => (
  <InkShell meta={episodeMeta}>
    <Sequence from={CHAPTER_FRAMES.open} durationInFrames={CHAPTER_FRAMES.title - CHAPTER_FRAMES.open} name="01 Cold open">
      <ColdOpen />
    </Sequence>
    <Sequence from={CHAPTER_FRAMES.title} durationInFrames={CHAPTER_FRAMES.toy - CHAPTER_FRAMES.title} name="02 Title">
      <TitleCard />
    </Sequence>
    <Sequence from={CHAPTER_FRAMES.toy} durationInFrames={CHAPTER_FRAMES.why - CHAPTER_FRAMES.toy} name="03 Toy">
      <ToyChapter />
    </Sequence>
    <Sequence from={CHAPTER_FRAMES.why} durationInFrames={CHAPTER_FRAMES.methodOne - CHAPTER_FRAMES.why} name="04 Re-motivate">
      <WhyChapter />
    </Sequence>
    <Sequence from={CHAPTER_FRAMES.methodOne} durationInFrames={CHAPTER_FRAMES.methodTwo - CHAPTER_FRAMES.methodOne} name="05 Method I">
      <MethodOne />
    </Sequence>
    <Sequence from={CHAPTER_FRAMES.methodTwo} durationInFrames={CHAPTER_FRAMES.evidence - CHAPTER_FRAMES.methodTwo} name="06 Method II">
      <MethodTwo />
    </Sequence>
    <Sequence from={CHAPTER_FRAMES.evidence} durationInFrames={CHAPTER_FRAMES.synthesis - CHAPTER_FRAMES.evidence} name="07 Evidence">
      <Evidence />
    </Sequence>
    <Sequence from={CHAPTER_FRAMES.synthesis} durationInFrames={CHAPTER_FRAMES.citation - CHAPTER_FRAMES.synthesis} name="08 Synthesis">
      <Synthesis />
    </Sequence>
    <Sequence from={CHAPTER_FRAMES.citation} durationInFrames={CHAPTER_FRAMES.end - CHAPTER_FRAMES.citation} name="09 Citation">
      <Citation />
    </Sequence>
  </InkShell>
);
