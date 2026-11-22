import assert from 'node:assert/strict';
import { test } from 'node:test';
import { converterId } from '../src/validations/id.ts';
import { formatarData, mensagemPrazoProjeto, mensagemPrazoTarefa, prazoSchema } from '../src/validations/prazo.ts';
import { projetoSchema } from '../src/validations/projeto.ts';
import { tarefaSchema } from '../src/validations/tarefa.ts';

test('tarefa sem prazo é sempre aceita', () => {
  assert.equal(mensagemPrazoTarefa('2026-12-31', null), null);
  assert.equal(mensagemPrazoTarefa(null, null), null);
});

test('projeto sem prazo não aceita tarefa com prazo', () => {
  assert.match(mensagemPrazoTarefa(null, '2026-12-01') ?? '', /não tem prazo/);
});

test('prazo da tarefa depois do projeto é recusado; igual ou antes é aceito', () => {
  assert.match(mensagemPrazoTarefa('2026-12-31', '2027-01-01') ?? '', /31\/12\/2026/);
  assert.equal(mensagemPrazoTarefa('2026-12-31', '2026-12-31'), null);
  assert.equal(mensagemPrazoTarefa('2026-12-31', '2026-05-01'), null);
});

test('comparação funciona entre meses e anos diferentes', () => {
  assert.equal(mensagemPrazoTarefa('2027-01-15', '2026-12-31'), null);
  assert.notEqual(mensagemPrazoTarefa('2026-02-10', '2026-10-01'), null);
});

test('novo prazo do projeto: sem tarefas com prazo, tudo é aceito', () => {
  assert.equal(mensagemPrazoProjeto(null, []), null);
  assert.equal(mensagemPrazoProjeto(null, [null, null]), null);
  assert.equal(mensagemPrazoProjeto('2026-01-01', [null]), null);
});

test('novo prazo do projeto: recusa remover prazo ou antecipar além das tarefas', () => {
  assert.match(mensagemPrazoProjeto(null, ['2026-06-01']) ?? '', /tirar o prazo/);
  assert.match(mensagemPrazoProjeto('2026-05-31', ['2026-06-01', null]) ?? '', /31\/05\/2026/);
  assert.equal(mensagemPrazoProjeto('2026-06-01', ['2026-06-01']), null);
});

test('formatarData converte para dia/mês/ano', () => {
  assert.equal(formatarData('2026-12-31'), '31/12/2026');
});

test('prazoSchema: vazio vira null, data real passa, data impossível e lixo falham', () => {
  assert.equal(prazoSchema.parse(''), null);
  assert.equal(prazoSchema.parse(undefined), null);
  assert.equal(prazoSchema.parse(null), null);
  assert.equal(prazoSchema.parse('2028-02-29'), '2028-02-29'); // ano bissexto
  assert.equal(prazoSchema.safeParse('2026-02-31').success, false);
  assert.equal(prazoSchema.safeParse('31/12/2026').success, false);
  assert.equal(prazoSchema.safeParse(20261231).success, false);
});

test('projetoSchema: normaliza texto e usa descrição vazia por padrão', () => {
  assert.deepEqual(projetoSchema.parse({ nome: '  Meu projeto  ', prazo: '' }), {
    nome: 'Meu projeto',
    descricao: '',
    prazo: null,
  });
  assert.equal(projetoSchema.safeParse({ nome: '   ' }).success, false);
  assert.equal(projetoSchema.safeParse({ nome: 'x'.repeat(101) }).success, false);
});

test('tarefaSchema: status padrão pendente e status desconhecido é recusado', () => {
  assert.equal(tarefaSchema.parse({ nome: 'Tarefa' }).status, 'pendente');
  assert.equal(tarefaSchema.safeParse({ nome: 'Tarefa', status: 'feito' }).success, false);
});

test('converterId só aceita inteiros positivos que cabem no banco', () => {
  assert.equal(converterId('12'), 12);
  for (const ruim of ['0', '-1', 'abc', '1.5', '', '99999999999', '2147483648', '1 OR 1=1']) {
    assert.equal(converterId(ruim), null, ruim);
  }
  assert.equal(converterId('2147483647'), 2147483647);
});
