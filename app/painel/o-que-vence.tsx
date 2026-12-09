import Link from 'next/link';
import { formatarDataIdioma, interpolar, traduzir, type Idioma } from '../../src/i18n';
import { DIAS_PROXIMOS, type Agenda } from '../../src/tarefas/agenda';

// Quantas tarefas cada grupo mostra antes de resumir o resto em "+ N mais".
const LIMITE_POR_GRUPO = 5;

export type ItemAgenda = {
  id: number;
  nome: string;
  prazo: string | null;
  projetoId: number;
  projetoNome: string;
};

const grupos = [
  { chave: 'vencidas', titulo: 'Vencidas', vazio: 'Nada vencido.', destaque: 'text-danger', ponto: 'bg-danger' },
  { chave: 'hoje', titulo: 'Hoje', vazio: 'Nada para hoje.', destaque: 'text-brand', ponto: 'bg-brand' },
  { chave: 'proximos', titulo: 'Próximos {dias} dias', vazio: 'Nada nos próximos dias.', destaque: 'text-info', ponto: 'bg-info' },
] as const;

export default function OQueVence({ agenda, idioma }: { agenda: Agenda<ItemAgenda>; idioma: Idioma }) {
  const t = (texto: string) => traduzir(texto, idioma);
  const total = agenda.vencidas.length + agenda.hoje.length + agenda.proximos.length;

  return (
    <section aria-labelledby="o-que-vence-titulo" className="surface-panel mt-10 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow">{t('Agenda')}</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight" id="o-que-vence-titulo">{t('O que vence')}</h2>
        </div>
        <p className="text-sm text-muted">{t('Tarefas em aberto de todos os projetos, pelo prazo.')}</p>
      </div>

      {total === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-border-default px-4 py-6 text-center text-sm text-secondary">
          {interpolar(t('Nada vence nos próximos {dias} dias. Bom momento para planejar.'), { dias: DIAS_PROXIMOS })}
        </p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {grupos.map((grupo) => {
            const itens = agenda[grupo.chave];
            const restantes = itens.length - LIMITE_POR_GRUPO;
            const tituloId = `agenda-${grupo.chave}`;
            return (
              <section key={grupo.chave} aria-labelledby={tituloId} className="min-w-0 rounded-xl border border-border-default bg-page/40 p-3">
                <header className="flex items-center justify-between gap-2 px-1 pb-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold" id={tituloId}>
                    <span aria-hidden="true" className={`size-2 rounded-full ${grupo.ponto}`} />
                    {interpolar(t(grupo.titulo), { dias: DIAS_PROXIMOS })}
                  </h3>
                  <span className={`rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold ${itens.length ? grupo.destaque : 'text-muted'}`}>{itens.length}</span>
                </header>

                {itens.length === 0 ? (
                  <p className="px-1 py-3 text-xs text-muted">{t(grupo.vazio)}</p>
                ) : (
                  <ul className="space-y-1.5">
                    {itens.slice(0, LIMITE_POR_GRUPO).map((tarefa) => (
                      <li key={tarefa.id}>
                        <Link
                          className="block rounded-lg px-2.5 py-2 transition hover:bg-surface-muted focus-visible:bg-surface-muted"
                          href={`/projetos/${tarefa.projetoId}`}
                        >
                          <span className="block truncate text-sm font-medium">{tarefa.nome}</span>
                          <span className="mt-0.5 flex items-center justify-between gap-2 text-xs text-secondary">
                            <span className="truncate">{tarefa.projetoNome}</span>
                            {tarefa.prazo && grupo.chave !== 'hoje' && (
                              <span className={`shrink-0 font-medium ${grupo.chave === 'vencidas' ? 'text-danger' : ''}`}>
                                {formatarDataIdioma(tarefa.prazo, idioma)}
                              </span>
                            )}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {restantes > 0 && (
                  <p className="px-2.5 pt-2 text-xs font-medium text-muted">{interpolar(t('+ {n} mais'), { n: restantes })}</p>
                )}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
