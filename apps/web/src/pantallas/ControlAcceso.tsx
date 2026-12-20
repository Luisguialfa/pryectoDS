import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../servicios/supabase';
import { useIdioma } from '../idioma/ControladorIdioma';
import SelectorIdioma from '../idioma/SelectorIdioma';

const urlRetorno = new URL(window.location.href);
const fragmentoRetorno = new URLSearchParams(urlRetorno.hash.slice(1));
const errorRetorno = urlRetorno.searchParams.has('error') || fragmentoRetorno.has('error');
type ErrorAcceso = 'errorInicioSesion' | 'errorCierreSesion';

export default function ControlAcceso({ children }: { children: ReactNode }) {
  const { t } = useIdioma();
  const [sesion, setSesion] = useState<Session | null>(null);
  const [verificando, setVerificando] = useState(Boolean(supabase));
  const [iniciando, setIniciando] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [error, setError] = useState<ErrorAcceso | null>(errorRetorno ? 'errorInicioSesion' : null);

  useEffect(() => {
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((evento, nuevaSesion) => {
      setSesion(nuevaSesion);
      setVerificando(false);
      setIniciando(false);

      if (nuevaSesion) {
        setError(null);
      } else if (evento === 'INITIAL_SESSION' && urlRetorno.searchParams.has('code')) {
        setError('errorInicioSesion');
      }
    });

    return () => data.subscription.unsubscribe();
  }, []);

  async function iniciarSesion() {
    if (!supabase) return;

    setError(null);
    setIniciando(true);

    try {
      const { error: errorAcceso } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}${window.location.pathname}` },
      });

      if (errorAcceso) throw errorAcceso;
    } catch {
      setError('errorInicioSesion');
      setIniciando(false);
    }
  }

  async function cerrarSesion() {
    if (!supabase) return;

    setError(null);
    setCerrando(true);

    try {
      const { error: errorCierre } = await supabase.auth.signOut({ scope: 'local' });
      if (errorCierre) throw errorCierre;
    } catch {
      setError('errorCierreSesion');
    } finally {
      setCerrando(false);
    }
  }

  if (sesion) {
    return (
      <div className="aplicacion-autenticada">
        <header className="barra-sesion">
          <span>{sesion.user.email ?? t.sesionIniciada}</span>
          <SelectorIdioma />
          <button type="button" onClick={cerrarSesion} disabled={cerrando}>
            {cerrando ? t.cerrandoSesion : t.cerrarSesion}
          </button>
          {error && <p className="error" role="alert">{t[error]}</p>}
        </header>
        {children}
      </div>
    );
  }

  return (
    <main className="pantalla">
      <section className="tarjeta" aria-labelledby="titulo">
        <h1 id="titulo">{t.titulo}</h1>
        <SelectorIdioma />

        <button type="button" onClick={iniciarSesion} disabled={!supabase || verificando || iniciando || cerrando}>
          {verificando ? t.verificandoSesion : iniciando ? t.iniciandoSesion : t.iniciarSesionGoogle}
        </button>

        <div className="resultado" aria-live="polite">
          {!supabase && <p className="error">{t.faltaSupabase}</p>}
          {error && <p className="error">{t[error]}</p>}
        </div>
      </section>
    </main>
  );
}
