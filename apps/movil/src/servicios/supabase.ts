// Necesario para que supabase-js funcione en React Native.
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const clavePublica = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

// Es null si faltan las variables en .env.local; las pantallas muestran un aviso en ese caso.
export const supabase =
  url && clavePublica
    ? createClient(url, clavePublica, {
        auth: {
          storage: AsyncStorage,      // la sesión se guarda en el teléfono y sobrevive al cerrar la app
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,  // en el móvil el código de Google se procesa a mano
          flowType: 'pkce',
        },
      })
    : null;

// Renueva el token solo mientras la app está en pantalla.
if (supabase) {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
