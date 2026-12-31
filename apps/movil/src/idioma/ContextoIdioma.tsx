// importaciones
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { elegirIdioma, idiomas, textos, type Idioma, type Textos } from '@salon/compartido';

// Controlador de Idioma
type ValorIdioma = {
  idioma: Idioma;                             // se selecciona el idioma
  texto: Textos;                              // se seleccionan los textos correspondientes
  cambiarIdioma: (idioma: Idioma) => void;    // se cambia el idioma a todas las pantallas y se guarda
  cargado: boolean;                           // ya se leyó lo guardado en el teléfono
  elegidoPorJugador: boolean;                 // el jugador ya eligió un idioma en este teléfono
};

const CLAVE = 'salon.idioma';

// Contexto para compartir el idioma y sus traducciones entre los componentes.
const ContextoIdioma = createContext<ValorIdioma | null>(null);

// Se trae el idioma que tiene el celular y se pone como predeterminado
function idiomaDelCelular(): Idioma {
  return elegirIdioma(getLocales().map((locale) => locale.languageCode ?? ''));
}

// Preferencias: el idioma elegido se guarda en el teléfono (igual que el tema), así se mantiene
// al cerrar y abrir la app. Si el jugador nunca eligió, se usa el idioma del celular.
export function ProveedorIdioma({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(idiomaDelCelular);
  const [cargado, setCargado] = useState(false);
  const [elegidoPorJugador, setElegidoPorJugador] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((guardado) => {
        if (guardado && (idiomas as string[]).includes(guardado)) {
          setIdioma(guardado as Idioma);
          setElegidoPorJugador(true);
        }
      })
      .catch(() => {}) // si falla, se queda el idioma del celular
      .finally(() => setCargado(true));
  }, []);

  function cambiarIdioma(nuevo: Idioma) {
    setIdioma(nuevo);
    setElegidoPorJugador(true);
    AsyncStorage.setItem(CLAVE, nuevo).catch(() => {});
  }

  return (
    <ContextoIdioma.Provider value={{ idioma, texto: textos[idioma], cambiarIdioma, cargado, elegidoPorJugador }}>
      {children}
    </ContextoIdioma.Provider>
  );
}

// Uso en una pantalla: const { texto } = useIdioma();  y luego  <Text>{texto.titulo}</Text>
export function useIdioma(): ValorIdioma {
  const valor = useContext(ContextoIdioma);
  if (!valor) throw new Error('useIdioma debe usarse dentro de ProveedorIdioma');
  return valor;
}
