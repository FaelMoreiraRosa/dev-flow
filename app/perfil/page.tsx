import Link from 'next/link';
import { redirect } from 'next/navigation';
import { obterUsuarioLogado } from '../../src/sessao/usuario-logado';
import Cabecalho from '../painel/cabecalho';
import PerfilForm from './perfil-form';
import SenhaForm from './senha-form';
import { traduzir } from '../../src/i18n';
import { obterIdioma } from '../../src/idioma-servidor';

export default async function PerfilPage() {
  const idioma = await obterIdioma();
  const t = (texto: string) => traduzir(texto, idioma);
  const usuario = await obterUsuarioLogado();
  if (!usuario) redirect('/login');

  return (
    <main className="min-h-screen bg-page text-primary">
      <Cabecalho nome={usuario.nome} />

      <section className="mx-auto w-full max-w-7xl px-5 pb-16 pt-7 sm:px-8 lg:px-12 lg:pt-10">
        <Link className="text-sm font-medium text-secondary hover:text-primary" href="/painel">
          ← {t('Voltar aos projetos')}
        </Link>
        <div className="mt-5 max-w-3xl">
          <p className="eyebrow">{t('Sua conta')}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">{t('Perfil e segurança')}</h1>
          <p className="mt-2 text-sm leading-6 text-secondary">{t('Gerencie seus dados pessoais e mantenha seu acesso protegido.')}</p>
        </div>

        <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <section className="surface-panel p-6 sm:p-8">
            <div className="flex items-center gap-4 border-b border-default pb-5">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-lg font-semibold text-brand" aria-hidden="true">{usuario.nome.slice(0, 1).toLocaleUpperCase()}</span>
              <div className="min-w-0">
                <h2 className="font-semibold tracking-tight">{t('Dados pessoais')}</h2>
                <p className="mt-1 truncate text-sm text-secondary">{usuario.email}</p>
              </div>
            </div>
            <div className="pt-5"><PerfilForm nomeAtual={usuario.nome} /></div>
          </section>

          <section className="surface-panel p-6 sm:p-8">
            <div className="flex items-start gap-3 border-b border-default pb-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-surface text-info" aria-hidden="true">⌑</span>
              <div>
                <h2 className="font-semibold tracking-tight">{t('Trocar senha')}</h2>
                <p className="mt-1 text-sm leading-5 text-secondary">{t('Ao trocar, você continua logado aqui e encerra as outras sessões.')}</p>
              </div>
            </div>
            <div className="pt-5"><SenhaForm /></div>
          </section>
        </div>
      </section>
    </main>
  );
}
