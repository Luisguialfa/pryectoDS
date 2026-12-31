import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { estiloDelTema, type Posicion } from '@salon/compartido';
import Tablero from '../../componentes/Tablero';
import PartidaDamas from '../../pantallas/PartidaDamas';
import { buscarJuego } from '../../ejemplos/juegos';
import { useIdioma } from '../../idioma/ContextoIdioma';
import { useEstilosTema, useTema, type Colores } from '../../tema';

// Pantalla de un juego. El engranaje del encabezado abre Ajustes (idioma y tema).
export default function PantallaJuego() {
  const { tema, colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { texto } = useIdioma();
  const [seleccion, setSeleccion] = useState<Posicion | null>(null);

  const juego = buscarJuego(id);
  if (!juego) {
    return (
      <View style={estilos.pantalla}>
        <Text style={estilos.info}>{texto.juegoNoEncontrado}</Text>
      </View>
    );
  }

  const encabezado = (
    <Stack.Screen
      options={{
        title: texto[juego.nombre],
        headerRight: () => (
          <Pressable
            onPress={() => router.push('/ajustes')}
            accessibilityRole="button"
            accessibilityLabel={texto.ajustes}
            hitSlop={8}
            style={({ pressed }) => [estilos.engranaje, pressed && estilos.presionado]}
          >
            <Ionicons name="settings-sharp" size={22} color={colores.sobrePrimario} />
          </Pressable>
        ),
      }}
    />
  );

  // Damas ya tiene motor en el API: se juega de verdad contra la computadora.
  if (juego.id === 'damas') {
    return (
      <>
        {encabezado}
        <PartidaDamas />
      </>
    );
  }

  // Los demás juegos (Memoria) muestran su tablero de ejemplo hasta tener su motor.
  return (
    <View style={estilos.pantalla}>
      {encabezado}

      <Text style={estilos.nota}>{texto.juegoEnPreparacion}</Text>

      {juego.tablero && (
        <Tablero
          tablero={juego.tablero}
          estilo={estiloDelTema(juego.estilos, tema)}
          resaltadas={seleccion ? [seleccion] : []}
          alTocar={setSeleccion}
        />
      )}

      <Text style={estilos.info}>
        {seleccion
          ? `${texto.fila} ${seleccion.fila + 1}, ${texto.columna} ${seleccion.columna + 1}`
          : texto.tocaCasilla}
      </Text>
    </View>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    pantalla: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, backgroundColor: colores.fondo },
    info: { fontSize: 16, color: colores.textoSuave },
    nota: { marginHorizontal: 24, fontSize: 14, textAlign: 'center', color: colores.textoSuave },
    engranaje: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colores.primario,
    },
    presionado: { opacity: 0.7 },
  });
}
