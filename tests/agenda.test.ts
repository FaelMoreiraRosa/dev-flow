import assert from 'node:assert/strict';
import { test } from 'node:test';
import { montarAgenda, somarDias } from '../src/tarefas/agenda.ts';
import type { StatusTarefa } from '../src/validations/tarefa.ts';

const HOJE = '2026-11-20';

function tarefa(id: number, prazo: string | null, status: StatusTarefa = 'pendente') {
  return { id, prazo, status };
}

test('somarDias atravessa fim de mês e de ano', () => {
  assert.equal(somarDias('2026-11-20', 7), '2026-11-27');
  assert.equal(somarDias('2026-11-28', 7), '2026-12-05');
  assert.equal(somarDias('2026-12-30', 3), '2027-01-02');
  assert.equal(somarDias('2028-02-28', 1), '2028-02-29');
});

test('separa vencidas, hoje e próximos 7 dias', () => {
  const agenda = montarAgenda(
    [
      tarefa(1, '2026-11-19'),
      tarefa(2, '2026-11-20'),
      tarefa(3, '2026-11-21'),
      tarefa(4, '2026-11-27'), // último dia da janela
      tarefa(5, '2026-11-28'), // já fora da janela
    ],
    HOJE,
  );
  assert.deepEqual(agenda.vencidas.map((t) => t.id), [1]);
  assert.deepEqual(agenda.hoje.map((t) => t.id), [2]);
  assert.deepEqual(agenda.proximos.map((t) => t.id), [3, 4]);
});

test('deixa de fora concluídas e tarefas sem prazo', () => {
  const agenda = montarAgenda(
    [tarefa(1, '2026-11-19', 'concluida'), tarefa(2, '2026-11-20', 'concluida'), tarefa(3, null), tarefa(4, null, 'atrasada')],
    HOJE,
  );
  assert.deepEqual(agenda, { vencidas: [], hoje: [], proximos: [] });
});

test('tarefa marcada como atrasada entra pelo prazo, não pelo status', () => {
  const agenda = montarAgenda([tarefa(1, '2026-11-22', 'atrasada'), tarefa(2, '2026-11-18', 'em_andamento')], HOJE);
  assert.deepEqual(agenda.vencidas.map((t) => t.id), [2]);
  assert.deepEqual(agenda.proximos.map((t) => t.id), [1]);
});

test('ordena pelo prazo mais próximo e desempata pelo id', () => {
  const agenda = montarAgenda(
    [tarefa(9, '2026-11-25'), tarefa(3, '2026-11-22'), tarefa(7, '2026-11-22'), tarefa(1, '2026-11-10'), tarefa(2, '2026-11-01')],
    HOJE,
  );
  assert.deepEqual(agenda.vencidas.map((t) => t.id), [2, 1]);
  assert.deepEqual(agenda.proximos.map((t) => t.id), [3, 7, 9]);
});

test('mantém os outros campos da tarefa', () => {
  const agenda = montarAgenda([{ ...tarefa(1, HOJE), nome: 'Revisar', projetoNome: 'Site' }], HOJE);
  assert.equal(agenda.hoje[0].nome, 'Revisar');
  assert.equal(agenda.hoje[0].projetoNome, 'Site');
});
