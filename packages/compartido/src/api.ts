import type {
  CambiosPerfil,
  MovimientosDisponibles,
  Partida,
  Perfil,
  RespuestaSalud,
  ResultadoJugada,
} from './tipos';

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

// Perfil del jugador que inició sesión (nick, idioma preferido y nivel).
export function obtenerPerfil(urlApi: string, token: string): Promise<Perfil> {
  return pedirJson<Perfil>(urlApi, '/api/perfil', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

// Guarda el nick y/o el idioma preferido y devuelve el perfil actualizado.
export function actualizarPerfil(urlApi: string, token: string, cambios: CambiosPerfil): Promise<Perfil> {
  return enviarJson<Perfil>(urlApi, '/api/perfil', token, cambios, 'PUT');
}

// Petición con JSON y la sesión del jugador.
function enviarJson<T>(
  urlApi: string,
  ruta: string,
  token: string,
  cuerpo: unknown,
  metodo: 'POST' | 'PUT' = 'POST',
): Promise<T> {
  return pedirJson<T>(urlApi, ruta, {
    method: metodo,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
}

// Crea una partida nueva. La configuración depende del juego,
// por ejemplo para Damas: { modo: 'computadora', dimension: 8 }.
export function iniciarPartida<Estado>(
  urlApi: string,
  token: string,
  juego: string,
  configuracion: Record<string, unknown>,
): Promise<Partida<Estado>> {
  return enviarJson(urlApi, '/api/juegos/inicializar', token, { juego, configuracion });
}

// Envía una jugada al motor del juego. Si se juega contra la computadora,
// el estado que vuelve ya incluye la respuesta de la computadora.
export function enviarJugada<Estado, Jugada>(
  urlApi: string,
  token: string,
  juego: string,
  estado: Estado,
  movimiento: Jugada,
): Promise<ResultadoJugada<Estado>> {
  return enviarJson(urlApi, '/api/juegos/movimiento', token, { juego, estado, movimiento });
}

// Jugadas que el jugador puede hacer en este estado. Las calcula el motor del API,
// así la app las marca en el tablero sin conocer las reglas del juego.
export function consultarMovimientosDisponibles<Estado, Jugada>(
  urlApi: string,
  token: string,
  juego: string,
  estado: Estado,
): Promise<MovimientosDisponibles<Jugada>> {
  return enviarJson(urlApi, '/api/juegos/movimientos-disponibles', token, { juego, estado });
}
