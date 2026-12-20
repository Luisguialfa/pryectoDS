import { en } from './en';
import { es } from './es';

// Para agregar un idioma: crear su archivo y registrarlo aquí.
export const textos = { es, en };

export type Idioma = keyof typeof textos;
export type { Textos } from './es';
