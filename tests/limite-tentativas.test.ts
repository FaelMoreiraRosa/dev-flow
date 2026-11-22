import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarLimitadorTentativas, ipDaRequisicao, mensagemDeEspera } from '../src/usuarios/limite-tentativas.ts';

// Relógio falso: o teste controla o tempo, então não precisa esperar minutos de verdade.
function limitadorComRelogio(maximo = 3, janelaMs = 60_000) {
  let agora = 1_000_000;
  const limitador = criarLimitadorTentativas({ maximo, janelaMs, agora: () => agora });
  return { limitador, avancar: (ms: number) => (agora += ms) };
}

test('permite até o máximo de falhas e bloqueia a seguinte', () => {
  const { limitador } = limitadorComRelogio(3);
  limitador.registrarFalha('a');
  limitador.registrarFalha('a');
  assert.equal(limitador.segundosParaLiberar('a'), 0); // 2 falhas: ainda livre
  limitador.registrarFalha('a');
  assert.ok(limitador.segundosParaLiberar('a') > 0); // 3 falhas: bloqueado
});

test('informa o tempo restante e libera quando a janela acaba', () => {
  const { limitador, avancar } = limitadorComRelogio(1, 60_000);
  limitador.registrarFalha('a');
  assert.equal(limitador.segundosParaLiberar('a'), 60);
  avancar(45_000);
  assert.equal(limitador.segundosParaLiberar('a'), 15);
  avancar(15_000);
  assert.equal(limitador.segundosParaLiberar('a'), 0);
});

test('depois da janela, a contagem recomeça do zero', () => {
  const { limitador, avancar } = limitadorComRelogio(2, 60_000);
  limitador.registrarFalha('a');
  avancar(61_000);
  limitador.registrarFalha('a'); // nova janela: 1 falha, não 2
  assert.equal(limitador.segundosParaLiberar('a'), 0);
});

test('chaves diferentes são independentes e limpar libera a chave', () => {
  const { limitador } = limitadorComRelogio(1);
  limitador.registrarFalha('a');
  assert.ok(limitador.segundosParaLiberar('a') > 0);
  assert.equal(limitador.segundosParaLiberar('b'), 0);
  limitador.limpar('a');
  assert.equal(limitador.segundosParaLiberar('a'), 0);
});

test('ipDaRequisicao usa o primeiro IP de x-forwarded-for ou "desconhecido"', () => {
  const com = (cabecalho?: string) =>
    new Request('http://localhost', { headers: cabecalho ? { 'x-forwarded-for': cabecalho } : {} });
  assert.equal(ipDaRequisicao(com('203.0.113.5, 10.0.0.1')), '203.0.113.5');
  assert.equal(ipDaRequisicao(com()), 'desconhecido');
});

test('mensagemDeEspera arredonda para cima e usa singular/plural', () => {
  assert.match(mensagemDeEspera(20), /1 minuto\./);
  assert.match(mensagemDeEspera(61), /2 minutos\./);
});
