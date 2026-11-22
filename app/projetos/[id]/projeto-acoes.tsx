'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../../src/api-cliente';
import type { ProjetoDados } from '../../../src/projetos/projetos';
import ProjetoForm from '../projeto-form';

export default function ProjetoAcoes({ projeto }: { projeto: ProjetoDados }) {
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  async function excluir() {
    if (!window.confirm('Excluir este projeto e todas as suas tarefas? Isso não pode ser desfeito.')) return;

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
      <div className="mt-6 rounded-2xl border border-[#e6eae2] bg-white p-5 shadow-sm">
        <ProjetoForm aoConcluir={() => setEditando(false)} projeto={projeto} />
      </div>
    );
  }

  return (
    <div className="mt-5">
      <div className="flex gap-3">
        <button
          className="rounded-full border border-[#dce4d6] bg-white px-4 py-2 text-sm font-semibold transition hover:bg-[#eef3e8]"
          onClick={() => setEditando(true)}
          type="button"
        >
          Editar projeto
        </button>
        <button
          className="rounded-full border border-[#f0d4d0] bg-white px-4 py-2 text-sm font-semibold text-[#963e35] transition hover:bg-[#fff5f3] disabled:cursor-wait disabled:opacity-60"
          disabled={excluindo}
          onClick={excluir}
          type="button"
        >
          {excluindo ? 'Excluindo…' : 'Excluir projeto'}
        </button>
      </div>
      {erro && (
        <p className="mt-3 rounded-xl border border-[#f0d4d0] bg-[#fff5f3] px-4 py-3 text-sm text-[#963e35]" role="alert">
          {erro}
        </p>
      )}
    </div>
  );
}
