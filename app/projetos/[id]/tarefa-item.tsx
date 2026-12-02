'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../../src/api-cliente';
import type { TarefaDados } from '../../../src/tarefas/tarefas';
import { formatarData } from '../../../src/validations/prazo';
import { ROTULOS_STATUS, STATUS_TAREFA, type StatusTarefa } from '../../../src/validations/tarefa';
import TarefaForm from './tarefa-form';

const coresStatus: Record<StatusTarefa, string> = {
  pendente: 'bg-surface-muted text-secondary',
  em_andamento: 'bg-info-surface text-info',
  concluida: 'bg-success-surface text-success',
  atrasada: 'bg-danger-surface text-danger',
};

export default function TarefaItem({
  tarefa,
  prazoProjeto,
  vencida,
}: {
  tarefa: TarefaDados;
  prazoProjeto: string | null;
  vencida: boolean; // calculado no servidor (prazo passou e não está concluída)
}) {
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Trata o resultado de uma chamada: volta ao login se a sessão acabou, mostra erro se falhou.
  function falhou(resultado: { ok: boolean; status?: number; mensagem?: string }): boolean {
    if (resultado.ok) return false;
    if (resultado.status === 401) router.replace('/login');
    else setErro(resultado.mensagem ?? 'Algo deu errado.');
    setOcupado(false);
    return true;
  }

  async function mudarStatus(status: string) {
    setErro(null);
    setOcupado(true);
    // O PUT recebe a tarefa inteira; só o status muda.
    const resultado = await chamarApi(`/api/tarefas/${tarefa.id}`, 'PUT', {
      nome: tarefa.nome,
      descricao: tarefa.descricao,
      prazo: tarefa.prazo,
      status,
    });
    if (falhou(resultado)) return;
    setOcupado(false);
    router.refresh();
  }

  async function excluir() {
    if (!window.confirm(`Excluir a tarefa "${tarefa.nome}"?`)) return;
    setErro(null);
    setOcupado(true);
    const resultado = await chamarApi(`/api/tarefas/${tarefa.id}`, 'DELETE');
    if (falhou(resultado)) return;
    router.refresh();
  }

  if (editando) {
    return (
      <li className="rounded-2xl border border-default bg-surface p-5 shadow-sm">
        <TarefaForm
          aoConcluir={() => setEditando(false)}
          prazoProjeto={prazoProjeto}
          projetoId={tarefa.projetoId}
          tarefa={tarefa}
        />
      </li>
    );
  }

  return (
    <li className="rounded-2xl border border-default bg-surface p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold tracking-tight">{tarefa.nome}</h3>
          {tarefa.descricao && <p className="mt-1 text-sm text-secondary">{tarefa.descricao}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-secondary">
            {tarefa.prazo ? `Prazo: ${formatarData(tarefa.prazo)}` : 'Sem prazo'}
            {vencida && (
              <span className="rounded-full bg-danger-surface px-2.5 py-0.5 font-semibold text-danger">Vencida</span>
            )}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${coresStatus[tarefa.status]}`}>
          {ROTULOS_STATUS[tarefa.status]}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor={`status-${tarefa.id}`}>
          Status da tarefa {tarefa.nome}
        </label>
        <select
          className="rounded-lg border border-default bg-surface-input px-3 py-1.5 text-sm"
          disabled={ocupado}
          id={`status-${tarefa.id}`}
          onChange={(e) => mudarStatus(e.target.value)}
          value={tarefa.status}
        >
          {STATUS_TAREFA.map((status) => (
            <option key={status} value={status}>
              {ROTULOS_STATUS[status]}
            </option>
          ))}
        </select>
        <button
          className="text-sm font-semibold text-primary underline underline-offset-4 disabled:opacity-60"
          disabled={ocupado}
          onClick={() => setEditando(true)}
          type="button"
        >
          Editar
        </button>
        <button
          className="text-sm font-semibold text-danger underline underline-offset-4 disabled:opacity-60"
          disabled={ocupado}
          onClick={excluir}
          type="button"
        >
          Excluir
        </button>
      </div>

      {erro && (
        <p className="mt-3 rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm text-danger" role="alert">
          {erro}
        </p>
      )}
    </li>
  );
}
