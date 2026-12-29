import type { Career, CareerFighter, FightResult } from '../../domain/career/career';
import type { FightStory } from '../../domain/fight/story';

/** Tudo o que as cenas precisam. O jogador é sempre o canto vermelho. */
export interface Fight {
  career: Career;
  result: FightResult;
  story: FightStory;
  red: CareerFighter;
  blue: CareerFighter;
}
