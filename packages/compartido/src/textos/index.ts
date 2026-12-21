import { en } from './en';
import { es } from './es';

// Para agregar un idioma: crear su archivo y registrarlo aquí.
export const textos = { es, en };

export type Idioma = keyof typeof textos;
export type { Textos } from './es';

export const idiomas = Object.keys(textos) as Idioma[];
export const IDIOMA_PREDETERMINADO: Idioma = 'es';

function esIdioma(codigo: string): codigo is Idioma {
  return Object.prototype.hasOwnProperty.call(textos, codigo);
}

// Recibe los idiomas del dispositivo en orden de preferencia (por ejemplo ['en', 'es'])
// y devuelve el primero que la plataforma tenga. Si no tiene ninguno, usa español.
export function elegirIdioma(preferidos: string[]): Idioma {
  return preferidos.map((codigo) => codigo.toLowerCase()).find(esIdioma) ?? IDIOMA_PREDETERMINADO;
}
