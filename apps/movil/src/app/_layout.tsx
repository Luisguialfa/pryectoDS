import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ProveedorIdioma, useIdioma } from '../idioma/ContextoIdioma';
import { colores } from '../tema';

// Todas las pantallas quedan dentro del ProveedorIdioma, así cambian de idioma juntas.
export default function Layout() {
  return (
    <ProveedorIdioma>
      <Pantallas />
      <StatusBar style="dark" />
    </ProveedorIdioma>
  );
}

function Pantallas() {
  const { t } = useIdioma();

  return (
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
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="ajustes"
        options={{
          presentation: 'formSheet',
          sheetAllowedDetents: [0.45],
          sheetGrabberVisible: true,
          sheetCornerRadius: 28,
          headerShown: false,
          contentStyle: { backgroundColor: colores.fondo },
        }}
      />
      <Stack.Screen name="juego/[id]" options={{ title: '' }} />
      <Stack.Screen name="conexion" options={{ title: t.probarConexion }} />
    </Stack>
  );
}
