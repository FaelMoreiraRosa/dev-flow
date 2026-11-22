import argon2 from 'argon2';

export function hashSenha(senha: string): Promise<string> {
  return argon2.hash(senha, { type: argon2.argon2id });
}

// Hash de uma senha qualquer, gerado uma vez com os mesmos parâmetros do hashSenha.
// Serve para o login gastar o mesmo tempo quando o email não existe.
const HASH_FALSO =
  '$argon2id$v=19$m=65536,t=3,p=4$nNDuWtqtNGizqfduHhTGfQ$z3QG/2YYu8K3T6w7W5k+NKVZysKMwe+yJCWLGrHEPLw';

// hash === null significa "usuário não encontrado": verificamos contra o hash falso
// (para o tempo de resposta não revelar se o email existe) e devolvemos false.
export async function verificarSenha(hash: string | null, senha: string): Promise<boolean> {
  try {
    const confere = await argon2.verify(hash ?? HASH_FALSO, senha);
    return hash !== null && confere;
  } catch {
    // Hash corrompido ou inválido: tratamos como senha errada.
    return false;
  }
}
