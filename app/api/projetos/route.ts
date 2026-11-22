import { handlersProjetos } from '../../../src/projetos/instancia';

export const GET = () => handlersProjetos.listar();
export const POST = (request: Request) => handlersProjetos.criar(request);
