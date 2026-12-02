import Link from 'next/link';
import {
  OPCOES_FILTRO,
  OPCOES_ORDEM,
  ROTULOS_FILTRO,
  ROTULOS_ORDEM,
  type Filtros,
} from '../../../src/tarefas/filtros';
import { traduzir } from '../../../src/i18n';
import { obterIdioma } from '../../../src/idioma-servidor';

// Formulário com method="get": ao clicar em "Aplicar", o navegador recarrega a página com
// ?status=...&ordem=... na URL. Não precisa de JavaScript, e o link filtrado pode ser compartilhado.
export default async function FiltrosTarefas({ projetoId, filtros }: { projetoId: number; filtros: Filtros }) {
  const idioma = await obterIdioma();
  const t = (texto: string) => traduzir(texto, idioma);
  const classesSelect = 'field-control min-w-40 py-2';

  return (
    <form action={`/projetos/${projetoId}`} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end" method="get">
      <div className="flex-1 sm:flex-none">
        <label className="mb-1.5 block text-xs font-semibold text-secondary" htmlFor="filtro-status">
          {t('Mostrar')}
        </label>
        <select className={classesSelect} defaultValue={filtros.status} id="filtro-status" name="status">
          {OPCOES_FILTRO.map((opcao) => (
            <option key={opcao} value={opcao}>
              {t(ROTULOS_FILTRO[opcao])}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-1 sm:flex-none">
        <label className="mb-1.5 block text-xs font-semibold text-secondary" htmlFor="filtro-ordem">
          {t('Ordenar por')}
        </label>
        <select className={classesSelect} defaultValue={filtros.ordem} id="filtro-ordem" name="ordem">
          {OPCOES_ORDEM.map((opcao) => (
            <option key={opcao} value={opcao}>
              {t(ROTULOS_ORDEM[opcao])}
            </option>
          ))}
        </select>
      </div>
      <button
        className="button-primary min-h-10 sm:px-5"
        type="submit"
      >
        {t('Aplicar')}
      </button>
      <Link className="inline-flex min-h-10 items-center justify-center px-2 text-sm font-medium text-secondary underline underline-offset-4 hover:text-primary" href={`/projetos/${projetoId}`}>
        {t('Limpar')}
      </Link>
    </form>
  );
}
