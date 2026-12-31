import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Tema } from '@salon/compartido';
import { paletas, type Colores } from './paletas';

// Tema de la app (claro u oscuro). Cambia los colores de todas las pantallas y el estilo de los tableros.
// Se guarda en el teléfono; si el jugador nunca eligió, se usa la apariencia del teléfono.
type ValorTema = {
  tema: Tema;
  colores: Colores;
  cambiarTema: (tema: Tema) => void;
};

const CLAVE = 'salon.tema';
const ContextoTema = createContext<ValorTema | null>(null);

export function ProveedorTema({ children }: { children: ReactNode }) {
  const apariencia = useColorScheme();
  const [elegido, setElegido] = useState<Tema | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((guardado) => {
        if (guardado === 'claro' || guardado === 'oscuro') setElegido(guardado);
      })
      .catch(() => {}); // si falla, se usa la apariencia del teléfono
  }, []);

  const tema: Tema = elegido ?? (apariencia === 'dark' ? 'oscuro' : 'claro');

  function cambiarTema(nuevo: Tema) {
    setElegido(nuevo);
    AsyncStorage.setItem(CLAVE, nuevo).catch(() => {});
  }

  return (
    <ContextoTema.Provider value={{ tema, colores: paletas[tema], cambiarTema }}>
      {children}
    </ContextoTema.Provider>
  );
}

// Uso: const { tema, colores } = useTema();
export function useTema(): ValorTema {
  const valor = useContext(ContextoTema);
  if (!valor) throw new Error('useTema debe usarse dentro de ProveedorTema');
  return valor;
}

// Estilos de una pantalla hechos con los colores del tema. Se rehacen solo cuando cambia el tema.
// Uso: const estilos = useEstilosTema(crearEstilos);  con  function crearEstilos(colores: Colores) {...}
export function useEstilosTema<T>(crear: (colores: Colores) => T): T {
  const { colores } = useTema();
  return useMemo(() => crear(colores), [colores, crear]);
}
