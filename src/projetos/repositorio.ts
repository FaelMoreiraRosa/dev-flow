import { db } from '../prisma/db';
import type { ProjetoInput } from '../validations/projeto';
import type { ProjetoDados } from './projetos';

const projetos = db.orm.public.Projeto;
const tarefas = db.orm.public.Task;

// Converte a linha do banco no formato que a API usa
// (a coluna do banco se chama "descrição", com acento; na API usamos "descricao").
function paraProjeto(linha: {
  id: number;
  nome: string;
  descrição: string;
  prazo: string | null;
  createdAt: string;
}): ProjetoDados {
  return {
    id: linha.id,
    nome: linha.nome,
    descricao: linha.descrição,
    prazo: linha.prazo,
    createdAt: linha.createdAt,
  };
}

// Toda consulta filtra por userId: é aqui que o isolamento entre usuários é garantido.
export const repositorioProjetos = {
  async listar(usuarioId: number): Promise<ProjetoDados[]> {
    const linhas = await projetos
      .where({ userId: usuarioId })
      .orderBy((p) => p.createdAt.desc())
      .all()
      .toArray();
    return linhas.map(paraProjeto);
  },

  async buscar(usuarioId: number, projetoId: number): Promise<ProjetoDados | null> {
    const linha = await projetos.where({ id: projetoId, userId: usuarioId }).first();
    return linha ? paraProjeto(linha) : null;
  },

  async criar(usuarioId: number, dados: ProjetoInput): Promise<ProjetoDados> {
    const linha = await projetos.create({
      nome: dados.nome,
      descrição: dados.descricao,
      prazo: dados.prazo,
      userId: usuarioId,
    });
    return paraProjeto(linha);
  },

  async atualizar(usuarioId: number, projetoId: number, dados: ProjetoInput): Promise<ProjetoDados | null> {
    const linha = await projetos
      .where({ id: projetoId, userId: usuarioId })
      .update({ nome: dados.nome, descrição: dados.descricao, prazo: dados.prazo });
    return linha ? paraProjeto(linha) : null;
  },

  async excluir(usuarioId: number, projetoId: number): Promise<boolean> {
    const linha = await projetos.where({ id: projetoId, userId: usuarioId }).delete();
    return linha !== null;
  },

  async prazosDasTarefas(projetoId: number): Promise<(string | null)[]> {
    const linhas = await tarefas.where({ projetoId }).select('prazo').all().toArray();
    return linhas.map((linha) => linha.prazo);
  },
};
