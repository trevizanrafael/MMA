import type { Career, CareerFighter } from '../../domain/career/career';
import type { CareerFight } from '../../domain/career/fights';
import type { FightStory } from '../../domain/fight/story';

/** Tudo o que as cenas precisam. Nas lutas do jogador, ele é sempre o canto vermelho. */
export interface Fight {
  career: Career;
  bout: CareerFight;
  story: FightStory;
  red: CareerFighter;
  blue: CareerFighter;
}
