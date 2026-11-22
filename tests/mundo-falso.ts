import { criarHandlersProjetos, type ProjetoDados } from '../src/projetos/projetos.ts';
import { criarHandlersTarefas, type TarefaDados } from '../src/tarefas/tarefas.ts';

// "Banco" em memória para os testes: guarda projetos (com dono) e tarefas em arrays
// e imita o comportamento do PostgreSQL, inclusive o ON DELETE CASCADE.
export function criarMundoFalso() {
  const sessao = { usuarioId: null as number | null };
  const projetos: (ProjetoDados & { userId: number })[] = [];
  const tarefas: TarefaDados[] = [];
  let proximoProjeto = 1;
  let proximaTarefa = 1;

  const obterUsuarioId = async () => sessao.usuarioId;
  const semDono = (p: ProjetoDados & { userId: number }): ProjetoDados => ({
    id: p.id,
    nome: p.nome,
    descricao: p.descricao,
    prazo: p.prazo,
    createdAt: p.createdAt,
  });

  const handlersProjetos = criarHandlersProjetos({
    obterUsuarioId,
    listar: async (usuarioId) => projetos.filter((p) => p.userId === usuarioId).map(semDono),
    buscar: async (usuarioId, id) => {
      const projeto = projetos.find((p) => p.id === id && p.userId === usuarioId);
      return projeto ? semDono(projeto) : null;
    },
    criar: async (usuarioId, dados) => {
      const projeto = {
        id: proximoProjeto++,
        userId: usuarioId,
        nome: dados.nome,
        descricao: dados.descricao,
        prazo: dados.prazo,
        createdAt: '2026-11-19T12:00:00.000Z',
      };
      projetos.push(projeto);
      return semDono(projeto);
    },
    atualizar: async (usuarioId, id, dados) => {
      const projeto = projetos.find((p) => p.id === id && p.userId === usuarioId);
      if (!projeto) return null;
      Object.assign(projeto, { nome: dados.nome, descricao: dados.descricao, prazo: dados.prazo });
      return semDono(projeto);
    },
    excluir: async (usuarioId, id) => {
      const posicao = projetos.findIndex((p) => p.id === id && p.userId === usuarioId);
      if (posicao === -1) return false;
      projetos.splice(posicao, 1);
      for (let i = tarefas.length - 1; i >= 0; i--) if (tarefas[i].projetoId === id) tarefas.splice(i, 1); // cascade
      return true;
    },
    prazosDasTarefas: async (projetoId) => tarefas.filter((t) => t.projetoId === projetoId).map((t) => t.prazo),
  });

  const handlersTarefas = criarHandlersTarefas({
    obterUsuarioId,
    buscarProjeto: async (usuarioId, id) => {
      const projeto = projetos.find((p) => p.id === id && p.userId === usuarioId);
      return projeto ? { id: projeto.id, prazo: projeto.prazo } : null;
    },
    listar: async (projetoId) => tarefas.filter((t) => t.projetoId === projetoId),
    criar: async (projetoId, dados) => {
      const tarefa: TarefaDados = {
        id: proximaTarefa++,
        projetoId,
        nome: dados.nome,
        descricao: dados.descricao,
        prazo: dados.prazo,
        status: dados.status,
        createdAt: '2026-11-19T12:00:00.000Z',
      };
      tarefas.push(tarefa);
      return tarefa;
    },
    buscarTarefa: async (usuarioId, id) => {
      const tarefa = tarefas.find((t) => t.id === id);
      const projeto = tarefa && projetos.find((p) => p.id === tarefa.projetoId && p.userId === usuarioId);
      return tarefa && projeto ? { tarefa, prazoProjeto: projeto.prazo } : null;
    },
    atualizar: async (id, dados) => {
      const tarefa = tarefas.find((t) => t.id === id);
      if (!tarefa) return null;
      Object.assign(tarefa, dados);
      return tarefa;
    },
    excluir: async (id) => {
      const posicao = tarefas.findIndex((t) => t.id === id);
      if (posicao === -1) return false;
      tarefas.splice(posicao, 1);
      return true;
    },
  });

  return { sessao, projetos, tarefas, handlersProjetos, handlersTarefas };
}

export function requisicaoJson(corpo: unknown, metodo = 'POST'): Request {
  return new Request('http://localhost/api', {
    method: metodo,
    headers: { 'content-type': 'application/json' },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
}
