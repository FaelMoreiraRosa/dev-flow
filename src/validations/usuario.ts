
import { z } from 'zod';

export const criarUsuarioSchema = z.object({
  nome: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  senha: z.string().min(8).max(128),
});

export type CriarUsuarioInput = z.infer<typeof criarUsuarioSchema>;

// No login só exigimos que a senha exista: quem decide se ela está certa é o hash.
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  senha: z.string().min(1).max(128),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Editar perfil: por enquanto só o nome (o email é a identidade da conta e não muda).
export const perfilSchema = z.object({
  nome: z
    .string('Informe o seu nome.')
    .trim()
    .min(2, 'O nome precisa ter pelo menos 2 caracteres.')
    .max(100, 'O nome pode ter no máximo 100 caracteres.'),
});

// A nova senha segue a mesma regra do cadastro (8 a 128 caracteres).
export const trocarSenhaSchema = z.object({
  senhaAtual: z.string('Informe a senha atual.').min(1, 'Informe a senha atual.').max(128, 'Senha atual inválida.'),
  novaSenha: z
    .string('Informe a nova senha.')
    .min(8, 'A nova senha precisa ter pelo menos 8 caracteres.')
    .max(128, 'A nova senha pode ter no máximo 128 caracteres.'),
});
