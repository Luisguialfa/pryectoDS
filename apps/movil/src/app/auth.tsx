import { Redirect } from 'expo-router';
import { useSesion } from '../sesion/ContextoSesion';

// Google devuelve a esta dirección (…/auth?code=…). El código lo procesa ContextoSesion;
// si la app llega a abrir esta ruta, se manda al jugador a la pantalla que le corresponde.
export default function Auth() {
  const { sesion } = useSesion();
  return <Redirect href={sesion ? '/' : '/entrar'} />;
}
