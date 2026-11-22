import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarMundoFalso, requisicaoJson } from './mundo-falso.ts';

const ANA = 1;
const BRUNO = 2;

// Ana com um projeto (id 1) que vence em 31/12/2026.
async function mundoComProjeto(prazo: string | null = '2026-12-31') {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'Projeto', prazo }));
  return mundo;
}

test('sem login, todas as rotas respondem 401', async () => {
  const { handlersTarefas } = criarMundoFalso();
  const respostas = await Promise.all([
    handlersTarefas.listarDoProjeto('1'),
    handlersTarefas.criar(requisicaoJson({ nome: 'X' }), '1'),
    handlersTarefas.atualizar(requisicaoJson({ nome: 'X' }, 'PUT'), '1'),
    handlersTarefas.excluir('1'),
  ]);
  assert.deepEqual(respostas.map((r) => r.status), [401, 401, 401, 401]);
});

test('cria tarefa: 201, status padrão pendente e vínculo com o projeto', async () => {
  const mundo = await mundoComProjeto();
  const resposta = await mundo.handlersTarefas.criar(requisicaoJson({ nome: '  Estudar  ' }), '1');
  const corpo = (await resposta.json()) as { tarefa: { nome: string; status: string; projetoId: number; prazo: null } };

  assert.equal(resposta.status, 201);
  assert.equal(corpo.tarefa.nome, 'Estudar');
  assert.equal(corpo.tarefa.status, 'pendente');
  assert.equal(corpo.tarefa.projetoId, 1);
  assert.equal(corpo.tarefa.prazo, null);
});

test('dados inválidos: nome vazio, status desconhecido e data impossível dão 400', async () => {
  const mundo = await mundoComProjeto();
  const casos = [{ nome: '' }, { nome: 'T', status: 'feito' }, { nome: 'T', prazo: '2026-13-01' }];
  for (const caso of casos) {
    assert.equal((await mundo.handlersTarefas.criar(requisicaoJson(caso), '1')).status, 400, JSON.stringify(caso));
  }
  assert.equal(mundo.tarefas.length, 0);
});

test('regra: projeto sem prazo não aceita tarefa com prazo', async () => {
  const mundo = await mundoComProjeto(null);
  const comPrazo = await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T', prazo: '2026-10-10' }), '1');
  assert.equal(comPrazo.status, 400);
  assert.match(((await comPrazo.json()) as { erro: string }).erro, /não tem prazo/);

  const semPrazo = await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T' }), '1');
  assert.equal(semPrazo.status, 201);
});

test('regra: prazo da tarefa não pode passar do projeto (igual e antes são aceitos)', async () => {
  const mundo = await mundoComProjeto('2026-12-31');
  const depois = await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T', prazo: '2027-01-01' }), '1');
  assert.equal(depois.status, 400);
  assert.match(((await depois.json()) as { erro: string }).erro, /31\/12\/2026/);

  assert.equal((await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T', prazo: '2026-12-31' }), '1')).status, 201);
  assert.equal((await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T', prazo: '2026-06-01' }), '1')).status, 201);
  assert.equal(mundo.tarefas.length, 2);
});

test('regra vale também ao editar a tarefa', async () => {
  const mundo = await mundoComProjeto('2026-12-31');
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T', prazo: '2026-10-10' }), '1');

  const resposta = await mundo.handlersTarefas.atualizar(
    requisicaoJson({ nome: 'T', prazo: '2027-03-03' }, 'PUT'),
    '1',
  );
  assert.equal(resposta.status, 400);
  assert.equal(mundo.tarefas[0].prazo, '2026-10-10'); // não mudou
});

test('edita nome, descrição e status da tarefa', async () => {
  const mundo = await mundoComProjeto();
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'Velha' }), '1');

  const resposta = await mundo.handlersTarefas.atualizar(
    requisicaoJson({ nome: 'Nova', descricao: 'Detalhe', status: 'concluida' }, 'PUT'),
    '1',
  );
  assert.equal(resposta.status, 200);
  assert.equal(mundo.tarefas[0].nome, 'Nova');
  assert.equal(mundo.tarefas[0].status, 'concluida');
});

test('lista só as tarefas do projeto pedido', async () => {
  const mundo = await mundoComProjeto();
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'Outro' }));
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'No projeto 1' }), '1');
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'No projeto 2' }), '2');

  const corpo = (await (await mundo.handlersTarefas.listarDoProjeto('2')).json()) as { tarefas: { nome: string }[] };
  assert.deepEqual(corpo.tarefas.map((t) => t.nome), ['No projeto 2']);
});

test('outro usuário não vê, cria, edita nem exclui tarefas alheias (404 em tudo)', async () => {
  const mundo = await mundoComProjeto();
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'Da Ana' }), '1');

  mundo.sessao.usuarioId = BRUNO;
  assert.equal((await mundo.handlersTarefas.listarDoProjeto('1')).status, 404);
  assert.equal((await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'Intruso' }), '1')).status, 404);
  assert.equal((await mundo.handlersTarefas.atualizar(requisicaoJson({ nome: 'Invadida' }, 'PUT'), '1')).status, 404);
  assert.equal((await mundo.handlersTarefas.excluir('1')).status, 404);

  assert.equal(mundo.tarefas.length, 1);
  assert.equal(mundo.tarefas[0].nome, 'Da Ana');
});

test('exclui tarefa: 204 e depois 404; ids malformados dão 404', async () => {
  const mundo = await mundoComProjeto();
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T' }), '1');

  assert.equal((await mundo.handlersTarefas.excluir('1')).status, 204);
  assert.equal((await mundo.handlersTarefas.excluir('1')).status, 404);
  for (const id of ['abc', '0', '99999999999']) {
    assert.equal((await mundo.handlersTarefas.excluir(id)).status, 404, id);
    assert.equal((await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T' }), id)).status, 404, id);
  }
});
