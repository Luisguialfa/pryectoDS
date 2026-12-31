import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { estiloDelTema, estilosDamas, temas, type Tema, type Textos } from '@salon/compartido';
import { useIdioma } from '../idioma/ContextoIdioma';
import { paletas, useEstilosTema, useTema, type Colores } from '../tema';

const NOMBRES: Record<Tema, keyof Textos> = { claro: 'temaClaro', oscuro: 'temaOscuro' };
const ICONOS: Record<Tema, keyof typeof Ionicons.glyphMap> = { claro: 'sunny', oscuro: 'moon' };

// Opciones Claro / Oscuro en Ajustes. Cada una muestra cómo se verían la app y el tablero.
export default function SelectorTema() {
  const { texto } = useIdioma();
  const { tema: actual, colores, cambiarTema } = useTema();
  const estilos = useEstilosTema(crearEstilos);

  return (
    <View style={estilos.grupo} accessibilityRole="radiogroup">
      {temas.map((tema, indice) => {
        const elegido = tema === actual;
        return (
          <Pressable
            key={tema}
            onPress={() => cambiarTema(tema)}
            accessibilityRole="radio"
            accessibilityState={{ checked: elegido }}
            style={({ pressed }) => [estilos.opcion, indice > 0 && estilos.separador, pressed && estilos.presionada]}
          >
            <Muestra tema={tema} />
            <Ionicons name={ICONOS[tema]} size={18} color={colores.textoSuave} />
            <Text style={[estilos.nombre, elegido && estilos.nombreElegido]}>{texto[NOMBRES[tema]]}</Text>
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

// Miniatura del tema: el fondo de la app con dos casillas del tablero de Damas de ese tema.
function Muestra({ tema }: { tema: Tema }) {
  const paleta = paletas[tema];
  const tablero = estiloDelTema(estilosDamas, tema);
  const fondos = Object.values(tablero.fondos);
  const fichas = Object.values(tablero.fichas);
  return (
    <View style={[muestra.marco, { backgroundColor: paleta.fondo, borderColor: paleta.borde }]}>
      <View style={[muestra.tablero, { borderColor: tablero.borde }]}>
        {[0, 1].map((i) => (
          <View key={i} style={[muestra.casilla, { backgroundColor: fondos[i % fondos.length] }]}>
            <View style={[muestra.ficha, { backgroundColor: fichas[i].color, borderColor: fichas[i].borde }]} />
          </View>
        ))}
      </View>
    </View>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    grupo: { borderRadius: 16, overflow: 'hidden', backgroundColor: colores.superficie },
    opcion: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
    separador: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colores.borde },
    presionada: { backgroundColor: colores.fondo },
    nombre: { flex: 1, fontSize: 17, color: colores.texto },
    nombreElegido: { fontWeight: '700' },
  });
}

// La miniatura usa los colores del tema que muestra, no los del tema actual.
const muestra = StyleSheet.create({
  marco: { padding: 6, borderRadius: 10, borderWidth: 1 },
  tablero: { flexDirection: 'row', borderWidth: 2, borderRadius: 4, overflow: 'hidden' },
  casilla: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  ficha: { width: 15, height: 15, borderRadius: 8, borderWidth: 1.5 },
});
