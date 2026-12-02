import { cookies } from 'next/headers';
import { validarIdioma, type Idioma } from './i18n';

export async function obterIdioma(): Promise<Idioma> {
  const cookieStore = await cookies();
  return validarIdioma(cookieStore.get('devflow-language')?.value);
}
