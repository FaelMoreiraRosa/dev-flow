'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../../src/api-cliente';
import type { TarefaDados } from '../../../src/tarefas/tarefas';
import { ROTULOS_STATUS, STATUS_TAREFA, tarefaSchema } from '../../../src/validations/tarefa';
import { useIdioma } from '../../componentes/provedor-idioma';
import { formatarDataIdioma } from '../../../src/i18n';

const classesInput = 'field-control';

// Serve para criar (sem "tarefa") e para editar (com "tarefa").
export default function TarefaForm({
  projetoId,
  prazoProjeto,
  tarefa,
  aoConcluir,
}: {
  projetoId: number;
  prazoProjeto: string | null;
  tarefa?: TarefaDados;
  aoConcluir?: () => void;
}) {
  const { idioma, t } = useIdioma();
  const router = useRouter();
  const sufixo = tarefa?.id ?? 'nova';
  const [campos, setCampos] = useState({
    nome: tarefa?.nome ?? '',
    descricao: tarefa?.descricao ?? '',
    prazo: tarefa?.prazo ?? '',
    status: tarefa?.status ?? 'pendente',
  });
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function atualizar(campo: keyof typeof campos, valor: string) {
    setCampos((atuais) => ({ ...atuais, [campo]: valor }));
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    // Validação no navegador só para resposta rápida; o servidor valida de novo.
    const validacao = tarefaSchema.safeParse(campos);
    if (!validacao.success) {
      setErro(validacao.error.issues[0]?.message ?? 'Confira os dados informados.');
      return;
    }

    setEnviando(true);
    const resultado = tarefa
      ? await chamarApi(`/api/tarefas/${tarefa.id}`, 'PUT', validacao.data)
      : await chamarApi(`/api/projetos/${projetoId}/tarefas`, 'POST', validacao.data);

    if (!resultado.ok) {
      if (resultado.status === 401) {
        router.replace('/login');
        return;
      }
      setErro(resultado.mensagem);
      setEnviando(false);
      return;
    }

    setEnviando(false);
    if (!tarefa) setCampos({ nome: '', descricao: '', prazo: '', status: 'pendente' });
    aoConcluir?.();
    router.refresh();
  }

  return (
    <form className="space-y-4" noValidate onSubmit={enviar}>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor={`tarefa-nome-${sufixo}`}>
          {t('Nome da tarefa')}
        </label>
        <input
          className={`${classesInput} min-h-11`}
          disabled={enviando}
          id={`tarefa-nome-${sufixo}`}
          onChange={(e) => atualizar('nome', e.target.value)}
          placeholder={t('Ex.: Revisar página inicial')}
          value={campos.nome}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor={`tarefa-descricao-${sufixo}`}>
          {t('Descrição')} <span className="font-normal text-muted">{t('(opcional)')}</span>
        </label>
        <textarea
          className={`${classesInput} min-h-20 py-3`}
          disabled={enviando}
          id={`tarefa-descricao-${sufixo}`}
          onChange={(e) => atualizar('descricao', e.target.value)}
          value={campos.descricao}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor={`tarefa-prazo-${sufixo}`}>
            {t('Prazo')} <span className="font-normal text-muted">{t('(opcional)')}</span>
          </label>
          <input
            className={`${classesInput} min-h-11`}
            disabled={enviando || prazoProjeto === null}
            id={`tarefa-prazo-${sufixo}`}
            max={prazoProjeto ?? undefined}
            onChange={(e) => atualizar('prazo', e.target.value)}
            type="date"
            value={campos.prazo}
          />
          <p className="mt-1.5 text-xs text-muted">
            {prazoProjeto
              ? t('Até {data}, o prazo do projeto.').replace('{data}', formatarDataIdioma(prazoProjeto, idioma))
              : t('Defina um prazo no projeto para usar prazos nas tarefas.')}
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor={`tarefa-status-${sufixo}`}>
          {t('Status')}
          </label>
          <select
            className={`${classesInput} min-h-11`}
            disabled={enviando}
            id={`tarefa-status-${sufixo}`}
            onChange={(e) => atualizar('status', e.target.value)}
            value={campos.status}
          >
            {STATUS_TAREFA.map((status) => (
              <option key={status} value={status}>
                {ROTULOS_STATUS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {erro && (
        <p className="rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm text-danger" role="alert">
          {t(erro)}
        </p>
      )}

      <div className="flex gap-3">
        <button
          className="button-primary"
          disabled={enviando}
          type="submit"
        >
          {enviando ? t('Salvando…') : tarefa ? t('Salvar tarefa') : t('Adicionar tarefa')}
        </button>
        {tarefa && (
          <button
            className="button-secondary"
            disabled={enviando}
            onClick={aoConcluir}
            type="button"
          >
            {t('Cancelar')}
          </button>
        )}
      </div>
    </form>
  );
}
