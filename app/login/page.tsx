import Link from 'next/link';
import { redirect } from 'next/navigation';
import { obterUsuarioLogado } from '../../src/sessao/usuario-logado';
import LoginForm from './login-form';
import AlternadorTema from '../componentes/alternador-tema';

export default async function LoginPage() {
  // Quem já está logado não precisa ver o formulário de login.
  const usuario = await obterUsuarioLogado();
  if (usuario) redirect('/painel');

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-page px-5 py-12">
      <AlternadorTema className="fixed right-5 top-5" />
      <div className="w-full max-w-md">
        <Link
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
          href="/"
        >
          <span aria-hidden="true">←</span> Voltar ao início
        </Link>
        <div className="rounded-[2rem] border border-default bg-surface p-6 shadow-xl shadow-black/5 sm:p-9">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              Bem-vindo de volta
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-primary">
              Entrar no DevFlow
            </h1>
          </div>

          <LoginForm />
        </div>
        <p className="mt-6 text-center text-sm text-secondary">
          Ainda não tem conta?{' '}
          <Link className="font-semibold text-primary underline underline-offset-4" href="/cadastro">
            Criar conta
          </Link>
        </p>
      </div>
    </main>
  );
}
