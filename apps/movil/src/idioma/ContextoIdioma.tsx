// importaciones
import { createContext, useContext, useState, type ReactNode } from 'react';            
import { getLocales } from 'expo-localization';
import { elegirIdioma, textos, type Idioma, type Textos } from '@salon/compartido';

// Controlador de Idioma
type ValorIdioma = {
  idioma: Idioma;                             // se selecciona el idioma                        
  texto: Textos;                              // se seleccionan los textos correspondientes
  cambiarIdioma: (idioma: Idioma) => void;    // se cambia el idioma a todas las pantallas al seleccionado
};

// Contexto para compartir el idioma y sus traducciones entre los componentes.
const ContextoIdioma = createContext<ValorIdioma | null>(null);

// Se trae el idioma que tiene el celular y se pone como predeterminado
function idiomaDelCelular(): Idioma {
  return elegirIdioma(getLocales().map((locale) => locale.languageCode ?? ''));
}

export function ProveedorIdioma({ children }: { children: ReactNode }) {
  // Empieza en el idioma del celular. Guardar la elección del jugador es parte de SCRUM-19.
  const [idioma, setIdioma] = useState<Idioma>(idiomaDelCelular);

  return (
    <ContextoIdioma.Provider value={{ idioma, texto: textos[idioma], cambiarIdioma: setIdioma }}>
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
