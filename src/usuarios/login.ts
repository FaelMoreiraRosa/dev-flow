import { loginSchema } from '../validations/usuario.ts';
import { detalhesErroSeguro } from './erro-seguro.ts';
import { ipDaRequisicao, mensagemDeEspera, type LimitadorTentativas } from './limite-tentativas.ts';

type UsuarioParaLogin = {
  id: number;
  nome: string;
  email: string;
  senha: string; // hash Argon2id; usado só aqui dentro, nunca devolvido
};

type DependenciasLogin = {
  buscarUsuarioPorEmail: (email: string) => Promise<UsuarioParaLogin | null>;
  verificarSenha: (hash: string | null, senha: string) => Promise<boolean>;
  criarCookieSessao: (usuarioId: number, hashSenha: string) => Promise<string>;
  limitador: LimitadorTentativas;
};

// Mesma mensagem para "email não existe" e "senha errada": não revela quais emails têm conta.
const respostaCredenciaisInvalidas = () =>
  Response.json({ erro: 'Email ou senha incorretos.' }, { status: 401 });

const respostaDadosInvalidos = () =>
  Response.json({ erro: 'Os dados enviados são inválidos.' }, { status: 400 });

export function criarHandlerLoginUsuario(dependencias: DependenciasLogin) {
  return async function POST(request: Request): Promise<Response> {
    let corpo: unknown;

    try {
      corpo = await request.json();
    } catch {
      return respostaDadosInvalidos();
    }

    const validacao = loginSchema.safeParse(corpo);
    if (!validacao.success) {
      return respostaDadosInvalidos();
    }

    // A contagem de falhas é por IP + email: assim, quem erra a senha dos outros não
    // bloqueia o dono da conta quando ele entra de outro lugar.
    const chave = `login|${ipDaRequisicao(request)}|${validacao.data.email}`;
    const espera = dependencias.limitador.segundosParaLiberar(chave);
    if (espera > 0) {
      return Response.json(
        { erro: mensagemDeEspera(espera) },
        { status: 429, headers: { 'Retry-After': String(espera) } },
      );
    }

    let etapa: 'consulta' | 'senha' | 'sessao' = 'consulta';

    try {
      const usuario = await dependencias.buscarUsuarioPorEmail(validacao.data.email);

      etapa = 'senha';
      // Chamamos a verificação mesmo sem usuário (hash null) para gastar o mesmo tempo.
      const senhaConfere = await dependencias.verificarSenha(
        usuario?.senha ?? null,
        validacao.data.senha,
      );

      if (!usuario || !senhaConfere) {
        dependencias.limitador.registrarFalha(chave);
        return respostaCredenciaisInvalidas();
      }

      etapa = 'sessao';
      const cookie = await dependencias.criarCookieSessao(usuario.id, usuario.senha);
      dependencias.limitador.limpar(chave); // acertou: zera a contagem de falhas

      return Response.json(
        { usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } },
        { status: 200, headers: { 'Set-Cookie': cookie } },
      );
    } catch (erro) {
      // Não registrar o erro bruto: driver e query podem incluir dados sensíveis.
      console.error(
        JSON.stringify({
          evento: 'falha_login_usuario',
          etapa,
          ...detalhesErroSeguro(erro),
        }),
      );
      return Response.json({ erro: 'Não foi possível entrar agora.' }, { status: 500 });
    }
  };
}
