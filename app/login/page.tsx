import Link from 'next/link';
import { redirect } from 'next/navigation';
import { obterUsuarioLogado } from '../../src/sessao/usuario-logado';
import LoginForm from './login-form';
import AlternadorTema from '../componentes/alternador-tema';
import SeletorIdioma from '../componentes/seletor-idioma';
import { traduzir } from '../../src/i18n';
import { obterIdioma } from '../../src/idioma-servidor';

export default async function LoginPage() {
  const idioma = await obterIdioma();
  const t = (texto: string) => traduzir(texto, idioma);
  // Quem já está logado não precisa ver o formulário de login.
  const usuario = await obterUsuarioLogado();
  if (usuario) redirect('/painel');

  return (
    <main className="relative grid min-h-screen bg-page lg:grid-cols-[0.9fr_1.1fr]">
      <div className="fixed right-5 top-5 z-20 flex items-center gap-2">
        <SeletorIdioma />
        <AlternadorTema />
      </div>
      <section className="relative hidden overflow-hidden bg-inverse px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div aria-hidden="true" className="absolute -bottom-40 -right-24 size-[34rem] rounded-full border border-white/[0.08]" />
        <Link aria-label={t('DevFlow, página inicial')} className="relative inline-flex w-fit items-center gap-3 font-semibold tracking-tight" href="/">
          <span className="grid size-10 grid-cols-2 gap-1 rounded-2xl bg-brand-mark p-2.5"><span className="rounded-sm bg-brand-ink" /><span className="rounded-sm bg-brand-ink/45" /><span className="rounded-sm bg-brand-ink/45" /><span className="rounded-sm bg-brand-ink" /></span>
          <span className="text-xl">devflow</span>
        </Link>
        <div className="relative max-w-lg py-16">
          <p className="eyebrow !text-brand-bright">{t('Um espaço para avançar')}</p>
          <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.045em] xl:text-5xl">{t('Seu trabalho, com mais clareza.')}</h2>
          <p className="mt-5 max-w-md text-base leading-7 text-white/65">{t('Projetos e próximos passos reunidos para você manter o foco no que importa.')}</p>
        </div>
        <p className="relative text-xs text-white/40">{t('Organize. Acompanhe. Continue em fluxo.')}</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10 lg:px-12">
        <div className="w-full max-w-md">
          <Link className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-primary" href="/">
            <span aria-hidden="true">←</span> {t('Voltar ao início')}
          </Link>
          <div className="surface-panel p-6 shadow-xl shadow-black/5 sm:p-9">
            <div className="mb-8">
              <p className="eyebrow text-brand">{t('Bem-vindo de volta')}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">{t('Entrar no DevFlow')}</h1>
              <p className="mt-2 text-sm leading-6 text-secondary">{t('Acesse seus projetos e continue de onde parou.')}</p>
            </div>
            <LoginForm />
          </div>
          <p className="mt-6 text-center text-sm text-secondary">{t('Ainda não tem conta?')}{' '}<Link className="font-semibold text-brand underline underline-offset-4" href="/cadastro">{t('Criar conta')}</Link></p>
        </div>
      </section>
    </main>
  );
}
