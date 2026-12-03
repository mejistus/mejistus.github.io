import { EPISODE_POST_DROP_BEATS } from './lib/episode-beats';

export const INK_WIDTH = 1920;
export const INK_HEIGHT = 1080;
export const INK_FPS = 30;
export const INK_DURATION_SECONDS = 150;
export const INK_DURATION_FRAMES = INK_DURATION_SECONDS * INK_FPS;

export const INK_BGM = 'bgm/we-never.mp3';
export const INK_AUDIO_START_SECONDS = 9.543;
export const INK_DROP_SECONDS = 10.124;
export const INK_BREAKDOWN_SECONDS = 95.898 - INK_AUDIO_START_SECONDS;
export const INK_SECOND_DROP_SECONDS = 114.892 - INK_AUDIO_START_SECONDS;

export const inkFrame = (seconds: number) => Math.round(seconds * INK_FPS);

export const inkBeat = (n: number) => {
  const i = Math.max(0, Math.min(EPISODE_POST_DROP_BEATS.length - 1, Math.floor(n)));
  const a = EPISODE_POST_DROP_BEATS[i];
  const b = EPISODE_POST_DROP_BEATS[Math.min(EPISODE_POST_DROP_BEATS.length - 1, i + 1)];
  return INK_DROP_SECONDS + a + (b - a) * (n - i);
};

export const inkBeatFrame = (n: number) => inkFrame(inkBeat(n));

export const inkTimecode = (frame: number) => {
  const total = Math.max(0, Math.floor(frame / INK_FPS));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  const ff = String(Math.floor(frame % INK_FPS)).padStart(2, '0');
  return `00:${mm}:${ss}:${ff}`;
};
