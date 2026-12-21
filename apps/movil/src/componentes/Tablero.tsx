import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {mismaPosicion, type EstiloFicha, type EstiloTablero, type Posicion, type Tablero as DatosTablero,} from '@salon/compartido';
import { useIdioma } from '../idioma/ContextoIdioma';

const MARGEN = 16;
const BORDE = 4;

type Props = {
  tablero: DatosTablero;
  estilo: EstiloTablero;
  resaltadas?: Posicion[];
  alTocar: (posicion: Posicion) => void;
};

// Dibuja el tablero de cualquier juego. No aplica reglas: solo avisa qué casilla se tocó.
export default function Tablero({ tablero, estilo, resaltadas = [], alTocar }: Props) {
  const { texto } = useIdioma();

  // La casilla más grande con la que el tablero se ve completo en la pantalla.
  const { width, height } = useWindowDimensions();
  const ancho = (width - 2 * (MARGEN + BORDE)) / tablero.columnas;
  const alto = (height * 0.6) / tablero.filas;
  const lado = Math.floor(Math.min(ancho, alto));

  return (
    <View style={{ borderWidth: BORDE, borderColor: estilo.borde }}>
      {tablero.casillas.map((casillasFila, fila) => (
        <View key={fila} style={estilos.fila}>
          {casillasFila.map((casilla, columna) => {
            const posicion = { fila, columna };
            const resaltada = resaltadas.some((otra) => mismaPosicion(otra, posicion));
            return (
              <Pressable
                key={columna}
                onPress={() => alTocar(posicion)}
                accessibilityRole="button"
                accessibilityLabel={`${texto.fila} ${fila + 1}, ${texto.columna} ${columna + 1}`}
                style={[
                  estilos.casilla,
                  { width: lado, height: lado, backgroundColor: estilo.fondos[casilla.fondo] },
                  resaltada && { borderWidth: 3, borderColor: estilo.resaltado },
                ]}
              >
                {casilla.ficha && <Ficha estilo={estilo.fichas[casilla.ficha]} lado={lado} />}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function Ficha({ estilo, lado }: { estilo?: EstiloFicha; lado: number }) {
  // Si el estilo no incluye esta ficha, se muestra un aviso en vez de una casilla vacía.
  if (!estilo) return <Text>⚠️</Text>;

  const tamano = lado * 0.76;
  return (
    <View style={[estilos.ficha,
        {
          width: tamano,
          height: tamano,
          borderRadius: estilo.forma === 'disco' ? tamano / 2 : 6,
          backgroundColor: estilo.color,
          borderColor: estilo.borde,
        },
      ]}
    >
      {estilo.simbolo && (
        <Text
          allowFontScaling={false}
          style={{ fontSize: tamano * 0.55, color: estilo.colorSimbolo }}
        >
          {estilo.simbolo}
        </Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row' },
  casilla: { alignItems: 'center', justifyContent: 'center' },
  ficha: { alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
});
