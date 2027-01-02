import { crearTablero } from '@salon/compartido';

// Tableros fijos para probar el dibujo. Después, el estado de cada juego llegará del API.

export const ejemploDamas = crearTablero(8, 8, ({ fila, columna }) => {
  const oscura = (fila + columna) % 2 === 1;
  if (!oscura) return { fondo: 'clara' };
  // Dos coronas, solo para ver cómo se dibujan.
  //if (fila === 3 && columna === 4) return { fondo: 'oscura', ficha: 'blanca-corona' };
  //if (fila === 4 && columna === 3) return { fondo: 'oscura', ficha: 'negra-corona' };
  if (fila < 3) return { fondo: 'oscura', ficha: 'negra' };
  if (fila > 4) return { fondo: 'oscura', ficha: 'blanca' };
  return { fondo: 'oscura' };
});

const cartas = [
  ['oculta', 'sol', 'oculta', 'oculta'],
  ['gato', 'oculta', 'oculta', 'luna'],
  ['oculta', 'oculta', 'sol', 'oculta'],
  ['oculta', 'pez', 'oculta', 'gato'],
];

export const ejemploMemoria = crearTablero(4, 4, ({ fila, columna }) => ({
  fondo: 'mesa',
  ficha: cartas[fila][columna],
}));
