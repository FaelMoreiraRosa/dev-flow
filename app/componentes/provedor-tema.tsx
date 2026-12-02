"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

type Tema = "light" | "dark";

type ContextoTema = {
  tema: Tema;
  alternarTema: () => void;
};

const TemaContext = createContext<ContextoTema | null>(null);

function temaAplicado(): Tema {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function assinarMudancasTema(notificar: () => void) {
  const observador = new MutationObserver(notificar);

  observador.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return () => observador.disconnect();
}

function aplicarTema(tema: Tema) {
  document.documentElement.dataset.theme = tema;
  document.documentElement.style.colorScheme = tema;

  try {
    window.localStorage.setItem("devflow-theme", tema);
  } catch {
    // A aplicação continua funcionando mesmo se o navegador bloquear o armazenamento.
  }
}

export default function ProvedorTema({ children }: { children: ReactNode }) {
  // O snapshot do servidor mantém a hidratação consistente. Depois da hidratação,
  // o React lê o tema que o script do <head> já aplicou antes da primeira pintura.
  const tema = useSyncExternalStore<Tema>(
    assinarMudancasTema,
    temaAplicado,
    (): Tema => "light",
  );

  const alternarTema = useCallback(() => {
    aplicarTema(tema === "dark" ? "light" : "dark");
  }, [tema]);

  return (
    <TemaContext.Provider value={{ tema, alternarTema }}>
      {children}
    </TemaContext.Provider>
  );
}

export function useTema() {
  const contexto = useContext(TemaContext);

  if (!contexto) {
    throw new Error("useTema precisa ser utilizado dentro de ProvedorTema.");
  }

  return contexto;
}
