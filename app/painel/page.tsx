import Link from 'next/link';
import { redirect } from 'next/navigation';
import { repositorioProjetos } from '../../src/projetos/repositorio';
import { repositorioTarefas } from '../../src/tarefas/repositorio';
import { hoje } from '../../src/validations/hoje';
import { montarAgenda } from '../../src/tarefas/agenda';
import { obterUsuarioLogado } from '../../src/sessao/usuario-logado';
import BarraProgresso from '../componentes/barra-progresso';
import ProjetoForm from '../projetos/projeto-form';
import Cabecalho from './cabecalho';
import OQueVence from './o-que-vence';
import { formatarDataIdioma, interpolar, traduzir } from '../../src/i18n';
import { obterIdioma } from '../../src/idioma-servidor';

export default async function PainelPage() {
  const idioma = await obterIdioma();
  const t = (texto: string) => traduzir(texto, idioma);
  const usuario = await obterUsuarioLogado();
  if (!usuario) redirect('/login');

  const projetos = await repositorioProjetos.listar(usuario.id);
  const projetoIds = projetos.map((projeto) => projeto.id);
  const dataHoje = hoje();
  const [resumos, tarefasDaAgenda] = await Promise.all([
    repositorioTarefas.resumosDosProjetos(projetoIds, dataHoje),
    repositorioTarefas.listarParaAgenda(projetoIds),
  ]);
  const nomesProjetos = new Map(projetos.map((projeto) => [projeto.id, projeto.nome]));
  const agenda = montarAgenda(
    tarefasDaAgenda.map((tarefa) => ({ ...tarefa, projetoNome: nomesProjetos.get(tarefa.projetoId) ?? '' })),
    dataHoje,
  );
  const totais = Object.values(resumos).reduce(
    (total, resumo) => ({
      tarefas: total.tarefas + resumo.total,
      concluidas: total.concluidas + resumo.concluidas,
      vencidas: total.vencidas + resumo.vencidas,
    }),
    { tarefas: 0, concluidas: 0, vencidas: 0 },
  );
  const abertas = totais.tarefas - totais.concluidas;
  const progresso = totais.tarefas ? Math.round((totais.concluidas / totais.tarefas) * 100) : 0;

  return (
    <main className="min-h-screen bg-page text-primary">
      <Cabecalho nome={usuario.nome} />
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">{t('Seu espaço de trabalho')}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
              {interpolar(t('Bom trabalho, {nome}.'), { nome: usuario.nome.split(' ')[0] })}
            </h1>
            <p className="mt-2 text-sm text-secondary sm:text-base">{t('Veja o andamento e escolha o próximo passo.')}</p>
          </div>
          <details className="group relative" id="novo-projeto">
            <summary className="button-primary cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="text-lg leading-none">+</span> {t('Novo projeto')}
            </summary>
            <div className="surface-panel absolute right-0 z-10 mt-3 w-[min(92vw,28rem)] p-5 shadow-xl shadow-black/10 sm:p-6">
              <h2 className="text-lg font-semibold">{t('Criar projeto')}</h2>
              <p className="mb-5 mt-1 text-sm text-secondary">{t('Defina o espaço para organizar seu próximo trabalho.')}</p>
              <ProjetoForm />
            </div>
          </details>
        </div>

        <div className="mt-9 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <article className="surface-panel p-5 sm:p-6">
            <p className="text-sm font-medium text-secondary">{t('Projetos ativos')}</p>
            <p className="mt-4 text-3xl font-semibold tracking-tight">{projetos.length}</p>
            <p className="mt-1 text-xs text-muted">{t('No seu espaço de trabalho')}</p>
          </article>
          <article className="surface-panel p-5 sm:p-6">
            <p className="text-sm font-medium text-secondary">{t('Tarefas em aberto')}</p>
            <p className="mt-4 text-3xl font-semibold tracking-tight">{abertas}</p>
            <p className="mt-1 text-xs text-muted">{t('Próximos passos a concluir')}</p>
          </article>
          <article className="surface-panel p-5 sm:p-6">
            <p className="text-sm font-medium text-secondary">{t('Concluídas')}</p>
            <p className="mt-4 text-3xl font-semibold tracking-tight">{totais.concluidas}</p>
            <p className="mt-1 text-xs text-muted">{interpolar(t('De {total} tarefas no total'), { total: totais.tarefas })}</p>
          </article>
          <article className={`surface-panel p-5 sm:p-6 ${totais.vencidas ? 'border-danger-border' : ''}`}>
            <p className="text-sm font-medium text-secondary">{t('Tarefas vencidas')}</p>
            <p className={`mt-4 text-3xl font-semibold tracking-tight ${totais.vencidas ? 'text-danger' : ''}`}>{totais.vencidas}</p>
            <p className="mt-1 text-xs text-muted">{t('Precisam de atenção')}</p>
          </article>
        </div>

        {projetos.length > 0 && <OQueVence agenda={agenda} idioma={idioma} />}

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <section aria-labelledby="projetos-titulo">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{t('Visão geral')}</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight" id="projetos-titulo">{t('Seus projetos')}</h2>
              </div>
              <span className="text-sm text-muted">{projetos.length} {t(projetos.length === 1 ? 'projeto' : 'projetos')}</span>
            </div>

            {projetos.length === 0 ? (
              <div className="surface-panel mt-5 flex flex-col items-start p-7 sm:p-10">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-2xl text-brand" aria-hidden="true">✳</span>
                <h3 className="mt-5 text-lg font-semibold">{t('Seu próximo projeto começa aqui')}</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-secondary">{t('Crie um espaço para reunir tarefas, prazos e progresso. Você pode começar com apenas um nome.')}</p>
                <p className="mt-5 text-sm font-semibold text-brand">{t('Comece pelo botão “Novo projeto” no topo.')}</p>
              </div>
            ) : (
              <ul className="mt-5 grid gap-4 md:grid-cols-2">
                {projetos.map((projeto, indice) => (
                  <li key={projeto.id}>
                    <Link className="surface-panel group block h-full p-5 transition hover:-translate-y-0.5 hover:border-strong hover:shadow-md sm:p-6" href={`/projetos/${projeto.id}`}>
                      <div className="flex items-start justify-between gap-4">
                        <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-semibold ${indice % 2 ? 'bg-info-surface text-info' : 'bg-brand-soft text-brand'}`} aria-hidden="true">{projeto.nome.slice(0, 1).toLocaleUpperCase()}</span>
                        <span className="text-secondary transition group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true">↗</span>
                      </div>
                      <h3 className="mt-4 text-lg font-semibold tracking-tight">{projeto.nome}</h3>
                      {projeto.descricao ? <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-secondary">{projeto.descricao}</p> : <p className="mt-1 min-h-10 text-sm text-muted">{t('Sem descrição')}</p>}
                      <div className="mt-5 border-t border-default pt-4">
                        <BarraProgresso idioma={idioma} resumo={resumos[projeto.id]} />
                      </div>
                      <p className="mt-4 text-xs font-medium text-muted">{projeto.prazo ? `${t('Prazo')}: ${formatarDataIdioma(projeto.prazo, idioma)}` : t('Sem prazo definido')}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="surface-panel p-5 sm:p-6">
            <p className="eyebrow">{t('Seu ritmo')}</p>
            <h2 className="mt-1 text-lg font-semibold">{t('Progresso geral')}</h2>
            <div className="mt-6 flex items-end gap-2">
              <span className="text-4xl font-semibold tracking-tight">{progresso}%</span>
              <span className="pb-1 text-sm text-muted">{t('concluído')}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-progress-track" role="progressbar" aria-label={t('Progresso geral dos projetos')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progresso}>
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progresso}%` }} />
            </div>
            <p className="mt-3 text-xs leading-5 text-secondary">{totais.concluidas} {t('de')} {totais.tarefas} {t('tarefas concluídas em todos os projetos.')}</p>
            <div className="mt-6 border-t border-default pt-5">
              <p className="text-sm font-semibold">{t('Um passo de cada vez')}</p>
              <p className="mt-1 text-sm leading-5 text-secondary">{t('Mantenha suas tarefas atualizadas para ter uma visão clara do que vem a seguir.')}</p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
