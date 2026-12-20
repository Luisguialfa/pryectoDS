import {
  mismaPosicion,
  type EstiloFicha,
  type EstiloTablero,
  type Posicion,
  type Tablero as DatosTablero,
} from '@salon/compartido';
import { useIdioma } from '../idioma/ControladorIdioma';
import './Tablero.css';

type Props = {
  tablero: DatosTablero;
  estilo: EstiloTablero;
  resaltadas?: Posicion[];
  alTocar: (posicion: Posicion) => void;
};

export default function Tablero({ tablero, estilo, resaltadas = [], alTocar }: Props) {
  const { t } = useIdioma();
  return (
    <div
      className="tablero"
      style={{
        gridTemplateColumns: `repeat(${tablero.columnas}, minmax(0, 1fr))`,
        width: `min(100%, 640px, ${(60 * tablero.columnas) / tablero.filas}vh)`,
        borderColor: estilo.borde,
      }}
    >
      {tablero.casillas.flatMap((casillasFila, fila) =>
        casillasFila.map((casilla, columna) => {
          const posicion = { fila, columna };
          const resaltada = resaltadas.some((otra) => mismaPosicion(otra, posicion));

          return (
            <button
              key={`${fila}-${columna}`}
              type="button"
              className="casilla-tablero"
              onClick={() => alTocar(posicion)}
              aria-label={`${t.fila} ${fila + 1}, ${t.columna} ${columna + 1}`}
              aria-pressed={resaltada}
              style={{
                backgroundColor: estilo.fondos[casilla.fondo],
                boxShadow: resaltada ? `inset 0 0 0 3px ${estilo.resaltado}` : undefined,
              }}
            >
              {casilla.ficha && <Ficha estilo={estilo.fichas[casilla.ficha]} />}
            </button>
          );
        }),
      )}
    </div>
  );
}

function Ficha({ estilo }: { estilo?: EstiloFicha }) {
  if (!estilo) return <span aria-hidden="true">⚠️</span>;

  return (
    <span
      className="ficha-tablero"
      aria-hidden="true"
      style={{
        borderRadius: estilo.forma === 'disco' ? '50%' : '8%',
        backgroundColor: estilo.color,
        borderColor: estilo.borde,
        color: estilo.colorSimbolo,
      }}
    >
      {estilo.simbolo}
    </span>
  );
}
