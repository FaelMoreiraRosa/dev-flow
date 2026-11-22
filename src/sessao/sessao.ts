import { createHash } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';

export const NOME_COOKIE_SESSAO = 'devflow_sessao';
const DURACAO_SEGUNDOS = 60 * 60 * 24 * 7; // 7 dias

// O segredo vem do .env (SESSION_SECRET). Sem ele, ninguém consegue logar: falhamos alto.
function chaveDaSessao(): Uint8Array {
  const segredo = process.env['SESSION_SECRET'];
  if (!segredo || segredo.length < 32) {
    throw new Error('SESSION_SECRET ausente ou com menos de 32 caracteres.');
  }
  return new TextEncoder().encode(segredo);
}

// "Selo" da senha: uma impressão digital curta do hash que está no banco.
// Ela vai dentro do token. Quando o usuário troca a senha, o hash muda, o selo
// muda, e todos os tokens antigos deixam de valer, sem precisar de tabela de sessões.
export function selarSenha(hashSenha: string): string {
  return createHash('sha256').update(hashSenha).digest('base64url').slice(0, 22);
}

// Cria um token assinado (JWT) com o id do usuário, o selo da senha e a data de validade.
export async function criarTokenSessao(usuarioId: number, hashSenha: string): Promise<string> {
  return new SignJWT({ sel: selarSenha(hashSenha) })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(usuarioId))
    .setIssuedAt()
    .setExpirationTime(`${DURACAO_SEGUNDOS}s`)
    .sign(chaveDaSessao());
}

// Devolve o id e o selo se o token for autêntico e não tiver expirado; senão, null.
// Quem chama precisa comparar o selo com o da senha atual do usuário.
export async function lerTokenSessao(token: string): Promise<{ usuarioId: number; selo: string } | null> {
  try {
    const { payload } = await jwtVerify(token, chaveDaSessao(), { algorithms: ['HS256'] });
    const usuarioId = Number(payload.sub);
    const selo = payload['sel'];
    if (!Number.isInteger(usuarioId) || usuarioId < 1 || typeof selo !== 'string') return null;
    return { usuarioId, selo };
  } catch {
    // Assinatura errada, token adulterado ou expirado.
    return null;
  }
}

// Monta o valor do cabeçalho Set-Cookie que grava a sessão no navegador.
export async function criarCookieSessao(usuarioId: number, hashSenha: string): Promise<string> {
  const token = await criarTokenSessao(usuarioId, hashSenha);
  const partes = [
    `${NOME_COOKIE_SESSAO}=${token}`,
    'HttpOnly', // JavaScript da página não consegue ler o cookie
    'SameSite=Lax', // o navegador não envia o cookie em requisições POST vindas de outros sites
    'Path=/',
    `Max-Age=${DURACAO_SEGUNDOS}`,
  ];
  // Secure só em produção: em http://localhost o navegador descartaria o cookie.
  if (process.env.NODE_ENV === 'production') partes.push('Secure');
  return partes.join('; ');
}

// Cookie com validade zerada: o navegador apaga a sessão.
export function criarCookieLogout(): string {
  const partes = [`${NOME_COOKIE_SESSAO}=`, 'HttpOnly', 'SameSite=Lax', 'Path=/', 'Max-Age=0'];
  if (process.env.NODE_ENV === 'production') partes.push('Secure');
  return partes.join('; ');
}
