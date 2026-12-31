import { crearTablero } from '@salon/compartido';

// Tablero fijo de Memoria para ver cómo se dibuja, hasta que Memoria tenga su motor en el API.
// (Damas ya no usa ejemplo: su tablero llega del API.)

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
