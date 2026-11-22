import { z } from 'zod';
import { prazoSchema } from './prazo.ts';

export const projetoSchema = z.object({
  nome: z
    .string('Informe o nome do projeto.')
    .trim()
    .min(1, 'Informe o nome do projeto.')
    .max(100, 'O nome pode ter no máximo 100 caracteres.'),
  descricao: z.string().trim().max(1000, 'A descrição pode ter no máximo 1000 caracteres.').default(''),
  prazo: prazoSchema,
});

export type ProjetoInput = z.infer<typeof projetoSchema>;
