import type { ResumoProjeto } from '../../src/tarefas/resumo';

// Barra de progresso do projeto: tarefas concluídas / total. Componente simples, sem estado.
export default function BarraProgresso({ resumo }: { resumo: ResumoProjeto }) {
  if (resumo.total === 0) {
    return <p className="text-xs text-[#89938c]">Sem tarefas ainda</p>;
  }

  const porcentagem = Math.round((resumo.concluidas / resumo.total) * 100);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-[#53615a]">
          {resumo.concluidas} de {resumo.total} {resumo.total === 1 ? 'tarefa concluída' : 'tarefas concluídas'}
        </span>
        <span className="font-semibold text-[#17231e]">{porcentagem}%</span>
      </div>
      <div
        aria-label="Progresso do projeto"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={porcentagem}
        className="mt-2 h-2 overflow-hidden rounded-full bg-[#e6ebe1]"
        role="progressbar"
      >
        <div className="h-full rounded-full bg-[#779b47] transition-all" style={{ width: `${porcentagem}%` }} />
      </div>
      {resumo.vencidas > 0 && (
        <p className="mt-2 text-xs font-semibold text-[#963e35]">
          {resumo.vencidas} {resumo.vencidas === 1 ? 'tarefa vencida' : 'tarefas vencidas'}
        </p>
      )}
    </div>
  );
}
