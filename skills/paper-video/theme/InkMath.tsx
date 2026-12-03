import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import './katex-overrides.css';
import { INK, INK_FONT } from './theme';

export const InkMath: React.FC<{
  tex: string;
  display?: boolean;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ tex, display = false, color = INK.ink, size = 32, style }) => {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
        output: 'html',
      }),
    [tex, display],
  );
  return (
    <div
      style={{
        color,
        fontSize: size,
        lineHeight: 1.35,
        fontFamily: INK_FONT.serif,
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
