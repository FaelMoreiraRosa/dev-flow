import { handlersPerfil } from '../../../../src/usuarios/perfil-instancia';

export const PUT = (request: Request) => handlersPerfil.trocarSenha(request);
