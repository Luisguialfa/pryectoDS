import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as WebBrowser from 'expo-web-browser';
import type { Session } from '@supabase/supabase-js';
import {
  actualizarPerfil,
  inicializarPerfil,
  type CambiosPerfil,
  type Perfil,
  type Textos,
} from '@salon/compartido';
import { urlApi } from '../servicios/api';
import { supabase } from '../servicios/supabase';

// Control de Acceso: quién inició sesión y cómo entrar o salir.
type ValorSesion = {
  sesion: Session | null;
  perfil: Perfil | null;
  cargando: boolean;              // true mientras se revisa si ya había una sesión guardada
  ocupado: boolean;               // true mientras se entra o se sale
  error: keyof Textos | null;     // clave del texto a mostrar, así sale en el idioma elegido
  iniciarSesion: () => Promise<void>;
  cerrarSesion: () => Promise<void>;
  // Guarda nick y/o idioma en el API. Devuelve true si se guardó.
  guardarPerfil: (cambios: CambiosPerfil) => Promise<boolean>;
};

const ContextoSesion = createContext<ValorSesion | null>(null);

// Dirección a la que Supabase devuelve después de Google. Usa el esquema de la app (app.json → scheme)
// y no exp://IP:8081, porque Supabase rechaza las direcciones con una IP aunque estén en Redirect URLs.
// En el iPhone, la ventana de inicio de sesión atrapa esta dirección y se la entrega a la app,
// así que también funciona dentro de Expo Go.
const REDIRECCION = 'salondejuegos://auth';

// Saca un parámetro de la dirección con la que Google/Supabase devuelven a la app.
// Puede venir después de "?" o de "#".
function leerParametro(url: string, nombre: string): string | null {
  const encontrado = url.match(new RegExp(`[?&#]${nombre}=([^&#]*)`));
  return encontrado ? decodeURIComponent(encontrado[1]) : null;
}

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<keyof Textos | null>(supabase ? null : 'faltaSupabase');

  // Al abrir la app se recupera la sesión guardada y se escuchan los cambios (entrar, salir, renovar).
  useEffect(() => {
    if (!supabase) {
      setCargando(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => setSesion(nuevaSesion));
    return () => data.subscription.unsubscribe();
  }, []);

  // Con cada jugador nuevo se pide su perfil al API: se crea en el primer ingreso y luego se reutiliza.
  const token = sesion?.access_token;
  const idUsuario = sesion?.user.id;
  useEffect(() => {
    if (!token || !urlApi) {
      setPerfil(null);
      return;
    }
    let vigente = true;
    inicializarPerfil(urlApi, token)
      .then((datos) => vigente && setPerfil(datos))
      .catch(() => vigente && setPerfil(null)); // sin API se puede seguir usando la app
    return () => {
      vigente = false;
    };
    // Solo cuando cambia el jugador, no cada vez que se renueva el token.
  }, [idUsuario]);

  async function iniciarSesion() {
    if (!supabase) return;
    setError(null);
    setOcupado(true);
    try {
      const { data, error: errorUrl } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: REDIRECCION, skipBrowserRedirect: true },
      });
      if (errorUrl || !data.url) throw errorUrl;

      // Abre Google dentro de la app y espera a que Supabase devuelva a la dirección de redirección.
      const resultado = await WebBrowser.openAuthSessionAsync(data.url, REDIRECCION);
      if (resultado.type !== 'success') {
        setError('inicioCancelado');
        return;
      }

      const codigo = leerParametro(resultado.url, 'code');
      if (!codigo) {
        // Google rechazó el acceso o el jugador no dio permiso.
        setError(leerParametro(resultado.url, 'error') === 'access_denied' ? 'inicioCancelado' : 'errorInicioSesion');
        return;
      }
      const { error: errorCodigo } = await supabase.auth.exchangeCodeForSession(codigo);
      if (errorCodigo) throw errorCodigo;
    } catch {
      setError('errorInicioSesion');
    } finally {
      setOcupado(false);
    }
  }

  async function guardarPerfil(cambios: CambiosPerfil): Promise<boolean> {
    const tokenActual = sesion?.access_token;
    if (!urlApi || !tokenActual) return false;
    try {
      setPerfil(await actualizarPerfil(urlApi, tokenActual, cambios));
      return true;
    } catch {
      return false;
    }
  }

  async function cerrarSesion() {
    if (!supabase) return;
    setOcupado(true);
    try {
      // 'local' cierra la sesión solo en este teléfono.
      const { error: errorCierre } = await supabase.auth.signOut({ scope: 'local' });
      if (errorCierre) setError('errorCierreSesion');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <ContextoSesion.Provider
      value={{ sesion, perfil, cargando, ocupado, error, iniciarSesion, cerrarSesion, guardarPerfil }}
    >
      {children}
    </ContextoSesion.Provider>
  );
}

// Uso en una pantalla: const { sesion, iniciarSesion } = useSesion();
export function useSesion(): ValorSesion {
  const valor = useContext(ContextoSesion);
  if (!valor) throw new Error('useSesion debe usarse dentro de ProveedorSesion');
  return valor;
}
