import { getDivision, getFighter, type Career, type CareerDivision } from '../career/career.ts';
import { positionOf } from '../career/ladder.ts';
import { addDays, daysBetween, type GameDate } from '../calendar/gameDate.ts';
import { createRandom, deriveSeed, randomInt, type Random } from '../random/random.ts';
import { pickBmfBout } from './bmf.ts';
import { hasBelt, type Bout, type FightEvent } from './event.ts';
import { scheduleOf } from './schedule.ts';

/** Os cards são anunciados com quatro semanas de antecedência. */
const ANNOUNCE_DAYS = 28;
const REST_DAYS = 56;
const CHAMPION_REST_DAYS = 98;
const TITLE_CONTENDERS = 5;
const MAIN_EVENT_RANK = 10;
const RANKED = 15;
const RANKED_BOOST = 1.5;
/** Quem ainda não lutou no jogo entra com um descanso sorteado, para não estrearem todos juntos. */
const UNKNOWN_REST = { min: 40, spread: 160 };
const MIN_REACH = 4;
const REACH_RATE = 0.2;

/** Todos que já têm luta marcada, mais o atleta do jogador, que nunca é escalado sozinho. */
export function bookedFighters({ events, athleteId }: Career): Set<string> {
  const booked = new Set([athleteId]);
  for (const { isDone, bouts } of events) {
    if (!isDone) for (const { redId, blueId } of bouts) booked.add(redId).add(blueId);
  }
  return booked;
}

class CardBuilder {
  private readonly booked: Set<string>;
  private readonly divisions: CareerDivision[];

  private readonly career: Career;
  private readonly event: FightEvent;
  private readonly random: Random;

  constructor(career: Career, event: FightEvent, random: Random) {
    this.career = career;
    this.event = event;
    this.random = random;
    this.booked = bookedFighters(career);
    this.divisions = career.divisions.filter(({ orgId }) => orgId === event.orgId);
  }

  fill(): Bout[] {
    const plan = scheduleOf(this.event.orgId).cards[this.event.tier];
    const bouts = [...this.event.bouts];
    const add = (bout: Bout | null) => {
      if (!bout) return false;
      this.booked.add(bout.redId).add(bout.blueId);
      bouts.push(bout);
      return true;
    };
    const maxBelts = this.beltsFor(plan.titles);
    const isFull = () => bouts.filter(hasBelt).length >= maxBelts;
    if (!isFull()) add(pickBmfBout(this.career, this.event, this.isFree, this.random));
    for (const division of this.divisionsByTitleWait()) {
      if (isFull()) break;
      add(this.titleBout(division));
    }
    if (bouts.length < plan.bouts && !bouts.some(({ rounds }) => rounds === 5)) add(this.regularBout(MAIN_EVENT_RANK, 5));
    while (bouts.length < plan.bouts && add(this.regularBout(Infinity, 3)));
    return bouts.sort((a, b) => this.weight(a) - this.weight(b));
  }

  /** Sorteado pelo evento, e não pela semana: completar o card depois não aumenta o número. */
  private beltsFor(options: readonly number[]): number {
    const random = createRandom(deriveSeed(this.career.seed, `belts-${this.event.id}`));
    return options[randomInt(random, 0, options.length - 1)] ?? 0;
  }

  /** Cinturões primeiro (o BMF depois dos de divisão), em seguida a luta de cinco rounds, depois as mais bem ranqueadas. */
  private weight({ isTitleFight, isBmf, rounds, divisionId, redId, blueId }: Bout): number {
    if (isTitleFight) return -3;
    if (isBmf) return -2;
    if (rounds === 5) return -1;
    const { ladder } = getDivision(this.career, this.event.orgId, divisionId);
    return positionOf(ladder, redId) + positionOf(ladder, blueId);
  }

  private restOf(id: string): number {
    const { lastFight } = getFighter(this.career, id);
    if (lastFight) return daysBetween(lastFight.date, this.event.date);
    const random = createRandom(deriveSeed(this.career.seed, `rest-${id}`));
    const daysSinceStart = daysBetween(this.career.dataDate, this.event.date);
    return UNKNOWN_REST.min + random() * UNKNOWN_REST.spread + daysSinceStart;
  }

  private isFree = (id: string) => !this.booked.has(id) && this.restOf(id) >= REST_DAYS;

  private divisionsByTitleWait(): CareerDivision[] {
    const wait = ({ ladder }: CareerDivision) => (ladder.championId ? this.restOf(ladder.championId) : Infinity);
    return [...this.divisions].sort((a, b) => wait(b) - wait(a) || (a.id < b.id ? -1 : 1));
  }

  private titleBout({ id, orgId, ladder }: CareerDivision): Bout | null {
    const isAlreadySet = this.career.events.some(
      (event) =>
        !event.isDone &&
        event.orgId === orgId &&
        event.bouts.some((bout) => bout.isTitleFight && bout.divisionId === id),
    );
    if (isAlreadySet) return null;
    const contenders = ladder.order.slice(0, TITLE_CONTENDERS).filter(this.isFree);
    const champion = ladder.championId;
    if (!champion) return this.pair(id, contenders[0], contenders[1], true, 5);
    if (this.booked.has(champion) || this.restOf(champion) < CHAMPION_REST_DAYS) return null;
    const fresh = contenders.filter((other) => !this.justFought(champion, other));
    return this.pair(id, champion, fresh[0] ?? contenders[0], true, 5);
  }

  private regularBout(maxPosition: number, rounds: 3 | 5): Bout | null {
    let best: { division: CareerDivision; index: number; score: number } | null = null;
    for (const division of this.divisions) {
      division.ladder.order.forEach((id, index) => {
        if (index >= maxPosition || !this.isFree(id)) return;
        const score = this.restOf(id) * (index < RANKED ? RANKED_BOOST : 1) * (0.3 + this.random());
        if ((!best || score > best.score) && this.opponentFor(division, index)) best = { division, index, score };
      });
    }
    if (!best) return null;
    const { division, index } = best as { division: CareerDivision; index: number };
    return this.pair(division.id, division.ladder.order[index], this.opponentFor(division, index), false, rounds);
  }

  /** O adversário livre mais próximo no ranking, dentro de um alcance que cresce com a posição. */
  private opponentFor({ ladder }: CareerDivision, index: number): string | undefined {
    const id = ladder.order[index] ?? '';
    const reach = Math.max(MIN_REACH, Math.round(index * REACH_RATE));
    for (let distance = 1; distance <= reach; distance += 1) {
      for (const other of [ladder.order[index - distance], ladder.order[index + distance]]) {
        if (other && this.isFree(other) && !this.justFought(id, other)) return other;
      }
    }
    return undefined;
  }

  private justFought = (a: string, b: string) => getFighter(this.career, a).lastFight?.opponentId === b;

  private pair(divisionId: string, a: string | undefined, b: string | undefined, isTitleFight: boolean, rounds: 3 | 5) {
    if (!a || !b) return null;
    const bout: Bout = { divisionId, redId: a, blueId: b, isTitleFight, isBmf: false, rounds, result: null };
    return bout;
  }
}

/** Completa os cards dos eventos próximos. Altera a carreira recebida (rascunho). */
export function announceCards(draft: Career, today: GameDate): void {
  const limit = addDays(today, ANNOUNCE_DAYS);
  for (const event of draft.events) {
    if (event.isDone || event.date > limit) continue;
    const random = createRandom(deriveSeed(draft.seed, `card-${event.id}-${today}`));
    event.bouts = new CardBuilder(draft, event, random).fill();
  }
}
