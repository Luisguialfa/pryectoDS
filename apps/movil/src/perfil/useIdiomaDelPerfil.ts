import { useEffect } from 'react';
import { useIdioma } from '../idioma/ContextoIdioma';
import { useSesion } from '../sesion/ContextoSesion';

// Preferencias: en un teléfono donde el jugador todavía no eligió idioma, se usa el del perfil
// (así, al entrar en un dispositivo nuevo, la app sale en el idioma que tenía guardado).
// Si ya eligió uno en este teléfono, manda ese: lo guardado en el teléfono tiene prioridad.
export function useIdiomaDelPerfil() {
  const { perfil } = useSesion();
  const { idioma, cambiarIdioma, cargado, elegidoPorJugador } = useIdioma();
  const preferido = perfil?.idioma;

  useEffect(() => {
    if (cargado && !elegidoPorJugador && preferido && preferido !== idioma) cambiarIdioma(preferido);
    // Solo cuando llega el idioma del perfil o termina de leerse lo guardado.
  }, [preferido, cargado]);
}
