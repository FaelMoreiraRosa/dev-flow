import { handlersTarefas } from '../../../../src/tarefas/instancia';

export async function PUT(request: Request, contexto: RouteContext<'/api/tarefas/[id]'>) {
  const { id } = await contexto.params;
  return handlersTarefas.atualizar(request, id);
}

export async function DELETE(_request: Request, contexto: RouteContext<'/api/tarefas/[id]'>) {
  const { id } = await contexto.params;
  return handlersTarefas.excluir(id);
}
