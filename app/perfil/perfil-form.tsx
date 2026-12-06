'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../src/api-cliente';
import { perfilSchema } from '../../src/validations/usuario';
import { useIdioma } from '../componentes/provedor-idioma';

export default function PerfilForm({ nomeAtual }: { nomeAtual: string }) {
  const { t } = useIdioma();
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
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor="perfil-nome">
          {t('Nome')}
        </label>
        <input
          autoComplete="name"
          className="field-control"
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
        <p className="rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm text-danger" role="alert">
          {t(erro)}
        </p>
      )}
      {sucesso && (
        <p className="rounded-xl border border-success-border bg-success-surface px-4 py-3 text-sm text-success" role="status">
          {t('Nome atualizado.')}
        </p>
      )}

      <button
        className="button-primary"
        disabled={enviando}
        type="submit"
      >
        {enviando ? t('Salvando…') : t('Salvar nome')}
      </button>
    </form>
  );
}
