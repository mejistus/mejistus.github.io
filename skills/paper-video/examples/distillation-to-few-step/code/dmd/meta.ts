/** Exact chapter starts from the series bible / production contract. */
export const CHAPTER_STARTS = [0, 10.124, 23, 43, 60, 87, 105.349, 128, 145.2] as const;

/**
 * Integer frame boundaries: ceil(seconds * 30), so a chapter never starts
 * before its declared beat. The HUD switches on the same frame.
 */
export const CHAPTER_FRAMES = [0, 304, 690, 1290, 1800, 2610, 3161, 3840, 4356] as const;

export const TOTAL_FRAMES = 4500;

export const PAPER_TITLE = 'One-step Diffusion with Distribution Matching Distillation';
export const PAPER_AUTHORS =
  'Tianwei Yin, Michaël Gharbi, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman, Taesung Park';
export const PAPER_VENUE = 'CVPR 2024';
export const PAPER_PAGES = 'pp. 6613–6623';
export const PAPER_ARXIV = 'arXiv:2311.18828';
export const PAPER_PROJECT = 'tianweiy.github.io/dmd';
