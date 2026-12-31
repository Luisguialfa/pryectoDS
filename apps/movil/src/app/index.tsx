import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import Avatar from '../componentes/Avatar';
import TarjetaJuego from '../componentes/TarjetaJuego';
import { juegos } from '../ejemplos/juegos';
import { useIdioma } from '../idioma/ContextoIdioma';
import { useNombreJugador } from '../perfil/useNombreJugador';
import { useEstilosTema, useTema, type Colores } from '../tema';

// Pantalla principal: el salón con los juegos disponibles.
export default function Salon() {
  const { colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  const { texto } = useIdioma();
  const nombre = useNombreJugador();

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.encabezado}>
          <View style={estilos.titulos}>
            <Text style={estilos.saludo}>{texto.bienvenida}</Text>
            <Text style={estilos.titulo}>{texto.titulo}</Text>
          </View>

          <Pressable
            onPress={() => router.push('/perfil')}
            accessibilityRole="button"
            accessibilityLabel={texto.perfil}
            hitSlop={8}
            style={({ pressed }) => pressed && estilos.presionado}
          >
            <Avatar nombre={nombre} tamano={48} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/ajustes')}
            accessibilityRole="button"
            accessibilityLabel={texto.ajustes}
            hitSlop={8}
            style={({ pressed }) => [estilos.engranaje, pressed && estilos.presionado]}
          >
            <Ionicons name="settings-outline" size={24} color={colores.texto} />
          </Pressable>
        </View>

        <Text style={estilos.subtitulo}>{texto.eligeJuego}</Text>

        <View style={estilos.lista}>
          {juegos.map((juego) => (
            <TarjetaJuego key={juego.id} juego={juego} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    contenido: { padding: 24, gap: 8 },
    encabezado: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8 },
    titulos: { flex: 1 },
    saludo: { fontSize: 16, color: colores.textoSuave },
    titulo: { fontSize: 32, fontWeight: '800', color: colores.texto },
    engranaje: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colores.superficie,
      shadowColor: colores.sombra,
      shadowOpacity: 0.08,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    presionado: { opacity: 0.7 },
    subtitulo: { fontSize: 16, color: colores.textoSuave, marginTop: 16, marginBottom: 8 },
    lista: { gap: 16 },
  });
}
