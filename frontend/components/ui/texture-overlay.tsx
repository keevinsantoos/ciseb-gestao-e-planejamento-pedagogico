import React from 'react';
import { cn } from '@/lib/utils';

export type TextureType =
  | 'dots'
  | 'grid'
  | 'noise'
  | 'crosshatch'
  | 'diagonal'
  | 'diagonalLines'
  | 'scatteredDots'
  | 'halftone'
  | 'horizontalLines'
  | 'verticalLines'
  | 'paper'
  | 'none';

export interface TextureOverlayProps {
  texture: TextureType;
  opacity?: number;
  variant?: 'auto' | 'onDark';
  className?: string;
}

const TEXTURE_PATTERNS: Record<TextureType, string> = {
  dots: 'bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.28)_1px,transparent_0)] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(226,232,240,0.22)_1px,transparent_0)] bg-[length:10px_10px]',
  grid: 'bg-[linear-gradient(to_right,rgba(15,23,42,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.08)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(148,163,184,0.11)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.11)_1px,transparent_1px)] bg-[length:28px_28px]',
  noise:
    "bg-[url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")] bg-[length:160px_160px]",
  paper:
    "bg-[url(\"data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paperFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.04' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paperFilter)'/%3E%3C/svg%3E\")] bg-[length:240px_240px]",
  crosshatch:
    'bg-[repeating-linear-gradient(45deg,rgba(15,23,42,0.08)_0px,rgba(15,23,42,0.08)_1px,transparent_1px,transparent_8px),repeating-linear-gradient(-45deg,rgba(15,23,42,0.08)_0px,rgba(15,23,42,0.08)_1px,transparent_1px,transparent_8px)] dark:bg-[repeating-linear-gradient(45deg,rgba(148,163,184,0.1)_0px,rgba(148,163,184,0.1)_1px,transparent_1px,transparent_8px),repeating-linear-gradient(-45deg,rgba(148,163,184,0.1)_0px,rgba(148,163,184,0.1)_1px,transparent_1px,transparent_8px)]',
  diagonal:
    'bg-[repeating-linear-gradient(-45deg,rgba(15,23,42,0.09)_0px,rgba(15,23,42,0.09)_1px,transparent_1px,transparent_6px)] dark:bg-[repeating-linear-gradient(-45deg,rgba(148,163,184,0.11)_0px,rgba(148,163,184,0.11)_1px,transparent_1px,transparent_6px)]',
  diagonalLines:
    'bg-[repeating-linear-gradient(-45deg,rgba(15,23,42,0.09)_0px,rgba(15,23,42,0.09)_1px,transparent_1px,transparent_6px)] dark:bg-[repeating-linear-gradient(-45deg,rgba(148,163,184,0.11)_0px,rgba(148,163,184,0.11)_1px,transparent_1px,transparent_6px)]',
  scatteredDots:
    'bg-[radial-gradient(circle_at_3px_3px,rgba(15,23,42,0.22)_1px,transparent_0),radial-gradient(circle_at_11px_9px,rgba(15,23,42,0.18)_1px,transparent_0)] dark:bg-[radial-gradient(circle_at_3px_3px,rgba(226,232,240,0.18)_1px,transparent_0),radial-gradient(circle_at_11px_9px,rgba(226,232,240,0.14)_1px,transparent_0)] bg-[length:16px_16px]',
  halftone:
    'bg-[radial-gradient(circle,rgba(15,23,42,0.18)_1.5px,transparent_1.6px)] dark:bg-[radial-gradient(circle,rgba(226,232,240,0.16)_1.5px,transparent_1.6px)] bg-[length:12px_12px]',
  horizontalLines:
    'bg-[repeating-linear-gradient(0deg,rgba(15,23,42,0.09)_0px,rgba(15,23,42,0.09)_1px,transparent_1px,transparent_6px)] dark:bg-[repeating-linear-gradient(0deg,rgba(148,163,184,0.11)_0px,rgba(148,163,184,0.11)_1px,transparent_1px,transparent_6px)]',
  verticalLines:
    'bg-[repeating-linear-gradient(90deg,rgba(15,23,42,0.09)_0px,rgba(15,23,42,0.09)_1px,transparent_1px,transparent_6px)] dark:bg-[repeating-linear-gradient(90deg,rgba(148,163,184,0.11)_0px,rgba(148,163,184,0.11)_1px,transparent_1px,transparent_6px)]',
  none: '',
};

const DEFAULT_OPACITIES: Record<TextureType, number> = {
  dots: 0.55,
  grid: 0.75,
  noise: 0.14,
  paper: 0.12,
  crosshatch: 0.6,
  diagonal: 0.65,
  diagonalLines: 0.65,
  scatteredDots: 0.6,
  halftone: 0.5,
  horizontalLines: 0.65,
  verticalLines: 0.65,
  none: 0,
};

export const TextureOverlay: React.FC<TextureOverlayProps> = ({
  texture,
  opacity,
  variant = 'auto',
  className,
}) => {
  if (texture === 'none') return null;

  const patternClasses =
    variant === 'onDark' && texture === 'grid'
      ? 'bg-[linear-gradient(to_right,rgba(226,232,240,0.10)_1px,transparent_1px),linear-gradient(to_bottom,rgba(226,232,240,0.10)_1px,transparent_1px)] bg-[length:28px_28px]'
      : variant === 'onDark' && texture === 'horizontalLines'
      ? 'bg-[repeating-linear-gradient(0deg,rgba(226,232,240,0.12)_0px,rgba(226,232,240,0.12)_1px,transparent_1px,transparent_6px)]'
      : TEXTURE_PATTERNS[texture] || TEXTURE_PATTERNS.grid;
  const resolvedOpacity = opacity ?? DEFAULT_OPACITIES[texture] ?? 0.6;

  return (
    <div
      aria-hidden="true"
      style={{ opacity: resolvedOpacity }}
      className={cn(
        'pointer-events-none absolute inset-0 select-none print:hidden',
        patternClasses,
        className
      )}
    />
  );
};

export default TextureOverlay;
