import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ProveedorIdioma, useIdioma } from '../idioma/ContextoIdioma';
import { useIdiomaDelPerfil } from '../perfil/useIdiomaDelPerfil';
import { ProveedorSesion, useSesion } from '../sesion/ContextoSesion';
import { ProveedorTema, useEstilosTema, useTema, type Colores } from '../tema';

// Todas las pantallas quedan dentro del idioma, la sesión y el tema, así todas los comparten.
export default function Layout() {
  return (
    <ProveedorIdioma>
      <ProveedorSesion>
        <ProveedorTema>
          <Pantallas />
        </ProveedorTema>
      </ProveedorSesion>
    </ProveedorIdioma>
  );
}

function Pantallas() {
  const { tema, colores } = useTema();
  const estilos = useEstilosTema(crearEstilos);
  const { texto } = useIdioma();
  const { sesion, cargando } = useSesion();
  const conSesion = !!sesion;
  useIdiomaDelPerfil(); // al entrar, aplica el idioma guardado en el perfil

  return (
    <>
      {/* Hora y batería del teléfono: oscuras en el tema claro y claras en el oscuro. */}
      <StatusBar style={tema === 'oscuro' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerTransparent: false,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colores.fondo },
          headerTintColor: colores.texto,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colores.fondo },
        }}
      >
        {/* Solo con sesión iniciada: el salón y los juegos. */}
        <Stack.Protected guard={conSesion}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="juego/[id]" options={{ title: '' }} />
          <Stack.Screen name="perfil" options={{ title: texto.perfil }} />
        </Stack.Protected>

        {/* Solo sin sesión: la pantalla de entrada. Va antes de las demás para que
            sea la que se abre cuando el salón está bloqueado. */}
        <Stack.Protected guard={!conSesion}>
          <Stack.Screen name="entrar" options={{ headerShown: false }} />
        </Stack.Protected>

        {/* Siempre disponibles: los ajustes (para cambiar el idioma antes de entrar) y la vuelta de Google. */}
        <Stack.Screen
          name="ajustes"
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.6, 0.95], // se puede subir para ver todos los ajustes
            sheetGrabberVisible: true,
            sheetCornerRadius: 28,
            headerShown: false,
            contentStyle: { backgroundColor: colores.fondo },
          }}
        />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
      </Stack>

      {/* Mientras se revisa si ya había una sesión guardada. */}
      {cargando && (
        <View style={estilos.cargando} accessibilityLabel={texto.verificandoSesion}>
          <ActivityIndicator size="large" color={colores.primario} />
        </View>
      )}
    </>
  );
}

function crearEstilos(colores: Colores) {
  return StyleSheet.create({
    cargando: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colores.fondo,
    },
  });
}
