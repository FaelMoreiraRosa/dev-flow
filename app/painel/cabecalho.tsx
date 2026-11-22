import Link from 'next/link';
import SairBotao from './sair-botao';

export default function Cabecalho({ nome }: { nome: string }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
      <Link className="text-xl font-semibold tracking-tight" href="/painel">
        devflow
      </Link>
      <div className="flex items-center gap-4">
        <Link
          className="text-sm font-medium text-[#53615a] underline-offset-4 transition hover:text-[#17231e] hover:underline"
          href="/perfil"
        >
          {nome}
        </Link>
        <SairBotao />
      </div>
    </header>
  );
}
