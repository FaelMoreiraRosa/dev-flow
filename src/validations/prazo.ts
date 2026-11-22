import { z } from 'zod';

// Confere se "2026-02-31" existe de verdade (o regex sozinho aceitaria).
function dataExiste(texto: string): boolean {
  const data = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === texto;
}

// Prazo é opcional: vazio, ausente ou null viram null. Preenchido, precisa ser AAAA-MM-DD.
export const prazoSchema = z.preprocess(
  (valor) => (valor === '' || valor === undefined ? null : valor),
  z
    .string('Informe uma data válida.')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe uma data válida.')
    .refine(dataExiste, 'Essa data não existe.')
    .nullable(),
);

// "2026-12-31" -> "31/12/2026"
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

// Como as datas têm sempre o formato AAAA-MM-DD, comparar os textos
// equivale a comparar as datas ("2026-05-01" < "2026-12-31").

// Regra: o prazo de uma tarefa não pode passar do prazo do projeto,
// e projeto sem prazo não aceita tarefa com prazo. Devolve a mensagem de erro ou null.
export function mensagemPrazoTarefa(prazoProjeto: string | null, prazoTarefa: string | null): string | null {
  if (prazoTarefa === null) return null;
  if (prazoProjeto === null) {
    return 'Este projeto não tem prazo, então a tarefa também não pode ter prazo.';
  }
  if (prazoTarefa > prazoProjeto) {
    return `O prazo da tarefa não pode ser depois do prazo do projeto (${formatarData(prazoProjeto)}).`;
  }
  return null;
}

// Regra inversa, ao editar o projeto: o novo prazo não pode deixar tarefas fora da regra.
export function mensagemPrazoProjeto(novoPrazo: string | null, prazosDasTarefas: (string | null)[]): string | null {
  const prazos = prazosDasTarefas.filter((prazo): prazo is string => prazo !== null);
  if (prazos.length === 0) return null;

  if (novoPrazo === null) {
    return 'Há tarefas com prazo. Ajuste ou remova os prazos delas antes de tirar o prazo do projeto.';
  }
  if (prazos.some((prazo) => prazo > novoPrazo)) {
    return `Há tarefas com prazo depois de ${formatarData(novoPrazo)}. Ajuste os prazos delas antes de antecipar o projeto.`;
  }
  return null;
}
