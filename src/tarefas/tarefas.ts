import { converterId } from '../validations/id.ts';
import { mensagemPrazoTarefa } from '../validations/prazo.ts';
import { tarefaSchema, type StatusTarefa, type TarefaInput } from '../validations/tarefa.ts';
import {
  executarComUsuario,
  lerCorpoJson,
  respostaDadosInvalidos,
  respostaNaoEncontrado,
} from '../respostas.ts';

export type TarefaDados = {
  id: number;
  projetoId: number;
  nome: string;
  descricao: string;
  prazo: string | null; // "AAAA-MM-DD"
  status: StatusTarefa;
  createdAt: string;
};

export type DependenciasTarefas = {
  obterUsuarioId: () => Promise<number | null>;
  // Devolve o prazo do projeto se o projeto existe E é do usuário; senão, null.
  buscarProjeto: (usuarioId: number, projetoId: number) => Promise<{ id: number; prazo: string | null } | null>;
  listar: (projetoId: number) => Promise<TarefaDados[]>;
  criar: (projetoId: number, dados: TarefaInput) => Promise<TarefaDados>;
  // Devolve a tarefa (e o prazo do projeto dela) se ela pertence a um projeto do usuário; senão, null.
  buscarTarefa: (
    usuarioId: number,
    tarefaId: number,
  ) => Promise<{ tarefa: TarefaDados; prazoProjeto: string | null } | null>;
  atualizar: (tarefaId: number, dados: TarefaInput) => Promise<TarefaDados | null>;
  excluir: (tarefaId: number) => Promise<boolean>;
};

const projetoNaoEncontrado = () => respostaNaoEncontrado('Projeto não encontrado.');
const tarefaNaoEncontrada = () => respostaNaoEncontrado('Tarefa não encontrada.');

export function criarHandlersTarefas(dependencias: DependenciasTarefas) {
  const { obterUsuarioId } = dependencias;

  function listarDoProjeto(projetoIdTexto: string) {
    return executarComUsuario('falha_listar_tarefas', obterUsuarioId, async (usuarioId) => {
      const projetoId = converterId(projetoIdTexto);
      if (projetoId === null) return projetoNaoEncontrado();

      const projeto = await dependencias.buscarProjeto(usuarioId, projetoId);
      if (!projeto) return projetoNaoEncontrado();

      return Response.json({ tarefas: await dependencias.listar(projeto.id) });
    });
  }

  function criar(request: Request, projetoIdTexto: string) {
    return executarComUsuario('falha_criar_tarefa', obterUsuarioId, async (usuarioId) => {
      const projetoId = converterId(projetoIdTexto);
      if (projetoId === null) return projetoNaoEncontrado();

      const projeto = await dependencias.buscarProjeto(usuarioId, projetoId);
      if (!projeto) return projetoNaoEncontrado();

      const validacao = tarefaSchema.safeParse(await lerCorpoJson(request));
      if (!validacao.success) return respostaDadosInvalidos(validacao.error.issues[0]?.message);

      const conflito = mensagemPrazoTarefa(projeto.prazo, validacao.data.prazo);
      if (conflito) return respostaDadosInvalidos(conflito);

      const tarefa = await dependencias.criar(projeto.id, validacao.data);
      return Response.json({ tarefa }, { status: 201 });
    });
  }

  function atualizar(request: Request, tarefaIdTexto: string) {
    return executarComUsuario('falha_atualizar_tarefa', obterUsuarioId, async (usuarioId) => {
      const tarefaId = converterId(tarefaIdTexto);
      if (tarefaId === null) return tarefaNaoEncontrada();

      const encontrada = await dependencias.buscarTarefa(usuarioId, tarefaId);
      if (!encontrada) return tarefaNaoEncontrada();

      const validacao = tarefaSchema.safeParse(await lerCorpoJson(request));
      if (!validacao.success) return respostaDadosInvalidos(validacao.error.issues[0]?.message);

      const conflito = mensagemPrazoTarefa(encontrada.prazoProjeto, validacao.data.prazo);
      if (conflito) return respostaDadosInvalidos(conflito);

      const tarefa = await dependencias.atualizar(tarefaId, validacao.data);
      return tarefa ? Response.json({ tarefa }) : tarefaNaoEncontrada();
    });
  }

  function excluir(tarefaIdTexto: string) {
    return executarComUsuario('falha_excluir_tarefa', obterUsuarioId, async (usuarioId) => {
      const tarefaId = converterId(tarefaIdTexto);
      if (tarefaId === null) return tarefaNaoEncontrada();

      const encontrada = await dependencias.buscarTarefa(usuarioId, tarefaId);
      if (!encontrada) return tarefaNaoEncontrada();

      const excluida = await dependencias.excluir(tarefaId);
      return excluida ? new Response(null, { status: 204 }) : tarefaNaoEncontrada();
    });
  }

  return { listarDoProjeto, criar, atualizar, excluir };
}
