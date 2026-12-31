import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useIdioma } from '../idioma/ContextoIdioma';
import { useSesion } from '../sesion/ContextoSesion';
import { useEstilosTema, useTema, type Colores } from '../tema';

// Pantalla de entrada: se muestra mientras no hay sesión iniciada.
export default function Entrar() {
  const { colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  const { texto } = useIdioma();
  const { iniciarSesion, ocupado, error } = useSesion();

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top', 'bottom']}>
      {/* El idioma se puede cambiar antes de entrar. */}
      <Pressable
        onPress={() => router.push('/ajustes')}
        accessibilityRole="button"
        accessibilityLabel={texto.ajustes}
        hitSlop={8}
        style={({ pressed }) => [estilos.engranaje, pressed && estilos.presionado]}
      >
        <Ionicons name="settings-outline" size={22} color={colores.texto} />
      </Pressable>

      <View style={estilos.centro}>
        <View style={estilos.logos}>
          <View style={[estilos.logo, estilos.logoMemoria]}>
            <Text style={estilos.emoji}>🃏</Text>
          </View>
          <View style={[estilos.logo, estilos.logoDamas]}>
            <Text style={estilos.emoji}>♟️</Text>
          </View>
        </View>

        <Text style={estilos.titulo}>{texto.titulo}</Text>
        <Text style={estilos.descripcion}>{texto.descripcionEntrar}</Text>
      </View>

      <View style={estilos.abajo}>
        {error && (
          <View style={estilos.aviso} accessibilityRole="alert">
            <Ionicons name="alert-circle" size={20} color={colores.error} />
            <Text style={estilos.avisoTexto}>{texto[error]}</Text>
          </View>
        )}

        <Pressable
          onPress={iniciarSesion}
          disabled={ocupado}
          accessibilityRole="button"
          style={({ pressed }) => [estilos.boton, (pressed || ocupado) && estilos.presionado]}
        >
          {ocupado ? (
            <ActivityIndicator color={colores.texto} />
          ) : (
            <Ionicons name="logo-google" size={20} color={colores.texto} />
          )}
          <Text style={estilos.botonTexto}>
            {ocupado ? texto.iniciandoSesion : texto.iniciarSesionGoogle}
          </Text>
        </Pressable>

        <Text style={estilos.nota}>{texto.sinContrasena}</Text>
      </View>
    </SafeAreaView>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    pantalla: { flex: 1, paddingHorizontal: 24, backgroundColor: colores.fondo },
    engranaje: {
      alignSelf: 'flex-end',
      marginTop: 8,
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colores.superficie,
      shadowColor: colores.sombra,
      shadowOpacity: 0.08,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
    },
    presionado: { opacity: 0.6 },
    centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    logos: { flexDirection: 'row', marginBottom: 28 },
    logo: {
      width: 84,
      height: 84,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colores.sombra,
      shadowOpacity: 0.15,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
    },
    logoMemoria: { backgroundColor: '#db2777', transform: [{ rotate: '-8deg' }], marginRight: -12 },
    logoDamas: { backgroundColor: '#2563eb', transform: [{ rotate: '8deg' }], marginTop: 16 },
    emoji: { fontSize: 40 },
    titulo: { fontSize: 34, fontWeight: '800', color: colores.texto, textAlign: 'center' },
    descripcion: {
      marginTop: 10,
      fontSize: 17,
      lineHeight: 24,
      color: colores.textoSuave,
      textAlign: 'center',
    },
    abajo: { paddingBottom: 16, gap: 14 },
    aviso: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      borderRadius: 12,
      backgroundColor: colores.errorFondo,
    },
    avisoTexto: { flex: 1, fontSize: 15, color: colores.error },
    boton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      height: 56,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colores.borde,
      backgroundColor: colores.superficie,
      shadowColor: colores.sombra,
      shadowOpacity: 0.08,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
    },
    botonTexto: { fontSize: 17, fontWeight: '600', color: colores.texto },
    nota: { fontSize: 13, color: colores.textoSuave, textAlign: 'center' },
  });
}
