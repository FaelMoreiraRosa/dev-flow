import { handlersTarefas } from '../../../../../src/tarefas/instancia';

export async function GET(_request: Request, contexto: RouteContext<'/api/projetos/[id]/tarefas'>) {
  const { id } = await contexto.params;
  return handlersTarefas.listarDoProjeto(id);
}

export async function POST(request: Request, contexto: RouteContext<'/api/projetos/[id]/tarefas'>) {
  const { id } = await contexto.params;
  return handlersTarefas.criar(request, id);
}
