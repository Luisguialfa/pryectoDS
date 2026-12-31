import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { idiomas, textos, type Idioma } from '@salon/compartido';
import { useIdioma } from '../idioma/ContextoIdioma';
import { useSesion } from '../sesion/ContextoSesion';
import { useEstilosTema, useTema, type Colores } from '../tema';

// Lista de idiomas para elegir. Se usa en Ajustes y en el Perfil.
// El cambio se ve de inmediato; con sesión iniciada también se guarda en el perfil (API).
export default function SelectorIdioma() {
  const { colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  const { idioma, cambiarIdioma } = useIdioma();
  const { sesion, guardarPerfil } = useSesion();

  function elegir(codigo: Idioma) {
    if (codigo === idioma) return;
    cambiarIdioma(codigo);
    if (sesion) guardarPerfil({ idioma: codigo });
  }

  return (
    <View style={estilos.grupo} accessibilityRole="radiogroup">
      {idiomas.map((codigo, indice) => {
        const elegido = codigo === idioma;
        return (
          <Pressable
            key={codigo}
            onPress={() => elegir(codigo)}
            accessibilityRole="radio"
            accessibilityState={{ checked: elegido }}
            style={({ pressed }) => [estilos.opcion, indice > 0 && estilos.separador, pressed && estilos.presionada]}
          >
            <Text style={estilos.bandera}>{textos[codigo].banderaIdioma}</Text>
            <Text style={[estilos.nombre, elegido && estilos.nombreElegido]}>{textos[codigo].nombreIdioma}</Text>
            <Ionicons
              name={elegido ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={elegido ? colores.primario : colores.borde}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    grupo: { borderRadius: 16, overflow: 'hidden', backgroundColor: colores.superficie },
    opcion: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
    separador: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colores.borde },
    presionada: { backgroundColor: colores.fondo },
    bandera: { fontSize: 24 },
    nombre: { flex: 1, fontSize: 17, color: colores.texto },
    nombreElegido: { fontWeight: '700' },
  });
}
