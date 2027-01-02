import { useCallback, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useStillness } from '../../app/useStillness';
import { getFighter, type Career } from '../../domain/career/career';
import { storyOf, type CareerFight } from '../../domain/career/fights';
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
  /** Luta já encerrada, do jogador ou de qualquer outro atleta. */
  bout: CareerFight;
  /** Cenário no lugar da arena. */
  scenery?: ReactNode;
  /** Precisa ser estável entre renderizações. */
  onClose: () => void;
}

/** A luta em tela cheia. O resultado já está gravado: fechar no meio não perde nada. */
export function FightNight({ career, bout, scenery = <ArenaArt orgId={bout.orgId} />, onClose }: FightNightProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const fight = useMemo<Fight>(
    () => {
      const story = storyOf(career, bout);
      if (!story) throw new Error('A luta ainda não aconteceu');
      return { career, bout, story, red: getFighter(career, bout.redId), blue: getFighter(career, bout.blueId) };
    },
    [career, bout],
  );
  const scenes = useMemo(() => buildScenes(fight.story, bout.own?.origin === 'played'), [fight.story, bout]);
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
      data-cover=""
      aria-label={`${bout.eventName}: ${fight.red.name} contra ${fight.blue.name}`}
      onCancel={(event) => {
        event.preventDefault();
        proceed();
      }}
    >
      <div className={styles.arena} aria-hidden="true">
        {scenery}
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
