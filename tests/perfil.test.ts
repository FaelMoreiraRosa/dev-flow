import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarLimitadorTentativas } from '../src/usuarios/limite-tentativas.ts';
import { criarHandlersPerfil } from '../src/usuarios/perfil.ts';
import { hashSenha, verificarSenha } from '../src/usuarios/senha.ts';
import { selarSenha } from '../src/sessao/sessao.ts';
import { requisicaoJson } from './mundo-falso.ts';

// Monta os handlers com um "banco" de um usuário só, com senha de verdade (Argon2).
async function montar(usuarioLogado: number | null = 1) {
  const banco = { id: 1, nome: 'Ana', email: 'ana@example.com', senha: await hashSenha('senha-antiga-123') };
  const chamadas = { cookies: [] as { id: number; hash: string }[] };

  const handlers = criarHandlersPerfil({
    obterUsuarioId: async () => usuarioLogado,
    buscarUsuario: async (id) => (id === banco.id ? { ...banco } : null),
    atualizarNome: async (id, nome) => {
      if (id !== banco.id) return null;
      banco.nome = nome;
      return { id: banco.id, nome: banco.nome, email: banco.email };
    },
    atualizarSenha: async (id, novoHash) => {
      if (id !== banco.id) return false;
      banco.senha = novoHash;
      return true;
    },
    verificarSenha,
    hashSenha,
    criarCookieSessao: async (id, hash) => {
      chamadas.cookies.push({ id, hash });
      return 'devflow_sessao=novo; HttpOnly';
    },
    limitador: criarLimitadorTentativas({ maximo: 3 }),
  });
  return { handlers, banco, chamadas };
}

const trocar = (corpo: unknown) => requisicaoJson(corpo, 'PUT');

test('sem login, as duas rotas respondem 401', async () => {
  const { handlers } = await montar(null);
  assert.equal((await handlers.atualizarNome(trocar({ nome: 'Novo' }))).status, 401);
  assert.equal((await handlers.trocarSenha(trocar({ senhaAtual: 'a', novaSenha: 'b'.repeat(8) }))).status, 401);
});

test('atualiza o nome e devolve só campos públicos', async () => {
  const { handlers, banco } = await montar();
  const resposta = await handlers.atualizarNome(trocar({ nome: '  Ana Silva  ' }));
  const corpo = await resposta.text();

  assert.equal(resposta.status, 200);
  assert.equal(banco.nome, 'Ana Silva');
  assert.deepEqual(JSON.parse(corpo), { usuario: { id: 1, nome: 'Ana Silva', email: 'ana@example.com' } });
  assert.equal(corpo.includes('argon2'), false);
});

test('nome inválido: 400 com mensagem e nada muda', async () => {
  const { handlers, banco } = await montar();
  const resposta = await handlers.atualizarNome(trocar({ nome: 'A' }));
  assert.equal(resposta.status, 400);
  assert.deepEqual(await resposta.json(), { erro: 'O nome precisa ter pelo menos 2 caracteres.' });
  assert.equal(banco.nome, 'Ana');
});

test('trocar senha: grava NOVO hash, devolve cookie novo ligado ao novo hash', async () => {
  const { handlers, banco, chamadas } = await montar();
  const hashAntigo = banco.senha;

  const resposta = await handlers.trocarSenha(trocar({ senhaAtual: 'senha-antiga-123', novaSenha: 'senha-nova-456' }));

  assert.equal(resposta.status, 200);
  assert.equal(resposta.headers.get('set-cookie'), 'devflow_sessao=novo; HttpOnly');
  assert.notEqual(banco.senha, hashAntigo);
  assert.equal(await verificarSenha(banco.senha, 'senha-nova-456'), true);
  assert.equal(await verificarSenha(banco.senha, 'senha-antiga-123'), false);
  assert.deepEqual(chamadas.cookies, [{ id: 1, hash: banco.senha }]);
  // Efeito para as outras sessões: o selo antigo não bate mais com a senha atual.
  assert.notEqual(selarSenha(hashAntigo), selarSenha(banco.senha));
});

test('senha atual errada: 400, nada muda e sem cookie novo', async () => {
  const { handlers, banco, chamadas } = await montar();
  const hashAntigo = banco.senha;

  const resposta = await handlers.trocarSenha(trocar({ senhaAtual: 'errada-errada', novaSenha: 'senha-nova-456' }));

  assert.equal(resposta.status, 400);
  assert.deepEqual(await resposta.json(), { erro: 'Senha atual incorreta.' });
  assert.equal(banco.senha, hashAntigo);
  assert.equal(chamadas.cookies.length, 0);
});

test('nova senha curta ou igual à atual é recusada', async () => {
  const { handlers, banco } = await montar();
  const hashAntigo = banco.senha;

  const curta = await handlers.trocarSenha(trocar({ senhaAtual: 'senha-antiga-123', novaSenha: 'curta' }));
  assert.equal(curta.status, 400);

  const igual = await handlers.trocarSenha(trocar({ senhaAtual: 'senha-antiga-123', novaSenha: 'senha-antiga-123' }));
  assert.equal(igual.status, 400);
  assert.deepEqual(await igual.json(), { erro: 'A nova senha deve ser diferente da atual.' });
  assert.equal(banco.senha, hashAntigo);
});

test('adivinhar a senha atual é limitado: 429 depois de 3 erros', async () => {
  const { handlers } = await montar();
  const errar = () => handlers.trocarSenha(trocar({ senhaAtual: 'errada-errada', novaSenha: 'senha-nova-456' }));

  for (let i = 0; i < 3; i++) assert.equal((await errar()).status, 400);
  const bloqueada = await handlers.trocarSenha(trocar({ senhaAtual: 'senha-antiga-123', novaSenha: 'senha-nova-456' }));
  assert.equal(bloqueada.status, 429); // bloqueia até a senha certa
  assert.ok(Number(bloqueada.headers.get('retry-after')) > 0);
});

test('corpo inválido responde 400', async () => {
  const { handlers } = await montar();
  assert.equal((await handlers.trocarSenha(requisicaoJson('{', 'PUT'))).status, 400);
  assert.equal((await handlers.atualizarNome(requisicaoJson('{', 'PUT'))).status, 400);
});
