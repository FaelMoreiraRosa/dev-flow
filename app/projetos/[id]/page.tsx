import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { repositorioProjetos } from '../../../src/projetos/repositorio';
import { obterUsuarioLogado } from '../../../src/sessao/usuario-logado';
import { filtrarEOrdenar, lerFiltros } from '../../../src/tarefas/filtros';
import { repositorioTarefas } from '../../../src/tarefas/repositorio';
import { hoje } from '../../../src/validations/hoje';
import { converterId } from '../../../src/validations/id';
import { ROTULOS_STATUS, STATUS_TAREFA, type StatusTarefa } from '../../../src/validations/tarefa';
import Cabecalho from '../../painel/cabecalho';
import FiltrosTarefas from './filtros-tarefas';
import ProjetoAcoes from './projeto-acoes';
import TarefaForm from './tarefa-form';
import VisualizacaoTarefas from './visualizacao-tarefas';
import { formatarDataIdioma, interpolar, traduzir } from '../../../src/i18n';
import { obterIdioma } from '../../../src/idioma-servidor';

export default async function ProjetoPage({ params, searchParams }: PageProps<'/projetos/[id]'>) {
  const idioma = await obterIdioma();
  const t = (texto: string) => traduzir(texto, idioma);
  const usuario = await obterUsuarioLogado();
  if (!usuario) redirect('/login');

  const { id } = await params;
  const projetoId = converterId(id);
  if (projetoId === null) notFound();
  const projeto = await repositorioProjetos.buscar(usuario.id, projetoId);
  if (!projeto) notFound();

  const todasAsTarefas = await repositorioTarefas.listar(projeto.id);
  const dataDeHoje = hoje();
  const filtros = lerFiltros(await searchParams);
  const tarefas = filtrarEOrdenar(todasAsTarefas, filtros, dataDeHoje);
  const resumo = (await repositorioTarefas.resumosDosProjetos([projeto.id], dataDeHoje))[projeto.id];
  const contagemPorStatus = todasAsTarefas.reduce<Record<StatusTarefa, number>>(
    (contagem, tarefa) => ({ ...contagem, [tarefa.status]: contagem[tarefa.status] + 1 }),
    { pendente: 0, em_andamento: 0, concluida: 0, atrasada: 0 },
  );

  return (
    <main className="min-h-screen bg-page text-primary">
      <Cabecalho nome={usuario.nome} />
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 pt-7 sm:px-8 lg:px-12 lg:pt-10">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-primary" href="/painel">
          <span aria-hidden="true">←</span> {t('Todos os projetos')}
        </Link>

        <div className="mt-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="max-w-3xl">
            <p className="eyebrow">{t('Espaço do projeto')}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">{projeto.nome}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-secondary sm:text-base">
              {projeto.descricao || t('Organize as entregas e acompanhe o progresso deste projeto.')}
            </p>
            <p className="mt-3 text-sm font-medium text-muted">{projeto.prazo ? `${t('Prazo')}: ${formatarDataIdioma(projeto.prazo, idioma)}` : t('Sem prazo definido')}</p>
          </div>
          <ProjetoAcoes projeto={projeto} />
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={t('Resumo das tarefas por status')}>
          {STATUS_TAREFA.map((status) => (
            <article className={`surface-panel p-4 sm:p-5 ${status === 'atrasada' && contagemPorStatus[status] ? 'border-danger-border' : ''}`} key={status}>
              <p className="text-sm font-medium text-secondary">{t(ROTULOS_STATUS[status])}</p>
              <p className={`mt-3 text-2xl font-semibold ${status === 'atrasada' && contagemPorStatus[status] ? 'text-danger' : ''}`}>{contagemPorStatus[status]}</p>
            </article>
          ))}
        </div>
        {resumo.vencidas > 0 && <p className="mt-3 text-sm font-medium text-danger">{interpolar(t(resumo.vencidas === 1 ? 'Atenção: {n} tarefa está vencida pelo prazo.' : 'Atenção: {n} tarefas estão vencidas pelo prazo.'), { n: resumo.vencidas })}</p>}

        <section aria-labelledby="tarefas-titulo" className="mt-11">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">{t('Execução')}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight" id="tarefas-titulo">{t('Tarefas')}</h2>
              <p className="mt-1 text-sm text-secondary">{t('Transforme o plano em próximos passos claros.')}</p>
            </div>
            <details className="group relative">
              <summary className="button-primary cursor-pointer list-none [&::-webkit-details-marker]:hidden"><span aria-hidden="true">+</span> {t('Nova tarefa')}</summary>
              <div className="surface-panel absolute right-0 z-10 mt-3 w-[min(92vw,30rem)] p-5 shadow-xl shadow-black/10 sm:p-6">
                <h3 className="mb-5 text-lg font-semibold">{t('Adicionar tarefa')}</h3>
                <TarefaForm prazoProjeto={projeto.prazo} projetoId={projeto.id} />
              </div>
            </details>
          </div>

          {todasAsTarefas.length > 0 && (
            <div className="task-filter-shell mt-6 rounded-2xl border border-default bg-surface px-4 py-3 sm:px-5">
              <FiltrosTarefas filtros={filtros} projetoId={projeto.id} />
            </div>
          )}

          {todasAsTarefas.length === 0 ? (
            <div className="surface-panel mt-5 p-7 sm:p-10">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-xl text-brand" aria-hidden="true">✓</span>
              <h3 className="mt-4 text-lg font-semibold">{t('Tudo começa com uma tarefa')}</h3>
              <p className="mt-1 max-w-lg text-sm leading-6 text-secondary">{t('Registre a primeira atividade e acompanhe cada etapa até a conclusão.')}</p>
            </div>
          ) : tarefas.length === 0 ? (
            <div className="surface-panel mt-5 p-7 text-sm text-secondary">{t('Nenhuma tarefa corresponde a esse filtro. Ajuste os filtros para ver mais resultados.')}</div>
          ) : (
            <>
              <p className="mt-5 text-xs font-medium text-muted">{interpolar(t(tarefas.length === 1 ? 'Mostrando {n} de {total} tarefa' : 'Mostrando {n} de {total} tarefas'), { n: tarefas.length, total: todasAsTarefas.length })}</p>
              <VisualizacaoTarefas hoje={dataDeHoje} prazoProjeto={projeto.prazo} tarefas={tarefas} />
            </>
          )}
        </section>
      </section>
    </main>
  );
}
