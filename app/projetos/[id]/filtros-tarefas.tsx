import Link from 'next/link';
import {
  OPCOES_FILTRO,
  OPCOES_ORDEM,
  ROTULOS_FILTRO,
  ROTULOS_ORDEM,
  type Filtros,
} from '../../../src/tarefas/filtros';

// Formulário com method="get": ao clicar em "Aplicar", o navegador recarrega a página com
// ?status=...&ordem=... na URL. Não precisa de JavaScript, e o link filtrado pode ser compartilhado.
export default function FiltrosTarefas({ projetoId, filtros }: { projetoId: number; filtros: Filtros }) {
  const classesSelect = 'rounded-lg border border-[#dfe5dc] bg-white px-3 py-2 text-sm';

  return (
    <form action={`/projetos/${projetoId}`} className="mt-6 flex flex-wrap items-end gap-3" method="get">
      <div>
        <label className="mb-1 block text-xs font-semibold text-[#53615a]" htmlFor="filtro-status">
          Mostrar
        </label>
        <select className={classesSelect} defaultValue={filtros.status} id="filtro-status" name="status">
          {OPCOES_FILTRO.map((opcao) => (
            <option key={opcao} value={opcao}>
              {ROTULOS_FILTRO[opcao]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-[#53615a]" htmlFor="filtro-ordem">
          Ordenar por
        </label>
        <select className={classesSelect} defaultValue={filtros.ordem} id="filtro-ordem" name="ordem">
          {OPCOES_ORDEM.map((opcao) => (
            <option key={opcao} value={opcao}>
              {ROTULOS_ORDEM[opcao]}
            </option>
          ))}
        </select>
      </div>
      <button
        className="rounded-lg bg-[#17231e] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2c4035]"
        type="submit"
      >
        Aplicar
      </button>
      <Link className="py-2 text-sm font-medium text-[#68756d] underline underline-offset-4" href={`/projetos/${projetoId}`}>
        Limpar
      </Link>
    </form>
  );
}
