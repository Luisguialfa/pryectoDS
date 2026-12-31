import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { estiloDelTema, estilosDamas } from '@salon/compartido';
import Tablero from '../componentes/Tablero';
import { useIdioma } from '../idioma/ContextoIdioma';
import { usePartidaDamas } from '../partida/usePartidaDamas';
import { useEstilosTema, useTema, type Colores } from '../tema';

// Pantalla de una partida de Damas contra la computadora: dibuja el estado que manda el API.
export default function PartidaDamas() {
  const { tema, colores } = useTema(); // el tema se elige en Ajustes (engranaje)
  const estilos = useEstilosTema(crearEstilos);
  const { texto } = useIdioma();
  const partida = usePartidaDamas();
  const estilo = estiloDelTema(estilosDamas, tema);

  if (partida.preparando) {
    return (
      <View style={estilos.pantalla}>
        <ActivityIndicator size="large" color={colores.primario} />
        <Text style={estilos.info}>{texto.preparandoPartida}</Text>
      </View>
    );
  }

  if (partida.errorInicio || !partida.estado) {
    return (
      <View style={estilos.pantalla}>
        <Text style={[estilos.aviso, estilos.avisoError]}>{texto.errorPartida}</Text>
        <Boton icono="refresh" texto={texto.reintentar} alTocar={partida.nuevaPartida} />
      </View>
    );
  }

  return (
    <View style={estilos.pantalla}>
      <Text style={estilos.modo}>{texto.contraComputadora}</Text>

      <Tablero
        tablero={partida.estado.tablero}
        estilo={estilo}
        resaltadas={partida.resaltadas}
        destinos={partida.destinos}
        marcadas={partida.ultimaComputadora}
        alTocar={partida.tocar}
      />

      <View style={estilos.estado} accessibilityLiveRegion="polite">
        {partida.ocupado && <ActivityIndicator color={colores.primario} />}
        <Text style={[estilos.mensaje, partida.terminada && estilos.mensajeFinal]}>
          {texto[partida.mensaje]}
        </Text>
      </View>

      {partida.aviso && <Text style={[estilos.aviso, estilos.avisoError]}>{texto[partida.aviso]}</Text>}

      <Boton icono="refresh" texto={texto.nuevaPartida} alTocar={partida.nuevaPartida} />
    </View>
  );
}

type PropsBoton = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  alTocar: () => void;
};

function Boton({ icono, texto, alTocar }: PropsBoton) {
  const { colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  return (
    <Pressable
      onPress={alTocar}
      accessibilityRole="button"
      style={({ pressed }) => [estilos.boton, pressed && estilos.presionado]}
    >
      <Ionicons name={icono} size={20} color={colores.primario} />
      <Text style={estilos.textoBoton}>{texto}</Text>
    </Pressable>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    pantalla: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 16, backgroundColor: colores.fondo },
    modo: { fontSize: 14, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', color: colores.textoSuave },
    info: { fontSize: 16, color: colores.textoSuave },
    estado: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28 },
    mensaje: { fontSize: 17, fontWeight: '600', color: colores.texto, textAlign: 'center' },
    mensajeFinal: { fontSize: 22, fontWeight: '800' },
    aviso: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, fontSize: 15, textAlign: 'center', overflow: 'hidden' },
    avisoError: { color: colores.error, backgroundColor: colores.errorFondo },
    boton: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 24, backgroundColor: colores.superficie },
    presionado: { opacity: 0.7 },
    textoBoton: { fontSize: 16, fontWeight: '600', color: colores.primario },
  });
}
