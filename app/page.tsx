import Link from 'next/link';
import SeletorIdioma from './componentes/seletor-idioma';
import AlternadorTema from './componentes/alternador-tema';
import MarcaDevFlow from './componentes/marca-devflow';
import { interpolar, traduzir, type Idioma } from '../src/i18n';
import { obterUsuarioLogado } from '../src/sessao/usuario-logado';
import { obterIdioma } from '../src/idioma-servidor';

function Marca({ idioma }: { idioma: Idioma }) {
  return <MarcaDevFlow href="/" label={traduzir('DevFlow, página inicial', idioma)} />;
}

function PainelProjeto({ idioma }: { idioma: Idioma }) {
  const t = (texto: string) => traduzir(texto, idioma);

  return (
    <div className="landing-product-window" aria-label={t('Prévia ilustrativa do espaço de trabalho')}>
      <div className="landing-windowbar" aria-hidden="true">
        <div className="landing-window-dots"><i /><i /><i /></div>
        <span>devflow.app <b>/</b> {t('Projetos')}</span>
        <span className="landing-window-avatar">R</span>
      </div>

      <div className="landing-product-content">
        <div className="landing-product-topline">
          <p className="landing-product-kicker"><span />{t('Projeto em destaque')}</p>
          <span className="landing-period">{t('Esta semana')}</span>
        </div>

        <div className="landing-project-title-row">
          <div>
            <h2>Portfólio v2</h2>
            <p>{t('Visão do projeto')}</p>
          </div>
          <span className="landing-status"><i />{t('Em andamento')}</span>
        </div>

        <div className="landing-progress-block">
          <div className="landing-progress-label"><span>{t('Progresso')}</span><strong>25%</strong></div>
          <div className="landing-progress-track"><span /></div>
        </div>

        <div className="landing-board" aria-label={t('Quadro Kanban de tarefas')}>
          <div className="landing-column kanban-column-surface kanban-column-surface-pendente">
            <div className="landing-column-heading"><i className="todo" /><span>{t('Pendente')}</span><b>01</b></div>
            <article className="landing-task-card kanban-task-surface">
              <span className="landing-task-type">UI</span>
              <p>{t('Revisar página inicial')}</p>
              <div className="landing-task-meta"><span className="landing-task-avatar purple">R</span><span>{t('Hoje')}</span></div>
            </article>
          </div>

          <div className="landing-column kanban-column-surface kanban-column-surface-em_andamento">
            <div className="landing-column-heading"><i className="doing" /><span>{t('Em andamento')}</span><b>01</b></div>
            <article className="landing-task-card kanban-task-surface landing-task-highlight">
              <span className="landing-task-type">PLAN</span>
              <p>{t('Definir estrutura do projeto')}</p>
              <div className="landing-task-meta"><span className="landing-task-avatar lavender">R</span><span>{t('Esta semana')}</span></div>
            </article>
          </div>

          <div className="landing-column kanban-column-surface kanban-column-surface-atrasada">
            <div className="landing-column-heading"><i className="late" /><span>{t('Atrasada')}</span><b>01</b></div>
            <article className="landing-task-card kanban-task-surface">
              <span className="landing-task-type">DOC</span>
              <p>{t('Publicar primeira versão')}</p>
              <div className="landing-task-meta"><span className="landing-task-avatar blue">M</span><span>{t('Vencida')}</span></div>
            </article>
          </div>

          <div className="landing-column kanban-column-surface kanban-column-surface-concluida">
            <div className="landing-column-heading"><i className="done" /><span>{t('Concluída')}</span><b>01</b></div>
            <article className="landing-task-card kanban-task-surface">
              <span className="landing-task-type">SETUP</span>
              <p>{t('Preparar ambiente de desenvolvimento')}</p>
              <div className="landing-task-meta"><span className="landing-task-avatar green">✓</span><span>{t('Feito')}</span></div>
            </article>
          </div>
        </div>

        <div className="landing-product-foot"><span>{t('Tarefas com contexto')}</span><span className="landing-foot-spark">↗</span></div>
      </div>
    </div>
  );
}

function IconeRecurso({ tipo }: { tipo: 'projeto' | 'tarefas' | 'progresso' }) {
  if (tipo === 'projeto') {
    return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2h5.5A2.5 2.5 0 0 1 20 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M4.5 10h15" stroke="currentColor" strokeWidth="1.7"/></svg>;
  }
  if (tipo === 'tarefas') {
    return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.7"/><rect x="4" y="10" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.7"/><rect x="4" y="16" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1.7"/><path d="M11 6h9M11 12h9M11 18h9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
  }
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 19V5m0 14h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><path d="m7 15 4-4 3 2 5-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/><path d="M16 7h3v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default async function Home() {
  const idioma = await obterIdioma();
  let usuario: Awaited<ReturnType<typeof obterUsuarioLogado>> = null;
  try {
    usuario = await obterUsuarioLogado();
  } catch {
    // A página inicial continua pública mesmo se o banco estiver indisponível.
  }
  const primeiroNome = usuario?.nome.trim().split(/\s+/)[0] ?? null;
  const t = (texto: string) => traduzir(texto, idioma);

  return (
    <main className="landing-page min-h-screen overflow-hidden bg-page text-primary">
      <div className="landing-ambient landing-ambient-one" aria-hidden="true" />
      <div className="landing-ambient landing-ambient-two" aria-hidden="true" />

      <header className="landing-header">
        <div className="landing-header-inner mx-auto flex w-full max-w-7xl items-center gap-3 px-5 sm:gap-5 sm:px-8 lg:gap-7 lg:px-12">
          <div className="landing-header-brand"><Marca idioma={idioma} /></div>
          <nav aria-label={t('Navegação principal')} className="landing-nav ml-auto flex items-center gap-3 sm:gap-5 lg:gap-7">
            <a className="hidden text-sm font-medium text-secondary transition hover:text-primary sm:inline" href="#visao">{t('Visão geral')}</a>
            {primeiroNome ? (
              <>
                <span className="landing-nav-welcome text-xs font-medium text-secondary sm:text-sm">{interpolar(t('Bem-vindo, {nome}.'), { nome: primeiroNome })}</span>
                <Link className="landing-button landing-button-small" href="/painel">{t('Abrir painel')}<span aria-hidden="true">↗</span></Link>
              </>
            ) : <Link className="landing-nav-login text-sm font-medium text-secondary transition hover:text-primary" href="/login">{t('Entrar')}</Link>}
          </nav>
          <div className="landing-header-tools flex items-center gap-3 sm:gap-5 lg:gap-7">
            <SeletorIdioma />
            <AlternadorTema className="landing-theme-toggle" />
          </div>
          {!primeiroNome && <Link className="landing-button landing-button-small landing-header-cta" href="/cadastro">{t('Criar conta')}<span aria-hidden="true">↗</span></Link>}
        </div>
      </header>

      <section id="visao" className="landing-hero mx-auto grid w-full grid-cols-1 max-w-7xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 xl:grid-cols-[0.85fr_1.15fr] lg:gap-8 xl:gap-10 lg:px-12 lg:pb-28 lg:pt-24">
        <div className="landing-copy">
          <div className="landing-eyebrow"><span className="landing-eyebrow-dot" />{t('Menos dispersão, mais progresso')}</div>
          <h1 className="landing-title mt-7">{t('Tire seus projetos da cabeça.')} <span>{t('E coloque em fluxo.')}</span></h1>
          <p className="landing-lead mt-6 max-w-xl text-base leading-7 text-secondary sm:text-lg sm:leading-8">{t('Um lugar simples para organizar projetos, acompanhar tarefas e manter o foco no que vem a seguir.')}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            {primeiroNome ? (
              <Link className="landing-button landing-button-primary" href="/painel">{t('Abrir painel')}<span aria-hidden="true">↗</span></Link>
            ) : (
              <>
                <Link className="landing-button landing-button-primary" href="/cadastro">{t('Começar agora')}<span aria-hidden="true">↗</span></Link>
                <Link className="landing-button landing-button-quiet" href="/login">{t('Entrar')}</Link>
              </>
            )}
          </div>
          <div className="landing-proof mt-11 flex flex-wrap gap-x-7 gap-y-3 border-t border-default pt-6 text-sm text-secondary">
            <span><i aria-hidden="true">✓</i>{t('Projetos em um só lugar')}</span>
            <span><i aria-hidden="true">✓</i>{t('Tarefas com contexto')}</span>
          </div>
        </div>

        <div className="landing-visual relative mx-auto w-full max-w-[48rem] lg:max-w-[54rem] lg:pl-3 xl:max-w-[48rem]">
          <div className="landing-visual-glow" aria-hidden="true" />
          <div className="landing-visual-caption"><span className="landing-caption-mark" />{t('Prévia ilustrativa do espaço de trabalho')}</div>
          <PainelProjeto idioma={idioma} />
          <div className="landing-visual-metrics" aria-hidden="true">
            <div className="landing-float-card"><span className="landing-float-icon">↗</span><span>{t('No caminho certo')}</span></div>
            <div className="landing-float-card"><span className="landing-float-bars"><i /><i /><i /></span><span>{t('Progresso')} <b>25%</b></span></div>
          </div>
        </div>
      </section>

      <section className="landing-features-section" id="recursos">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="landing-section-heading max-w-2xl">
            <p className="landing-section-kicker">{t('Feito para o seu jeito de trabalhar')}</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">{t('Menos tempo procurando. Mais tempo construindo.')}</h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <article className="landing-feature-card">
              <span className="landing-feature-icon"><IconeRecurso tipo="projeto" /></span>
              <h3>{t('Projetos com contexto')}</h3>
              <p>{t('Reúna descrição, prazo e progresso em um espaço simples de acompanhar.')}</p>
              <span className="landing-feature-index">01</span>
            </article>
            <article className="landing-feature-card">
              <span className="landing-feature-icon"><IconeRecurso tipo="tarefas" /></span>
              <h3>{t('Próximas ações claras')}</h3>
              <p>{t('Organize tarefas por status e filtre a lista para encontrar o que precisa agora.')}</p>
              <span className="landing-feature-index">02</span>
            </article>
            <article className="landing-feature-card">
              <span className="landing-feature-icon"><IconeRecurso tipo="progresso" /></span>
              <h3>{t('Progresso visível')}</h3>
              <p>{t('Acompanhe conclusões e identifique tarefas vencidas sem perder o panorama.')}</p>
              <span className="landing-feature-index">03</span>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-cta-wrap mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="landing-cta-panel">
          <div><p className="landing-section-kicker">{t('Organize seu próximo passo.')}</p><h2>{t('Tire seus projetos da cabeça.')}</h2></div>
          <Link className="landing-button landing-button-primary" href={primeiroNome ? '/painel' : '/cadastro'}>{t(primeiroNome ? 'Abrir painel' : 'Começar agora')}<span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <Marca idioma={idioma} />
          <p>{t('Um espaço de trabalho mais claro para quem constrói.')}</p>
        </div>
      </footer>
    </main>
  );
}
