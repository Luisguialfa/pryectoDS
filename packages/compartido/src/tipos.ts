import type { Posicion, Tablero } from './tablero';
import type { Idioma } from './textos';

// Respuesta del endpoint de prueba: GET /api/salud
export type RespuestaSalud = {
  estado: string;
  servicio: string;
  fecha: string;
};

// Perfil del jugador en la plataforma: POST /api/perfil/inicializar y GET/PUT /api/perfil
export type Perfil = {
  id: string;
  nick: string;
  idioma?: Idioma; // idioma preferido; se aplica al entrar desde cualquier dispositivo
  nivel?: number;  // nivel de experiencia (empieza en 1)
};

// Lo que el jugador puede cambiar de su perfil: PUT /api/perfil
export type CambiosPerfil = {
  nick?: string;
  idioma?: Idioma;
};

// ---- Partidas ----
// El API no guarda la partida: la app envía el estado en cada jugada y recibe el estado nuevo.

// Respuesta de POST /api/juegos/inicializar
export type Partida<Estado> = {
  juego: string;
  estado: Estado;
};

// Una jugada en un tablero: mover lo que hay en origen hacia destino.
export type JugadaTablero = {
  origen: Posicion;
  destino: Posicion;
};

// Una jugada de la computadora y cómo quedó el juego después de ella.
export type PasoComputadora<Estado> = {
  jugada: JugadaTablero;
  estado: Estado;
};

// Respuesta de POST /api/juegos/movimiento. Si la jugada no vale, motivo dice por qué
// y estado es el mismo que se envió.
export type ResultadoJugada<Estado> = {
  valido: boolean;
  motivo: string | null;
  estado: Estado;                                // estado final (ya con la respuesta de la computadora)
  estadoJugador?: Estado;                        // estado justo después de la jugada del jugador
  pasosComputadora?: PasoComputadora<Estado>[];  // jugadas de la computadora, en orden
};

// Respuesta de POST /api/juegos/movimientos-disponibles
export type MovimientosDisponibles<Jugada> = {
  movimientos: Jugada[];
};

// Id del segundo jugador cuando se juega contra la computadora.
export const ID_COMPUTADORA = 'CPU';

// Estado de una partida de Damas, tal como lo maneja el motor del API.
// El jugador 1 juega con las blancas (abajo) y el jugador 2 con las negras (arriba).
export type EstadoDamas = {
  jugador1Id: string;
  jugador2Id: string;
  jugadorActual: string | null;   // null cuando la partida terminó
  ganador: string | null;
  capturaEnCurso: Posicion | null; // si no es null, se debe seguir comiendo con esa ficha
  tablero: Tablero;
};

export type JugadaDamas = JugadaTablero;
