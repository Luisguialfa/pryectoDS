// Pruebas de las reglas del perfil (SCRUM-19). No necesitan el servidor ni Supabase.
// Correr con: node testPerfiles.js
const assert = require('node:assert/strict');
const { validarCambiosPerfil, NICK_MAXIMO } = require('./servicioPerfiles');

const casos = [
    ['acepta un nick nuevo', { nick: 'Luis' }, { cambios: { nick: 'Luis' } }],
    ['quita los espacios del nick', { nick: '  Luis  ' }, { cambios: { nick: 'Luis' } }],
    ['acepta el idioma', { idioma: 'en' }, { cambios: { idioma: 'en' } }],
    ['acepta nick e idioma juntos', { nick: 'Luis', idioma: 'es' }, { cambios: { nick: 'Luis', idioma: 'es' } }],
    ['ignora campos que no se pueden cambiar', { nick: 'Luis', nivel: 99, id: 'otro' }, { cambios: { nick: 'Luis' } }],
    ['rechaza un nick vacío', { nick: '   ' }, { error: 'El nick no puede estar vacío', campo: 'nick' }],
    ['rechaza un nick que no es texto', { nick: 5 }, { error: 'El nick debe ser texto', campo: 'nick' }],
    ['rechaza un nick muy largo', { nick: 'a'.repeat(NICK_MAXIMO + 1) },
        { error: `El nick puede tener como máximo ${NICK_MAXIMO} caracteres`, campo: 'nick' }],
    ['rechaza un idioma desconocido', { idioma: 'fr' }, { error: 'Idioma no soportado', campo: 'idioma' }],
    ['rechaza un cuerpo sin cambios', {}, { error: 'No se enviaron cambios', campo: null }],
    ['rechaza un cuerpo vacío', undefined, { error: 'No se enviaron cambios', campo: null }],
];

for (const [nombre, cuerpo, esperado] of casos) {
    assert.deepEqual(validarCambiosPerfil(cuerpo), esperado, nombre);
    console.log('✓', nombre);
}
console.log(`\n${casos.length} pruebas de perfil pasaron`);
