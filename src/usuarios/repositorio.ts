import { db } from '../prisma/db';

const usuarios = db.orm.public.Usuario;

export const repositorioUsuarios = {
  async buscarUsuario(usuarioId: number) {
    return usuarios.select('id', 'nome', 'email', 'senha').where({ id: usuarioId }).first();
  },

  async atualizarNome(usuarioId: number, nome: string) {
    const linha = await usuarios.where({ id: usuarioId }).update({ nome });
    // Devolvemos só os campos públicos (o hash da senha fica de fora).
    return linha ? { id: linha.id, nome: linha.nome, email: linha.email } : null;
  },

  async atualizarSenha(usuarioId: number, novoHash: string): Promise<boolean> {
    const linha = await usuarios.where({ id: usuarioId }).update({ senha: novoHash });
    return linha !== null;
  },
};
