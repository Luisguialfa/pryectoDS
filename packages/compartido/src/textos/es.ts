export const es = {
  // Cómo se muestra este idioma en el selector.
  nombreIdioma: 'Español',
  banderaIdioma: '🇪🇸',

  titulo: 'Salón de Juegos',
  bienvenida: '¡Bienvenido!',
  eligeJuego: 'Elige un juego para empezar',
  dosJugadores: '2 jugadores',

  memoria: 'Memoria',
  descripcionMemoria: 'Encuentra más parejas de cartas que tu rival.',
  damas: 'Damas',
  descripcionDamas: 'Captura todas las fichas de tu rival.',
  juegoNoEncontrado: 'Este juego no existe.',

  ajustes: 'Ajustes',
  idioma: 'Idioma',
  cerrar: 'Cerrar',
  cuenta: 'Cuenta',

  descripcionEntrar: 'Juega Damas y Memoria contra otras personas.',
  iniciarSesionGoogle: 'Iniciar sesión con Google',
  verificandoSesion: 'Verificando sesión...',
  iniciandoSesion: 'Iniciando sesión...',
  errorInicioSesion: 'No se pudo iniciar sesión. Inténtalo nuevamente.',
  inicioCancelado: 'Cancelaste el inicio de sesión.',
  faltaSupabase: 'Falta configurar el servicio de autenticación.',
  sinContrasena: 'Entras con tu cuenta de Google. No guardamos contraseñas.',
  cerrarSesion: 'Cerrar sesión',
  cerrandoSesion: 'Cerrando sesión...',
  errorCierreSesion: 'No se pudo confirmar el cierre de sesión.',

  // Perfil
  perfil: 'Perfil',
  verPerfil: 'Ver perfil',
  nivel: 'Nivel',
  nick: 'Nick',
  idiomaPreferido: 'Idioma preferido',
  guardar: 'Guardar',
  guardando: 'Guardando...',
  perfilGuardado: 'Cambios guardados',
  nickVacio: 'El nick no puede estar vacío.',
  nickMuyLargo: 'El nick puede tener como máximo 20 caracteres.',
  errorGuardarPerfil: 'No se pudieron guardar los cambios. Inténtalo de nuevo.',
  errorPerfil: 'No se pudo cargar el perfil. Revisa que el API esté encendido.',

  fila: 'Fila',
  columna: 'Columna',
  tocaCasilla: 'Toca una casilla',
  cambiarEstilo: 'Cambiar estilo',
  tema: 'Tema',
  temaClaro: 'Claro',
  temaOscuro: 'Oscuro',
  fichaSinMovimientos: 'Esa ficha no se puede mover ahora.',

  // Partida
  contraComputadora: 'Contra la computadora',
  preparandoPartida: 'Preparando la partida...',
  tuTurno: 'Tu turno: toca una de tus fichas',
  eligeDestino: 'Toca la casilla a la que quieres moverla',
  sigueComiendo: '¡Sigue comiendo con la misma ficha!',
  turnoComputadora: 'La computadora está pensando...',
  ganaste: '¡Ganaste! 🎉',
  perdiste: 'Perdiste. ¡Inténtalo otra vez!',
  nuevaPartida: 'Nueva partida',
  reintentar: 'Reintentar',
  errorPartida: 'No se pudo iniciar la partida. Revisa que el API esté encendido.',
  errorJugada: 'No se pudo enviar la jugada. Revisa la conexión.',
  juegoEnPreparacion: 'Este juego todavía no se puede jugar. Por ahora puedes ver su tablero.',

  // Por qué una jugada no es válida (lo decide el motor del API)
  jugadaInvalida: 'Esa jugada no es válida.',
  jugadaFichaNoPropia: 'Esa ficha no es tuya.',
  jugadaDestinoOcupado: 'Esa casilla ya está ocupada.',
  jugadaNoDiagonal: 'Las fichas solo se mueven en diagonal.',
  jugadaCapturaObligatoria: 'Comer es obligatorio: tienes una ficha que puede comer.',
  jugadaContinuarCaptura: 'Debes seguir comiendo con la misma ficha.',
  jugadaNoEsTuTurno: 'Espera tu turno.',
  jugadaPartidaTerminada: 'La partida ya terminó.',

  probarConexion: 'Probar conexión',
  conectando: 'Conectando con el API...',
  respuestaApi: 'Respuesta del API',
  errorConexion: 'No se pudo conectar con el API.',
  faltaUrlApi: 'Falta configurar la dirección del API.',
};

// Los demás idiomas deben tener exactamente estas mismas claves.
export type Textos = typeof es;
