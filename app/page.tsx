import Link from 'next/link';
import AlternadorTema from './componentes/alternador-tema';
import SeletorIdioma from './componentes/seletor-idioma';
import { traduzir, type Idioma } from '../src/i18n';
import { obterIdioma } from '../src/idioma-servidor';

function Marca({ idioma }: { idioma: Idioma }) {
  return (
    <Link
      aria-label={traduzir('DevFlow, página inicial', idioma)}
      className="inline-flex items-center gap-3 font-semibold tracking-tight text-primary"
      href="/"
    >
      <span className="grid size-10 grid-cols-2 gap-1 rounded-2xl bg-brand-mark p-2.5">
        <span className="rounded-sm bg-brand-ink" />
        <span className="rounded-sm bg-brand-ink/45" />
        <span className="rounded-sm bg-brand-ink/45" />
        <span className="rounded-sm bg-brand-ink" />
      </span>
      <span className="text-xl">devflow</span>
    </Link>
  );
}

function PainelProjeto({ idioma }: { idioma: Idioma }) {
  const t = (texto: string) => traduzir(texto, idioma);
  return (
    <div
      aria-label={t('Prévia de um painel de projeto do DevFlow')}
      className="relative mx-auto w-full max-w-[31rem] rotate-1 rounded-[2rem] border border-white/10 bg-inverse p-5 shadow-2xl shadow-black/25 sm:p-7"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-5">
        <div className="flex items-center gap-2.5">
          <span className="size-2.5 rounded-full bg-brand-mark" />
          <span className="text-sm font-medium text-white">{t('Visão do projeto')}</span>
        </div>
        <span className="rounded-full bg-surface/5 px-3 py-1 text-xs text-white/55">
          {t('Esta semana')}
        </span>
      </div>

      <div className="py-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/45">
            {t('Projeto em destaque')}
        </p>
        <div className="mt-2 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {t('Portfólio v2')}
          </h2>
          <span className="rounded-full bg-brand-mark/10 px-3 py-1.5 text-xs font-medium text-brand-bright-soft">
            {t('Em andamento')}
          </span>
        </div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-surface/10">
          <div className="h-full w-[68%] rounded-full bg-brand-mark" />
        </div>
        <div className="mt-2 flex justify-between text-xs text-white/45">
          <span>{t('Progresso')}</span>
          <span>68%</span>
        </div>
      </div>

      <div className="space-y-3 border-t border-white/10 pt-5">
        <div className="flex items-center gap-3 rounded-2xl bg-surface/[0.045] p-3.5">
          <span className="grid size-5 place-items-center rounded-md border border-brand-bright/60 text-[10px] text-brand-bright">
            ✓
          </span>
          <span className="flex-1 text-sm text-white/75">{t('Definir estrutura do projeto')}</span>
          <span className="text-xs text-white/35">{t('Feito')}</span>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-surface/[0.045] p-3.5">
          <span className="size-5 rounded-md border border-white/20" />
          <span className="flex-1 text-sm text-white/75">{t('Revisar página inicial')}</span>
          <span className="text-xs text-brand-bright-soft">{t('Hoje')}</span>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-surface/[0.045] p-3.5">
          <span className="size-5 rounded-md border border-white/20" />
          <span className="flex-1 text-sm text-white/75">{t('Publicar primeira versão')}</span>
          <span className="text-xs text-white/35">{t('Qui')}</span>
        </div>
      </div>
    </div>
  );
}

export default async function Home() {
  const idioma = await obterIdioma();
  const t = (texto: string) => traduzir(texto, idioma);
  return (
    <main className="min-h-screen overflow-hidden bg-page text-primary">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Marca idioma={idioma} />
        <nav aria-label={t('Navegação principal')} className="flex items-center gap-2 sm:gap-4 lg:gap-7">
          <a
            className="hidden text-sm font-medium text-secondary transition hover:text-primary sm:inline"
            href="#visao"
          >
            {t('Visão geral')}
          </a>
          <Link
            className="text-sm font-medium text-secondary transition hover:text-primary"
            href="/login"
          >
            {t('Entrar')}
          </Link>
          <SeletorIdioma />
          <AlternadorTema />
          <Link
            className="rounded-full bg-action px-5 py-3 text-sm font-semibold text-white transition hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
            href="/cadastro"
          >
            {t('Criar conta')}
          </Link>
        </nav>
      </header>

      <section
        id="visao"
        className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-20 pt-12 sm:px-8 sm:pb-28 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-12 lg:pb-32 lg:pt-24"
      >
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-default bg-surface/70 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            <span className="size-2 rounded-full bg-brand" />
            {t('Menos dispersão, mais progresso')}
          </div>
          <h1 className="mt-7 max-w-xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            {t('Tire seus projetos da cabeça.')} <span className="text-brand">{t('E coloque em fluxo.')}</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-secondary sm:text-lg sm:leading-8">
            {t('Um lugar simples para organizar projetos, acompanhar tarefas e manter o foco no que vem a seguir.')}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              className="inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-action px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
              href="/cadastro"
            >
              {t('Começar agora')}
              <span aria-hidden="true">↗</span>
            </Link>
            <span className="px-2 text-sm text-secondary">{t('Organize seu próximo passo.')}</span>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-default pt-6 text-sm text-secondary">
            <span className="inline-flex items-center gap-2">
              <span className="text-brand">✓</span> {t('Projetos em um só lugar')}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="text-brand">✓</span> {t('Tarefas com contexto')}
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:pl-4">
          <div aria-hidden="true" className="absolute -inset-8 rounded-[3rem] bg-brand-glow/65 blur-3xl" />
          <div className="relative rounded-[2.5rem] bg-brand-soft p-4 sm:p-7">
            <p className="mb-3 pl-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
              {t('Prévia ilustrativa do espaço de trabalho')}
            </p>
            <div className="absolute -left-2 top-16 hidden rounded-2xl border border-default bg-surface px-4 py-3 shadow-lg shadow-black/5 sm:block">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{t('Ritmo da semana')}</p>
              <p className="mt-1 text-lg font-semibold text-primary">{t('No caminho certo')} <span className="text-brand">↗</span></p>
            </div>
            <PainelProjeto idioma={idioma} />
            <div className="absolute -bottom-3 right-4 rounded-2xl border border-default bg-surface px-4 py-3 shadow-lg shadow-black/5 sm:-right-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{t('Tarefas concluídas')}</p>
              <p className="mt-1 text-lg font-semibold text-primary">12 <span className="text-sm font-normal text-muted">{t('nesta semana')}</span></p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-default bg-surface/55">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{t('Feito para o seu jeito de trabalhar')}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">{t('Menos tempo procurando. Mais tempo construindo.')}</h2>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-default bg-surface p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-lg text-brand" aria-hidden="true">▦</span>
              <h3 className="mt-5 font-semibold">{t('Projetos com contexto')}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{t('Reúna descrição, prazo e progresso em um espaço simples de acompanhar.')}</p>
            </article>
            <article className="rounded-2xl border border-default bg-surface p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-info-surface text-lg text-info" aria-hidden="true">✓</span>
              <h3 className="mt-5 font-semibold">{t('Próximas ações claras')}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{t('Organize tarefas por status e filtre a lista para encontrar o que precisa agora.')}</p>
            </article>
            <article className="rounded-2xl border border-default bg-surface p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-success-surface text-lg text-success" aria-hidden="true">↗</span>
              <h3 className="mt-5 font-semibold">{t('Progresso visível')}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{t('Acompanhe conclusões e identifique tarefas vencidas sem perder o panorama.')}</p>
            </article>
          </div>
        </div>
      </section>

      <footer className="border-t border-default">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <Marca idioma={idioma} />
          <p>{t('Um espaço de trabalho mais claro para quem constrói.')}</p>
        </div>
      </footer>
    </main>
  );
}
