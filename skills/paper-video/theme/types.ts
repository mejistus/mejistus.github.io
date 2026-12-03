export type InkChapter = {
  /** Chapter start in seconds from episode start. */
  start: number;
  /** Short English HUD label. */
  short: string;
  /** Chinese chapter title. */
  label: string;
};

export type InkEpisodeMeta = {
  id: string;
  /** D-01 ... D-06 */
  number: string;
  /** Short code, e.g. DMD, PDMD, MEANFLOW. */
  code: string;
  title: string;
  titleCn: string;
  paper: string;
  paperShort: string;
  authors: string;
  venue: string;
  year: string;
  durationInSeconds: number;
  chapters: InkChapter[];
  accent?: string;
};
