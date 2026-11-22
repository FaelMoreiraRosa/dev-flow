// Data de "hoje" no formato AAAA-MM-DD, no fuso do usuário (Brasília).
// Sem informar o fuso, um servidor em UTC já estaria no dia seguinte a partir das 21h.
const FUSO_PADRAO = 'America/Sao_Paulo';

export function hoje(agora: Date = new Date(), fuso: string = FUSO_PADRAO): string {
  // O formato de data da Suécia (sv-SE) é AAAA-MM-DD, exatamente o que usamos nos prazos.
  return new Intl.DateTimeFormat('sv-SE', { timeZone: fuso }).format(agora);
}
