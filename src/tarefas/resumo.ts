import type { StatusTarefa } from '../validations/tarefa.ts';

type TarefaParaResumo = { status: StatusTarefa; prazo: string | null };

// Tarefa vencida: tem prazo, o prazo já passou e ela não foi concluída.
// É calculado pela data, então não depende de ninguém marcar "atrasada".
// "hoje" no formato AAAA-MM-DD: como as datas têm sempre esse formato, comparar os textos funciona.
export function estaVencida(tarefa: TarefaParaResumo, hoje: string): boolean {
  return tarefa.prazo !== null && tarefa.prazo < hoje && tarefa.status !== 'concluida';
}

export type ResumoProjeto = {
  total: number;
  concluidas: number;
  vencidas: number;
};

export function calcularResumo(tarefas: TarefaParaResumo[], hoje: string): ResumoProjeto {
  return {
    total: tarefas.length,
    concluidas: tarefas.filter((tarefa) => tarefa.status === 'concluida').length,
    vencidas: tarefas.filter((tarefa) => estaVencida(tarefa, hoje)).length,
  };
}
