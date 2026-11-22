import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarHandlerLoginUsuario } from '../src/usuarios/login.ts';
import { hashSenha, verificarSenha } from '../src/usuarios/senha.ts';
import { enviarLoginUsuario } from '../src/usuarios/api.ts';
import { criarLimitadorTentativas } from '../src/usuarios/limite-tentativas.ts';

const usuarioNoBanco = {
  id: 5,
  nome: 'Ana Dev',
  email: 'ana@example.com',
  senha: '$argon2id$hash-de-teste',
};

function requisicao(corpo: string): Request {
  return new Request('http://localhost/api/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: corpo,
  });
}

// Monta um handler com dependências falsas e conta quantas vezes cada uma foi chamada.
function montarHandler(opcoes: { usuario?: typeof usuarioNoBanco | null; senhaConfere?: boolean } = {}) {
  const chamadas = { busca: [] as string[], verificacao: [] as (string | null)[], cookies: 0, hashDoCookie: '' };
  const limitador = criarLimitadorTentativas({ maximo: 3 });
  const post = criarHandlerLoginUsuario({
    limitador,
    buscarUsuarioPorEmail: async (email) => {
      chamadas.busca.push(email);
      return opcoes.usuario === undefined ? usuarioNoBanco : opcoes.usuario;
    },
    verificarSenha: async (hash) => {
      chamadas.verificacao.push(hash);
      return opcoes.senhaConfere ?? true;
    },
    criarCookieSessao: async (id, hash) => {
      chamadas.cookies++;
      chamadas.hashDoCookie = hash;
      return `devflow_sessao=token-do-usuario-${id}; HttpOnly`;
    },
  });
  return { post, chamadas, limitador };
}

test('retorna 400 para JSON inválido sem consultar o banco', async () => {
  const { post, chamadas } = montarHandler();
  const resposta = await post(requisicao('{'));
  assert.equal(resposta.status, 400);
  assert.equal(chamadas.busca.length, 0);
});

test('retorna 400 para dados inválidos sem consultar o banco', async () => {
  const { post, chamadas } = montarHandler();
  const resposta = await post(requisicao(JSON.stringify({ email: 'invalido', senha: '' })));
  assert.equal(resposta.status, 400);
  assert.equal(chamadas.busca.length, 0);
});

test('login correto: 200, cookie de sessão e só campos públicos no corpo', async () => {
  const { post, chamadas } = montarHandler();
  const resposta = await post(requisicao(JSON.stringify({ email: ' ANA@Example.com ', senha: 'qualquer' })));
  const texto = await resposta.text();

  assert.equal(resposta.status, 200);
  assert.deepEqual(chamadas.busca, ['ana@example.com']); // email normalizado
  assert.equal(resposta.headers.get('set-cookie'), 'devflow_sessao=token-do-usuario-5; HttpOnly');
  assert.deepEqual(JSON.parse(texto), {
    usuario: { id: 5, nome: 'Ana Dev', email: 'ana@example.com' },
  });
  assert.equal(texto.includes('argon2id'), false);
  assert.equal(texto.includes('senha'), false);
});

test('senha errada: 401, sem cookie', async () => {
  const { post, chamadas } = montarHandler({ senhaConfere: false });
  const resposta = await post(requisicao(JSON.stringify({ email: 'ana@example.com', senha: 'errada' })));

  assert.equal(resposta.status, 401);
  assert.equal(resposta.headers.get('set-cookie'), null);
  assert.equal(chamadas.cookies, 0);
  assert.deepEqual(await resposta.json(), { erro: 'Email ou senha incorretos.' });
});

test('email inexistente: mesma resposta 401 e a senha ainda é verificada (hash null)', async () => {
  const { post, chamadas } = montarHandler({ usuario: null });
  const resposta = await post(requisicao(JSON.stringify({ email: 'ninguem@example.com', senha: 'qualquer' })));

  assert.equal(resposta.status, 401);
  assert.deepEqual(await resposta.json(), { erro: 'Email ou senha incorretos.' });
  assert.deepEqual(chamadas.verificacao, [null]);
  assert.equal(chamadas.cookies, 0);
});

test('o cookie de sessão é criado com o hash da senha do usuário (para o selo)', async () => {
  const { post, chamadas } = montarHandler();
  await post(requisicao(JSON.stringify({ email: 'ana@example.com', senha: 'qualquer' })));
  assert.equal(chamadas.hashDoCookie, usuarioNoBanco.senha);
});

test('após 3 senhas erradas o login é bloqueado com 429 e Retry-After, mesmo com a senha certa', async () => {
  const { post, chamadas } = montarHandler({ senhaConfere: false });
  const errada = () => post(requisicao(JSON.stringify({ email: 'ana@example.com', senha: 'errada' })));

  for (let i = 0; i < 3; i++) assert.equal((await errada()).status, 401);

  const bloqueada = await errada();
  assert.equal(bloqueada.status, 429);
  assert.ok(Number(bloqueada.headers.get('retry-after')) > 0);
  assert.match(((await bloqueada.json()) as { erro: string }).erro, /Muitas tentativas/);
  assert.equal(chamadas.verificacao.length, 3); // bloqueado = nem chegou a verificar a senha
});

test('o bloqueio é por email: outro email (ou outro IP) continua podendo entrar', async () => {
  const { post } = montarHandler({ senhaConfere: false });
  const tentar = (email: string, ip: string) =>
    post(
      new Request('http://localhost/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
        body: JSON.stringify({ email, senha: 'errada' }),
      }),
    );

  for (let i = 0; i < 3; i++) await tentar('ana@example.com', '1.1.1.1');
  assert.equal((await tentar('ana@example.com', '1.1.1.1')).status, 429);
  assert.equal((await tentar('outra@example.com', '1.1.1.1')).status, 401);
  assert.equal((await tentar('ana@example.com', '2.2.2.2')).status, 401);
});

test('login correto zera a contagem de falhas', async () => {
  const { post, limitador } = montarHandler({ senhaConfere: true });
  limitador.registrarFalha('login|desconhecido|ana@example.com');
  limitador.registrarFalha('login|desconhecido|ana@example.com');

  assert.equal((await post(requisicao(JSON.stringify({ email: 'ana@example.com', senha: 'certa' })))).status, 200);
  assert.equal(limitador.segundosParaLiberar('login|desconhecido|ana@example.com'), 0);
});

test('falha inesperada: 500 genérico e log sem dados sensíveis', async () => {
  const logOriginal = console.error;
  let registroLog: Record<string, unknown> | undefined;
  console.error = (...argumentos) => {
    registroLog = JSON.parse(String(argumentos[0])) as Record<string, unknown>;
  };

  try {
    const post = criarHandlerLoginUsuario({
      buscarUsuarioPorEmail: async () => {
        throw Object.assign(new Error('segredo interno ana@example.com'), { code: 'P1001' });
      },
      verificarSenha: async () => true,
      criarCookieSessao: async () => 'x',
      limitador: criarLimitadorTentativas(),
    });
    const resposta = await post(requisicao(JSON.stringify({ email: 'ana@example.com', senha: 'abc' })));

    assert.equal(resposta.status, 500);
    assert.deepEqual(await resposta.json(), { erro: 'Não foi possível entrar agora.' });
    assert.deepEqual(registroLog, {
      evento: 'falha_login_usuario',
      etapa: 'consulta',
      name: 'Error',
      code: 'P1001',
    });
    assert.equal(JSON.stringify(registroLog).includes('segredo interno'), false);
  } finally {
    console.error = logOriginal;
  }
});

test('verificarSenha com Argon2id real: certa, errada, usuário inexistente e hash corrompido', async () => {
  const hash = await hashSenha('senha-correta-123');
  assert.equal(await verificarSenha(hash, 'senha-correta-123'), true);
  assert.equal(await verificarSenha(hash, 'senha-errada-123'), false);
  assert.equal(await verificarSenha(null, 'senha-correta-123'), false);
  assert.equal(await verificarSenha('isto-nao-e-um-hash', 'senha-correta-123'), false);
});

test('cliente: HTTP 200 vira sucesso e envia os campos esperados', async () => {
  let urlRecebida: RequestInfo | URL | undefined;
  let corpoRecebido: unknown;
  const resultado = await enviarLoginUsuario({ email: 'ana@example.com', senha: 'abc' }, async (url, opcoes) => {
    urlRecebida = url;
    corpoRecebido = JSON.parse(String(opcoes?.body));
    return Response.json({ usuario: {} }, { status: 200 });
  });

  assert.equal(urlRecebida, '/api/login');
  assert.deepEqual(corpoRecebido, { email: 'ana@example.com', senha: 'abc' });
  assert.deepEqual(resultado, { tipo: 'sucesso' });
});

test('cliente: mapeia 400, 401, 500 e falha de rede', async () => {
  const dados = { email: 'ana@example.com', senha: 'abc' };
  const com = (status: number) => async () => Response.json({ erro: 'detalhe interno' }, { status });

  assert.deepEqual(await enviarLoginUsuario(dados, com(400)), { tipo: 'validacao' });
  assert.deepEqual(await enviarLoginUsuario(dados, com(401)), { tipo: 'credenciais' });
  assert.deepEqual(await enviarLoginUsuario(dados, com(500)), { tipo: 'servidor' });
  assert.deepEqual(
    await enviarLoginUsuario(dados, async () => Response.json({ erro: 'Muitas tentativas. Tente novamente em 3 minutos.' }, { status: 429 })),
    { tipo: 'bloqueado', mensagem: 'Muitas tentativas. Tente novamente em 3 minutos.' },
  );
  assert.deepEqual(
    await enviarLoginUsuario(dados, async () => {
      throw new TypeError('network failure');
    }),
    { tipo: 'rede' },
  );
});
