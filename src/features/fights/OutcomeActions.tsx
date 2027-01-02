import { lazy, Suspense, useCallback, useState } from 'react';
import { getDivision, getFighter, type Career, type CareerDivision } from '../../domain/career/career';
import { createRandom, deriveSeed } from '../../domain/random/random';
import { skillsFrom } from '../../domain/combat/state';
import type { FightChoice } from '../../domain/fight/choice';
import { hasBelt } from '../../domain/events/event';
import { combatText } from '../../i18n/combat';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import type { PlayedFight } from '../combat/CombatScreen';
import { ResultPicker } from './ResultPicker';

const CombatScreen = lazy(() => import('../combat/CombatScreen'));

interface OutcomeActionsProps {
  career: Career;
  opponentId: string;
  /** Vem de fora porque o mundo do quintal não tem divisões. */
  division: Pick<CareerDivision, 'id' | 'limitKg'>;
  rounds: 3 | 5;
  venue: PlayedFight['venue'];
  onResolve: (choice: FightChoice) => void;
}

function preparePlay({ career, opponentId, division, rounds, venue }: Omit<OutcomeActionsProps, 'onResolve'>): PlayedFight {
  const red = getFighter(career, career.athleteId);
  const blue = getFighter(career, opponentId);
  // O estilo de cada atleta real é uma variação do jogo em cima do OVR, não um dado da fonte.
  const style = (id: string) => createRandom(deriveSeed(0, `estilo-${id}`));
  const { nextFight } = career;
  const isAtStake = nextFight !== null && hasBelt(nextFight);
  const holderId = isAtStake && (nextFight.isTitleFight ? getDivision(career, career.orgId, division.id).ladder.championId : career.bmf.championId);
  return {
    rounds,
    red,
    blue,
    divisionId: division.id,
    limitKg: division.limitKg,
    venue,
    orgId: career.orgId,
    belt: isAtStake ? { isBmf: !nextFight.isTitleFight, holder: holderId === red.id ? 'red' : holderId === blue.id ? 'blue' : null } : null,
    corners: {
      red: { skills: skillsFrom(red.ovr, career.created?.base ?? null, style(red.id)), isSouthpaw: career.created?.stance === 'left' },
      blue: { skills: skillsFrom(blue.ovr, null, style(blue.id)), isSouthpaw: style(`canhoto-${blue.id}`)() < 0.2 },
    },
  };
}

/** No dia da luta: lutar, simular ou escolher o resultado. */
export function OutcomeActions({ onResolve, ...bout }: OutcomeActionsProps) {
  const [isChoosing, setIsChoosing] = useState(false);
  const [played, setPlayed] = useState<PlayedFight | null>(null);
  const close = useCallback(() => setIsChoosing(false), []);
  const leave = useCallback(() => setPlayed(null), []);
  return (
    <>
      <Button variant="primary" onClick={() => setPlayed(preparePlay(bout))}>
        {combatText.fight}
      </Button>
      <Button onClick={() => onResolve({ origin: 'simulated' })}>{t.career.simulate}</Button>
      <Button onClick={() => setIsChoosing(true)}>{t.career.choose}</Button>
      {isChoosing && (
        <ResultPicker
          rounds={bout.rounds}
          red={getFighter(bout.career, bout.career.athleteId)}
          blue={getFighter(bout.career, bout.opponentId)}
          onClose={close}
          onConfirm={(outcome, ending) => {
            close();
            onResolve({ origin: 'manual', outcome, ending });
          }}
        />
      )}
      {played && (
        <Suspense fallback={null}>
          <CombatScreen
            fight={played}
            onLeave={leave}
            onFinish={({ winner, ending }) => {
              leave();
              onResolve({ origin: 'played', outcome: winner === 'red' ? 'win' : winner === 'blue' ? 'loss' : 'draw', ending });
            }}
          />
        </Suspense>
      )}
    </>
  );
}
