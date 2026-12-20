import { useState } from 'react';
import { obtenerSalud, textos, type RespuestaSalud } from '@salon/compartido';

const URL_API = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
const t = textos.es;

export default function PruebaConexion() {
  const [cargando, setCargando] = useState(false);
  const [respuesta, setRespuesta] = useState<RespuestaSalud | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function probarConexion() {
    setRespuesta(null);
    setError(null);

    if (!URL_API) {
      setError(t.faltaUrlApi);
      return;
    }

    setCargando(true);
    try {
      setRespuesta(await obtenerSalud(URL_API));
    } catch {
      setError(t.errorConexion);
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
          {error && <p className="error">{error}</p>}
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
