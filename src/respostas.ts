import { detalhesErroSeguro } from './usuarios/erro-seguro.ts';

export const respostaDadosInvalidos = (mensagem = 'Os dados enviados são inválidos.') =>
  Response.json({ erro: mensagem }, { status: 400 });

export const respostaNaoAutenticado = () =>
  Response.json({ erro: 'Você precisa entrar para continuar.' }, { status: 401 });

export const respostaNaoEncontrado = (mensagem: string) =>
  Response.json({ erro: mensagem }, { status: 404 });

// Lê o JSON do corpo. Se vier quebrado, devolve undefined (o schema do Zod recusa depois).
export async function lerCorpoJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

// Roda uma ação que só faz sentido para quem está logado.
// Centraliza três coisas que toda rota protegida precisa: exigir login (401),
// deixar a ação trabalhar com o id do usuário e tratar erros inesperados (500 sem vazar detalhes).
export async function executarComUsuario(
  evento: string,
  obterUsuarioId: () => Promise<number | null>,
  acao: (usuarioId: number) => Promise<Response>,
): Promise<Response> {
  try {
    const usuarioId = await obterUsuarioId();
    if (usuarioId === null) return respostaNaoAutenticado();
    return await acao(usuarioId);
  } catch (erro) {
    // Não registrar o erro bruto: driver e query podem incluir dados sensíveis.
    console.error(JSON.stringify({ evento, ...detalhesErroSeguro(erro) }));
    return Response.json({ erro: 'Algo deu errado. Tente novamente em instantes.' }, { status: 500 });
  }
}
