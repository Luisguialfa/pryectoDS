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

  fila: 'Fila',
  columna: 'Columna',
  tocaCasilla: 'Toca una casilla',
  cambiarEstilo: 'Cambiar estilo',

  probarConexion: 'Probar conexión',
  conectando: 'Conectando con el API...',
  respuestaApi: 'Respuesta del API',
  errorConexion: 'No se pudo conectar con el API.',
  faltaUrlApi: 'Falta configurar la dirección del API.',
};

// Los demás idiomas deben tener exactamente estas mismas claves.
export type Textos = typeof es;
