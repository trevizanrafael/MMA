/** Silhueta original, usada enquanto não houver retrato do atleta. */
export function FighterBust({ className, mirrored = false }: { className?: string | undefined; mirrored?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 200 220" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g fill="currentColor" transform={mirrored ? 'matrix(-1 0 0 1 200 0)' : undefined}>
        <path d="M76 38Q78 10 103 10Q129 10 130 40L128 62Q124 82 104 86Q84 82 79 62Z" />
        <path d="M82 80Q104 98 126 80L130 98Q160 104 178 118Q192 132 196 220H8Q10 134 26 118Q46 104 78 98Z" />
      </g>
    </svg>
  );
}
