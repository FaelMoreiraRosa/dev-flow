import Link from 'next/link';

type MarcaDevFlowProps = {
  href: '/' | '/painel';
  label: string;
  compacta?: boolean;
  invertida?: boolean;
  className?: string;
};

export default function MarcaDevFlow({
  href,
  label,
  compacta = false,
  invertida = false,
  className = '',
}: MarcaDevFlowProps) {
  const tamanhoSimbolo = compacta
    ? 'size-9 rounded-xl p-2'
    : 'size-10 rounded-2xl p-2.5';
  const tamanhoNome = compacta ? 'text-lg' : 'text-xl';
  const corNome = invertida ? 'text-white' : 'text-primary';
  const corDestaque = invertida ? 'text-brand-bright' : 'text-brand';

  return (
    <Link
      aria-label={label}
      className={`inline-flex w-fit items-center gap-3 font-semibold tracking-tight ${className}`}
      href={href}
    >
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center bg-brand-mark text-brand-ink ${tamanhoSimbolo}`}
      >
        <svg className="size-full" fill="none" viewBox="0 0 32 32">
          <path
            d="M8 6.5h6.5a9.5 9.5 0 1 1 0 19H8v-19Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
          />
          <path
            d="M10 16h10m-4-4 4 4-4 4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
          />
        </svg>
      </span>
      <span className={`${tamanhoNome} ${corNome}`}>
        dev<span className={corDestaque}>flow</span>
      </span>
    </Link>
  );
}
