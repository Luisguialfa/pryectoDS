import type { Perfil, RespuestaSalud } from './tipos';

const TIEMPO_MAXIMO_MS = 8000;

// Hace una petición al API y devuelve el JSON. Cada app indica su propia urlApi.
async function pedirJson<T>(urlApi: string, ruta: string, opciones: RequestInit = {}): Promise<T> {
  // Sin este límite, una dirección equivocada deja la pantalla cargando mucho tiempo.
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS);

  try {
    const respuesta = await fetch(`${urlApi}${ruta}`, { ...opciones, signal: control.signal });
    if (!respuesta.ok) {
      throw new Error(`El API respondió con el estado ${respuesta.status}`);
    }
    return (await respuesta.json()) as T;
  } finally {
    clearTimeout(temporizador);
  }
}

export function obtenerSalud(urlApi: string): Promise<RespuestaSalud> {
  return pedirJson<RespuestaSalud>(urlApi, '/api/salud');
}

// Crea el perfil en el primer ingreso y lo reutiliza en los siguientes.
// El token es el access_token de la sesión de Supabase.
export function inicializarPerfil(urlApi: string, token: string): Promise<Perfil> {
  return pedirJson<Perfil>(urlApi, '/api/perfil/inicializar', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}
