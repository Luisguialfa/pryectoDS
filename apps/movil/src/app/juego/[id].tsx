
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { Posicion } from '@salon/compartido';
import Tablero from '../../componentes/Tablero';
import { buscarJuego } from '../../ejemplos/juegos';
import { useIdioma } from '../../idioma/ContextoIdioma';
import { colores } from '../../tema';

// Pantalla de un juego. Por ahora muestra su tablero de ejemplo; las reglas llegan con el API.
export default function PantallaJuego() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { texto } = useIdioma();
  const [numeroEstilo, setNumeroEstilo] = useState(0);
  const [seleccion, setSeleccion] = useState<Posicion | null>(null);

  const juego = buscarJuego(id);
  if (!juego) {
    return (
      <View style={estilos.pantalla}>
        <Text style={estilos.info}>{texto.juegoNoEncontrado}</Text>
      </View>
    );
  }

  return (
    <View style={estilos.pantalla}>
      <Stack.Screen options={{ title: texto[juego.nombre] }} />

      <Tablero
        tablero={juego.tablero}
        estilo={juego.estilos[numeroEstilo]}
        resaltadas={seleccion ? [seleccion] : []}
        alTocar={setSeleccion}
      />

      <Text style={estilos.info}>
        {seleccion
          ? `${texto.fila} ${seleccion.fila + 1}, ${texto.columna} ${seleccion.columna + 1}`
          : texto.tocaCasilla}
      </Text>

      <Pressable
        onPress={() => setNumeroEstilo((numeroEstilo + 1) % juego.estilos.length)}
        accessibilityRole="button"
        style={({ pressed }) => [estilos.boton, pressed && estilos.presionado]}
      >
        <Ionicons name="color-palette-outline" size={20} color={colores.primario} />
        <Text style={estilos.textoBoton}>{texto.cambiarEstilo}</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, backgroundColor: colores.fondo,},
  info: { fontSize: 16, color: colores.textoSuave },
  boton: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 24, backgroundColor: colores.superficie,},
  presionado: { opacity: 0.7 },
  textoBoton: { fontSize: 16, fontWeight: '600', color: colores.primario },
});
