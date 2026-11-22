import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filtrarEOrdenar, lerFiltros } from '../src/tarefas/filtros.ts';
import type { StatusTarefa } from '../src/validations/tarefa.ts';

const HOJE = '2026-11-20';
const tarefa = (id: number, nome: string, prazo: string | null, status: StatusTarefa = 'pendente') => ({
  id,
  nome,
  prazo,
  status,
});

const tarefas = [
  tarefa(1, 'Zebra', '2026-12-10'),
  tarefa(2, 'árvore', null, 'em_andamento'),
  tarefa(3, 'Banana', '2026-11-01', 'pendente'), // vencida
  tarefa(4, 'Casa', '2026-11-01', 'concluida'), // prazo passou, mas concluída
  tarefa(5, 'Dado', '2026-11-25', 'atrasada'),
];
const ids = (lista: { id: number }[]) => lista.map((t) => t.id);

test('lerFiltros usa o padrão para valores ausentes ou inválidos (a URL pode ser editada)', () => {
  assert.deepEqual(lerFiltros({}), { status: 'todas', ordem: 'criacao' });
  assert.deepEqual(lerFiltros({ status: 'hack', ordem: '<script>' }), { status: 'todas', ordem: 'criacao' });
  assert.deepEqual(lerFiltros({ status: 'vencidas', ordem: 'prazo' }), { status: 'vencidas', ordem: 'prazo' });
  assert.deepEqual(lerFiltros({ status: ['concluida', 'pendente'] }).status, 'concluida'); // ?status=a&status=b
});

test('sem filtro e ordem por criação: mantém todas, pelo id', () => {
  assert.deepEqual(ids(filtrarEOrdenar(tarefas, { status: 'todas', ordem: 'criacao' }, HOJE)), [1, 2, 3, 4, 5]);
});

test('filtra por status', () => {
  assert.deepEqual(ids(filtrarEOrdenar(tarefas, { status: 'pendente', ordem: 'criacao' }, HOJE)), [1, 3]);
  assert.deepEqual(ids(filtrarEOrdenar(tarefas, { status: 'concluida', ordem: 'criacao' }, HOJE)), [4]);
});

test('filtro "vencidas" é calculado pela data e ignora as concluídas', () => {
  assert.deepEqual(ids(filtrarEOrdenar(tarefas, { status: 'vencidas', ordem: 'criacao' }, HOJE)), [3]);
});

test('ordena por prazo: mais próximo primeiro, sem prazo por último, empate pelo id', () => {
  assert.deepEqual(ids(filtrarEOrdenar(tarefas, { status: 'todas', ordem: 'prazo' }, HOJE)), [3, 4, 5, 1, 2]);
});

test('ordena por nome sem diferenciar maiúsculas e acentos', () => {
  assert.deepEqual(ids(filtrarEOrdenar(tarefas, { status: 'todas', ordem: 'nome' }, HOJE)), [2, 3, 4, 5, 1]);
});

test('não altera a lista original', () => {
  const copia = [...tarefas];
  filtrarEOrdenar(tarefas, { status: 'todas', ordem: 'nome' }, HOJE);
  assert.deepEqual(tarefas, copia);
});
