'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../src/api-cliente';
import type { ProjetoDados } from '../../src/projetos/projetos';
import { projetoSchema } from '../../src/validations/projeto';

const classesInput =
  'w-full rounded-xl border border-default bg-surface-input px-4 text-sm text-primary outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/15';

// Serve para criar (sem "projeto") e para editar (com "projeto").
export default function ProjetoForm({
  projeto,
  aoConcluir,
}: {
  projeto?: ProjetoDados;
  aoConcluir?: () => void;
}) {
  const router = useRouter();
  const [campos, setCampos] = useState({
    nome: projeto?.nome ?? '',
    descricao: projeto?.descricao ?? '',
    prazo: projeto?.prazo ?? '',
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
    const validacao = projetoSchema.safeParse(campos);
    if (!validacao.success) {
      setErro(validacao.error.issues[0]?.message ?? 'Confira os dados informados.');
      return;
    }

    setEnviando(true);
    const resultado = projeto
      ? await chamarApi<{ projeto: ProjetoDados }>(`/api/projetos/${projeto.id}`, 'PUT', validacao.data)
      : await chamarApi<{ projeto: ProjetoDados }>('/api/projetos', 'POST', validacao.data);

    if (!resultado.ok) {
      if (resultado.status === 401) {
        router.replace('/login');
        return;
      }
      setErro(resultado.mensagem);
      setEnviando(false);
      return;
    }

    if (projeto) {
      setEnviando(false);
      aoConcluir?.();
      router.refresh(); // faz a página buscar os dados atualizados no servidor
    } else {
      router.push(`/projetos/${resultado.dados.projeto.id}`);
    }
  }

  return (
    <form className="space-y-4" noValidate onSubmit={enviar}>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor={`nome-${projeto?.id ?? 'novo'}`}>
          Nome
        </label>
        <input
          className={`${classesInput} min-h-11`}
          disabled={enviando}
          id={`nome-${projeto?.id ?? 'novo'}`}
          onChange={(e) => atualizar('nome', e.target.value)}
          placeholder="Ex.: Portfólio v2"
          value={campos.nome}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor={`descricao-${projeto?.id ?? 'novo'}`}>
          Descrição <span className="font-normal text-muted">(opcional)</span>
        </label>
        <textarea
          className={`${classesInput} min-h-24 py-3`}
          disabled={enviando}
          id={`descricao-${projeto?.id ?? 'novo'}`}
          onChange={(e) => atualizar('descricao', e.target.value)}
          value={campos.descricao}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor={`prazo-${projeto?.id ?? 'novo'}`}>
          Prazo <span className="font-normal text-muted">(opcional)</span>
        </label>
        <input
          className={`${classesInput} min-h-11 sm:max-w-56`}
          disabled={enviando}
          id={`prazo-${projeto?.id ?? 'novo'}`}
          onChange={(e) => atualizar('prazo', e.target.value)}
          type="date"
          value={campos.prazo}
        />
      </div>

      {erro && (
        <p className="rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm text-danger" role="alert">
          {erro}
        </p>
      )}

      <div className="flex gap-3">
        <button
          className="rounded-xl bg-action px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-action-hover disabled:cursor-wait disabled:bg-disabled"
          disabled={enviando}
          type="submit"
        >
          {enviando ? 'Salvando…' : projeto ? 'Salvar alterações' : 'Criar projeto'}
        </button>
        {projeto && (
          <button
            className="rounded-xl border border-default px-5 py-2.5 text-sm font-semibold transition hover:bg-surface-muted"
            disabled={enviando}
            onClick={aoConcluir}
            type="button"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
