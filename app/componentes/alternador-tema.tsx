'use client';

import { useTema } from './provedor-tema';
import { useIdioma } from './provedor-idioma';

type AlternadorTemaProps = {
  className?: string;
};

export default function AlternadorTema({ className = '' }: AlternadorTemaProps) {
  const { tema, alternarTema } = useTema();
  const { t } = useIdioma();
  const descricaoTema = t(tema === 'dark' ? 'Tema escuro ativo' : 'Tema claro ativo');

  return (
    <button
      aria-label={t('Alternar tema claro e escuro')}
      aria-pressed={tema === 'dark'}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-default bg-surface text-secondary transition hover:bg-surface-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand ${className}`}
      onClick={alternarTema}
      title={descricaoTema}
      type="button"
    >
      <svg
        aria-hidden="true"
        className="theme-icon-sun size-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
      <svg
        aria-hidden="true"
        className="theme-icon-moon size-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z" />
      </svg>
    </button>
  );
}
