import { useCallback, useEffect, useRef, useState } from 'react';
import {
  consultarMovimientosDisponibles,
  enviarJugada,
  iniciarPartida,
  mismaPosicion,
  type EstadoDamas,
  type JugadaDamas,
  type Posicion,
  type Textos,
} from '@salon/compartido';
import { urlApi } from '../servicios/api';
import { useSesion } from '../sesion/ContextoSesion';
import { textoDelMotivo } from './motivosJugada';

const JUEGO = 'damas';
const CONFIGURACION = { modo: 'computadora', dimension: 8 };

// Pausas para que se vea cada jugada: primero la del jugador, luego cada una de la computadora.
const PAUSA_ANTES_COMPUTADORA_MS = 700;
const PAUSA_ENTRE_JUGADAS_MS = 900;

const esperar = (ms: number) => new Promise((listo) => setTimeout(listo, ms));

// Jugada (componente "Jugada" de los lineamientos): coordina una partida de Damas contra la computadora.
// Las reglas NO están aquí: el motor del API dice qué jugadas hay y si una vale, y devuelve el estado nuevo.
// Aquí solo se maneja qué tocó el jugador, qué marcar en el tablero y el ritmo con que se muestra todo.
export function usePartidaDamas() {
  const { sesion } = useSesion();
  const miId = sesion?.user.id;

  // El token se renueva solo; se guarda en una referencia para usar siempre el más reciente.
  const token = useRef(sesion?.access_token);
  token.current = sesion?.access_token;

  // Cambia con cada partida nueva: si llega una respuesta de una partida anterior, se ignora.
  const numeroPartida = useRef(0);

  const [estado, setEstado] = useState<EstadoDamas | null>(null);
  const [preparando, setPreparando] = useState(true);
  const [errorInicio, setErrorInicio] = useState(false);
  const [enviando, setEnviando] = useState(false);   // esperando la respuesta del API
  const [animando, setAnimando] = useState(false);   // mostrando las jugadas de la computadora
  const [seleccion, setSeleccion] = useState<Posicion | null>(null);
  const [disponibles, setDisponibles] = useState<JugadaDamas[]>([]);
  const [ultimaComputadora, setUltimaComputadora] = useState<Posicion[]>([]);
  const [aviso, setAviso] = useState<keyof Textos | null>(null); // por qué no se pudo jugar

  const nuevaPartida = useCallback(async () => {
    const esta = ++numeroPartida.current;
    setPreparando(true);
    setErrorInicio(false);
    setSeleccion(null);
    setAviso(null);
    setAnimando(false);
    setEnviando(false);
    setUltimaComputadora([]);
    try {
      if (!urlApi || !token.current) throw new Error('Falta el API o la sesión');
      const partida = await iniciarPartida<EstadoDamas>(urlApi, token.current, JUEGO, CONFIGURACION);
      if (esta === numeroPartida.current) setEstado(partida.estado);
    } catch {
      if (esta === numeroPartida.current) {
        setEstado(null);
        setErrorInicio(true);
      }
    } finally {
      if (esta === numeroPartida.current) setPreparando(false);
    }
  }, []);

  useEffect(() => {
    nuevaPartida();
    return () => {
      numeroPartida.current++; // al salir de la pantalla se cancela lo que esté pendiente
    };
  }, [nuevaPartida]);

  const miColor = estado && miId === estado.jugador1Id ? 'blanca' : 'negra';
  const ocupado = enviando || animando;
  const esMiTurno = !!estado && !ocupado && estado.jugadorActual === miId;
  const terminada = !!estado?.ganador;

  // En cada turno del jugador se le pregunta al API qué jugadas tiene, para marcarlas.
  useEffect(() => {
    setDisponibles([]);
    if (!estado || !esMiTurno || !urlApi || !token.current) return;
    let vigente = true;
    consultarMovimientosDisponibles<EstadoDamas, JugadaDamas>(urlApi, token.current, JUEGO, estado)
      .then((respuesta) => vigente && setDisponibles(respuesta.movimientos))
      .catch(() => {}); // sin marcas se puede seguir jugando
    return () => {
      vigente = false;
    };
  }, [estado, esMiTurno]);

  async function jugar(jugada: JugadaDamas) {
    if (!estado || !urlApi || !token.current) return;
    const esta = numeroPartida.current;
    setEnviando(true);
    setAviso(null);
    try {
      const resultado = await enviarJugada(urlApi, token.current, JUEGO, estado, jugada);
      if (esta !== numeroPartida.current) return;
      if (!resultado.valido) {
        setAviso(textoDelMotivo(resultado.motivo));
        return;
      }

      // 1) Se ve la jugada del jugador.
      setUltimaComputadora([]);
      setEstado(resultado.estadoJugador ?? resultado.estado);
      setSeleccion((resultado.estadoJugador ?? resultado.estado).capturaEnCurso);

      // 2) Luego cada jugada de la computadora, con una pausa y marcando de dónde a dónde movió.
      const pasos = resultado.pasosComputadora ?? [];
      if (pasos.length > 0) {
        setEnviando(false);
        setAnimando(true);
        await esperar(PAUSA_ANTES_COMPUTADORA_MS);
        for (const paso of pasos) {
          if (esta !== numeroPartida.current) return;
          setEstado(paso.estado);
          setUltimaComputadora([paso.jugada.origen, paso.jugada.destino]);
          await esperar(PAUSA_ENTRE_JUGADAS_MS);
        }
      }

      // 3) El estado final (por si la app es más vieja que el API y no hubo pasos).
      if (esta !== numeroPartida.current) return;
      setEstado(resultado.estado);
      setSeleccion(resultado.estado.capturaEnCurso);
    } catch {
      if (esta === numeroPartida.current) setAviso('errorJugada');
    } finally {
      if (esta === numeroPartida.current) {
        setEnviando(false);
        setAnimando(false);
      }
    }
  }

  // Primer toque: elegir una ficha propia. Segundo toque: la casilla de destino.
  function tocar(posicion: Posicion) {
    if (!estado || !esMiTurno) return;
    const ficha = estado.tablero.casillas[posicion.fila][posicion.columna].ficha;
    const esPropia = !!ficha && ficha.startsWith(miColor);

    // A media captura no se puede cambiar de ficha.
    const origen = estado.capturaEnCurso ?? seleccion;

    if (esPropia && !estado.capturaEnCurso) {
      const misma = !!origen && mismaPosicion(origen, posicion);
      const puedeMoverse = disponibles.some((jugada) => mismaPosicion(jugada.origen, posicion));
      setSeleccion(misma ? null : posicion);
      setAviso(!misma && disponibles.length > 0 && !puedeMoverse ? 'fichaSinMovimientos' : null);
      return;
    }
    if (!origen) {
      if (ficha) setAviso('jugadaFichaNoPropia');
      return;
    }
    jugar({ origen, destino: posicion });
  }

  // Casillas a las que puede ir la ficha elegida, según el motor del API.
  const origenElegido = estado?.capturaEnCurso ?? seleccion;
  const destinos = origenElegido
    ? disponibles.filter((jugada) => mismaPosicion(jugada.origen, origenElegido)).map((jugada) => jugada.destino)
    : [];

  // Mensaje de la barra de estado.
  let mensaje: keyof Textos = 'tuTurno';
  if (terminada) mensaje = estado?.ganador === miId ? 'ganaste' : 'perdiste';
  else if (ocupado) mensaje = 'turnoComputadora';
  else if (estado?.capturaEnCurso) mensaje = 'sigueComiendo';
  else if (seleccion) mensaje = 'eligeDestino';

  return {
    estado,
    preparando,
    errorInicio,
    ocupado,
    terminada,
    mensaje,
    aviso,
    resaltadas: origenElegido ? [origenElegido] : [],
    destinos,
    ultimaComputadora,
    tocar,
    nuevaPartida,
  };
}
