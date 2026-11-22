import { db } from '../../../src/prisma/db';
import { criarCookieSessao } from '../../../src/sessao/sessao';
import { criarLimitadorTentativas } from '../../../src/usuarios/limite-tentativas';
import { criarHandlerLoginUsuario } from '../../../src/usuarios/login';
import { verificarSenha } from '../../../src/usuarios/senha';

// Um único limitador para o servidor inteiro (fica em memória enquanto o servidor roda).
const limitador = criarLimitadorTentativas();

export const POST = criarHandlerLoginUsuario({
  buscarUsuarioPorEmail: (email) =>
    db.orm.public.Usuario.select('id', 'nome', 'email', 'senha').where({ email }).first(),
  verificarSenha,
  criarCookieSessao,
  limitador,
});
