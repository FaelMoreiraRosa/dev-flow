import { STATUS_TAREFA, type StatusTarefa } from '../validations/tarefa.ts';
import { estaVencida } from './resumo.ts';

export const OPCOES_FILTRO = ['todas', ...STATUS_TAREFA, 'vencidas'] as const;
export type FiltroStatus = (typeof OPCOES_FILTRO)[number];

export const OPCOES_ORDEM = ['criacao', 'prazo', 'nome'] as const;
export type Ordem = (typeof OPCOES_ORDEM)[number];

export type Filtros = { status: FiltroStatus; ordem: Ordem };

export const ROTULOS_FILTRO: Record<FiltroStatus, string> = {
  todas: 'Todas',
  pendente: 'Pendentes',
  em_andamento: 'Em andamento',
  concluida: 'Concluídas',
  atrasada: 'Marcadas como atrasadas',
  vencidas: 'Vencidas (prazo passou)',
};

export const ROTULOS_ORDEM: Record<Ordem, string> = {
  criacao: 'Mais antigas primeiro',
  prazo: 'Prazo mais próximo',
  nome: 'Nome (A-Z)',
};

// O valor vem da URL (?status=...&ordem=...), que qualquer pessoa pode editar.
// Por isso só aceitamos valores da nossa lista; qualquer outra coisa cai no padrão.
function valorDaLista<T extends string>(lista: readonly T[], valor: string | string[] | undefined, padrao: T): T {
  const texto = Array.isArray(valor) ? valor[0] : valor;
  return lista.find((opcao) => opcao === texto) ?? padrao;
}

export function lerFiltros(parametros: { status?: string | string[]; ordem?: string | string[] }): Filtros {
  return {
    status: valorDaLista(OPCOES_FILTRO, parametros.status, 'todas'),
    ordem: valorDaLista(OPCOES_ORDEM, parametros.ordem, 'criacao'),
  };
}

type TarefaParaFiltro = { id: number; nome: string; prazo: string | null; status: StatusTarefa };

export function filtrarEOrdenar<T extends TarefaParaFiltro>(tarefas: T[], filtros: Filtros, hoje: string): T[] {
  const filtradas = tarefas.filter((tarefa) => {
    if (filtros.status === 'todas') return true;
    if (filtros.status === 'vencidas') return estaVencida(tarefa, hoje);
    return tarefa.status === filtros.status;
  });

  // Em todos os casos, o id desempata: a ordem fica estável (a mesma a cada carregamento).
  return [...filtradas].sort((a, b) => {
    if (filtros.ordem === 'prazo') {
      if (a.prazo !== b.prazo) {
        if (a.prazo === null) return 1; // sem prazo vai para o fim
        if (b.prazo === null) return -1;
        return a.prazo < b.prazo ? -1 : 1;
      }
    }
    if (filtros.ordem === 'nome') {
      const comparacao = a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' });
      if (comparacao !== 0) return comparacao;
    }
    return a.id - b.id;
  });
}
