import Link from 'next/link';
import { redirect } from 'next/navigation';
import { repositorioProjetos } from '../../src/projetos/repositorio';
import { repositorioTarefas } from '../../src/tarefas/repositorio';
import { hoje } from '../../src/validations/hoje';
import { obterUsuarioLogado } from '../../src/sessao/usuario-logado';
import { formatarData } from '../../src/validations/prazo';
import BarraProgresso from '../componentes/barra-progresso';
import ProjetoForm from '../projetos/projeto-form';
import Cabecalho from './cabecalho';

export default async function PainelPage() {
  // Proteção da página: sem sessão válida, volta para o login.
  const usuario = await obterUsuarioLogado();
  if (!usuario) redirect('/login');

  // Só os projetos deste usuário (o filtro por usuário está no repositório).
  const projetos = await repositorioProjetos.listar(usuario.id);

  // Progresso de cada projeto: os ids vêm da lista acima, que já é só deste usuário.
  const resumos = await repositorioTarefas.resumosDosProjetos(
    projetos.map((projeto) => projeto.id),
    hoje(),
  );

  return (
    <main className="min-h-screen bg-[#f5f7f1] text-[#17231e]">
      <Cabecalho nome={usuario.nome} />

      <section className="mx-auto w-full max-w-5xl px-5 pb-16 pt-6 sm:px-8">
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">Seus projetos</h1>

        <details className="mt-6 rounded-2xl border border-[#e6eae2] bg-white p-5 shadow-sm">
          <summary className="cursor-pointer text-sm font-semibold">+ Novo projeto</summary>
          <div className="mt-5">
            <ProjetoForm />
          </div>
        </details>

        {projetos.length === 0 ? (
          <p className="mt-10 text-[#5a675f]">
            Você ainda não tem projetos. Crie o primeiro acima.
          </p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {projetos.map((projeto) => (
              <li key={projeto.id}>
                <Link
                  className="block h-full rounded-2xl border border-[#e6eae2] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#c9d6bd]"
                  href={`/projetos/${projeto.id}`}
                >
                  <h2 className="text-lg font-semibold tracking-tight">{projeto.nome}</h2>
                  {projeto.descricao && (
                    <p className="mt-2 line-clamp-2 text-sm text-[#5a675f]">{projeto.descricao}</p>
                  )}
                  <p className="mt-4 text-xs font-medium text-[#68756d]">
                    {projeto.prazo ? `Prazo: ${formatarData(projeto.prazo)}` : 'Sem prazo'}
                  </p>
                  <div className="mt-4">
                    <BarraProgresso resumo={resumos[projeto.id]} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
