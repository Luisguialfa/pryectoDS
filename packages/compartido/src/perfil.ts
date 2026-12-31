// Reglas del perfil que la web y el móvil revisan antes de enviar al API.
// El API vuelve a revisarlas (servicioPerfiles.js), así que deben coincidir.

export const NICK_MAXIMO = 20;

// Devuelve la clave del texto con el problema del nick, o null si se puede guardar.
export function revisarNick(nick: string): 'nickVacio' | 'nickMuyLargo' | null {
  const limpio = nick.trim();
  if (limpio.length === 0) return 'nickVacio';
  if (limpio.length > NICK_MAXIMO) return 'nickMuyLargo';
  return null;
}
