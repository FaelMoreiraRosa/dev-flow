import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularResumo, estaVencida } from '../src/tarefas/resumo.ts';
import { hoje } from '../src/validations/hoje.ts';

test('hoje usa o fuso de Brasília, não o do servidor (UTC)', () => {
  // 01:30 UTC de 20/11 ainda é 22:30 de 19/11 em Brasília.
  assert.equal(hoje(new Date('2026-11-20T01:30:00Z')), '2026-11-19');
  assert.equal(hoje(new Date('2026-11-20T12:00:00Z')), '2026-11-20');
  assert.match(hoje(), /^\d{4}-\d{2}-\d{2}$/);
});

test('vencida: prazo passou e não está concluída', () => {
  const hojeTexto = '2026-11-20';
  assert.equal(estaVencida({ prazo: '2026-11-19', status: 'pendente' }, hojeTexto), true);
  assert.equal(estaVencida({ prazo: '2026-11-19', status: 'atrasada' }, hojeTexto), true);
});

test('não é vencida: concluída, sem prazo, prazo hoje ou no futuro', () => {
  const hojeTexto = '2026-11-20';
  assert.equal(estaVencida({ prazo: '2026-11-19', status: 'concluida' }, hojeTexto), false);
  assert.equal(estaVencida({ prazo: null, status: 'pendente' }, hojeTexto), false);
  assert.equal(estaVencida({ prazo: '2026-11-20', status: 'pendente' }, hojeTexto), false); // vence hoje ainda não venceu
  assert.equal(estaVencida({ prazo: '2026-12-01', status: 'em_andamento' }, hojeTexto), false);
});

test('calcularResumo conta total, concluídas e vencidas', () => {
  const resumo = calcularResumo(
    [
      { status: 'concluida', prazo: '2026-01-01' }, // concluída: não conta como vencida
      { status: 'pendente', prazo: '2026-01-01' }, // vencida
      { status: 'em_andamento', prazo: '2027-01-01' },
      { status: 'pendente', prazo: null },
    ],
    '2026-11-20',
  );
  assert.deepEqual(resumo, { total: 4, concluidas: 1, vencidas: 1 });
});

test('calcularResumo de projeto sem tarefas é tudo zero', () => {
  assert.deepEqual(calcularResumo([], '2026-11-20'), { total: 0, concluidas: 0, vencidas: 0 });
});
