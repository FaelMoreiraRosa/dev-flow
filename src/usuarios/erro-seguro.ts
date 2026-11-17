type PropriedadesPermitidas = {
  name?: string;
  code?: string | number;
  errno?: string | number;
  syscall?: string;
  address?: string;
  port?: string | number;
  transient?: boolean;
};

// Instrumentação temporária: restringe o diagnóstico a propriedades sem conteúdo sensível.
const propriedadesPermitidas = [
  'name',
  'code',
  'errno',
  'syscall',
  'address',
  'port',
  'transient',
] as const;

function valorSeguro(chave: (typeof propriedadesPermitidas)[number], valor: unknown) {
  if (chave === 'transient') return typeof valor === 'boolean' ? valor : undefined;

  if (chave === 'port') {
    const porta = typeof valor === 'number' ? valor : typeof valor === 'string' ? Number(valor) : NaN;
    return Number.isInteger(porta) && porta >= 1 && porta <= 65535 ? porta : undefined;
  }

  if (typeof valor === 'number') {
    return Number.isFinite(valor) ? valor : undefined;
  }

  if (typeof valor !== 'string' || valor.length > 128) return undefined;

  const padroes = {
    name: /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/,
    code: /^[A-Za-z0-9_.-]{1,64}$/,
    errno: /^[A-Za-z0-9_.-]{1,64}$/,
    syscall: /^[A-Za-z0-9_-]{1,32}$/,
    address: /^[A-Za-z0-9:.%_-]{1,128}$/,
  } as const;

  return padroes[chave].test(valor) ? valor : undefined;
}

function propriedadesDaCamada(erro: unknown): PropriedadesPermitidas {
  if (typeof erro !== 'object' || erro === null) return {};

  const resultado: PropriedadesPermitidas = {};
  for (const chave of propriedadesPermitidas) {
    let valor: unknown;
    try {
      valor = Reflect.get(erro, chave);
    } catch {
      continue;
    }

    if (chave === 'name' && typeof valor !== 'string') {
      try {
        valor = Reflect.get(Reflect.get(erro, 'constructor'), 'name');
      } catch {
        valor = undefined;
      }
    }

    const seguro = valorSeguro(chave, valor);
    if (seguro !== undefined) {
      Object.assign(resultado, { [chave]: seguro });
    }
  }
  return resultado;
}

export function detalhesErroSeguro(erro: unknown) {
  const camadas: PropriedadesPermitidas[] = [propriedadesDaCamada(erro)];
  let atual = erro;

  for (let profundidade = 0; profundidade < 2; profundidade++) {
    if (typeof atual !== 'object' || atual === null || !('cause' in atual)) break;
    atual = atual.cause;
    camadas.push(propriedadesDaCamada(atual));
  }

  const [erroPrincipal, ...causas] = camadas;
  return {
    ...erroPrincipal,
    ...(causas.length > 0 ? { causas } : {}),
  };
}
