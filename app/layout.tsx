import type { Metadata } from "next";
import "./globals.css";
import ProvedorTema from "./componentes/provedor-tema";

export const metadata: Metadata = {
  title: "DevFlow — projetos e tarefas em fluxo",
  description: "Organize projetos, acompanhe tarefas e mantenha o foco no que vem a seguir.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased" suppressHydrationWarning>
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
        <ProvedorTema>{children}</ProvedorTema>
      </body>
    </html>
  );
}
