import { handlersProjetos } from '../../../../src/projetos/instancia';

// No Next 16, "params" é uma Promise: precisamos do await para ler o id da URL.
export async function GET(_request: Request, contexto: RouteContext<'/api/projetos/[id]'>) {
  const { id } = await contexto.params;
  return handlersProjetos.buscar(id);
}

export async function PUT(request: Request, contexto: RouteContext<'/api/projetos/[id]'>) {
  const { id } = await contexto.params;
  return handlersProjetos.atualizar(request, id);
}

export async function DELETE(_request: Request, contexto: RouteContext<'/api/projetos/[id]'>) {
  const { id } = await contexto.params;
  return handlersProjetos.excluir(id);
}
