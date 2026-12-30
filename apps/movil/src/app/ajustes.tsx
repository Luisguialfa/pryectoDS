// Importaciones
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { idiomas, textos } from '@salon/compartido';
import { useIdioma } from '../idioma/ContextoIdioma';
import { useSesion } from '../sesion/ContextoSesion';
import { colores } from '../tema';

// Hoja de ajustes que se abre con el engranaje: idioma y, con sesión iniciada, la cuenta.
export default function Ajustes() {
  const { idioma, texto, cambiarIdioma } = useIdioma();
  const { sesion, perfil, ocupado, cerrarSesion } = useSesion();

  const usuario = sesion?.user;
  const nombre = perfil?.nick ?? usuario?.user_metadata?.full_name ?? usuario?.email ?? '';

  async function salir() {
    router.back(); // se cierra la hoja; al quedar sin sesión se muestra la pantalla de entrada
    await cerrarSesion();
  }

  return (
    <View style={estilos.hoja}>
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

      <View style={estilos.grupo} accessibilityRole="radiogroup">
        {idiomas.map((codigo, indice) => {
          const elegido = codigo === idioma;
          return (
            <Pressable
              key={codigo}
              onPress={() => cambiarIdioma(codigo)}
              accessibilityRole="radio"
              accessibilityState={{ checked: elegido }}
              style={({ pressed }) => [
                estilos.opcion,
                indice > 0 && estilos.separador,
                pressed && estilos.presionada,
              ]}
            >
              <Text style={estilos.bandera}>{textos[codigo].banderaIdioma}</Text>
              <Text style={[estilos.nombre, elegido && estilos.nombreElegido]}>
                {textos[codigo].nombreIdioma}
              </Text>
              <Ionicons
                name={elegido ? 'checkmark-circle' : 'ellipse-outline'}
                size={24}
                color={elegido ? colores.primario : colores.borde}
              />
            </Pressable>
          );
        })}
      </View>

      {usuario && (
        <>
          <Text style={[estilos.seccion, estilos.seccionSiguiente]}>{texto.cuenta}</Text>
          <View style={estilos.grupo}>
            <View style={estilos.opcion}>
              <View style={estilos.inicial}>
                <Text style={estilos.inicialTexto}>{nombre.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={estilos.datos}>
                <Text style={estilos.nombre} numberOfLines={1}>{nombre}</Text>
                {usuario.email && (
                  <Text style={estilos.correo} numberOfLines={1}>{usuario.email}</Text>
                )}
              </View>
            </View>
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
    </View>
  );
}

const estilos = StyleSheet.create({
  hoja: { flex: 1, padding: 24, paddingTop: 28, backgroundColor: colores.fondo },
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
  grupo: { borderRadius: 16, overflow: 'hidden', backgroundColor: colores.superficie },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  separador: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colores.borde },
  presionada: { backgroundColor: colores.fondo },
  bandera: { fontSize: 24 },
  nombre: { flex: 1, fontSize: 17, color: colores.texto },
  nombreElegido: { fontWeight: '700' },
  seccionSiguiente: { marginTop: 24 },
  inicial: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.primario,
  },
  inicialTexto: { fontSize: 18, fontWeight: '700', color: colores.superficie },
  datos: { flex: 1 },
  correo: { marginTop: 2, fontSize: 14, color: colores.textoSuave },
  salir: { color: colores.error, fontWeight: '600' },
});
