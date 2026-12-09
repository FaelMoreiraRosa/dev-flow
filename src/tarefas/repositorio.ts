import { db } from '../prisma/db';
import type { TarefaInput } from '../validations/tarefa';
import { calcularResumo, type ResumoProjeto } from './resumo';
import type { TarefaDados } from './tarefas';

const projetos = db.orm.public.Projeto;
const tarefas = db.orm.public.Task;

function paraTarefa(linha: {
  id: number;
  projetoId: number;
  nome: string;
  descrição: string;
  prazo: string | null;
  status: TarefaDados['status'];
  createdAt: string;
}): TarefaDados {
  return {
    id: linha.id,
    projetoId: linha.projetoId,
    nome: linha.nome,
    descricao: linha.descrição,
    prazo: linha.prazo,
    status: linha.status,
    createdAt: linha.createdAt,
  };
}

export const repositorioTarefas = {
  // A tarefa não tem dono próprio: ela pertence a um projeto, e o projeto pertence a um usuário.
  // Por isso a verificação de dono passa sempre pelo projeto.
  async buscarProjeto(usuarioId: number, projetoId: number) {
    const projeto = await projetos.where({ id: projetoId, userId: usuarioId }).first();
    return projeto ? { id: projeto.id, prazo: projeto.prazo } : null;
  },

  async listar(projetoId: number): Promise<TarefaDados[]> {
    const linhas = await tarefas
      .where({ projetoId })
      .orderBy((t) => t.createdAt.asc())
      .all()
      .toArray();
    return linhas.map(paraTarefa);
  },

  async criar(projetoId: number, dados: TarefaInput): Promise<TarefaDados> {
    const linha = await tarefas.create({
      nome: dados.nome,
      descrição: dados.descricao,
      prazo: dados.prazo,
      status: dados.status,
      projetoId,
    });
    return paraTarefa(linha);
  },

  async buscarTarefa(usuarioId: number, tarefaId: number) {
    const linha = await tarefas.where({ id: tarefaId }).first();
    if (!linha) return null;

    // Só vale se o projeto da tarefa for deste usuário.
    const projeto = await projetos.where({ id: linha.projetoId, userId: usuarioId }).first();
    if (!projeto) return null;

    return { tarefa: paraTarefa(linha), prazoProjeto: projeto.prazo };
  },

  async atualizar(tarefaId: number, dados: TarefaInput): Promise<TarefaDados | null> {
    const linha = await tarefas.where({ id: tarefaId }).update({
      nome: dados.nome,
      descrição: dados.descricao,
      prazo: dados.prazo,
      status: dados.status,
    });
    return linha ? paraTarefa(linha) : null;
  },

  async excluir(tarefaId: number): Promise<boolean> {
    const linha = await tarefas.where({ id: tarefaId }).delete();
    return linha !== null;
  },

  // Tarefas de vários projetos de uma vez só, para a lista "O que vence" do painel (o filtro por prazo é feito em montarAgenda).
  // Quem chama deve passar apenas ids de projetos que já sabe serem do usuário.
  async listarParaAgenda(projetoIds: number[]) {
    if (projetoIds.length === 0) return [];
    return tarefas
      .where((t) => t.projetoId.in(projetoIds))
      .select('id', 'projetoId', 'nome', 'status', 'prazo')
      .all()
      .toArray();
  },

  // Contagens de vários projetos de uma vez só (uma consulta, em vez de uma por projeto).
  // Quem chama deve passar apenas ids de projetos que já sabe serem do usuário.
  async resumosDosProjetos(projetoIds: number[], hoje: string): Promise<Record<number, ResumoProjeto>> {
    const resumos: Record<number, ResumoProjeto> = {};
    if (projetoIds.length === 0) return resumos;

    const linhas = await tarefas
      .where((t) => t.projetoId.in(projetoIds))
      .select('projetoId', 'status', 'prazo')
      .all()
      .toArray();

    for (const projetoId of projetoIds) {
      resumos[projetoId] = calcularResumo(
        linhas.filter((linha) => linha.projetoId === projetoId),
        hoje,
      );
    }
    return resumos;
  },
};
