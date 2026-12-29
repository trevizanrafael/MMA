/** Tião, desenhado para o jogo: boné, bigode e corrente. */
export function ManagerPortrait({ className }: { className?: string | undefined }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      <rect width="120" height="120" fill="#c9271b" />
      <path d="M8 120Q12 88 44 84H76Q108 88 112 120Z" fill="#f2c230" />
      <path d="M46 72H74V88Q60 100 46 88Z" fill="#8a5636" />
      <path d="M34 42Q34 82 60 84Q86 82 86 42Z" fill="#a56a45" />
      <path d="M30 44Q32 14 60 14Q88 14 90 44L112 48Q114 54 108 54L30 48Z" fill="#141917" />
      <path d="M46 56h9M66 56h9" stroke="#141917" strokeWidth="5" strokeLinecap="round" />
      <path d="M42 70Q52 62 60 67Q68 62 78 70Q68 74 60 71Q52 74 42 70Z" fill="#141917" />
      <path d="M53 77Q60 80 68 75" stroke="#5e2f1c" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M42 88Q60 112 78 88" stroke="#fff3b8" strokeWidth="4" fill="none" strokeDasharray="5 3" />
    </svg>
  );
}
