import type { Offer } from '../domain/contracts/contract';
import type { Requirement } from '../domain/contracts/requirements';

export const contractText = {
  over: 'Contrato encerrado',
  title: 'Seu próximo passo',
  kinds: { renewal: 'Renovação', invite: 'Convite', lastChance: 'Última chance' } satisfies Record<Offer['kind'], string>,
  pitch: {
    renewal: 'Você continua de onde parou, na mesma posição.',
    invite: 'Estreia fora do ranking, e daí para cima é com você.',
    lastChance: 'As derrotas pesaram. Duas lutas para provar que ainda dá.',
  } satisfies Record<Offer['kind'], string>,
  sign: 'Assinar',
  refuse: 'Recusar',
  wait: 'Esperar 4 semanas',
  waitText: 'O mundo continua lutando, e as ligas que querem você voltam a procurar.',
  none: 'Nenhuma proposta na mesa',
  noneText: 'Espere algumas semanas: quem recusou volta a ouvir proposta.',
  current: 'Contrato atual',
  free: 'Sem contrato. As propostas estão na Visão geral.',
  leagues: 'Quem pode te chamar',
  leaguesText: 'As propostas chegam quando o contrato acaba. Estas regras são do jogo, não das organizações reais.',
  ready: 'Quer você',
  closed: 'Ainda não',
  trajectory: 'Trajetória',
  refused: 'Propostas recusadas',
} as const;

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
export const countFights = (count: number) => plural(count, 'luta', 'lutas');

/** O que a liga pede e como o atleta está. */
export function describeRequirement({ id, target, current, top }: Requirement): { text: string; status: string } {
  switch (id) {
    case 'division':
      return { text: 'Ter a sua categoria', status: 'A liga não tem' };
    case 'wins':
      return { text: `${target} vitórias no cartel`, status: `Você tem ${current}` };
    case 'position':
      return { text: target === 1 ? 'Ser o 1º ou o campeão' : `Estar entre os ${target} primeiros`, status: current === 0 ? 'Campeão' : `Você é o ${current}º` };
    case 'beaten':
      return { text: `Vencer ${plural(target, 'atleta', 'atletas')} do top ${top}`, status: `Você venceu ${current}` };
    case 'form':
      return { text: `Não passar de ${target} derrotas seguidas`, status: current === 0 ? 'Sem derrotas seguidas' : `Você tem ${current}` };
  }
}
