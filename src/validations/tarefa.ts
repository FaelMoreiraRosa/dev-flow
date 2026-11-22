import { z } from 'zod';
import { prazoSchema } from './prazo.ts';

export const STATUS_TAREFA = ['pendente', 'em_andamento', 'concluida', 'atrasada'] as const;
export type StatusTarefa = (typeof STATUS_TAREFA)[number];

// Texto mostrado na tela para cada status.
export const ROTULOS_STATUS: Record<StatusTarefa, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
  atrasada: 'Atrasada',
};

export const tarefaSchema = z.object({
  nome: z
    .string('Informe o nome da tarefa.')
    .trim()
    .min(1, 'Informe o nome da tarefa.')
    .max(100, 'O nome pode ter no máximo 100 caracteres.'),
  descricao: z.string().trim().max(1000, 'A descrição pode ter no máximo 1000 caracteres.').default(''),
  prazo: prazoSchema,
  status: z.enum(STATUS_TAREFA, 'Escolha um status válido.').default('pendente'),
});

export type TarefaInput = z.infer<typeof tarefaSchema>;
