import Link from 'next/link';
import { redirect } from 'next/navigation';
import { obterUsuarioLogado } from '../../src/sessao/usuario-logado';
import Cabecalho from '../painel/cabecalho';
import PerfilForm from './perfil-form';
import SenhaForm from './senha-form';

export default async function PerfilPage() {
  const usuario = await obterUsuarioLogado();
  if (!usuario) redirect('/login');

  return (
    <main className="min-h-screen bg-page text-primary">
      <Cabecalho nome={usuario.nome} />

      <section className="mx-auto w-full max-w-2xl px-5 pb-16 pt-2 sm:px-8">
        <Link className="text-sm font-medium text-secondary hover:text-primary" href="/painel">
          ← Voltar aos projetos
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">Seu perfil</h1>
        <p className="mt-2 text-sm text-secondary">
          Email da conta: <span className="font-semibold text-primary">{usuario.email}</span>
        </p>

        <div className="mt-8 rounded-2xl border border-default bg-surface p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold tracking-tight">Dados pessoais</h2>
          <PerfilForm nomeAtual={usuario.nome} />
        </div>

        <div className="mt-6 rounded-2xl border border-default bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-semibold tracking-tight">Trocar senha</h2>
          <p className="mb-5 mt-1 text-sm text-secondary">
            Ao trocar a senha, você continua logado aqui e é desconectado dos outros dispositivos.
          </p>
          <SenhaForm />
        </div>
      </section>
    </main>
  );
}
