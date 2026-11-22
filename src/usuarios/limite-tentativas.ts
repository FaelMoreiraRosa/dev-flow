// Limita tentativas de senha erradas. Guarda tudo em memória (um Map), o que é simples
// e suficiente para um servidor único. Em vários servidores, cada um teria sua própria
// contagem; nesse caso o certo seria guardar a contagem em um banco compartilhado.

export type LimitadorTentativas = {
  // Quantos segundos faltam para a chave ser liberada. 0 = pode tentar.
  segundosParaLiberar: (chave: string) => number;
  registrarFalha: (chave: string) => void;
  limpar: (chave: string) => void;
};

type Opcoes = {
  maximo?: number; // falhas permitidas dentro da janela
  janelaMs?: number; // duração da janela, contada a partir da primeira falha
  agora?: () => number; // relógio (injetável para testar sem esperar)
};

const LIMITE_DE_CHAVES = 10_000; // evita que o Map cresça sem fim

export function criarLimitadorTentativas({
  maximo = 5,
  janelaMs = 15 * 60 * 1000,
  agora = Date.now,
}: Opcoes = {}): LimitadorTentativas {
  const registros = new Map<string, { falhas: number; inicio: number }>();

  const expirou = (inicio: number) => agora() - inicio >= janelaMs;

  function removerExpirados() {
    for (const [chave, registro] of registros) {
      if (expirou(registro.inicio)) registros.delete(chave);
    }
  }

  return {
    segundosParaLiberar(chave) {
      const registro = registros.get(chave);
      if (!registro) return 0;
      if (expirou(registro.inicio)) {
        registros.delete(chave);
        return 0;
      }
      if (registro.falhas < maximo) return 0;
      return Math.ceil((registro.inicio + janelaMs - agora()) / 1000);
    },

    registrarFalha(chave) {
      const registro = registros.get(chave);
      if (registro && !expirou(registro.inicio)) {
        registro.falhas += 1;
        return;
      }
      if (registros.size >= LIMITE_DE_CHAVES) removerExpirados();
      registros.set(chave, { falhas: 1, inicio: agora() });
    },

    limpar(chave) {
      registros.delete(chave);
    },
  };
}

// IP de quem fez a requisição. Atrás de um proxy (Vercel, Nginx) o IP real vem em
// x-forwarded-for; sem proxy esse cabeçalho pode ser forjado, então ele serve como
// uma camada a mais, não como única defesa.
export function ipDaRequisicao(request: Request): string {
  const encaminhado = request.headers.get('x-forwarded-for');
  return encaminhado?.split(',')[0]?.trim() || 'desconhecido';
}

export function mensagemDeEspera(segundos: number): string {
  const minutos = Math.max(1, Math.ceil(segundos / 60));
  return `Muitas tentativas. Tente novamente em ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}.`;
}
