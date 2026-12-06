'use client';

import { useMemo, useState } from 'react';
import type { TarefaDados } from '../../../src/tarefas/tarefas';
import { ROTULOS_STATUS, type StatusTarefa } from '../../../src/validations/tarefa';
import TarefaItem from './tarefa-item';
import { useIdioma } from '../../componentes/provedor-idioma';

const statusKanban: StatusTarefa[] = ['pendente', 'em_andamento', 'atrasada', 'concluida'];

function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}

export default function VisualizacaoTarefas({
  tarefas,
  prazoProjeto,
  hoje,
}: {
  tarefas: TarefaDados[];
  prazoProjeto: string | null;
  hoje: string;
}) {
  const { idioma, t } = useIdioma();
  const [visualizacao, setVisualizacao] = useState<'lista' | 'quadro'>('quadro');
  const [busca, setBusca] = useState('');
  const tarefasVisiveis = useMemo(() => {
    const termo = normalizar(busca.trim());
    if (!termo) return tarefas;
    return tarefas.filter((tarefa) => normalizar(`${tarefa.nome} ${tarefa.descricao}`).includes(termo));
  }, [busca, tarefas]);

  return (
    <div className="mt-5">
      <div className="kanban-toolbar flex flex-col gap-3 rounded-2xl border border-default bg-surface p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <label className="relative block min-w-0 flex-1 sm:max-w-sm">
          <span className="sr-only">{t('Buscar tarefa por nome ou descrição')}</span>
          <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">⌕</span>
          <input
            className="field-control pl-9"
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder={t('Buscar tarefas…')}
            type="search"
            value={busca}
          />
        </label>

        <div aria-label={t('Visualização das tarefas')} className="kanban-view-switch inline-flex w-full rounded-xl border border-default bg-page p-1 sm:w-auto" role="group">
          <button
            aria-pressed={visualizacao === 'quadro'}
            className={`min-h-9 flex-1 rounded-lg px-3 text-sm font-semibold transition sm:flex-none ${visualizacao === 'quadro' ? 'bg-surface text-primary shadow-sm' : 'text-secondary hover:text-primary'}`}
            onClick={() => setVisualizacao('quadro')}
            type="button"
          >
            {t('Quadro')}
          </button>
          <button
            aria-pressed={visualizacao === 'lista'}
            className={`min-h-9 flex-1 rounded-lg px-3 text-sm font-semibold transition sm:flex-none ${visualizacao === 'lista' ? 'bg-surface text-primary shadow-sm' : 'text-secondary hover:text-primary'}`}
            onClick={() => setVisualizacao('lista')}
            type="button"
          >
            {t('Lista')}
          </button>
        </div>
      </div>

      {tarefasVisiveis.length === 0 ? (
        <div className="surface-panel mt-4 p-6 text-sm text-secondary" role="status">
          {busca ? t('Nenhuma tarefa encontrada para “{busca}”.').replace('{busca}', busca) : t('Nenhuma tarefa corresponde aos filtros selecionados.')}
        </div>
      ) : visualizacao === 'lista' ? (
        <ul className="mt-4 space-y-3" aria-label={t('Lista de tarefas')}>
          {tarefasVisiveis.map((tarefa) => (
            <TarefaItem key={tarefa.id} prazoProjeto={prazoProjeto} tarefa={tarefa} hoje={hoje} />
          ))}
        </ul>
      ) : (
        <div className="mt-4 overflow-x-auto pb-3" aria-label={t('Quadro Kanban de tarefas')} tabIndex={0}>
          <div className="grid min-w-[68rem] grid-cols-4 items-start gap-4">
            {statusKanban.map((status) => {
              const tarefasDaColuna = tarefasVisiveis.filter((tarefa) => tarefa.status === status);
              return (
                <section key={status} aria-labelledby={`coluna-${status}`} className={`kanban-column-surface kanban-column-surface-${status} min-h-52`}>
                  <header className="flex items-center justify-between gap-2 px-1 pb-3">
                    <h3 className="text-sm font-semibold" id={`coluna-${status}`}>{t(ROTULOS_STATUS[status])}</h3>
                    <span aria-label={`${tarefasDaColuna.length} ${t('Tarefas').toLocaleLowerCase(idioma)}`} className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-secondary">{tarefasDaColuna.length}</span>
                  </header>
                  {tarefasDaColuna.length ? (
                    <ul className="space-y-3">
                      {tarefasDaColuna.map((tarefa) => (
                        <TarefaItem key={tarefa.id} layout="quadro" prazoProjeto={prazoProjeto} tarefa={tarefa} hoje={hoje} />
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-xl border border-dashed border-default px-3 py-5 text-center text-xs text-muted">{t('Sem tarefas nesta etapa')}</p>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-muted" aria-live="polite">
        {tarefasVisiveis.length} {t('de')} {tarefas.length} {t(tarefas.length === 1 ? 'tarefa exibida' : 'tarefas exibidas')}
      </p>
    </div>
  );
}
