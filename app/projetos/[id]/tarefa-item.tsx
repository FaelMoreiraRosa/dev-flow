'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../../src/api-cliente';
import type { TarefaDados } from '../../../src/tarefas/tarefas';
import { formatarDataIdioma } from '../../../src/i18n';
import { ROTULOS_STATUS, STATUS_TAREFA, type StatusTarefa } from '../../../src/validations/tarefa';
import { estaVencida } from '../../../src/tarefas/resumo';
import TarefaForm from './tarefa-form';
import { useIdioma } from '../../componentes/provedor-idioma';

// O PUT recebe a tarefa inteira; só o status muda. Usado pelo seletor e pelo arrastar do quadro.
export function salvarStatus(tarefa: TarefaDados, status: string) {
  return chamarApi(`/api/tarefas/${tarefa.id}`, 'PUT', {
    nome: tarefa.nome,
    descricao: tarefa.descricao,
    prazo: tarefa.prazo,
    status,
  });
}

const coresStatus: Record<StatusTarefa, string> = {
  pendente: 'bg-surface-muted text-secondary',
  em_andamento: 'bg-info-surface text-info',
  concluida: 'bg-success-surface text-success',
  atrasada: 'bg-danger-surface text-danger',
};

export default function TarefaItem({
  tarefa,
  prazoProjeto,
  hoje,
  layout = 'lista',
  arrastando = false,
  aoIniciarArraste,
  aoTerminarArraste,
}: {
  tarefa: TarefaDados;
  prazoProjeto: string | null;
  hoje: string;
  layout?: 'lista' | 'quadro';
  arrastando?: boolean;
  aoIniciarArraste?: () => void;
  aoTerminarArraste?: () => void;
}) {
  const { idioma, t } = useIdioma();
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const vencida = estaVencida(tarefa, hoje);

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
    const resultado = await salvarStatus(tarefa, status);
    if (falhou(resultado)) return;
    setOcupado(false);
    router.refresh();
  }

  async function excluir() {
    if (!window.confirm(t('Excluir a tarefa “{nome}”?').replace('{nome}', tarefa.nome))) return;
    setErro(null);
    setOcupado(true);
    const resultado = await chamarApi(`/api/tarefas/${tarefa.id}`, 'DELETE');
    if (falhou(resultado)) return;
    router.refresh();
  }

  if (editando) {
    return (
      <li className="surface-panel p-5 sm:p-6">
        <TarefaForm
          aoConcluir={() => setEditando(false)}
          prazoProjeto={prazoProjeto}
          projetoId={tarefa.projetoId}
          tarefa={tarefa}
        />
      </li>
    );
  }

  const arrastavel = layout === 'quadro' && !ocupado && aoIniciarArraste !== undefined;

  return (
    <li
      className={`surface-panel transition ${layout === 'quadro' ? 'kanban-task-surface p-4' : 'p-5 sm:p-6'} ${vencida ? 'border-danger-border' : ''} ${arrastavel ? 'kanban-task-arrastavel' : ''} ${arrastando ? 'kanban-task-arrastando' : ''}`}
      draggable={arrastavel}
      onDragEnd={aoTerminarArraste}
      onDragStart={(evento) => {
        if (!arrastavel) return;
        evento.dataTransfer.effectAllowed = 'move';
        evento.dataTransfer.setData('text/plain', String(tarefa.id));
        aoIniciarArraste?.();
      }}
    >
      <div className={`flex ${layout === 'quadro' ? 'flex-col-reverse items-start gap-2' : 'flex-wrap items-start justify-between gap-3'}`}>
        <div className="min-w-0">
          <h3 className="font-semibold leading-5 tracking-tight">{tarefa.nome}</h3>
          {tarefa.descricao && <p className="mt-1 text-sm text-secondary">{tarefa.descricao}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-secondary">
            {tarefa.prazo ? t('Prazo: {data}').replace('{data}', formatarDataIdioma(tarefa.prazo, idioma)) : t('Sem prazo')}
            {vencida && (
              <span className="rounded-full bg-danger-surface px-2.5 py-0.5 font-semibold text-danger">{t('Vencida')}</span>
            )}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${coresStatus[tarefa.status]}`}>
          {t(ROTULOS_STATUS[tarefa.status])}
        </span>
      </div>

      <div className={`mt-4 flex flex-wrap items-center gap-2 ${layout === 'quadro' ? 'border-t border-default pt-3' : ''}`}>
        <label className="sr-only" htmlFor={`status-${tarefa.id}`}>
          {t('Status da tarefa {nome}').replace('{nome}', tarefa.nome)}
        </label>
        <select
          className="field-control min-w-0 flex-1 py-2 sm:flex-none"
          disabled={ocupado}
          id={`status-${tarefa.id}`}
          onChange={(e) => mudarStatus(e.target.value)}
          value={tarefa.status}
        >
          {STATUS_TAREFA.map((status) => (
            <option key={status} value={status}>
              {t(ROTULOS_STATUS[status])}
            </option>
          ))}
        </select>
        <button
          className="button-secondary min-h-9 px-3 py-1 text-xs disabled:opacity-60"
          disabled={ocupado}
          onClick={() => setEditando(true)}
          type="button"
        >
          {t(layout === 'quadro' ? 'Abrir' : 'Editar')}
        </button>
        <button
          className="button-secondary min-h-9 border-danger-border px-3 py-1 text-xs text-danger hover:bg-danger-surface disabled:opacity-60"
          disabled={ocupado}
          onClick={excluir}
          type="button"
        >
          {t('Excluir')}
        </button>
      </div>

      {erro && (
        <p className="mt-3 rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm text-danger" role="alert">
          {t(erro)}
        </p>
      )}
    </li>
  );
}
