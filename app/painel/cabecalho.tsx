import Link from 'next/link';
import SairBotao from './sair-botao';
import AlternadorTema from '../componentes/alternador-tema';

export default function Cabecalho({ nome }: { nome: string }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
      <Link className="text-xl font-semibold tracking-tight" href="/painel">
        devflow
      </Link>
      <div className="flex items-center gap-3 sm:gap-4">
        <AlternadorTema />
        <Link
          className="text-sm font-medium text-secondary underline-offset-4 transition hover:text-primary hover:underline"
          href="/perfil"
        >
          {nome}
        </Link>
        <SairBotao />
      </div>
    </header>
  );
}
