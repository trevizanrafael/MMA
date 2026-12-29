import { useCallback, useEffect, useState } from 'react';
import { playSound, setCrowd } from '../../services/audio/arenaAudio';
import { durationOf, isBig, type Scene } from './scenes';

const CROWD = { intro: 0.45, walkout: 0.7, faceOff: 0.8, bell: 0.5, beat: 0.45, finish: 1, cards: 0.3, verdict: 0.6 };

function playScene(scene: Scene): void {
  setCrowd(scene.type === 'beat' && isBig(scene.beat) ? 1 : CROWD[scene.type]);
  if (scene.type === 'bell') playSound('bell');
  else if (scene.type === 'beat') playSound(isBig(scene.beat) ? 'heavy' : 'hit');
  else if (scene.type !== 'cards') playSound('boom');
}

/** Passa as cenas no tempo certo. Sem animações, começa direto no veredito. */
export function useShow(scenes: readonly Scene[], isStill: boolean) {
  const last = scenes.length - 1;
  const [index, setIndex] = useState(isStill ? last : 0);
  const scene = scenes[index] ?? scenes[last];
  if (!scene) throw new Error('Luta sem cenas');

  useEffect(() => {
    playScene(scene);
    const duration = durationOf(scene);
    if (duration === null) return;
    const timer = window.setTimeout(() => setIndex((current) => Math.min(current + 1, last)), duration);
    return () => window.clearTimeout(timer);
  }, [scene, last]);

  useEffect(() => () => setCrowd(0, 1.5), []);

  const skip = useCallback(() => setIndex(last), [last]);
  return { scene, isOver: index === last, skip };
}
