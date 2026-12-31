// Aspecto del tablero. Cambiarlo no requiere modificar el componente que lo dibuja.

// Se crea la estructura del estilo de la ficha 
export type EstiloFicha = {
  forma: 'disco' | 'carta';         // se busca la forma
  color: string;                    // se elige el color
  borde: string;                     
  simbolo?: string;                 // si tiene un simbolo la carta
  colorSimbolo?: string;
};

// Se crea la estructura del estilo del tablero
export type EstiloTablero = {
  borde: string;                   
  resaltado: string;
  fondos: Record<string, string>;
  fichas: Record<string, EstiloFicha>;
};

const damasClasico: EstiloTablero = {
  borde: '#5b3a1e',
  resaltado: '#facc15',
  fondos: { clara: '#f0d9b5', oscura: '#b58863' },
  fichas: {
    blanca: { forma: 'disco', color: '#fafafa', borde: '#a3a3a3' },
    negra: { forma: 'disco', color: '#262626', borde: '#737373' },
    'blanca-corona': {
      forma: 'disco', color: '#fafafa', borde: '#a3a3a3', simbolo: '♛', colorSimbolo: '#b45309',
    },
    'negra-corona': {
      forma: 'disco', color: '#262626', borde: '#737373', simbolo: '♛', colorSimbolo: '#fbbf24',
    },
  },
};

const damasAzul: EstiloTablero = {
  borde: '#1e3a5f',
  resaltado: '#fb923c',
  fondos: { clara: '#e2e8f0', oscura: '#64748b' },
  fichas: {
    blanca: { forma: 'disco', color: '#93c5fd', borde: '#1d4ed8' },
    negra: { forma: 'disco', color: '#dc2626', borde: '#7f1d1d' },
    'blanca-corona': {
      forma: 'disco', color: '#93c5fd', borde: '#1d4ed8', simbolo: '♛', colorSimbolo: '#1e3a8a',
    },
    'negra-corona': {
      forma: 'disco', color: '#dc2626', borde: '#7f1d1d', simbolo: '♛', colorSimbolo: '#ffffff',
    },
  },
};

function crearEstiloMemoria(fondo: string, reverso: string, borde: string): EstiloTablero {
  const cara = (simbolo: string): EstiloFicha => ({
    forma: 'carta', color: '#ffffff', borde, simbolo,
  });
  return {
    borde,
    resaltado: '#facc15',
    fondos: { mesa: fondo },
    fichas: {
      // El API no dice qué hay en una carta oculta, así que todas se ven iguales.
      oculta: { forma: 'carta', color: reverso, borde, simbolo: '?', colorSimbolo: '#ffffff' },
      sol: cara('☀️'),
      luna: cara('🌙'),
      estrella: cara('⭐'),
      flor: cara('🌸'),
      gato: cara('🐱'),
      pez: cara('🐟'),
      manzana: cara('🍎'),
      barco: cara('⛵'),
    },
  };
}

// Estilos de cada juego: el primero va con el tema claro y el segundo con el oscuro.
export const estilosDamas = [damasClasico, damasAzul];
export const estilosMemoria = [
  crearEstiloMemoria('#166534', '#1d4ed8', '#14532d'), // Bosque (claro)
  crearEstiloMemoria('#4c1d95', '#db2777', '#2e1065'), // Noche (oscuro)
];

// Tema de la app. Con un solo ajuste cambian los colores de la app y el estilo de todos los tableros.
export type Tema = 'claro' | 'oscuro';
export const temas: Tema[] = ['claro', 'oscuro'];

// Estilo del tablero de un juego según el tema: claro → Clásico / Bosque, oscuro → Azul / Noche.
export function estiloDelTema(estilos: EstiloTablero[], tema: Tema): EstiloTablero {
  return estilos[tema === 'oscuro' ? 1 : 0] ?? estilos[0];
}
