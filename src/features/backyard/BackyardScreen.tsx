import { useCallback, useState } from 'react';
import { PATHS } from '../../app/routes';
import { backyardBout, hasInvitation, resolveBackyard, signWithRegional } from '../../domain/athlete/backyard';
import type { BackyardFight } from '../../domain/athlete/profile';
import { REGIONAL_NAME } from '../../domain/athlete/regionalLeague';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, ownDivision, type Career } from '../../domain/career/career';
import type { FightChoice } from '../../domain/fight/choice';
import { backyardText as text } from '../../i18n/creator';
import { formatPercent } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { Chip } from '../../ui/Chip';
import { Screen } from '../../ui/Screen';
import { StatePanel } from '../../ui/StatePanel';
import type { UpdateCareer } from '../career/CareerScreen';
import { FightNight } from '../fightNight/FightNight';
import { OutcomeActions } from '../fights/OutcomeActions';
import { Stage, TaleOfTheTape } from '../fights/Stage';
import stage from '../fights/Stage.module.css';
import { BackyardArt } from './BackyardArt';
import styles from './Backyard.module.css';
import { ManagerPortrait } from './ManagerPortrait';

function Message({ children }: { children: string }) {
  return (
    <div className={styles.message}>
      <ManagerPortrait className={styles.manager} />
      <div>
        <p className={styles.sender}>{text.manager}</p>
        <p>{children}</p>
      </div>
    </div>
  );
}

function Offer({ career, fight, onResolve }: { career: Career; fight: BackyardFight; onResolve: (choice: FightChoice) => void }) {
  const { career: world } = backyardBout(career, fight);
  const nights = career.created?.backyard ?? [];
  const last = nights.at(-2)?.outcome;
  const red = getFighter(world, career.athleteId);
  const blue = getFighter(world, fight.id);
  const chance = Math.round(fight.winProbability * 100) / 100;
  return (
    <>
      <Stage titleId="backyard-title" red={red} blue={blue} hasProfiles={false}>
        <p className={stage.countdown}>{text.nights[nights.length - 1]}</p>
        <h2 id="backyard-title" className={stage.event}>
          {fight.place}
        </h2>
        <p className={stage.terms}>
          {formatGameDate(fight.date)}, {ownDivision(career).name.toLowerCase()}, 3 rounds
        </p>
        <p className={stage.terms}>
          Do outro lado, {blue.name}, “{blue.nickname}”
        </p>
        <TaleOfTheTape
          red={red}
          blue={blue}
          rows={[
            ['Chance', formatPercent(chance), formatPercent(1 - chance)],
            ['OVR', red.ovr, blue.ovr],
          ]}
        />
        <div className={stage.actions} data-nav-main="">
          <OutcomeActions career={world} opponentId={blue.id} division={ownDivision(career)} rounds={3} venue="yard" onResolve={onResolve} />
        </div>
        <p className={styles.note}>{text.informal}</p>
      </Stage>
      <Message>{last && last !== 'win' ? text.offers[last] : text.offers.first}</Message>
    </>
  );
}

function Invitation({ career, onSign }: { career: Career; onSign: () => void }) {
  const hasWon = career.created?.backyard.at(-1)?.outcome === 'win';
  return (
    <div className={styles.invitation}>
      <Message>{hasWon ? text.invitations.win : text.invitations.other}</Message>
      <section className={styles.contract} aria-labelledby="league-name">
        <p>{text.contract}</p>
        <h2 id="league-name">
          {REGIONAL_NAME.split(' ').map((word) => (
            <span key={word}>{word} </span>
          ))}
        </h2>
        <p>
          {getFighter(career, career.athleteId).name}, {ownDivision(career).name.toLowerCase()}
        </p>
        <p>{text.league}</p>
        <div data-nav-main="">
          <Button variant="primary" onClick={onSign}>
            {text.sign}
          </Button>
        </div>
      </section>
    </div>
  );
}

interface BackyardScreenProps {
  career: Career;
  update: UpdateCareer;
  hasSaveProblem: boolean;
}

/** Prólogo do atleta criado: a tela inteira é o quintal, até a primeira liga chamar. */
export function BackyardScreen({ career, update, hasSaveProblem }: BackyardScreenProps) {
  const [shown, setShown] = useState<BackyardFight | null>(null);
  const close = useCallback(() => setShown(null), []);
  const nights = career.created?.backyard ?? [];
  const current = nights.at(-1);
  if (!current) return null;

  const resolve = async (choice: FightChoice) => {
    let played: BackyardFight | undefined;
    const isSaved = await update((before) => {
      const after = resolveBackyard(before, current.id, choice);
      played = after.created?.backyard.find(({ id }) => id === current.id);
      return after;
    });
    if (isSaved && played) setShown(played);
  };
  const show = shown && backyardBout(career, shown);
  return (
    <>
      <div className={styles.scenery} aria-hidden="true">
        <BackyardArt />
      </div>
      <Screen title={text.title} backHref={PATHS.slots} aside={<Chip tone="warning">{t.career.simulation}</Chip>}>
        {hasSaveProblem && <StatePanel kind="error" title={t.career.saveFailed} />}
        {hasInvitation(career) ? (
          <Invitation career={career} onSign={() => void update(signWithRegional)} />
        ) : (
          <Offer key={current.id} career={career} fight={current} onResolve={(choice) => void resolve(choice)} />
        )}
      </Screen>
      {show && <FightNight career={show.career} bout={show.bout} scenery={<BackyardArt />} onClose={close} />}
    </>
  );
}
