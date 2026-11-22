import { obterUsuarioIdLogado } from '../sessao/usuario-logado';
import { criarHandlersProjetos } from './projetos';
import { repositorioProjetos } from './repositorio';

// Handlers de projeto ligados ao banco real e ao usuário da sessão.
export const handlersProjetos = criarHandlersProjetos({
  obterUsuarioId: obterUsuarioIdLogado,
  ...repositorioProjetos,
});
