import type { GameDate } from '../../domain/calendar/gameDate';
import type { FightRecord } from '../../domain/fighter/record';

// Dados de demonstração: atletas, organizações, lutas e rankings são todos inventados.

export interface DemoFighter {
  id: string;
  firstName: string;
  lastName: string;
  nickname: string;
  country: string;
  city: string;
  gym: string;
  age: number;
  height: string;
  reach: string;
  stance: string;
  style: string;
  ranking: number;
  record: FightRecord;
}

export const TODAY: GameDate = '2027-03-01';
export const DIVISION = 'Peso-leve (até 70 kg)';

export const ATHLETE: DemoFighter = {
  id: 'demo-davi',
  firstName: 'Davi',
  lastName: 'Sorrentino',
  nickname: 'Maré Alta',
  country: 'Brasil',
  city: 'Santos, SP',
  gym: 'Galpão 13',
  age: 24,
  height: '1,77 m',
  reach: '1,83 m',
  stance: 'Canhoto',
  style: 'Jiu-jítsu',
  ranking: 6,
  record: { wins: 7, losses: 2, draws: 0 },
};

export const OPPONENT: DemoFighter = {
  id: 'demo-ivo',
  firstName: 'Ivo',
  lastName: 'Karvelas',
  nickname: 'Bigorna',
  country: 'Grécia',
  city: 'Patras',
  gym: 'Porto Velho MMA',
  age: 29,
  height: '1,80 m',
  reach: '1,85 m',
  stance: 'Destro',
  style: 'Boxe',
  ranking: 4,
  record: { wins: 11, losses: 3, draws: 1 },
};

export const NEXT_FIGHT = {
  event: 'Arena Atlântica 18',
  venue: 'Ginásio do Cais, Santos',
  date: '2027-03-20' as GameDate,
  rounds: 3,
};

export const SCHEDULE: readonly { id: string; date: GameDate; title: string; detail: string; isFight?: boolean }[] = [
  { id: 's1', date: '2027-03-06', title: 'Arena Atlântica 17', detail: 'Evento da sua organização' },
  { id: 's2', date: '2027-03-19', title: 'Pesagem oficial', detail: 'Limite de 70 kg' },
  { id: 's3', date: '2027-03-20', title: 'Você contra Ivo Karvelas', detail: 'Arena Atlântica 18', isFight: true },
  { id: 's4', date: '2027-04-10', title: 'Circuito Serra 9', detail: 'Evento de outra organização' },
  { id: 's5', date: '2027-04-24', title: 'Arena Atlântica 19', detail: 'Evento da sua organização' },
];

export const PAST_FIGHTS = [
  { id: 'f1', date: '2026-11-14' as GameDate, opponent: 'Teo Lindqvist', result: 'Vitória', method: 'Mata-leão, R2' },
  { id: 'f2', date: '2026-08-08' as GameDate, opponent: 'Wes Okonjo', result: 'Vitória', method: 'Decisão unânime' },
  { id: 'f3', date: '2026-05-02' as GameDate, opponent: 'Rui Batalheiro', result: 'Derrota', method: 'TKO, R1' },
];

export const RANKING: readonly { id: string; position: number | null; name: string; country: string; record: FightRecord }[] = [
  { id: 'r0', position: null, name: 'Marlon Quintela', country: 'Brasil', record: { wins: 16, losses: 1, draws: 0 } },
  { id: 'r1', position: 1, name: 'Jonas Verhaag', country: 'Holanda', record: { wins: 14, losses: 2, draws: 0 } },
  { id: 'r2', position: 2, name: 'Kenzo Arimura', country: 'Japão', record: { wins: 12, losses: 2, draws: 1 } },
  { id: 'r3', position: 3, name: 'Pablo Echeverri', country: 'Colômbia', record: { wins: 13, losses: 4, draws: 0 } },
  { id: OPPONENT.id, position: 4, name: 'Ivo Karvelas', country: 'Grécia', record: OPPONENT.record },
  { id: 'r5', position: 5, name: 'Teo Lindqvist', country: 'Suécia', record: { wins: 9, losses: 3, draws: 0 } },
  { id: ATHLETE.id, position: 6, name: 'Davi Sorrentino', country: 'Brasil', record: ATHLETE.record },
  { id: 'r7', position: 7, name: 'Wes Okonjo', country: 'Nigéria', record: { wins: 8, losses: 4, draws: 0 } },
];

export const ORGANIZATIONS = [
  { id: 'o1', name: 'Arena Atlântica', region: 'Litoral paulista', level: 'Regional', isCurrent: true },
  { id: 'o2', name: 'Circuito Serra', region: 'Sul do Brasil', level: 'Regional', isCurrent: false },
  { id: 'o3', name: 'Liga Meridiano', region: 'América do Sul', level: 'Continental', isCurrent: false },
];
