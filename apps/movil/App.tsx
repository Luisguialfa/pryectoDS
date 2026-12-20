import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { textos } from '@salon/compartido';

import EjemploTablero from './src/pantallas/EjemploTablero';
import PruebaConexion from './src/pantallas/PruebaConexion';

const t = textos.es;

// Cambio provisional entre las pantallas de prueba, hasta que exista la navegación.
export default function App() {
  const [verTablero, setVerTablero] = useState(true);

  return (
    <View style={estilos.app}>
      {verTablero ? <EjemploTablero /> : <PruebaConexion />}
      <Pressable
        style={estilos.enlace}
        onPress={() => setVerTablero(!verTablero)}
        accessibilityRole="button"
      >
        <Text style={estilos.textoEnlace}>{verTablero ? t.probarConexion : t.verTablero}</Text>
      </Pressable>
      <StatusBar style="dark" />
    </View>
  );
}

const estilos = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#fff' },
  enlace: { alignItems: 'center', paddingTop: 12, paddingBottom: 40 },
  textoEnlace: { color: '#1d4ed8' },
});
