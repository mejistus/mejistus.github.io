import { INK } from '../../../../video-kit/ink';
import type { InkChapter, InkEpisodeMeta } from '../../../../video-kit/ink';

export const FPS = 30;
export const DURATION_FRAMES = 4500;

/** First frame at or after a beat time, without floating-point off-by-one. */
const at = (seconds: number) => Math.ceil(seconds * FPS - 1e-6);

/**
 * Scene ranges are contiguous and absolute.
 * Chapter metadata keeps the exact beat times from the series bible.
 */
export const SCENES = {
  cold: { start: 0, end: at(10.124) },
  title: { start: at(10.124), end: at(23) },
  toy: { start: at(23), end: at(43) },
  motivation: { start: at(43), end: at(60) },
  method1: { start: at(60), end: at(87) },
  method2: { start: at(87), end: at(105.349) },
  evidence: { start: at(105.349), end: at(128) },
  synthesis: { start: at(128), end: at(145.2) },
  citation: { start: at(145.2), end: DURATION_FRAMES },
} as const;

export const CHAPTERS: InkChapter[] = [
  { start: 0, short: 'COLD OPEN', label: '冷开场：一个学生，四个噪声段' },
  { start: 10.124, short: 'TITLE', label: '标题：把时间去分段' },
  { start: 23, short: 'TOY', label: '玩具：四段清洁度，四个专家' },
  { start: 43, short: 'MOTIVE', label: '动机：随机截断为什么退化' },
  { start: 60, short: 'METHOD I', label: '方法 I：子区间里的分数匹配' },
  { start: 87, short: 'METHOD II', label: '方法 II：阶段、专家与更新' },
  { start: 105.349, short: 'EVIDENCE', label: '证据：Wan2.2 上的 4 NFE' },
  { start: 128, short: 'SYNTHESIS', label: '综合：时间也是容量' },
  { start: 145.2, short: 'CITATION', label: '引用与片尾' },
];

export const episodeMeta: InkEpisodeMeta = {
  id: 'phased-dmd',
  number: 'D-03',
  code: 'PHASED DMD',
  title: 'PHASED DMD',
  titleCn: '把时间去分段',
  paper:
    'Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals',
  paperShort: 'PHASED DMD / SUBINTERVAL SCORE MATCHING',
  authors:
    'Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin, Tianxiang Ren, Dahua Lin, Ruihao Gong, Lei Yang',
  venue: 'CVPR 2026',
  year: '2026',
  durationInSeconds: 150,
  chapters: CHAPTERS,
  accent: INK.green,
};

export const C = INK;
