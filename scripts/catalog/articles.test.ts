import { expect, it } from 'vitest';
import { testCatalog } from '../../src/domain/career/fixtures.ts';
import { articleTitles } from './articles.ts';

it('homônimos de ligas diferentes não dividem o mesmo artigo', () => {
  const base = testCatalog(4);
  const [fighter] = Object.values(base.fighters);
  if (!fighter) throw new Error('fixture vazia');
  const namesake = (id: string) => ({ ...fighter, id, name: 'João Silva' });
  const catalog = { ...base, fighters: { 'pfl-joao-silva': namesake('pfl-joao-silva'), 'one-joao-silva': namesake('one-joao-silva') } };
  const pfl = '<table><tr><td><a href="/wiki/Joao_Silva_(fighter)">João Silva</a></td></tr></table>';
  expect([...articleTitles(catalog, { ranking: '', ufc: '', pfl, one: '', ksw: '', kswRanking: '' })]).toEqual([['pfl-joao-silva', 'Joao Silva (fighter)']]);
});
