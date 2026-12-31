// Importaciones
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Avatar from '../componentes/Avatar';
import SelectorIdioma from '../componentes/SelectorIdioma';
import SelectorTema from '../componentes/SelectorTema';
import { useIdioma } from '../idioma/ContextoIdioma';
import { useNombreJugador } from '../perfil/useNombreJugador';
import { useSesion } from '../sesion/ContextoSesion';
import { useEstilosTema, useTema, type Colores } from '../tema';

// Hoja de ajustes que se abre con el engranaje: idioma, tema (claro u oscuro) y, con sesión iniciada, la cuenta.
export default function Ajustes() {
  const { colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  const { texto } = useIdioma();
  const { sesion, ocupado, cerrarSesion } = useSesion();
  const nombre = useNombreJugador();
  const usuario = sesion?.user;

  function abrirPerfil() {
    router.back(); // primero se cierra la hoja
    router.push('/perfil');
  }

  async function salir() {
    router.back(); // se cierra la hoja; al quedar sin sesión se muestra la pantalla de entrada
    await cerrarSesion();
  }

  return (
    <ScrollView style={estilos.hoja} contentContainerStyle={estilos.contenido}>
      <View style={estilos.cabecera}>
        <Text style={estilos.titulo}>{texto.ajustes}</Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={texto.cerrar}
          hitSlop={8}
          style={estilos.cerrar}
        >
          <Ionicons name="close" size={20} color={colores.textoSuave} />
        </Pressable>
      </View>

      <Text style={estilos.seccion}>{texto.idioma}</Text>
      <SelectorIdioma />

      <Text style={[estilos.seccion, estilos.seccionSiguiente]}>{texto.tema}</Text>
      <SelectorTema />

      {usuario && (
        <>
          <Text style={[estilos.seccion, estilos.seccionSiguiente]}>{texto.cuenta}</Text>
          <View style={estilos.grupo}>
            <Pressable
              onPress={abrirPerfil}
              accessibilityRole="button"
              accessibilityHint={texto.verPerfil}
              style={({ pressed }) => [estilos.opcion, pressed && estilos.presionada]}
            >
              <Avatar nombre={nombre} />
              <View style={estilos.datos}>
                <Text style={estilos.nombre} numberOfLines={1}>{nombre}</Text>
                {usuario.email && (
                  <Text style={estilos.correo} numberOfLines={1}>{usuario.email}</Text>
                )}
              </View>
              <Ionicons name="chevron-forward" size={20} color={colores.textoSuave} />
            </Pressable>
            <Pressable
              onPress={salir}
              disabled={ocupado}
              accessibilityRole="button"
              style={({ pressed }) => [estilos.opcion, estilos.separador, pressed && estilos.presionada]}
            >
              {ocupado ? (
                <ActivityIndicator color={colores.error} />
              ) : (
                <Ionicons name="log-out-outline" size={22} color={colores.error} />
              )}
              <Text style={[estilos.nombre, estilos.salir]}>
                {ocupado ? texto.cerrandoSesion : texto.cerrarSesion}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </ScrollView>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    hoja: { flex: 1, backgroundColor: colores.fondo },
    contenido: { padding: 24, paddingTop: 28, paddingBottom: 40 },
    cabecera: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
    titulo: { flex: 1, fontSize: 24, fontWeight: '800', color: colores.texto },
    cerrar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colores.borde,
    },
    seccion: {
      marginBottom: 8,
      marginLeft: 4,
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      color: colores.textoSuave,
    },
    seccionSiguiente: { marginTop: 24 },
    grupo: { borderRadius: 16, overflow: 'hidden', backgroundColor: colores.superficie },
    opcion: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
    separador: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colores.borde },
    presionada: { backgroundColor: colores.fondo },
    nombre: { flex: 1, fontSize: 17, color: colores.texto },
    datos: { flex: 1 },
    correo: { marginTop: 2, fontSize: 14, color: colores.textoSuave },
    salir: { color: colores.error, fontWeight: '600' },
  });
}
