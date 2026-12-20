// El tablero es un dato simple (no una clase) porque llega del API como JSON.
// No sabe de qué juego lo va a utilizar, entonces cada juego decide el tamaño, los fondos y las fichas.


// Se definen la posicion dentro del tablero
export type Posicion = {
  fila: number;                             // En que fila está
  columna: number;                          // En que columna está               
};

export type Casilla = {
  fondo: string;          // Nombre del fondo, por ejemplo 'clara'. El estilo define su color.
  ficha?: string;         // Nombre de la ficha, por ejemplo 'blanca'. Sin ficha, está vacía.
};

// se guarda el tablero segun el juego elegido
export type Tablero = {
  filas: number;                // cantidad de filas
  columnas: number;             // cantidad de columnas
  casillas: Casilla[][];        // posicion de casillas[fila][columna]
};

// Arma un tablero de cualquier tamaño. crearCasilla decide qué va en cada posición.
export function crearTablero(filas: number, columnas: number, crearCasilla: (posicion: Posicion) => Casilla,):
  Tablero {
  const casillas = Array.from({ length: filas }, (_, fila) => Array.from({ length: columnas }, (_, columna) => crearCasilla({ fila, columna })),);
  return { filas, columnas, casillas };
}
export function mismaPosicion(a: Posicion, b: Posicion): boolean {
  return a.fila === b.fila && a.columna === b.columna;
}
