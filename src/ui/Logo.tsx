import { useId } from 'react';
import { LETTER_A, LETTER_M } from './logoPaths';

const TONES = {
  dark: { letters: 'var(--text)', accent: 'var(--accent)' },
  light: { letters: 'var(--canvas-ink)', accent: 'var(--canvas-ink)' },
  mono: { letters: 'currentColor', accent: 'currentColor' },
} as const;

interface LogoProps {
  /** dark: sobre fundo escuro; light: sobre fundo claro; mono: uma cor só. */
  tone?: keyof typeof TONES;
  className?: string | undefined;
}

export function Logo({ tone = 'dark', className }: LogoProps) {
  const maskId = useId();
  const { letters, accent } = TONES[tone];
  return (
    <svg className={className} viewBox="0 0 404 100" role="img" aria-label="MMA">
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="404" height="100">
        <rect width="404" height="100" fill="#fff" />
        <path d="M-10 92L414 50V55L-10 97Z" fill="#000" />
      </mask>
      <g mask={`url(#${maskId})`} fillRule="evenodd">
        <g transform="translate(18 0) skewX(-10)">
          <path d={LETTER_M} fill={letters} />
          <path d={LETTER_M} fill={letters} transform="translate(131)" />
          <path d={LETTER_A} fill={accent} transform="translate(258)" />
        </g>
      </g>
    </svg>
  );
}
