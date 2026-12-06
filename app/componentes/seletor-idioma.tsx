'use client';

import { IDIOMAS, ROTULOS_IDIOMA } from '../../src/i18n';
import { useIdioma } from './provedor-idioma';

export default function SeletorIdioma() {
  const { idioma, definirIdioma, t } = useIdioma();

  return (
    <label className="relative inline-flex shrink-0 items-center">
      <span aria-hidden="true" className="pointer-events-none absolute left-2.5 text-secondary">◎</span>
      <span className="sr-only">{t('Selecionar idioma')}</span>
      <select
        aria-label={t('Selecionar idioma')}
        className="field-control min-h-10 w-[6.75rem] cursor-pointer appearance-none rounded-full py-2 pl-8 pr-2 text-xs font-semibold sm:min-h-11 sm:w-36 sm:pl-9 sm:text-sm"
        onChange={(evento) => definirIdioma(evento.target.value as (typeof IDIOMAS)[number])}
        value={idioma}
      >
        {IDIOMAS.map((opcao) => <option key={opcao} value={opcao}>{ROTULOS_IDIOMA[opcao]}</option>)}
      </select>
    </label>
  );
}
