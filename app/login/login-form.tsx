'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { loginSchema } from '../../src/validations/usuario';
import { enviarLoginUsuario } from '../../src/usuarios/api';

const classesInput =
  'min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-[#17231e] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#83a953] focus:ring-4 focus:ring-[#83a953]/15';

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
        <label className="mb-2 block text-sm font-semibold text-[#26342c]" htmlFor="email">
          Email
        </label>
        <input
          autoComplete="email"
          className={`${classesInput} border-[#dfe5dc]`}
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
        <label className="mb-2 block text-sm font-semibold text-[#26342c]" htmlFor="senha">
          Senha
        </label>
        <input
          autoComplete="current-password"
          className={`${classesInput} border-[#dfe5dc]`}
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
        <p className="rounded-xl border border-[#f0d4d0] bg-[#fff5f3] px-4 py-3 text-sm leading-5 text-[#963e35]" role="alert">
          {erro}
        </p>
      )}

      <button
        className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#17231e] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#17231e]/10 transition hover:bg-[#2c4035] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#638b32] disabled:cursor-wait disabled:bg-[#66736b]"
        disabled={enviando}
        type="submit"
      >
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
