import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { INK, INK_FONT, INK_LAYOUT } from './theme';
import { progress } from './lib/motion';
import {
  INK_AUDIO_START_SECONDS,
  INK_BGM,
  INK_BREAKDOWN_SECONDS,
  INK_DROP_SECONDS,
  INK_FPS,
  INK_SECOND_DROP_SECONDS,
  inkTimecode,
} from './timing';
import type { InkEpisodeMeta } from './types';

const PaperGround: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: INK.paper }}>
      <Img
        src={staticFile('textures/paper-light.jpg')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.72 }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'repeating-linear-gradient(180deg, transparent 0px, transparent 35px, rgba(24,24,18,0.034) 35px, rgba(24,24,18,0.034) 36px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 104,
          top: 92,
          bottom: 82,
          width: 1,
          background: 'rgba(31,59,224,0.13)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 76% 70% at 50% 42%, transparent 42%, rgba(83,67,42,${0.055 + 0.006 * Math.sin(frame / 240)}) 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 18,
          background: 'linear-gradient(90deg, rgba(70,58,38,0.06), transparent)',
        }}
      />
    </AbsoluteFill>
  );
};

const PaperGrain: React.FC = () => {
  const frame = useCurrentFrame();
  const x = Math.floor((frame * 0.7) % 512);
  const y = Math.floor((frame * 0.31) % 512);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          inset: -80,
          backgroundImage: `url(${staticFile('textures/paper-grain.png')})`,
          backgroundSize: '512px 512px',
          backgroundPosition: `${x}px ${y}px`,
          mixBlendMode: 'multiply',
          opacity: 0.42,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset 0 0 160px rgba(70,55,32,0.08)',
        }}
      />
    </AbsoluteFill>
  );
};

const HUD: React.FC<{ meta: InkEpisodeMeta }> = ({ meta }) => {
  const frame = useCurrentFrame();
  const t = frame / INK_FPS;
  let active = 0;
  for (let i = 0; i < meta.chapters.length; i++) {
    if (t >= meta.chapters[i].start) active = i;
  }
  const chapter = meta.chapters[active];
  const p = Math.min(1, frame / (meta.durationInSeconds * INK_FPS));
  const fade = 1 - progress(frame, (meta.durationInSeconds - 4.4) * INK_FPS, (meta.durationInSeconds - 1.8) * INK_FPS);
  const accent = meta.accent ?? INK.blue;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 100, opacity: fade }}>
      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: 40,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <span style={{ width: 9, height: 9, background: accent }} />
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 13, letterSpacing: '0.17em', color: INK.ink }}>
            DISTILLATION NOTES
          </span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 11, letterSpacing: '0.12em', color: INK.muted }}>
            / {meta.number}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 11, letterSpacing: '0.13em', color: INK.muted }}>
            {String(active + 1).padStart(2, '0')} — {chapter.short.toUpperCase()}
          </span>
          <span style={{ fontFamily: INK_FONT.mono, fontSize: 13, color: INK.ink, fontVariantNumeric: 'tabular-nums' }}>
            {inkTimecode(frame)}
          </span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 32 }}>
        <div style={{ position: 'relative', height: 1, background: 'rgba(24,24,18,0.19)' }}>
          <div style={{ position: 'absolute', inset: 0, width: `${p * 100}%`, background: accent }} />
          {meta.chapters.map((c) => (
            <span
              key={c.start}
              style={{
                position: 'absolute',
                left: `${(c.start / meta.durationInSeconds) * 100}%`,
                top: -3,
                width: 1,
                height: 7,
                background: t >= c.start ? INK.ink2 : 'rgba(24,24,18,0.25)',
              }}
            />
          ))}
          <span
            style={{
              position: 'absolute',
              left: `${p * 100}%`,
              top: -2,
              width: 5,
              height: 5,
              background: accent,
              transform: 'translateX(-2.5px)',
            }}
          />
        </div>
        <div style={{ marginTop: 9, display: 'flex', justifyContent: 'space-between', gap: 30, fontFamily: INK_FONT.mono, fontSize: 11, letterSpacing: '0.06em', color: INK.muted }}>
          <span style={{ textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 1200 }}>
            {meta.paperShort}
          </span>
          <span style={{ flexShrink: 0 }}>
            {meta.number} · {meta.code} · {Math.floor(meta.durationInSeconds / 60)}′{String(meta.durationInSeconds % 60).padStart(2, '0')}″
          </span>
        </div>
      </div>
    </div>
  );
};

const ChapterSweep: React.FC<{ meta: InkEpisodeMeta }> = ({ meta }) => {
  const frame = useCurrentFrame();
  const t = frame / INK_FPS;
  let latest = 0;
  for (const c of meta.chapters) if (t >= c.start) latest = Math.max(latest, c.start);
  const local = t - latest;
  const p = Math.min(1, local / 0.4);
  const op = Math.max(0, 1 - local / 1.1) * 0.55;
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        top: 88,
        width: 760 * p,
        height: 2,
        background: meta.accent ?? INK.blue,
        opacity: op,
        pointerEvents: 'none',
        zIndex: 90,
      }}
    />
  );
};

const Sfx: React.FC<{ src: string; at: number; volume: number }> = ({ src, at, volume }) => {
  const from = Math.round(at * INK_FPS);
  if (from < 0 || from >= 150 * INK_FPS) return null;
  return (
    <Sequence from={from} layout="none">
      <Audio src={staticFile(src)} volume={volume} />
    </Sequence>
  );
};

const InkAudio: React.FC<{ meta: InkEpisodeMeta }> = ({ meta }) => (
  <>
    <Audio
      src={staticFile(INK_BGM)}
      startFrom={Math.round(INK_AUDIO_START_SECONDS * INK_FPS)}
      volume={(f) => {
        const t = f / INK_FPS;
        const fadeIn = interpolate(t, [0, 1.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const fadeOut = interpolate(t, [meta.durationInSeconds - 4.8, meta.durationInSeconds - 0.2], [1, 0.04], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return 0.22 * fadeIn * fadeOut;
      }}
    />
    <Sfx src="sfx/ink/air.wav" at={5.9} volume={0.08} />
    <Sfx src="sfx/ink/stamp.wav" at={INK_DROP_SECONDS} volume={0.2} />
    <Sfx src="sfx/ink/chime.wav" at={INK_SECOND_DROP_SECONDS} volume={0.1} />
    {meta.chapters.slice(1).map((c, i) => (
      <Sfx key={i} src="sfx/ink/page.wav" at={c.start - 0.32} volume={0.075} />
    ))}
    <Sfx src="sfx/ink/pencil.wav" at={INK_BREAKDOWN_SECONDS - 0.25} volume={0.04} />
  </>
);

export const InkShell: React.FC<{
  meta: InkEpisodeMeta;
  children: React.ReactNode;
}> = ({ meta, children }) => (
  <AbsoluteFill style={{ overflow: 'hidden' }}>
    <PaperGround />
    {children}
    <PaperGrain />
    <ChapterSweep meta={meta} />
    <HUD meta={meta} />
    <InkAudio meta={meta} />
    <div style={{ position: 'absolute', right: 42, bottom: 30, fontFamily: INK_FONT.display, fontSize: 26, color: 'rgba(24,24,18,0.34)', pointerEvents: 'none', zIndex: 95 }}>
      {meta.number}
    </div>
    <div style={{ position: 'absolute', left: 38, top: 480, transform: 'rotate(-90deg)', transformOrigin: 'left center', fontFamily: INK_FONT.mono, fontSize: 10, letterSpacing: '0.18em', color: 'rgba(24,24,18,0.28)', pointerEvents: 'none', zIndex: 95 }}>
      FEW-STEP GENERATION / FIELD NOTES
    </div>
  </AbsoluteFill>
);
