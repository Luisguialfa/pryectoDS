import type { Textos } from '@salon/compartido';

// El motor del API dice por qué una jugada no vale con un código (por ejemplo FICHA_NO_PROPIA).
// Aquí se traduce ese código a un texto, para mostrarlo en el idioma elegido.
const MOTIVOS: Record<string, keyof Textos> = {
  FICHA_NO_PROPIA: 'jugadaFichaNoPropia',
  DESTINO_OCUPADO: 'jugadaDestinoOcupado',
  MOVIMIENTO_NO_DIAGONAL: 'jugadaNoDiagonal',
  CAPTURA_OBLIGATORIA: 'jugadaCapturaObligatoria',
  CONTINUAR_CAPTURA: 'jugadaContinuarCaptura',
  PARTIDA_FINALIZADA: 'jugadaPartidaTerminada',
  // Estos dos vienen como frase desde el servicio de juegos del API.
  'La partida ha terminado': 'jugadaPartidaTerminada',
  'No es el turno del jugador': 'jugadaNoEsTuTurno',
};

// Si el motor manda un motivo que no conocemos, se muestra un mensaje general.
export function textoDelMotivo(motivo: string | null): keyof Textos {
  return (motivo && MOTIVOS[motivo]) || 'jugadaInvalida';
}
