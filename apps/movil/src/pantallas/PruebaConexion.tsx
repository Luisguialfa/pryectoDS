import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { obtenerSalud, type RespuestaSalud } from '@salon/compartido';

import { useIdioma } from '../idioma/ContextoIdioma';
import { colores } from '../tema';

// Expo reemplaza esta variable por el valor de .env.local.
const URL_API = process.env.EXPO_PUBLIC_API_URL;

// Pantalla de prueba: llama al API por medio del paquete compartido y muestra el JSON.
export default function PruebaConexion() {
  const { texto } = useIdioma();
  const [cargando, setCargando] = useState(false);
  const [respuesta, setRespuesta] = useState<RespuestaSalud | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function probarConexion() {
    setRespuesta(null);
    setError(null);

    if (!URL_API) {
      setError(texto.faltaUrlApi);
      return;
    }

    setCargando(true);
    try {
      setRespuesta(await obtenerSalud(URL_API));
    } catch {
      setError(texto.errorConexion);
    } finally {
      setCargando(false);
    }
  }

  return (
    <View style={estilos.pantalla}>
      <Text style={estilos.titulo}>{texto.titulo}</Text>

      <Pressable
        style={[estilos.boton, cargando && estilos.botonInactivo]}
        onPress={probarConexion}
        disabled={cargando}
        accessibilityRole="button"
      >
        <Text style={estilos.textoBoton}>{texto.probarConexion}</Text>
      </Pressable>

      {cargando && (
        <View style={estilos.resultado}>
          <ActivityIndicator />
          <Text>{texto.conectando}</Text>
        </View>
      )}

      {error && <Text style={estilos.error}>{error}</Text>}

      {respuesta && (
        <View style={estilos.resultado}>
          <Text style={estilos.subtitulo}>{texto.respuestaApi}</Text>
          <Text style={estilos.json}>{JSON.stringify(respuesta, null, 2)}</Text>
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    padding: 24,
    backgroundColor: colores.fondo,
  },
  titulo: { fontSize: 28, fontWeight: 'bold' },
  subtitulo: { fontSize: 16, fontWeight: '600' },
  boton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#1d4ed8',
  },
  botonInactivo: { opacity: 0.5 },
  textoBoton: { color: '#fff', fontSize: 16, fontWeight: '600' },
  resultado: { alignItems: 'center', gap: 8 },
  json: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    fontFamily: 'Courier',
  },
  error: { color: '#b91c1c', textAlign: 'center' },
});
