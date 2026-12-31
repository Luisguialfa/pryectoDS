import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { InfoJuego } from '../ejemplos/juegos';
import { useIdioma } from '../idioma/ContextoIdioma';
import { useEstilosTema, useTema, type Colores } from '../tema';

// Tarjeta de un juego en el salón. Al tocarla abre la pantalla de ese juego.
export default function TarjetaJuego({ juego }: { juego: InfoJuego }) {
  const { colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  const { texto } = useIdioma();

  return (
    <Pressable
      onPress={() => router.push(`/juego/${juego.id}`)}
      accessibilityRole="button"
      style={({ pressed }) => [estilos.tarjeta, pressed && estilos.presionada]}
    >
      <View style={[estilos.icono, { backgroundColor: `${juego.color}1f` }]}>
        <Text style={estilos.emoji}>{juego.icono}</Text>
      </View>

      <View style={estilos.textos}>
        <Text style={estilos.nombre}>{texto[juego.nombre]}</Text>
        <Text style={estilos.descripcion}>{texto[juego.descripcion]}</Text>
        <View style={estilos.etiqueta}>
          <Ionicons name="people" size={13} color={juego.color} />
          <Text style={[estilos.textoEtiqueta, { color: juego.color }]}>{texto.dosJugadores}</Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={22} color={colores.textoSuave} />
    </Pressable>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    tarjeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      padding: 16,
      borderRadius: 20,
      backgroundColor: colores.superficie,
      shadowColor: colores.sombra,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
    presionada: { opacity: 0.85, transform: [{ scale: 0.98 }] },
    icono: {
      width: 64,
      height: 64,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emoji: { fontSize: 32 },
    textos: { flex: 1, gap: 4 },
    nombre: { fontSize: 18, fontWeight: '700', color: colores.texto },
    descripcion: { fontSize: 14, color: colores.textoSuave },
    etiqueta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
    textoEtiqueta: { fontSize: 12, fontWeight: '600' },
  });
}
