import { useState } from 'react';
import { obtenerSalud, type RespuestaSalud } from '@salon/compartido';
import { useIdioma } from '../idioma/ControladorIdioma';

const URL_API = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
type ErrorConexion = 'faltaUrlApi' | 'errorConexion';

export default function PruebaConexion() {
  const { t } = useIdioma();
  const [cargando, setCargando] = useState(false);
  const [respuesta, setRespuesta] = useState<RespuestaSalud | null>(null);
  const [error, setError] = useState<ErrorConexion | null>(null);

  async function probarConexion() {
    setRespuesta(null);
    setError(null);

    if (!URL_API) {
      setError('faltaUrlApi');
      return;
    }

    setCargando(true);
    try {
      setRespuesta(await obtenerSalud(URL_API));
    } catch {
      setError('errorConexion');
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="pantalla">
      <section className="tarjeta" aria-labelledby="titulo">
        <h1 id="titulo">{t.titulo}</h1>
        <button type="button" onClick={probarConexion} disabled={cargando}>
          {cargando ? t.conectando : t.probarConexion}
        </button>

        <div className="resultado" aria-live="polite">
          {error && <p className="error">{t[error]}</p>}
          {respuesta && (
            <>
              <h2>{t.respuestaApi}</h2>
              <pre>{JSON.stringify(respuesta, null, 2)}</pre>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
