import { hasBelt, includesFighter, MAX_BELTS, type FightEvent } from '../../domain/events/event';
import type { Catalog } from '../../domain/world/catalog';
import type { ParsedCareer } from './careerFormat';
import { upgradeV3, type CareerV3 } from './migrateV3';
import { migrateV4 } from './migrateV4';

/** O save da v0.2.1 é igual ao da v0.2.2, mas sem o cinturão BMF. */
type CareerV2 = Omit<CareerV3, 'bmf'>;

/** Eventos ainda não realizados podiam ter quatro cinturões; os que sobram saem do card. */
function convertEvent(event: FightEvent, athleteId: string): FightEvent {
  const bouts = event.bouts.map((bout) => ({ ...bout, isBmf: false }));
  if (event.isDone) return { ...event, bouts };
  const belts = bouts.filter(hasBelt).sort((a, b) => Number(includesFighter(b, athleteId)) - Number(includesFighter(a, athleteId)));
  const extra = new Set(belts.slice(MAX_BELTS));
  return { ...event, bouts: bouts.filter((bout) => !extra.has(bout)) };
}

export function migrateV2(data: unknown, catalog: Catalog): ParsedCareer {
  const old = data as CareerV2;
  try {
    const championId = catalog.bmfChampionId ?? null;
    const upgraded = upgradeV3({
      ...old,
      bmf: { championId: championId && old.fighters[championId] ? championId : null, lastDate: old.gameDate },
      events: old.events.map((event) => convertEvent(event, old.athleteId)),
      nextFight: { ...old.nextFight, isBmf: false },
      history: old.history.map((fight) => ({ ...fight, isBmf: false })),
    });
    return migrateV4(upgraded, catalog);
  } catch {
    // Campo ausente ou de outro tipo: o arquivo está danificado.
    return { ok: false, reason: 'invalid' };
  }
}
