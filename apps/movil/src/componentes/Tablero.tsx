import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {mismaPosicion, type EstiloFicha, type EstiloTablero, type Posicion, type Tablero as DatosTablero,} from '@salon/compartido';
import { useIdioma } from '../idioma/ContextoIdioma';

const MARGEN = 16;
const BORDE = 4;

type Props = {
  tablero: DatosTablero;
  estilo: EstiloTablero;
  resaltadas?: Posicion[];   // casilla elegida (borde)
  destinos?: Posicion[];     // casillas a las que se puede mover (gris con un aro)
  marcadas?: Posicion[];     // última jugada del rival (tono suave)
  alTocar: (posicion: Posicion) => void;
};

const contiene = (lista: Posicion[], posicion: Posicion) => lista.some((otra) => mismaPosicion(otra, posicion));

// Dibuja el tablero de cualquier juego. No aplica reglas: solo avisa qué casilla se tocó.
export default function Tablero({ tablero, estilo, resaltadas = [], destinos = [], marcadas = [], alTocar }: Props) {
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
            const resaltada = contiene(resaltadas, posicion);
            const destino = contiene(destinos, posicion);
            const marcada = contiene(marcadas, posicion);
            return (
              <Pressable
                key={columna}
                onPress={() => alTocar(posicion)}
                accessibilityRole="button"
                accessibilityLabel={`${texto.fila} ${fila + 1}, ${texto.columna} ${columna + 1}`}
                style={[
                  estilos.casilla,
                  { width: lado, height: lado, backgroundColor: estilo.fondos[casilla.fondo] },
                  (resaltada || destino) && { borderWidth: 3, borderColor: estilo.resaltado },
                ]}
              >
                {marcada && <View style={[estilos.capa, { backgroundColor: estilo.resaltado, opacity: 0.35 }]} />}
                {destino && <View style={[estilos.capa, estilos.capaDestino]} />}
                {casilla.ficha && <Ficha estilo={estilo.fichas[casilla.ficha]} lado={lado} />}
                {destino && !casilla.ficha && (
                  <View
                    style={[
                      estilos.aro,
                      { width: lado * 0.34, height: lado * 0.34, borderRadius: lado * 0.17, borderColor: estilo.resaltado },
                    ]}
                  />
                )}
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
  capa: { ...StyleSheet.absoluteFill },
  capaDestino: { backgroundColor: 'rgba(80, 80, 80, 0.55)' },
  aro: { borderWidth: 4, backgroundColor: 'rgba(255, 255, 255, 0.35)' },
});
