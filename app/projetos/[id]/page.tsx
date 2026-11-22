import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { repositorioProjetos } from '../../../src/projetos/repositorio';
import { obterUsuarioLogado } from '../../../src/sessao/usuario-logado';
import { filtrarEOrdenar, lerFiltros } from '../../../src/tarefas/filtros';
import { repositorioTarefas } from '../../../src/tarefas/repositorio';
import { estaVencida } from '../../../src/tarefas/resumo';
import { hoje } from '../../../src/validations/hoje';
import { converterId } from '../../../src/validations/id';
import { formatarData } from '../../../src/validations/prazo';
import BarraProgresso from '../../componentes/barra-progresso';
import Cabecalho from '../../painel/cabecalho';
import FiltrosTarefas from './filtros-tarefas';
import ProjetoAcoes from './projeto-acoes';
import TarefaForm from './tarefa-form';
import TarefaItem from './tarefa-item';

// No Next 16, "params" é uma Promise: precisamos do await para ler o id da URL.
// "searchParams" também é uma Promise no Next 16: guarda o que vem depois do ? na URL.
export default async function ProjetoPage({ params, searchParams }: PageProps<'/projetos/[id]'>) {
  const usuario = await obterUsuarioLogado();
  if (!usuario) redirect('/login');

  const { id } = await params;
  const projetoId = converterId(id);
  if (projetoId === null) notFound();

  // Busca já filtrada pelo usuário: projeto de outra pessoa cai em "não encontrado".
  const projeto = await repositorioProjetos.buscar(usuario.id, projetoId);
  if (!projeto) notFound();

  const todasAsTarefas = await repositorioTarefas.listar(projeto.id);

  // Filtro e ordem vêm da URL; lerFiltros só aceita valores da nossa lista.
  const dataDeHoje = hoje();
  const filtros = lerFiltros(await searchParams);
  const tarefas = filtrarEOrdenar(todasAsTarefas, filtros, dataDeHoje);
  const resumo = (await repositorioTarefas.resumosDosProjetos([projeto.id], dataDeHoje))[projeto.id];

  return (
    <main className="min-h-screen bg-[#f5f7f1] text-[#17231e]">
      <Cabecalho nome={usuario.nome} />

      <section className="mx-auto w-full max-w-5xl px-5 pb-16 pt-2 sm:px-8">
        <Link className="text-sm font-medium text-[#68756d] hover:text-[#17231e]" href="/painel">
          ← Todos os projetos
        </Link>

        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">{projeto.nome}</h1>
        {projeto.descricao && <p className="mt-2 max-w-2xl text-[#5a675f]">{projeto.descricao}</p>}
        <p className="mt-3 text-sm font-medium text-[#68756d]">
          {projeto.prazo ? `Prazo: ${formatarData(projeto.prazo)}` : 'Sem prazo'}
        </p>

        <div className="mt-6 max-w-md rounded-2xl border border-[#e6eae2] bg-white p-5 shadow-sm">
          <BarraProgresso resumo={resumo} />
        </div>

        <ProjetoAcoes projeto={projeto} />

        <h2 className="mt-12 text-xl font-semibold tracking-tight">Tarefas</h2>

        <details className="mt-4 rounded-2xl border border-[#e6eae2] bg-white p-5 shadow-sm">
          <summary className="cursor-pointer text-sm font-semibold">+ Nova tarefa</summary>
          <div className="mt-5">
            <TarefaForm prazoProjeto={projeto.prazo} projetoId={projeto.id} />
          </div>
        </details>

        {todasAsTarefas.length > 0 && <FiltrosTarefas filtros={filtros} projetoId={projeto.id} />}

        {todasAsTarefas.length === 0 ? (
          <p className="mt-8 text-[#5a675f]">Este projeto ainda não tem tarefas.</p>
        ) : tarefas.length === 0 ? (
          <p className="mt-8 text-[#5a675f]">Nenhuma tarefa corresponde a esse filtro.</p>
        ) : (
          <>
            <p className="mt-6 text-sm text-[#68756d]">
              Mostrando {tarefas.length} de {todasAsTarefas.length}{' '}
              {todasAsTarefas.length === 1 ? 'tarefa' : 'tarefas'}
            </p>
            <ul className="mt-3 space-y-4">
              {tarefas.map((tarefa) => (
                <TarefaItem
                  key={tarefa.id}
                  prazoProjeto={projeto.prazo}
                  tarefa={tarefa}
                  vencida={estaVencida(tarefa, dataDeHoje)}
                />
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
