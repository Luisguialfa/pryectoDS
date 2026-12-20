import PruebaConexion from './pantallas/PruebaConexion';
import ControlAcceso from './pantallas/ControlAcceso';
import EjemploTablero from './pantallas/EjemploTablero';

export default function App() {
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('prueba') === 'tablero') {
    return <EjemploTablero />;
  }

  return (
    <ControlAcceso>
      <PruebaConexion />
    </ControlAcceso>
  );
}
