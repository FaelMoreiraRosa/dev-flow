import type { StatusTarefa } from '../validations/tarefa.ts';
import { estaVencida } from './resumo.ts';

// "O que vence": as tarefas em aberto de todos os projetos, separadas pelo prazo.
// Concluídas e tarefas sem prazo ficam de fora.

export const DIAS_PROXIMOS = 7;

type TarefaParaAgenda = { id: number; prazo: string | null; status: StatusTarefa };

export type Agenda<T> = {
  vencidas: T[];
  hoje: T[];
  proximos: T[];
};

// Soma dias a uma data AAAA-MM-DD. Usa UTC só para a conta, assim o fuso do servidor não muda o resultado.
export function somarDias(data: string, dias: number): string {
  const resultado = new Date(`${data}T00:00:00Z`);
  resultado.setUTCDate(resultado.getUTCDate() + dias);
  return resultado.toISOString().slice(0, 10);
}

export function montarAgenda<T extends TarefaParaAgenda>(tarefas: T[], hoje: string, dias = DIAS_PROXIMOS): Agenda<T> {
  const limite = somarDias(hoje, dias);
  const agenda: Agenda<T> = { vencidas: [], hoje: [], proximos: [] };

  // Prazo mais próximo primeiro; o id desempata para a ordem não mudar a cada carregamento.
  const ordenadas = [...tarefas].sort((a, b) => {
    if (a.prazo !== b.prazo) return (a.prazo ?? '') < (b.prazo ?? '') ? -1 : 1;
    return a.id - b.id;
  });

  for (const tarefa of ordenadas) {
    if (tarefa.prazo === null || tarefa.status === 'concluida') continue;
    if (estaVencida(tarefa, hoje)) agenda.vencidas.push(tarefa);
    else if (tarefa.prazo === hoje) agenda.hoje.push(tarefa);
    else if (tarefa.prazo <= limite) agenda.proximos.push(tarefa);
  }
  return agenda;
}
