'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { CODIGOS_IDIOMA, traduzir, type Idioma } from '../../src/i18n';

type ContextoIdioma = {
  idioma: Idioma;
  definirIdioma: (idioma: Idioma) => void;
  t: (texto: string) => string;
};

const IdiomaContext = createContext<ContextoIdioma | null>(null);

export default function ProvedorIdioma({ children, idiomaInicial }: { children: ReactNode; idiomaInicial: Idioma }) {
  const router = useRouter();
  const [idioma, setIdioma] = useState(idiomaInicial);

  const definirIdioma = useCallback((proximoIdioma: Idioma) => {
    document.cookie = `devflow-language=${proximoIdioma}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    document.documentElement.lang = CODIGOS_IDIOMA[proximoIdioma];
    setIdioma(proximoIdioma);
    router.refresh();
  }, [router]);

  const contexto = useMemo<ContextoIdioma>(() => ({
    idioma,
    definirIdioma,
    t: (texto) => traduzir(texto, idioma),
  }), [definirIdioma, idioma]);

  return <IdiomaContext.Provider value={contexto}>{children}</IdiomaContext.Provider>;
}

export function useIdioma() {
  const contexto = useContext(IdiomaContext);
  if (!contexto) throw new Error('useIdioma precisa ser utilizado dentro de ProvedorIdioma.');
  return contexto;
}
