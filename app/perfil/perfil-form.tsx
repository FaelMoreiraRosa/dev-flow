'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../src/api-cliente';
import { perfilSchema } from '../../src/validations/usuario';

export default function PerfilForm({ nomeAtual }: { nomeAtual: string }) {
  const router = useRouter();
  const [nome, setNome] = useState(nomeAtual);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setSucesso(false);

    const validacao = perfilSchema.safeParse({ nome });
    if (!validacao.success) {
      setErro(validacao.error.issues[0]?.message ?? 'Confira o nome informado.');
      return;
    }

    setEnviando(true);
    const resultado = await chamarApi('/api/perfil', 'PUT', validacao.data);
    setEnviando(false);

    if (!resultado.ok) {
      if (resultado.status === 401) {
        router.replace('/login');
        return;
      }
      setErro(resultado.mensagem);
      return;
    }

    setSucesso(true);
    router.refresh(); // atualiza o nome mostrado no cabeçalho
  }

  return (
    <form className="space-y-4" noValidate onSubmit={enviar}>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-[#26342c]" htmlFor="perfil-nome">
          Nome
        </label>
        <input
          autoComplete="name"
          className="min-h-11 w-full rounded-xl border border-[#dfe5dc] bg-white px-4 text-sm outline-none transition focus:border-[#83a953] focus:ring-4 focus:ring-[#83a953]/15"
          disabled={enviando}
          id="perfil-nome"
          onChange={(e) => {
            setNome(e.target.value);
            setSucesso(false);
          }}
          value={nome}
        />
      </div>

      {erro && (
        <p className="rounded-xl border border-[#f0d4d0] bg-[#fff5f3] px-4 py-3 text-sm text-[#963e35]" role="alert">
          {erro}
        </p>
      )}
      {sucesso && (
        <p className="rounded-xl border border-[#d5e6c2] bg-[#f3f9ec] px-4 py-3 text-sm text-[#466526]" role="status">
          Nome atualizado.
        </p>
      )}

      <button
        className="rounded-xl bg-[#17231e] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2c4035] disabled:cursor-wait disabled:bg-[#66736b]"
        disabled={enviando}
        type="submit"
      >
        {enviando ? 'Salvando…' : 'Salvar nome'}
      </button>
    </form>
  );
}
