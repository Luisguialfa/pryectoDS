import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { textos } from '@salon/compartido';
import { supabase } from '../servicios/supabase';

const t = textos.es;
const urlRetorno = new URL(window.location.href);
const fragmentoRetorno = new URLSearchParams(urlRetorno.hash.slice(1));
const errorRetorno = urlRetorno.searchParams.has('error') || fragmentoRetorno.has('error');

export default function ControlAcceso({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [verificando, setVerificando] = useState(Boolean(supabase));
  const [iniciando, setIniciando] = useState(false);
  const [error, setError] = useState<string | null>(errorRetorno ? t.errorInicioSesion : null);

  useEffect(() => {
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((evento, nuevaSesion) => {
      setSesion(nuevaSesion);
      setVerificando(false);

      if (nuevaSesion) {
        setError(null);
      } else if (evento === 'INITIAL_SESSION' && urlRetorno.searchParams.has('code')) {
        setError(t.errorInicioSesion);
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
      setError(t.errorInicioSesion);
      setIniciando(false);
    }
  }

  if (sesion) return <>{children}</>;

  return (
    <main className="pantalla">
      <section className="tarjeta" aria-labelledby="titulo">
        <h1 id="titulo">{t.titulo}</h1>

        <button type="button" onClick={iniciarSesion} disabled={!supabase || verificando || iniciando}>
          {verificando ? t.verificandoSesion : iniciando ? t.iniciandoSesion : t.iniciarSesionGoogle}
        </button>

        <div className="resultado" aria-live="polite">
          {!supabase && <p className="error">{t.faltaSupabase}</p>}
          {error && <p className="error">{error}</p>}
        </div>
      </section>
    </main>
  );
}
