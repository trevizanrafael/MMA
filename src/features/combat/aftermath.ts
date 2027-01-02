import type { Combat } from '../../domain/combat/state';

const APART = 1.7;

/** Depois do fim, o vencedor sai de perto do adversário, para o lado do centro se estiverem colados. */
export function separate(combat: Combat, seconds: number) {
  const { finish } = combat;
  if (!finish?.winner) return;
  const winner = combat[finish.winner];
  const loser = combat[finish.winner === 'red' ? 'blue' : 'red'];
  const gap = Math.hypot(winner.x - loser.x, winner.z - loser.z);
  if (gap >= APART) return;
  const isGlued = gap < 0.6;
  const x = isGlued ? -loser.x || 1 : winner.x - loser.x;
  const z = isGlued ? -loser.z : winner.z - loser.z;
  const size = Math.hypot(x, z);
  const step = Math.min(APART - gap, seconds * 1.5);
  winner.x += (x / size) * step;
  winner.z += (z / size) * step;
}
