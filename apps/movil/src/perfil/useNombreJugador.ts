import { useSesion } from '../sesion/ContextoSesion';

// Nombre que se muestra del jugador: su nick; si el perfil aún no llega, el de Google o el correo.
export function useNombreJugador(): string {
  const { sesion, perfil } = useSesion();
  const usuario = sesion?.user;
  return perfil?.nick ?? usuario?.user_metadata?.full_name ?? usuario?.email ?? '';
}
