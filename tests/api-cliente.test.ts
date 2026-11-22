import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chamarApi } from '../src/api-cliente.ts';

test('sucesso com corpo: devolve os dados e envia JSON', async () => {
  let recebido: { url?: unknown; metodo?: string; corpo?: unknown } = {};
  const resultado = await chamarApi<{ projeto: { id: number } }>('/api/projetos', 'POST', { nome: 'X' }, async (url, opcoes) => {
    recebido = { url, metodo: opcoes?.method, corpo: JSON.parse(String(opcoes?.body)) };
    return Response.json({ projeto: { id: 7 } }, { status: 201 });
  });

  assert.deepEqual(recebido, { url: '/api/projetos', metodo: 'POST', corpo: { nome: 'X' } });
  assert.deepEqual(resultado, { ok: true, dados: { projeto: { id: 7 } } });
});

test('204 (sem corpo) conta como sucesso', async () => {
  const resultado = await chamarApi('/api/projetos/1', 'DELETE', undefined, async () => new Response(null, { status: 204 }));
  assert.equal(resultado.ok, true);
});

test('erro 4xx mostra a mensagem do servidor e guarda o status', async () => {
  const resultado = await chamarApi('/api/x', 'PUT', {}, async () =>
    Response.json({ erro: 'Informe o nome do projeto.' }, { status: 400 }),
  );
  assert.deepEqual(resultado, { ok: false, status: 400, mensagem: 'Informe o nome do projeto.' });
});

test('erro 5xx nunca mostra detalhes do servidor', async () => {
  const resultado = await chamarApi('/api/x', 'PUT', {}, async () =>
    Response.json({ erro: 'detalhe interno do banco' }, { status: 500 }),
  );
  assert.equal(resultado.ok, false);
  if (!resultado.ok) {
    assert.equal(resultado.status, 500);
    assert.equal(resultado.mensagem.includes('banco'), false);
  }
});

test('resposta de erro sem JSON válido vira mensagem genérica', async () => {
  const resultado = await chamarApi('/api/x', 'PUT', {}, async () => new Response('<html>', { status: 404 }));
  assert.equal(resultado.ok, false);
});

test('falha de rede vira mensagem amigável com status 0', async () => {
  const resultado = await chamarApi('/api/x', 'POST', {}, async () => {
    throw new TypeError('network failure');
  });
  assert.equal(resultado.ok, false);
  if (!resultado.ok) assert.equal(resultado.status, 0);
});
