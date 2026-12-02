import type { Metadata } from "next";
import "./globals.css";
import ProvedorTema from "./componentes/provedor-tema";
import ProvedorIdioma from "./componentes/provedor-idioma";
import { CODIGOS_IDIOMA, traduzir } from "../src/i18n";
import { obterIdioma } from "../src/idioma-servidor";

export async function generateMetadata(): Promise<Metadata> {
  const idioma = await obterIdioma();
  return {
    title: traduzir('DevFlow — projetos e tarefas em fluxo', idioma),
    description: traduzir('Organize projetos, acompanhe tarefas e mantenha o foco no que vem a seguir.', idioma),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const idioma = await obterIdioma();

  return (
    <html lang={CODIGOS_IDIOMA[idioma]} className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              try {
                const temaSalvo = localStorage.getItem("devflow-theme");
                const tema = temaSalvo === "dark" ? "dark" : "light";
                document.documentElement.dataset.theme = tema;
                document.documentElement.style.colorScheme = tema;
              } catch {
                document.documentElement.dataset.theme = "light";
                document.documentElement.style.colorScheme = "light";
              }
            })();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ProvedorIdioma idiomaInicial={idioma}>
          <ProvedorTema>{children}</ProvedorTema>
        </ProvedorIdioma>
      </body>
    </html>
  );
}
