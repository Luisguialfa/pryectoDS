import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { estilosDamas, estilosMemoria, textos, type Posicion } from '@salon/compartido';

import Tablero from '../componentes/Tablero';
import { ejemploDamas, ejemploMemoria } from '../ejemplos/tableros';

const t = textos.es;

const juegos = {
  damas: { nombre: t.damas, tablero: ejemploDamas, estilos: estilosDamas },
  memoria: { nombre: t.memoria, tablero: ejemploMemoria, estilos: estilosMemoria },
};
type Juego = keyof typeof juegos;

// Pantalla de prueba: el mismo componente dibuja Damas y Memoria con distintos datos.
export default function EjemploTablero() {
  const [juego, setJuego] = useState<Juego>('damas');
  const [numeroEstilo, setNumeroEstilo] = useState(0);
  const [seleccion, setSeleccion] = useState<Posicion | null>(null);

  const actual = juegos[juego];

  function elegirJuego(nuevo: Juego) {
    setJuego(nuevo);
    setNumeroEstilo(0);
    setSeleccion(null);
  }

  return (
    <View style={estilos.pantalla}>
      <View style={estilos.opciones}>
        {(Object.keys(juegos) as Juego[]).map((clave) => (
          <Pressable
            key={clave}
            onPress={() => elegirJuego(clave)}
            accessibilityRole="button"
            accessibilityState={{ selected: clave === juego }}
            style={[estilos.boton, clave === juego && estilos.botonActivo]}
          >
            <Text style={clave === juego && estilos.textoActivo}>{juegos[clave].nombre}</Text>
          </Pressable>
        ))}
      </View>

      <Tablero
        tablero={actual.tablero}
        estilo={actual.estilos[numeroEstilo]}
        resaltadas={seleccion ? [seleccion] : []}
        alTocar={setSeleccion}
      />

      <Text>
        {seleccion
          ? `${t.fila} ${seleccion.fila + 1}, ${t.columna} ${seleccion.columna + 1}`
          : t.tocaCasilla}
      </Text>

      <Pressable
        onPress={() => setNumeroEstilo((numeroEstilo + 1) % actual.estilos.length)}
        accessibilityRole="button"
        style={estilos.boton}
      >
        <Text>{t.cambiarEstilo}</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#fff',
  },
  opciones: { flexDirection: 'row', gap: 8 },
  boton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
  },
  botonActivo: { backgroundColor: '#1d4ed8' },
  textoActivo: { color: '#fff' },
});
