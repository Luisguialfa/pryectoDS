import type { Tema } from '@salon/compartido';

// Colores de la app para cada tema. Todas las pantallas toman sus colores de aquí.
export type Colores = {
  fondo: string;        // fondo de las pantallas
  superficie: string;   // tarjetas, grupos de opciones, botones
  texto: string;
  textoSuave: string;
  primario: string;     // color de acento (botones, checks, enlaces)
  sobrePrimario: string; // texto o ícono encima del color primario
  borde: string;
  sombra: string;
  error: string;
  errorFondo: string;
  bien: string;
  bienFondo: string;
};

export const paletas: Record<Tema, Colores> = {
  claro: {
    fondo: '#f4f2fb',
    superficie: '#ffffff',
    texto: '#1e1b4b',
    textoSuave: '#6b7280',
    primario: '#4f46e5',
    sobrePrimario: '#ffffff',
    borde: '#e5e7eb',
    sombra: '#1e1b4b',
    error: '#b91c1c',
    errorFondo: '#fee2e2',
    bien: '#166534',
    bienFondo: '#dcfce7',
  },
  oscuro: {
    fondo: '#12111f',
    superficie: '#1e1d33',
    texto: '#eeedfb',
    textoSuave: '#a3a3b8',
    primario: '#8b92f9',
    sobrePrimario: '#12111f',
    borde: '#33324d',
    sombra: '#000000',
    error: '#fca5a5',
    errorFondo: '#3f1d1d',
    bien: '#86efac',
    bienFondo: '#14301f',
  },
};
