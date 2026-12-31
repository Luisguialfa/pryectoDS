import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { NICK_MAXIMO, revisarNick, type Textos } from '@salon/compartido';
import Avatar from '../componentes/Avatar';
import SelectorIdioma from '../componentes/SelectorIdioma';
import { useIdioma } from '../idioma/ContextoIdioma';
import { useNombreJugador } from '../perfil/useNombreJugador';
import { useSesion } from '../sesion/ContextoSesion';
import { useEstilosTema, useTema, type Colores } from '../tema';

// Pantalla del perfil (SCRUM-19): nick, nivel de experiencia e idioma preferido.
export default function Perfil() {
  const { colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  const { texto } = useIdioma();
  const { sesion, perfil, guardarPerfil } = useSesion();
  const nombre = useNombreJugador();

  const [borrador, setBorrador] = useState(perfil?.nick ?? '');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ clave: keyof Textos; esError: boolean } | null>(null);

  // Si el perfil llega o cambia (por ejemplo, después de guardar), el campo muestra el nick guardado.
  useEffect(() => {
    if (perfil) setBorrador(perfil.nick);
  }, [perfil?.nick]);

  const problema = revisarNick(borrador);
  const sinCambios = !perfil || borrador.trim() === perfil.nick;

  async function guardarNick() {
    if (problema) {
      setMensaje({ clave: problema, esError: true });
      return;
    }
    setGuardando(true);
    setMensaje(null);
    const listo = await guardarPerfil({ nick: borrador.trim() });
    setGuardando(false);
    setMensaje(listo ? { clave: 'perfilGuardado', esError: false } : { clave: 'errorGuardarPerfil', esError: true });
  }

  return (
    <KeyboardAvoidingView style={estilos.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <View style={estilos.tarjeta}>
          <Avatar nombre={nombre} tamano={80} />
          <Text style={estilos.nombre} numberOfLines={1}>{nombre}</Text>
          {sesion?.user.email && <Text style={estilos.correo}>{sesion.user.email}</Text>}
          <View style={estilos.nivel}>
            <Ionicons name="trophy" size={16} color={colores.primario} />
            <Text style={estilos.textoNivel}>{`${texto.nivel} ${perfil?.nivel ?? 1}`}</Text>
          </View>
        </View>

        {!perfil && <Text style={[estilos.aviso, estilos.avisoError]}>{texto.errorPerfil}</Text>}

        <Text style={estilos.seccion}>{texto.nick}</Text>
        <View style={estilos.grupo}>
          <View style={estilos.fila}>
            <TextInput
              value={borrador}
              onChangeText={(valor) => {
                setBorrador(valor);
                setMensaje(null);
              }}
              editable={!!perfil && !guardando}
              maxLength={NICK_MAXIMO}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={guardarNick}
              accessibilityLabel={texto.nick}
              style={estilos.entrada}
              selectionColor={colores.primario}
            />
            <Text style={estilos.contador}>{`${borrador.trim().length}/${NICK_MAXIMO}`}</Text>
          </View>
        </View>

        {mensaje && (
          <Text style={[estilos.aviso, mensaje.esError ? estilos.avisoError : estilos.avisoBien]}>
            {texto[mensaje.clave]}
          </Text>
        )}

        <Pressable
          onPress={guardarNick}
          disabled={sinCambios || guardando}
          accessibilityRole="button"
          style={({ pressed }) => [
            estilos.boton,
            (sinCambios || guardando) && estilos.botonApagado,
            pressed && estilos.presionado,
          ]}
        >
          {guardando && <ActivityIndicator color={colores.sobrePrimario} />}
          <Text style={estilos.textoBoton}>{guardando ? texto.guardando : texto.guardar}</Text>
        </Pressable>

        <Text style={[estilos.seccion, estilos.seccionSiguiente]}>{texto.idiomaPreferido}</Text>
        <SelectorIdioma />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    contenido: { padding: 24, gap: 8 },
    tarjeta: {
      alignItems: 'center',
      gap: 6,
      padding: 24,
      marginBottom: 16,
      borderRadius: 20,
      backgroundColor: colores.superficie,
    },
    nombre: { marginTop: 8, fontSize: 22, fontWeight: '800', color: colores.texto },
    correo: { fontSize: 14, color: colores.textoSuave },
    nivel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 8,
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 16,
      backgroundColor: colores.fondo,
    },
    textoNivel: { fontSize: 15, fontWeight: '700', color: colores.primario },
    seccion: {
      marginBottom: 4,
      marginLeft: 4,
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      color: colores.textoSuave,
    },
    seccionSiguiente: { marginTop: 24 },
    grupo: { borderRadius: 16, overflow: 'hidden', backgroundColor: colores.superficie },
    fila: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
    entrada: { flex: 1, paddingVertical: 16, fontSize: 17, color: colores.texto },
    contador: { fontSize: 13, color: colores.textoSuave },
    aviso: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, fontSize: 15, overflow: 'hidden' },
    avisoError: { color: colores.error, backgroundColor: colores.errorFondo },
    avisoBien: { color: colores.bien, backgroundColor: colores.bienFondo },
    boton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 8,
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: colores.primario,
    },
    botonApagado: { opacity: 0.4 },
    presionado: { opacity: 0.7 },
    textoBoton: { fontSize: 17, fontWeight: '700', color: colores.sobrePrimario },
  });
}
