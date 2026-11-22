import { obterUsuarioIdLogado } from '../sessao/usuario-logado';
import { criarHandlersTarefas } from './tarefas';
import { repositorioTarefas } from './repositorio';

// Handlers de tarefa ligados ao banco real e ao usuário da sessão.
export const handlersTarefas = criarHandlersTarefas({
  obterUsuarioId: obterUsuarioIdLogado,
  ...repositorioTarefas,
});
