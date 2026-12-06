import Link from 'next/link';
import SairBotao from './sair-botao';
import AlternadorTema from '../componentes/alternador-tema';
import SeletorIdioma from '../componentes/seletor-idioma';
import MarcaDevFlow from '../componentes/marca-devflow';
import { interpolar, traduzir } from '../../src/i18n';
import { obterIdioma } from '../../src/idioma-servidor';

export default async function Cabecalho({ nome }: { nome: string }) {
  const idioma = await obterIdioma();
  const t = (texto: string) => traduzir(texto, idioma);
  return (
    <header className="app-internal-header border-b bg-surface/85">
      <div className="app-internal-header-content mx-auto flex min-h-[4.5rem] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-8">
          <MarcaDevFlow href="/" label={t('DevFlow, página inicial')} compacta />
          <nav aria-label={t('Navegação principal')} className="hidden items-center gap-1 sm:flex">
            <Link className="rounded-lg px-3 py-2 text-sm font-medium text-secondary transition hover:bg-surface-muted hover:text-primary" href="/">{t('Página inicial')}</Link>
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
