import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarHandlersProjetos } from '../src/projetos/projetos.ts';
import { criarMundoFalso, requisicaoJson } from './mundo-falso.ts';

const ANA = 1;
const BRUNO = 2;

test('sem login, todas as rotas respondem 401', async () => {
  const { handlersProjetos } = criarMundoFalso();
  const respostas = await Promise.all([
    handlersProjetos.listar(),
    handlersProjetos.criar(requisicaoJson({ nome: 'X' })),
    handlersProjetos.buscar('1'),
    handlersProjetos.atualizar(requisicaoJson({ nome: 'X' }, 'PUT'), '1'),
    handlersProjetos.excluir('1'),
  ]);
  assert.deepEqual(respostas.map((r) => r.status), [401, 401, 401, 401, 401]);
});

test('cria projeto: 201, dono é o usuário da sessão e o dono não vem no corpo', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;

  const resposta = await mundo.handlersProjetos.criar(
    requisicaoJson({ nome: '  Portfólio  ', descricao: 'Site novo', prazo: '2026-12-31', userId: 999 }),
  );
  const corpo = (await resposta.json()) as { projeto: Record<string, unknown> };

  assert.equal(resposta.status, 201);
  assert.equal(mundo.projetos[0].userId, ANA); // userId enviado no corpo é ignorado
  assert.equal(corpo.projeto.nome, 'Portfólio');
  assert.equal('userId' in corpo.projeto, false);
});

test('dados inválidos: 400 com mensagem clara e nada é gravado', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;

  const semNome = await mundo.handlersProjetos.criar(requisicaoJson({ nome: '  ' }));
  assert.equal(semNome.status, 400);
  assert.deepEqual(await semNome.json(), { erro: 'Informe o nome do projeto.' });

  const dataImpossivel = await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'X', prazo: '2026-02-31' }));
  assert.equal(dataImpossivel.status, 400);

  assert.equal((await mundo.handlersProjetos.criar(requisicaoJson('{'))).status, 400);
  assert.equal(mundo.projetos.length, 0);
});

test('cada usuário lista somente os próprios projetos', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'Da Ana' }));
  mundo.sessao.usuarioId = BRUNO;
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'Do Bruno' }));

  const corpo = (await (await mundo.handlersProjetos.listar()).json()) as { projetos: { nome: string }[] };
  assert.deepEqual(corpo.projetos.map((p) => p.nome), ['Do Bruno']);
});

test('projeto de outro usuário: ler, editar e excluir respondem 404 e nada muda', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'Da Ana' }));

  mundo.sessao.usuarioId = BRUNO;
  assert.equal((await mundo.handlersProjetos.buscar('1')).status, 404);
  assert.equal((await mundo.handlersProjetos.atualizar(requisicaoJson({ nome: 'Invadido' }, 'PUT'), '1')).status, 404);
  assert.equal((await mundo.handlersProjetos.excluir('1')).status, 404);

  assert.equal(mundo.projetos.length, 1);
  assert.equal(mundo.projetos[0].nome, 'Da Ana');
});

test('ids malformados respondem 404', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;
  for (const id of ['abc', '0', '-3', '99999999999', '1;DROP TABLE']) {
    assert.equal((await mundo.handlersProjetos.buscar(id)).status, 404, id);
  }
});

test('edita projeto com sucesso', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'Antigo' }));

  const resposta = await mundo.handlersProjetos.atualizar(
    requisicaoJson({ nome: 'Novo', descricao: 'Texto', prazo: '2027-01-10' }, 'PUT'),
    '1',
  );
  assert.equal(resposta.status, 200);
  assert.equal(mundo.projetos[0].nome, 'Novo');
  assert.equal(mundo.projetos[0].prazo, '2027-01-10');
});

test('não deixa remover o prazo do projeto se há tarefa com prazo', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'P', prazo: '2026-12-31' }));
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T', prazo: '2026-10-10' }), '1');

  const resposta = await mundo.handlersProjetos.atualizar(requisicaoJson({ nome: 'P', prazo: '' }, 'PUT'), '1');
  assert.equal(resposta.status, 400);
  assert.match(((await resposta.json()) as { erro: string }).erro, /tirar o prazo/);
  assert.equal(mundo.projetos[0].prazo, '2026-12-31'); // projeto intocado
});

test('não deixa antecipar o prazo além de uma tarefa, mas aceita datas compatíveis', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'P', prazo: '2026-12-31' }));
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T', prazo: '2026-10-10' }), '1');

  const cedo = await mundo.handlersProjetos.atualizar(requisicaoJson({ nome: 'P', prazo: '2026-09-01' }, 'PUT'), '1');
  assert.equal(cedo.status, 400);
  assert.equal(mundo.projetos[0].prazo, '2026-12-31');

  const ok = await mundo.handlersProjetos.atualizar(requisicaoJson({ nome: 'P', prazo: '2026-10-10' }, 'PUT'), '1');
  assert.equal(ok.status, 200);
});

test('exclui projeto: 204, depois 404, e as tarefas somem junto', async () => {
  const mundo = criarMundoFalso();
  mundo.sessao.usuarioId = ANA;
  await mundo.handlersProjetos.criar(requisicaoJson({ nome: 'P' }));
  await mundo.handlersTarefas.criar(requisicaoJson({ nome: 'T' }), '1');

  assert.equal((await mundo.handlersProjetos.excluir('1')).status, 204);
  assert.equal((await mundo.handlersProjetos.excluir('1')).status, 404);
  assert.equal(mundo.tarefas.length, 0);
});

test('falha inesperada: 500 genérico e log sem dados sensíveis', async () => {
  const logOriginal = console.error;
  let registro: Record<string, unknown> | undefined;
  console.error = (...args) => {
    registro = JSON.parse(String(args[0])) as Record<string, unknown>;
  };

  try {
    const handlers = criarHandlersProjetos({
      obterUsuarioId: async () => 1,
      listar: async () => {
        throw Object.assign(new Error('segredo interno'), { code: 'P1001' });
      },
      buscar: async () => null,
      criar: async () => {
        throw new Error('x');
      },
      atualizar: async () => null,
      excluir: async () => false,
      prazosDasTarefas: async () => [],
    });
    const resposta = await handlers.listar();

    assert.equal(resposta.status, 500);
    assert.deepEqual(await resposta.json(), { erro: 'Algo deu errado. Tente novamente em instantes.' });
    assert.deepEqual(registro, { evento: 'falha_listar_projetos', name: 'Error', code: 'P1001' });
    assert.equal(JSON.stringify(registro).includes('segredo interno'), false);
  } finally {
    console.error = logOriginal;
  }
});
