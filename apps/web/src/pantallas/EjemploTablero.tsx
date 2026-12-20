import { useState } from 'react';
import { crearTablero, estilosDamas, textos, type Posicion } from '@salon/compartido';
import Tablero from '../componentes/Tablero';

const t = textos.es;

const ejemploDamas = crearTablero(8, 8, ({ fila, columna }) => {
  if ((fila + columna) % 2 === 0) return { fondo: 'clara' };
  if (fila < 3) return { fondo: 'oscura', ficha: 'negra' };
  if (fila > 4) return { fondo: 'oscura', ficha: 'blanca' };
  return { fondo: 'oscura' };
});

export default function EjemploTablero() {
  const [seleccion, setSeleccion] = useState<Posicion | null>(null);

  return (
    <main className="pantalla-tablero">
      <h1>{t.damas}</h1>
      <Tablero
        tablero={ejemploDamas}
        estilo={estilosDamas[0]}
        resaltadas={seleccion ? [seleccion] : []}
        alTocar={setSeleccion}
      />
      <p aria-live="polite">
        {seleccion
          ? `${t.fila} ${seleccion.fila + 1}, ${t.columna} ${seleccion.columna + 1}`
          : t.tocaCasilla}
      </p>
    </main>
  );
}
