import type { CareerRoute } from '../../app/routes';
import { isInBackyard } from '../../domain/athlete/backyard';
import type { Career } from '../../domain/career/career';
import { findFight } from '../../domain/career/fights';

/** De quem é a tela aberta: a organização do evento, da luta, do ranking ou do lutador; senão, a do atleta. */
export function orgInRoute(career: Career, { filter, detail }: CareerRoute): string | null {
  if (isInBackyard(career)) return null;
  const isKnown = (id: string | null | undefined): id is string => career.organizations.some((organization) => organization.id === id);
  const inView = () => {
    switch (detail?.kind) {
      case 'event':
        return career.events.find(({ id }) => id === detail.id)?.orgId;
      case 'fight':
        return findFight(career, detail.date, detail.redId)?.orgId;
      case 'fighter':
        return career.divisions.find(({ ladder }) => ladder.championId === detail.id || ladder.order.includes(detail.id))?.orgId;
      default:
        return filter.orgId;
    }
  };
  const orgId = inView();
  return isKnown(orgId) ? orgId : career.orgId;
}
