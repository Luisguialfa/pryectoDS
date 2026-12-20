import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { textos, type Idioma, type Textos } from '@salon/compartido';

type ContextoIdioma = {
  idioma: Idioma;
  t: Textos;
  cambiarIdioma: (idioma: Idioma) => void;
};

const Contexto = createContext<ContextoIdioma | null>(null);
const CLAVE_IDIOMA = 'salon.idioma';

function obtenerIdiomaInicial(): Idioma {
  try {
    const guardado = localStorage.getItem(CLAVE_IDIOMA);
    if (guardado && Object.hasOwn(textos, guardado)) return guardado as Idioma;
  } catch {
    // El navegador puede impedir el acceso al almacenamiento local.
  }
  return 'es';
}

export function ControladorIdioma({ children }: { children: ReactNode }) {
  const [idioma, cambiarIdioma] = useState<Idioma>(obtenerIdiomaInicial);

  useEffect(() => {
    document.documentElement.lang = idioma;
    document.title = textos[idioma].titulo;
    try {
      localStorage.setItem(CLAVE_IDIOMA, idioma);
    } catch {
      // El idioma sigue disponible durante la sesión aunque no se pueda guardar.
    }
  }, [idioma]);

  return (
    <Contexto.Provider value={{ idioma, t: textos[idioma], cambiarIdioma }}>
      {children}
    </Contexto.Provider>
  );
}

export function useIdioma() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Se debe usar el controlador de idioma.');
  return contexto;
}
