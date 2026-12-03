import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

/**
 * Call once at module scope in the Remotion Root. It registers the fonts used
 * by the Ink & Paper theme; loadFont() internally delays rendering until ready.
 */
export const loadInkFonts = () =>
  Promise.all([
    loadFont({
      family: 'Noto Sans SC',
      url: staticFile('fonts/NotoSansSC.ttf'),
      weight: '100 900',
      format: 'truetype',
      display: 'block',
    }),
    loadFont({
      family: 'Noto Serif SC',
      url: staticFile('fonts/NotoSerifSC.ttf'),
      weight: '100 900',
      format: 'truetype',
      display: 'block',
    }),
    loadFont({
      family: 'Instrument Serif',
      url: staticFile('fonts/InstrumentSerif-Regular.ttf'),
      weight: '400',
      style: 'normal',
      format: 'truetype',
      display: 'block',
    }),
    loadFont({
      family: 'Instrument Serif',
      url: staticFile('fonts/InstrumentSerif-Italic.ttf'),
      weight: '400',
      style: 'italic',
      format: 'truetype',
      display: 'block',
    }),
    loadFont({
      family: 'IBM Plex Mono',
      url: staticFile('fonts/IBMPlexMono-Regular.ttf'),
      weight: '400',
      format: 'truetype',
      display: 'block',
    }),
    loadFont({
      family: 'IBM Plex Mono',
      url: staticFile('fonts/IBMPlexMono-Medium.ttf'),
      weight: '500',
      format: 'truetype',
      display: 'block',
    }),
  ]);
