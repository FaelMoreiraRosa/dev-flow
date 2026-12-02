'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { chamarApi } from '../../src/api-cliente';
import { trocarSenhaSchema } from '../../src/validations/usuario';

const classesInput =
  'min-h-11 w-full rounded-xl border border-default bg-surface-input px-4 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15';

export default function SenhaForm() {
  const router = useRouter();
  const vazio = { senhaAtual: '', novaSenha: '', confirmacao: '' };
  const [campos, setCampos] = useState(vazio);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [enviando, setEnviando] = useState(false);

  function atualizar(campo: keyof typeof campos, valor: string) {
    setCampos((atuais) => ({ ...atuais, [campo]: valor }));
    setSucesso(false);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setSucesso(false);

    const validacao = trocarSenhaSchema.safeParse({
      senhaAtual: campos.senhaAtual,
      novaSenha: campos.novaSenha,
    });
    if (!validacao.success) {
      setErro(validacao.error.issues[0]?.message ?? 'Confira os dados informados.');
      return;
    }
    // A confirmação só existe na tela: serve para evitar erro de digitação, o servidor nem recebe.
    if (campos.novaSenha !== campos.confirmacao) {
      setErro('A confirmação não é igual à nova senha.');
      return;
    }

    setEnviando(true);
    const resultado = await chamarApi('/api/perfil/senha', 'PUT', validacao.data);
    setEnviando(false);

    if (!resultado.ok) {
      if (resultado.status === 401) {
        router.replace('/login');
        return;
      }
      setErro(resultado.mensagem);
      return;
    }

    setCampos(vazio);
    setSucesso(true);
  }

  return (
    <form className="space-y-4" noValidate onSubmit={enviar}>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor="senha-atual">
          Senha atual
        </label>
        <input
          autoComplete="current-password"
          className={classesInput}
          disabled={enviando}
          id="senha-atual"
          onChange={(e) => atualizar('senhaAtual', e.target.value)}
          type="password"
          value={campos.senhaAtual}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor="nova-senha">
          Nova senha
        </label>
        <input
          autoComplete="new-password"
          className={classesInput}
          disabled={enviando}
          id="nova-senha"
          onChange={(e) => atualizar('novaSenha', e.target.value)}
          type="password"
          value={campos.novaSenha}
        />
        <p className="mt-1.5 text-xs text-muted">Mínimo de 8 caracteres.</p>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-primary" htmlFor="confirmacao">
          Confirmar nova senha
        </label>
        <input
          autoComplete="new-password"
          className={classesInput}
          disabled={enviando}
          id="confirmacao"
          onChange={(e) => atualizar('confirmacao', e.target.value)}
          type="password"
          value={campos.confirmacao}
        />
      </div>

      {erro && (
        <p className="rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm text-danger" role="alert">
          {erro}
        </p>
      )}
      {sucesso && (
        <p className="rounded-xl border border-success-border bg-success-surface px-4 py-3 text-sm text-success" role="status">
          Senha alterada. Os outros dispositivos foram desconectados.
        </p>
      )}

      <button
        className="rounded-xl bg-action px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-action-hover disabled:cursor-wait disabled:bg-disabled"
        disabled={enviando}
        type="submit"
      >
        {enviando ? 'Salvando…' : 'Trocar senha'}
      </button>
    </form>
  );
}
