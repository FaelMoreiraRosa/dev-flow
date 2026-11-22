import { criarCookieSessao } from '../sessao/sessao';
import { obterUsuarioIdLogado } from '../sessao/usuario-logado';
import { criarLimitadorTentativas } from './limite-tentativas';
import { criarHandlersPerfil } from './perfil';
import { repositorioUsuarios } from './repositorio';
import { hashSenha, verificarSenha } from './senha';

// Handlers de perfil ligados ao banco real e à sessão.
export const handlersPerfil = criarHandlersPerfil({
  obterUsuarioId: obterUsuarioIdLogado,
  ...repositorioUsuarios,
  verificarSenha,
  hashSenha,
  criarCookieSessao,
  limitador: criarLimitadorTentativas(),
});
