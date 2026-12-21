import { expect, test } from 'vitest';
import { splitStatement } from '../src/lib/statement';

test('keeps earlier sentences as the lead and reveals the last one', () => {
  expect(splitStatement('Prima frase. Seconda frase, con pausa.')).toEqual({
    lead: 'Prima frase.', accent: ['Seconda frase,', 'con pausa.'],
  });
});

test('cuts a single sentence at its last comma, or in half', () => {
  expect(splitStatement('Le persone contano, il metodo guida e il resto segue.')).toMatchObject({ lead: 'Le persone contano,' });
  expect(splitStatement('Dalla teoria alla pratica.')).toEqual({ lead: 'Dalla teoria', accent: ['alla', 'pratica.'] });
  expect(splitStatement('Pratica').accent).toEqual(['Pratica']);
});
