// Importaciones
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { idiomas, textos } from '@salon/compartido';
import { useIdioma } from '../idioma/ContextoIdioma';
import { colores } from '../tema';

// Hoja de ajustes que se abre con el engranaje. Por ahora solo tiene el idioma.
export default function Ajustes() {
  const { idioma, texto, cambiarIdioma } = useIdioma();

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
});
