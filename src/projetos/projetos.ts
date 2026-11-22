import { converterId } from '../validations/id.ts';
import { mensagemPrazoProjeto } from '../validations/prazo.ts';
import { projetoSchema, type ProjetoInput } from '../validations/projeto.ts';
import {
  executarComUsuario,
  lerCorpoJson,
  respostaDadosInvalidos,
  respostaNaoEncontrado,
} from '../respostas.ts';

export type ProjetoDados = {
  id: number;
  nome: string;
  descricao: string;
  prazo: string | null; // "AAAA-MM-DD"
  createdAt: string;
};

// Tudo que o handler precisa do "mundo de fora". No app real vem do banco (repositorio.ts);
// nos testes são funções falsas. Todas recebem o usuarioId: é assim que um usuário
// só enxerga e altera os próprios projetos.
export type DependenciasProjetos = {
  obterUsuarioId: () => Promise<number | null>;
  listar: (usuarioId: number) => Promise<ProjetoDados[]>;
  buscar: (usuarioId: number, projetoId: number) => Promise<ProjetoDados | null>;
  criar: (usuarioId: number, dados: ProjetoInput) => Promise<ProjetoDados>;
  atualizar: (usuarioId: number, projetoId: number, dados: ProjetoInput) => Promise<ProjetoDados | null>;
  excluir: (usuarioId: number, projetoId: number) => Promise<boolean>;
  prazosDasTarefas: (projetoId: number) => Promise<(string | null)[]>;
};

const naoEncontrado = () => respostaNaoEncontrado('Projeto não encontrado.');

export function criarHandlersProjetos(dependencias: DependenciasProjetos) {
  const { obterUsuarioId } = dependencias;

  function listar() {
    return executarComUsuario('falha_listar_projetos', obterUsuarioId, async (usuarioId) => {
      const projetos = await dependencias.listar(usuarioId);
      return Response.json({ projetos });
    });
  }

  function criar(request: Request) {
    return executarComUsuario('falha_criar_projeto', obterUsuarioId, async (usuarioId) => {
      const validacao = projetoSchema.safeParse(await lerCorpoJson(request));
      if (!validacao.success) return respostaDadosInvalidos(validacao.error.issues[0]?.message);

      const projeto = await dependencias.criar(usuarioId, validacao.data);
      return Response.json({ projeto }, { status: 201 });
    });
  }

  function buscar(idTexto: string) {
    return executarComUsuario('falha_buscar_projeto', obterUsuarioId, async (usuarioId) => {
      const projetoId = converterId(idTexto);
      if (projetoId === null) return naoEncontrado();

      const projeto = await dependencias.buscar(usuarioId, projetoId);
      return projeto ? Response.json({ projeto }) : naoEncontrado();
    });
  }

  function atualizar(request: Request, idTexto: string) {
    return executarComUsuario('falha_atualizar_projeto', obterUsuarioId, async (usuarioId) => {
      const projetoId = converterId(idTexto);
      if (projetoId === null) return naoEncontrado();

      // Primeiro confirmamos que o projeto existe E é deste usuário.
      // Projeto de outra pessoa responde 404, igual a um projeto que não existe.
      const existente = await dependencias.buscar(usuarioId, projetoId);
      if (!existente) return naoEncontrado();

      const validacao = projetoSchema.safeParse(await lerCorpoJson(request));
      if (!validacao.success) return respostaDadosInvalidos(validacao.error.issues[0]?.message);

      // O novo prazo não pode deixar nenhuma tarefa fora da regra. Se deixar, recusamos
      // a edição em vez de mexer nas tarefas por conta própria.
      const prazos = await dependencias.prazosDasTarefas(projetoId);
      const conflito = mensagemPrazoProjeto(validacao.data.prazo, prazos);
      if (conflito) return respostaDadosInvalidos(conflito);

      const projeto = await dependencias.atualizar(usuarioId, projetoId, validacao.data);
      return projeto ? Response.json({ projeto }) : naoEncontrado();
    });
  }

  function excluir(idTexto: string) {
    return executarComUsuario('falha_excluir_projeto', obterUsuarioId, async (usuarioId) => {
      const projetoId = converterId(idTexto);
      if (projetoId === null) return naoEncontrado();

      // As tarefas do projeto são apagadas pelo próprio banco (ON DELETE CASCADE).
      const excluido = await dependencias.excluir(usuarioId, projetoId);
      return excluido ? new Response(null, { status: 204 }) : naoEncontrado();
    });
  }

  return { listar, criar, buscar, atualizar, excluir };
}
