import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SignJWT } from 'jose';
import {
  criarCookieLogout,
  criarCookieSessao,
  criarTokenSessao,
  lerTokenSessao,
  selarSenha,
} from '../src/sessao/sessao.ts';

const SEGREDO = 'segredo-de-teste-com-mais-de-32-caracteres!!';
process.env['SESSION_SECRET'] = SEGREDO;
const HASH = '$argon2id$hash-de-teste-1';

test('token criado é lido de volta com o id do usuário e o selo da senha', async () => {
  const token = await criarTokenSessao(42, HASH);
  assert.deepEqual(await lerTokenSessao(token), { usuarioId: 42, selo: selarSenha(HASH) });
});

test('o selo muda quando o hash da senha muda (é isso que derruba sessões antigas)', () => {
  assert.equal(selarSenha(HASH), selarSenha(HASH));
  assert.notEqual(selarSenha(HASH), selarSenha('$argon2id$hash-de-teste-2'));
  assert.equal(selarSenha(HASH).includes(HASH), false); // o selo não revela o hash
});

test('rejeita token sem selo', async () => {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject('42')
    .setExpirationTime('1h')
    .sign(new TextEncoder().encode(SEGREDO));
  assert.equal(await lerTokenSessao(token), null);
});

test('rejeita token com texto qualquer', async () => {
  assert.equal(await lerTokenSessao('isto-nao-e-um-token'), null);
});

test('rejeita token adulterado', async () => {
  const token = await criarTokenSessao(42, HASH);
  const [cabecalho, , assinatura] = token.split('.');
  const payloadFalso = Buffer.from(JSON.stringify({ sub: '1' })).toString('base64url');
  assert.equal(await lerTokenSessao(`${cabecalho}.${payloadFalso}.${assinatura}`), null);
});

test('rejeita token assinado com outro segredo', async () => {
  const token = await new SignJWT({ sel: selarSenha(HASH) })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject('42')
    .setExpirationTime('1h')
    .sign(new TextEncoder().encode('outro-segredo-completamente-diferente-123'));
  assert.equal(await lerTokenSessao(token), null);
});

test('rejeita token expirado', async () => {
  const token = await new SignJWT({ sel: selarSenha(HASH) })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject('42')
    .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
    .sign(new TextEncoder().encode(SEGREDO));
  assert.equal(await lerTokenSessao(token), null);
});

test('rejeita token cujo sujeito não é um id válido', async () => {
  const token = await new SignJWT({ sel: selarSenha(HASH) })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject('abc')
    .setExpirationTime('1h')
    .sign(new TextEncoder().encode(SEGREDO));
  assert.equal(await lerTokenSessao(token), null);
});

test('falha ao criar token se SESSION_SECRET estiver ausente ou curto', async () => {
  process.env['SESSION_SECRET'] = 'curto';
  await assert.rejects(criarTokenSessao(1, HASH), /SESSION_SECRET/);
  delete process.env['SESSION_SECRET'];
  await assert.rejects(criarTokenSessao(1, HASH), /SESSION_SECRET/);
  process.env['SESSION_SECRET'] = SEGREDO;
});

test('cookie de sessão é HttpOnly, SameSite=Lax e dura 7 dias', async () => {
  const cookie = await criarCookieSessao(7, HASH);
  assert.match(cookie, /^devflow_sessao=[\w-]+\.[\w-]+\.[\w-]+;/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Path=\//);
  assert.match(cookie, /Max-Age=604800/);
});

test('cookie recebe Secure apenas em produção', async () => {
  // O tipo do Next marca NODE_ENV como somente leitura; Object.assign contorna isso nos testes.
  const original = process.env['NODE_ENV'];
  try {
    Object.assign(process.env, { NODE_ENV: 'development' });
    assert.equal((await criarCookieSessao(7, HASH)).includes('Secure'), false);
    Object.assign(process.env, { NODE_ENV: 'production' });
    assert.equal((await criarCookieSessao(7, HASH)).includes('Secure'), true);
    assert.equal(criarCookieLogout().includes('Secure'), true);
  } finally {
    Object.assign(process.env, { NODE_ENV: original });
  }
});

test('cookie de logout zera a validade e o valor', () => {
  const cookie = criarCookieLogout();
  assert.match(cookie, /^devflow_sessao=;/);
  assert.match(cookie, /Max-Age=0/);
  assert.match(cookie, /HttpOnly/);
});
