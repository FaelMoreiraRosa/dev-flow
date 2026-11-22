// Usado pelos componentes do navegador para falar com a nossa API.
// Sempre devolve um resultado (nunca lança erro), já com a mensagem pronta para mostrar na tela.

export type ResultadoApi<T> =
  | { ok: true; dados: T }
  | { ok: false; status: number; mensagem: string };

export async function chamarApi<T = unknown>(
  url: string,
  metodo: 'POST' | 'PUT' | 'DELETE',
  corpo?: unknown,
  requisitar: typeof fetch = fetch,
): Promise<ResultadoApi<T>> {
  let resposta: Response;

  try {
    resposta = await requisitar(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      mensagem: 'Não foi possível conectar ao DevFlow. Verifique sua conexão e tente novamente.',
    };
  }

  if (resposta.ok) {
    if (resposta.status === 204) return { ok: true, dados: undefined as T };
    return { ok: true, dados: (await resposta.json()) as T };
  }

  const resposta4xx = resposta.status >= 400 && resposta.status < 500;
  const conteudo = (await resposta.json().catch(() => null)) as { erro?: unknown } | null;

  return {
    ok: false,
    status: resposta.status,
    // Só mostramos a mensagem do servidor em erros do usuário (4xx); em 5xx ela é genérica.
    mensagem:
      resposta4xx && typeof conteudo?.erro === 'string'
        ? conteudo.erro
        : 'Algo deu errado. Tente novamente em instantes.',
  };
}
