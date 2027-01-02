import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePreferences } from '../../app/preferencesContext';
import { useStillness } from '../../app/useStillness';
import type { Corner } from '../../domain/combat/state';
import type { Side } from '../../domain/fight/ending';
import type { CareerFighter } from '../../domain/career/career';
import { combatText as text } from '../../i18n/combat';
import { splitName } from '../../i18n/format';
import { useInput } from '../../input/inputContext';
import { Button } from '../../ui/Button';
import { StatePanel } from '../../ui/StatePanel';
import { usePhotos } from '../photos/photosContext';
import { useOwnPhoto } from '../photos/ownPhotoContext';
import { photoUrl } from '../../services/providers/photoProvider';
import styles from './CombatScreen.module.css';
import { CornerBreak } from './CornerBreak';
import type { EntranceCue } from './entranceScript';
import { EntranceBanner } from './EntranceBanner';
import { FightControls } from './controls';
import { Hud } from './Hud';
import { readAthleteLook } from './athleteLooks';
import type { Blow } from './impact';
import { ImpactOverlay } from './ImpactOverlay';
import { lookOf } from './look';
import { Belt } from '../orgs/Belt';
import { arenaLookOf } from '../orgs/orgTheme';
import { PauseMenu } from './PauseMenu';
import { readPhotoTone } from './photoTone';
import { imageOfSvg } from './svgImage';
import { ReplayBanner } from './ReplayBanner';
import { Result } from './Result';
import type { FightSession } from './session';
import { SetupPanel, ROUND_SECONDS } from './SetupPanel';
import type { Callout, Snapshot } from './snapshot';
import { TouchControls } from './TouchControls';

export interface PlayedFight {
  rounds: 3 | 5;
  red: CareerFighter;
  blue: CareerFighter;
  corners: Record<Side, Corner>;
  divisionId: string;
  limitKg: number;
  venue: 'arena' | 'yard';
  /** Dona do evento: veste a arena. */
  orgId: string;
  /** Cinturão em jogo e quem chega com ele. */
  belt: { isBmf: boolean; holder: Side | null } | null;
}

interface CombatScreenProps {
  fight: PlayedFight;
  /** Fechar sem gravar nada. Precisa ser estável entre renderizações, como `onFinish`. */
  onLeave: () => void;
  onFinish: (finish: NonNullable<Snapshot['finish']>) => void;
}

/** A luta jogada, em tela cheia. O motor 3D só é baixado quando ela abre. */
export default function CombatScreen({ fight, onLeave, onFinish }: CombatScreenProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const session = useRef<FightSession | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [callout, setCallout] = useState<(Callout & { id: number }) | null>(null);
  const [blow, setBlow] = useState<Blow | null>(null);
  const [cue, setCue] = useState<EntranceCue | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const { preferences } = usePreferences();
  const { claimPad } = useInput();
  const isStill = useStillness();
  const photos = usePhotos();
  const own = useOwnPhoto();
  const pause = useCallback(() => setIsPaused(true), []);
  const resume = useCallback(() => setIsPaused(false), []);
  const controls = useMemo(() => new FightControls(pause), [pause]);
  const isFighting = snapshot?.phase === 'fight' && !isPaused;

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  // As fotos e preferências só valem na abertura: trocar uma delas não pode recomeçar a luta.
  const opening = useRef({ fight, photos, own, isStill });
  useEffect(() => {
    let isOpen = true;
    const element = canvas.current;
    if (!element) return;
    const { fight: bout, photos: pictures, own: mine, isStill: still } = opening.current;
    const urlOf = (id: string) => (mine?.id === id ? mine.data : pictures[id] ? photoUrl(pictures[id]) : null);
    const open = async () => {
      const [{ FightSession }, redLook, blueLook, ...tones] = await Promise.all([
        import('./session'),
        readAthleteLook(bout.red.id),
        readAthleteLook(bout.blue.id),
        readPhotoTone(urlOf(bout.red.id)),
        readPhotoTone(urlOf(bout.blue.id)),
      ]);
      const look = (side: Side, tone: (typeof tones)[number], special: typeof redLook) =>
        lookOf({ id: bout[side].id, heightCm: bout[side].heightCm, divisionId: bout.divisionId, limitKg: bout.limitKg, tone }, side, special);
      const created = await FightSession.create({
        canvas: element,
        corners: bout.corners,
        looks: { red: look('red', tones[0], redLook), blue: look('blue', tones[1], blueLook) },
        names: { red: splitName(bout.red.name).last, blue: splitName(bout.blue.name).last },
        rounds: bout.rounds,
        venue: bout.venue,
        arena: arenaLookOf(bout.orgId),
        belt: bout.belt && plate.current ? { holder: bout.belt.holder, image: await imageOfSvg(plate.current) } : null,
        controls,
        isStill: still,
        onChange: setSnapshot,
        onEntrance: setCue,
        onBlow: setBlow,
        onCallout: (next) => setCallout({ ...next, id: performance.now() }),
      });
      if (!isOpen) return created.dispose();
      session.current = created;
      setIsReady(true);
    };
    open().catch((error: unknown) => {
      console.error(error);
      if (isOpen) setHasFailed(true);
    });
    const onLost = () => setHasFailed(true);
    element.addEventListener('webglcontextlost', onLost);
    return () => {
      isOpen = false;
      element.removeEventListener('webglcontextlost', onLost);
      session.current?.dispose();
      session.current = null;
    };
  }, [controls]);

  useEffect(() => session.current?.setPaused(isPaused), [isPaused]);

  // Só durante a luta as teclas e o controle são golpes; nos menus, voltam a navegar.
  useEffect(() => {
    if (!isFighting) return;
    const freePad = claimPad();
    const { onKeyDown, onKeyUp } = controls;
    const onHide = () => document.hidden && pause();
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      freePad();
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [isFighting, claimPad, controls, pause]);

  const phase = snapshot?.phase ?? 'ready';
  const begin = () => session.current?.begin(preferences.fightLevel, ROUND_SECONDS[preferences.roundLength]);
  return (
    <dialog
      ref={dialog}
      className={styles.screen}
      data-cover=""
      aria-label={`${fight.red.name} contra ${fight.blue.name}`}
      onCancel={(event) => {
        event.preventDefault();
        if (isFighting) pause();
      }}
    >
      <canvas ref={canvas} className={styles.canvas} data-rocked={(isFighting && snapshot.red.isRocked) || undefined} aria-hidden="true" />
      {fight.belt && (
        <div ref={plate} hidden>
          <Belt orgId={fight.orgId} isBmf={fight.belt.isBmf} />
        </div>
      )}
      {hasFailed ? (
        <div className={styles.failed}>
          <StatePanel kind="error" title={text.failed}>
            {text.failedHint}
          </StatePanel>
          <Button variant="primary" onClick={onLeave}>
            {text.back}
          </Button>
        </div>
      ) : (
        <>
          {snapshot && (phase === 'fight' || phase === 'ending') && <ImpactOverlay blow={blow} snapshot={snapshot} />}
          {snapshot && phase !== 'ready' && phase !== 'entrance' && phase !== 'replay' && phase !== 'over' && (
            <Hud fight={fight} snapshot={snapshot} callout={callout} onPause={pause} isFighting={isFighting} />
          )}
          {isFighting && <TouchControls controls={controls} stance={snapshot.stance} position={snapshot.position} submission={snapshot.submission} />}
          {phase === 'ready' && <SetupPanel fight={fight} isReady={isReady} onBegin={begin} onLeave={onLeave} />}
          {phase === 'entrance' && <EntranceBanner fight={fight} cue={cue} onSkip={() => session.current?.endEntrance()} />}
          {phase === 'corner' && snapshot && !isPaused && (
            <CornerBreak fight={fight} snapshot={snapshot} onNext={() => session.current?.nextRound()} />
          )}
          {phase === 'replay' && <ReplayBanner onSkip={() => session.current?.conclude()} />}
          {phase === 'over' && snapshot?.finish && <Result fight={fight} finish={snapshot.finish} onFinish={onFinish} />}
          {isPaused && phase !== 'over' && <PauseMenu onResume={resume} onLeave={onLeave} />}
        </>
      )}
    </dialog>
  );
}
