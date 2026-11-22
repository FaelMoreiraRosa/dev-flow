import { cookies } from 'next/headers';
import { db } from '../prisma/db';
import { NOME_COOKIE_SESSAO, lerTokenSessao, selarSenha } from './sessao';

// Devolve o usuário da sessão atual (sem a senha) ou null se não houver sessão válida.
// Páginas e rotas protegidas chamam esta função; ela é o único ponto que decide "quem é você".
export async function obterUsuarioLogado() {
  const cookieStore = await cookies();
  const token = cookieStore.get(NOME_COOKIE_SESSAO)?.value;
  if (!token) return null;

  const sessao = await lerTokenSessao(token);
  if (sessao === null) return null;

  // Consultamos o banco a cada requisição: se o usuário foi apagado, a sessão deixa de valer.
  const usuario = await db.orm.public.Usuario.select('id', 'nome', 'email', 'senha')
    .where({ id: sessao.usuarioId })
    .first();
  if (!usuario) return null;

  // Se a senha mudou depois que este token foi criado, o selo não bate e a sessão acabou.
  if (sessao.selo !== selarSenha(usuario.senha)) return null;

  // Devolvemos só os campos públicos: o hash da senha não sai daqui.
  return { id: usuario.id, nome: usuario.nome, email: usuario.email };
}

// Versão curta para as rotas de API: só o id do usuário logado, ou null.
export async function obterUsuarioIdLogado(): Promise<number | null> {
  const usuario = await obterUsuarioLogado();
  return usuario ? usuario.id : null;
}
