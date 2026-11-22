import {
  executarComUsuario,
  lerCorpoJson,
  respostaDadosInvalidos,
  respostaNaoAutenticado,
} from '../respostas.ts';
import { perfilSchema, trocarSenhaSchema } from '../validations/usuario.ts';
import { mensagemDeEspera, type LimitadorTentativas } from './limite-tentativas.ts';

type UsuarioPublico = { id: number; nome: string; email: string };

type DependenciasPerfil = {
  obterUsuarioId: () => Promise<number | null>;
  buscarUsuario: (usuarioId: number) => Promise<(UsuarioPublico & { senha: string }) | null>;
  atualizarNome: (usuarioId: number, nome: string) => Promise<UsuarioPublico | null>;
  atualizarSenha: (usuarioId: number, novoHash: string) => Promise<boolean>;
  verificarSenha: (hash: string | null, senha: string) => Promise<boolean>;
  hashSenha: (senha: string) => Promise<string>;
  criarCookieSessao: (usuarioId: number, hashSenha: string) => Promise<string>;
  limitador: LimitadorTentativas;
};

export function criarHandlersPerfil(dependencias: DependenciasPerfil) {
  const { obterUsuarioId } = dependencias;

  function atualizarNome(request: Request) {
    return executarComUsuario('falha_atualizar_perfil', obterUsuarioId, async (usuarioId) => {
      const validacao = perfilSchema.safeParse(await lerCorpoJson(request));
      if (!validacao.success) return respostaDadosInvalidos(validacao.error.issues[0]?.message);

      const usuario = await dependencias.atualizarNome(usuarioId, validacao.data.nome);
      return usuario ? Response.json({ usuario }) : respostaNaoAutenticado();
    });
  }

  function trocarSenha(request: Request) {
    return executarComUsuario('falha_trocar_senha', obterUsuarioId, async (usuarioId) => {
      const validacao = trocarSenhaSchema.safeParse(await lerCorpoJson(request));
      if (!validacao.success) return respostaDadosInvalidos(validacao.error.issues[0]?.message);
      const { senhaAtual, novaSenha } = validacao.data;

      // Quem roubou uma sessão poderia tentar adivinhar a senha atual por aqui.
      // Por isso este endpoint também limita as tentativas erradas.
      const chave = `senha|${usuarioId}`;
      const espera = dependencias.limitador.segundosParaLiberar(chave);
      if (espera > 0) {
        return Response.json(
          { erro: mensagemDeEspera(espera) },
          { status: 429, headers: { 'Retry-After': String(espera) } },
        );
      }

      const usuario = await dependencias.buscarUsuario(usuarioId);
      if (!usuario) return respostaNaoAutenticado();

      // Responde 400 (e não 401) para a tela mostrar a mensagem sem mandar o usuário ao login.
      if (!(await dependencias.verificarSenha(usuario.senha, senhaAtual))) {
        dependencias.limitador.registrarFalha(chave);
        return respostaDadosInvalidos('Senha atual incorreta.');
      }

      if (novaSenha === senhaAtual) {
        return respostaDadosInvalidos('A nova senha deve ser diferente da atual.');
      }

      const novoHash = await dependencias.hashSenha(novaSenha);
      await dependencias.atualizarSenha(usuarioId, novoHash);
      dependencias.limitador.limpar(chave);

      // O hash mudou, então todas as sessões antigas deixam de valer (veja o "selo" em sessao.ts).
      // Criamos um cookie novo para ESTA sessão continuar logada.
      const cookie = await dependencias.criarCookieSessao(usuarioId, novoHash);
      return Response.json({ ok: true }, { headers: { 'Set-Cookie': cookie } });
    });
  }

  return { atualizarNome, trocarSenha };
}
