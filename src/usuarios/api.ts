export type DadosCadastroUsuario = {
  nome: string;
  email: string;
  senha: string;
};

export type ResultadoCadastroUsuario =
  | { tipo: 'sucesso' }
  | { tipo: 'validacao' }
  | { tipo: 'duplicado'; mensagem: string }
  | { tipo: 'servidor' }
  | { tipo: 'rede' };

type RespostaErro = { erro?: unknown } | null;

export async function enviarCadastroUsuario(
  dados: DadosCadastroUsuario,
  requisitar: typeof fetch = fetch,
): Promise<ResultadoCadastroUsuario> {
  let resposta: Response;

  try {
    resposta = await requisitar('/api/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
  } catch {
    return { tipo: 'rede' };
  }

  if (resposta.status === 201) {
    return { tipo: 'sucesso' };
  }

  if (resposta.status === 400) {
    return { tipo: 'validacao' };
  }

  if (resposta.status === 409) {
    const corpo = (await resposta.json().catch(() => null)) as RespostaErro;
    return {
      tipo: 'duplicado',
      mensagem:
        typeof corpo?.erro === 'string'
          ? corpo.erro
          : 'Este email já possui cadastro. Tente outro endereço.',
    };
  }

  return { tipo: 'servidor' };
}

export type DadosLoginUsuario = {
  email: string;
  senha: string;
};

export type ResultadoLoginUsuario =
  | { tipo: 'sucesso' }
  | { tipo: 'validacao' }
  | { tipo: 'credenciais' }
  | { tipo: 'bloqueado'; mensagem: string }
  | { tipo: 'servidor' }
  | { tipo: 'rede' };

export async function enviarLoginUsuario(
  dados: DadosLoginUsuario,
  requisitar: typeof fetch = fetch,
): Promise<ResultadoLoginUsuario> {
  let resposta: Response;

  try {
    resposta = await requisitar('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
  } catch {
    return { tipo: 'rede' };
  }

  if (resposta.status === 200) return { tipo: 'sucesso' };
  if (resposta.status === 400) return { tipo: 'validacao' };
  if (resposta.status === 401) return { tipo: 'credenciais' };
  if (resposta.status === 429) {
    // O servidor diz quanto tempo falta; usamos a mensagem dele (é texto nosso, sem dados sensíveis).
    const conteudo = (await resposta.json().catch(() => null)) as { erro?: unknown } | null;
    const mensagem =
      typeof conteudo?.erro === 'string' ? conteudo.erro : 'Muitas tentativas. Tente novamente mais tarde.';
    return { tipo: 'bloqueado', mensagem };
  }

  return { tipo: 'servidor' };
}
