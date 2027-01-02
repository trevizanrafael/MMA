import { expect, it } from 'vitest';
import { splitName } from './format';

it('mantém juntas as partes do sobrenome', () => {
  const lastOf = (name: string) => splitName(name).last;
  expect(splitName('Charles Oliveira')).toEqual({ first: 'Charles', last: 'Oliveira' });
  expect(splitName('Phil De Fries')).toEqual({ first: 'Phil', last: 'De Fries' });
  expect(lastOf('Rafael dos Anjos')).toBe('dos Anjos');
  expect(lastOf('Khalil Rountree Jr.')).toBe('Rountree Jr.');
  expect(splitName('Rena')).toEqual({ first: '', last: 'Rena' });
});
