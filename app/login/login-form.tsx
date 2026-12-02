'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { loginSchema } from '../../src/validations/usuario';
import { enviarLoginUsuario } from '../../src/usuarios/api';

const classesInput =
  'min-h-12 w-full rounded-xl border bg-surface-input px-4 text-sm text-primary outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/15';

export default function LoginForm() {
  const router = useRouter();
  const [campos, setCampos] = useState({ email: '', senha: '' });
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    // Validação no navegador só para dar resposta rápida; o servidor valida de novo.
    const validacao = loginSchema.safeParse(campos);
    if (!validacao.success) {
      setErro('Informe um email válido e a sua senha.');
      return;
    }

    setEnviando(true);
    const resultado = await enviarLoginUsuario(validacao.data);

    if (resultado.tipo === 'sucesso') {
      // O cookie de sessão já foi gravado pelo servidor; agora entramos na área logada.
      router.replace('/painel');
      router.refresh();
      return;
    }

    const mensagens = {
      validacao: 'Confira os dados informados e tente novamente.',
      credenciais: 'Email ou senha incorretos.',
      servidor: 'Não foi possível entrar agora. Tente novamente em instantes.',
      rede: 'Não foi possível conectar ao DevFlow. Verifique sua conexão e tente novamente.',
    };
    setErro(resultado.tipo === 'bloqueado' ? resultado.mensagem : mensagens[resultado.tipo]);
    setEnviando(false);
  }

  return (
    <form className="space-y-5" noValidate onSubmit={enviarFormulario}>
      <div>
        <label className="mb-2 block text-sm font-semibold text-primary" htmlFor="email">
          Email
        </label>
        <input
          autoComplete="email"
          className={`${classesInput} border-default`}
          disabled={enviando}
          id="email"
          name="email"
          onChange={(evento) => setCampos((atuais) => ({ ...atuais, email: evento.target.value }))}
          placeholder="voce@exemplo.com"
          required
          type="email"
          value={campos.email}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-primary" htmlFor="senha">
          Senha
        </label>
        <input
          autoComplete="current-password"
          className={`${classesInput} border-default`}
          disabled={enviando}
          id="senha"
          name="senha"
          onChange={(evento) => setCampos((atuais) => ({ ...atuais, senha: evento.target.value }))}
          required
          type="password"
          value={campos.senha}
        />
      </div>

      {erro && (
        <p className="rounded-xl border border-danger-border bg-danger-surface px-4 py-3 text-sm leading-5 text-danger" role="alert">
          {erro}
        </p>
      )}

      <button
        className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-action px-5 py-3 text-sm font-semibold text-white shadow-md shadow-black/10 transition hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus disabled:cursor-wait disabled:bg-disabled"
        disabled={enviando}
        type="submit"
      >
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
