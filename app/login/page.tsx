import Link from 'next/link';
import { redirect } from 'next/navigation';
import { obterUsuarioLogado } from '../../src/sessao/usuario-logado';
import LoginForm from './login-form';

export default async function LoginPage() {
  // Quem já está logado não precisa ver o formulário de login.
  const usuario = await obterUsuarioLogado();
  if (usuario) redirect('/painel');

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7f1] px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#68756d] transition hover:text-[#17231e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#638b32]"
          href="/"
        >
          <span aria-hidden="true">←</span> Voltar ao início
        </Link>
        <div className="rounded-[2rem] border border-[#e6eae2] bg-white p-6 shadow-xl shadow-[#24372b]/[0.06] sm:p-9">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#779b47]">
              Bem-vindo de volta
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[#17231e]">
              Entrar no DevFlow
            </h1>
          </div>

          <LoginForm />
        </div>
        <p className="mt-6 text-center text-sm text-[#68756d]">
          Ainda não tem conta?{' '}
          <Link className="font-semibold text-[#17231e] underline underline-offset-4" href="/cadastro">
            Criar conta
          </Link>
        </p>
      </div>
    </main>
  );
}
