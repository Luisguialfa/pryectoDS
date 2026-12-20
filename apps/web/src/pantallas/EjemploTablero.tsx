import { useState } from 'react';
import { crearTablero, estilosDamas, estilosMemoria, type Posicion } from '@salon/compartido';
import Tablero from '../componentes/Tablero';
import { useIdioma } from '../idioma/ControladorIdioma';
import SelectorIdioma from '../idioma/SelectorIdioma';

const ejemploDamas = crearTablero(8, 8, ({ fila, columna }) => {
  if ((fila + columna) % 2 === 0) return { fondo: 'clara' };
  if (fila === 3 && columna === 4) return { fondo: 'oscura', ficha: 'blanca-corona' };
  if (fila === 4 && columna === 3) return { fondo: 'oscura', ficha: 'negra-corona' };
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

const ejemploMemoria = crearTablero(4, 4, ({ fila, columna }) => ({
  fondo: 'mesa',
  ficha: cartas[fila][columna],
}));

const juegos = {
  damas: { tablero: ejemploDamas, estilos: estilosDamas },
  memoria: { tablero: ejemploMemoria, estilos: estilosMemoria },
};

type Juego = keyof typeof juegos;

export default function EjemploTablero() {
  const { t } = useIdioma();
  const [juego, setJuego] = useState<Juego>('damas');
  const [numeroEstilo, setNumeroEstilo] = useState(0);
  const [seleccion, setSeleccion] = useState<Posicion | null>(null);
  const actual = juegos[juego];

  function elegirJuego(nuevoJuego: Juego) {
    setJuego(nuevoJuego);
    setNumeroEstilo(0);
    setSeleccion(null);
  }

  return (
    <main className="pantalla-tablero">
      <h1>{t.titulo}</h1>
      <SelectorIdioma />
      <div className="opciones-tablero">
        {(Object.keys(juegos) as Juego[]).map((clave) => (
          <button
            key={clave}
            type="button"
            aria-pressed={clave === juego}
            onClick={() => elegirJuego(clave)}
          >
            {t[clave]}
          </button>
        ))}
      </div>
      <Tablero
        tablero={actual.tablero}
        estilo={actual.estilos[numeroEstilo]}
        resaltadas={seleccion ? [seleccion] : []}
        alTocar={setSeleccion}
      />
      <p aria-live="polite">
        {seleccion
          ? `${t.fila} ${seleccion.fila + 1}, ${t.columna} ${seleccion.columna + 1}`
          : t.tocaCasilla}
      </p>
      <button
        className="cambiar-estilo"
        type="button"
        onClick={() => setNumeroEstilo((numero) => (numero + 1) % actual.estilos.length)}
      >
        {t.cambiarEstilo}
      </button>
    </main>
  );
}
