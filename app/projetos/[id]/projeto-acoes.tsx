'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../../src/api-cliente';
import type { ProjetoDados } from '../../../src/projetos/projetos';
import ProjetoForm from '../projeto-form';
import { useIdioma } from '../../componentes/provedor-idioma';

export default function ProjetoAcoes({ projeto }: { projeto: ProjetoDados }) {
  const { t } = useIdioma();
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  async function excluir() {
    if (!window.confirm(t('Excluir este projeto e todas as suas tarefas? Isso não pode ser desfeito.'))) return;

    setErro(null);
    setExcluindo(true);
    const resultado = await chamarApi(`/api/projetos/${projeto.id}`, 'DELETE');

    if (!resultado.ok) {
      if (resultado.status === 401) {
        router.replace('/login');
        return;
      }
      setErro(resultado.mensagem);
      setExcluindo(false);
      return;
    }

    router.replace('/painel');
    router.refresh();
  }

  if (editando) {
    return (
      <div className="mt-6 rounded-2xl border border-default bg-surface p-5 shadow-sm">
        <ProjetoForm aoConcluir={() => setEditando(false)} projeto={projeto} />
      </div>
    );
  }

  return (
    <div className="mt-5">
      <div className="flex gap-3">
        <button
          className="rounded-full border border-default bg-surface px-4 py-2 text-sm font-semibold transition hover:bg-surface-muted"
          onClick={() => setEditando(true)}
          type="button"
        >
          {t('Editar projeto')}
        </button>
        <button
          className="rounded-full border border-danger bg-surface px-4 py-2 text-sm font-semibold text-danger transition hover:bg-danger-surface disabled:cursor-wait disabled:opacity-60"
          disabled={excluindo}
          onClick={excluir}
          type="button"
        >
          {excluindo ? t('Excluindo…') : t('Excluir projeto')}
        </button>
      </div>
      {erro && (
        <p className="mt-3 rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm text-danger" role="alert">
          {t(erro)}
        </p>
      )}
    </div>
  );
}
