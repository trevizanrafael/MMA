import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { useStillness } from '../../app/useStillness';
import type { Career, FightResult } from '../../domain/career/career';
import { getFighter } from '../../domain/career/career';
import { tellFight } from '../../domain/fight/story';
import { t } from '../../i18n/ptBR';
import { useActionHandler } from '../../input/inputContext';
import { Button } from '../../ui/Button';
import { ArenaArt } from '../arena/ArenaArt';
import { EventIntro, FaceOff, Walkout } from './Entrance';
import styles from './FightNight.module.css';
import { FinishShout, JudgeCards } from './Endings';
import { RoundView } from './RoundView';
import { buildScenes, type Scene } from './scenes';
import type { Fight } from './fight';
import { useShow } from './useShow';
import { Verdict } from './Verdict';

function SceneView({ scene, fight }: { scene: Scene; fight: Fight }) {
  switch (scene.type) {
    case 'intro':
      return <EventIntro fight={fight} />;
    case 'walkout':
      return <Walkout key={scene.side} fight={fight} side={scene.side} />;
    case 'faceOff':
      return <FaceOff fight={fight} />;
    case 'bell':
    case 'beat':
      return <RoundView scene={scene} fight={fight} />;
    case 'finish':
      return <FinishShout fight={fight} />;
    case 'cards':
      return <JudgeCards fight={fight} />;
    case 'verdict':
      return <Verdict fight={fight} />;
  }
}

interface FightNightProps {
  career: Career;
  result: FightResult;
  /** Precisa ser estável entre renderizações. */
  onClose: () => void;
}

/** A luta em tela cheia. O resultado já está gravado: fechar no meio não perde nada. */
export function FightNight({ career, result, onClose }: FightNightProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const fight = useMemo<Fight>(
    () => ({
      career,
      result,
      story: tellFight(result),
      red: getFighter(career, career.athleteId),
      blue: getFighter(career, result.opponentId),
    }),
    [career, result],
  );
  const scenes = useMemo(() => buildScenes(fight.story), [fight.story]);
  const { scene, isOver, skip } = useShow(scenes, useStillness());
  const proceed = useCallback(() => (isOver ? onClose() : skip()), [isOver, onClose, skip]);
  useActionHandler('back', proceed);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.night}
      aria-label={`${result.eventName}: ${fight.red.name} contra ${fight.blue.name}`}
      onCancel={(event) => {
        event.preventDefault();
        proceed();
      }}
    >
      <div className={styles.arena} aria-hidden="true">
        <ArenaArt />
      </div>
      <div className={styles.scene}>
        <SceneView scene={scene} fight={fight} />
      </div>
      <div className={styles.controls}>
        <Button variant={isOver ? 'primary' : 'secondary'} onClick={proceed}>
          {isOver ? t.career.continue : t.fight.skip}
        </Button>
      </div>
    </dialog>
  );
}
