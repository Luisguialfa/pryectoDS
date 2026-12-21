import {
  estilosDamas,
  estilosMemoria,
  type EstiloTablero,
  type Tablero,
  type Textos,
} from '@salon/compartido';

import { ejemploDamas, ejemploMemoria } from './tableros';

// Juegos del salón. Según SCRUM-16, esta lista vendrá del API; mientras, está aquí.

export type InfoJuego = {
  id: string;
  icono: string;
  color: string;
  nombre: keyof Textos;
  descripcion: keyof Textos;
  tablero: Tablero;
  estilos: EstiloTablero[];
};

export const juegos: InfoJuego[] = [
  {
    id: 'memoria',
    icono: '🃏',
    color: '#db2777',
    nombre: 'memoria',
    descripcion: 'descripcionMemoria',
    tablero: ejemploMemoria,
    estilos: estilosMemoria,
  },
  {
    id: 'damas',
    icono: '♟️',
    color: '#2563eb',
    nombre: 'damas',
    descripcion: 'descripcionDamas',
    tablero: ejemploDamas,
    estilos: estilosDamas,
  },
];

export function buscarJuego(id: string | undefined): InfoJuego | undefined {
  return juegos.find((juego) => juego.id === id);
}
