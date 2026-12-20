import type { RespuestaSalud } from './tipos';

const TIEMPO_MAXIMO_MS = 8000;

// Hace una petición GET y devuelve el JSON. Cada app indica su propia urlApi.
async function obtenerJson<T>(urlApi: string, ruta: string): Promise<T> {
  // Sin este límite, una dirección equivocada deja la pantalla cargando mucho tiempo.
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS);

  try {
    const respuesta = await fetch(`${urlApi}${ruta}`, { signal: control.signal });
    if (!respuesta.ok) {
      throw new Error(`El API respondió con el estado ${respuesta.status}`);
    }
    return (await respuesta.json()) as T;
  } finally {
    clearTimeout(temporizador);
  }
}

export function obtenerSalud(urlApi: string): Promise<RespuestaSalud> {
  return obtenerJson<RespuestaSalud>(urlApi, '/api/salud');
}
