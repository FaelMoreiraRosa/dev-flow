// Converte o "id" que vem da URL (texto) em número. Devolve null se não for um id possível.
// 2147483647 é o maior valor de uma coluna int4 do PostgreSQL; acima disso o banco daria erro.
export function converterId(texto: string): number | null {
  if (!/^\d{1,10}$/.test(texto)) return null;
  const id = Number(texto);
  return id >= 1 && id <= 2147483647 ? id : null;
}
