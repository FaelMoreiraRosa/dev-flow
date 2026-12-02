import Link from 'next/link';
import SairBotao from './sair-botao';
import AlternadorTema from '../componentes/alternador-tema';
import SeletorIdioma from '../componentes/seletor-idioma';
import { interpolar, traduzir } from '../../src/i18n';
import { obterIdioma } from '../../src/idioma-servidor';

function Marca({ t }: { t: (texto: string) => string }) {
  return (
    <Link aria-label={t('DevFlow, painel')} className="inline-flex items-center gap-3 font-semibold tracking-tight text-primary" href="/painel">
      <span className="grid size-9 grid-cols-2 gap-1 rounded-xl bg-brand-mark p-2.5" aria-hidden="true">
        <span className="rounded-sm bg-brand-ink" />
        <span className="rounded-sm bg-brand-ink/45" />
        <span className="rounded-sm bg-brand-ink/45" />
        <span className="rounded-sm bg-brand-ink" />
      </span>
      <span className="text-lg">devflow</span>
    </Link>
  );
}

export default async function Cabecalho({ nome }: { nome: string }) {
  const idioma = await obterIdioma();
  const t = (texto: string) => traduzir(texto, idioma);
  return (
    <header className="border-b border-default bg-surface/85">
      <div className="mx-auto flex min-h-[4.5rem] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-8">
          <Marca t={t} />
          <nav aria-label={t('Navegação principal')} className="hidden items-center gap-1 sm:flex">
            <Link className="rounded-lg bg-brand-soft px-3 py-2 text-sm font-semibold text-brand" href="/painel">{t('Projetos')}</Link>
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <SeletorIdioma />
          <AlternadorTema />
          <Link aria-label={interpolar(t('Perfil de {nome}'), { nome })} className="flex size-10 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand transition hover:ring-2 hover:ring-brand/30 sm:size-auto sm:gap-2 sm:px-3" href="/perfil">
            <span aria-hidden="true" className="sm:hidden">{nome.trim().slice(0, 1).toLocaleUpperCase()}</span>
            <span className="hidden max-w-40 truncate text-sm font-medium text-primary sm:inline">{nome}</span>
          </Link>
          <SairBotao />
        </div>
      </div>
    </header>
  );
}
