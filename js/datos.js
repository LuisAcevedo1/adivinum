// Configuración y textos del juego. Cambia aquí niveles, colores o mensajes
// sin tocar la lógica de js/juego.js.

// fondo y mono: imágenes de cada columna en la pantalla "Elige tu reto"
const NIVELES = {
  1: { nombre: 'Fácil',      tope: 10,   max: 3,  bg: '#9CF0CF',
       fondo: 'img/fondo_facil.webp',      mono: 'img/mono_facil.webp',
       alt: 'Mono relajado en una hamaca comiendo una banana' },
  2: { nombre: 'Intermedio', tope: 100,  max: 6,  bg: '#FFE08A',
       fondo: 'img/fondo_intermedio.webp', mono: 'img/mono_intermedio.webp',
       alt: 'Mono concentrado con un ábaco' },
  3: { nombre: 'Difícil',    tope: 1000, max: 9, bg: '#FFB3A7',
       fondo: 'img/fondo_dificil.webp',    mono: 'img/mono_dificil.webp',
       alt: 'Mono explorador con lupa y casco, listo para el reto' }
};

// Lo que dice el mono
const MENSAJES = {
  base: '¡Hola! Pienso en un número. ¿Lo adivinas?',
  congelado: '¡Brrr! Estás helado.',
  frio: 'Frío, frío…',
  tibio: 'Mmm… tibio.',
  caliente: '¡Caliente, caliente!',
  quemando: '¡Te quemas!',
  victoria: '¡Lo lograste!',
  derrota: ''
};

// Texto alternativo (accesibilidad) de cada imagen del mono
const ALT_MONO = {
  base: 'El mono come una banana',
  congelado: 'El mono congelado en un cubo de hielo',
  frio: 'El mono tiembla de frío',
  tibio: 'El mono piensa con dudas',
  caliente: 'El mono con lentes de sol y camisa hawaiana',
  quemando: 'El mono con lentes de sol, saltando de calor',
  victoria: 'El mono celebra con un trofeo',
  derrota: 'El mono está triste'
};

// Termómetro y chips del historial (de más lejos a más cerca).
// "corto" es el nombre que cabe debajo de la barra del termómetro.
const TEMPERATURAS = [
  { id: 'congelado', nombre: 'Congelado',   corto: 'Helado',   color: '#4CC9F0' },
  { id: 'frio',      nombre: 'Frío',        corto: 'Frío',     color: '#7AA2FF' },
  { id: 'tibio',     nombre: 'Tibio',       corto: 'Tibio',    color: '#FFB547' },
  { id: 'caliente',  nombre: 'Caliente',    corto: 'Caliente', color: '#FF6B57' },
  { id: 'quemando',  nombre: '¡Te quemas!', corto: '¡Quema!',  color: '#F2503F' }
];
const CHIP_COLOR = { congelado: '#4CC9F0', frio: '#7AA2FF', tibio: '#FFB547', caliente: '#FF6B57', quemando: '#F2503F', victoria: '#5EE0B5' };
const CHIP_NOMBRE = { congelado: 'Congelado', frio: 'Frío', tibio: 'Tibio', caliente: 'Caliente', quemando: '¡Te quemas!', victoria: '¡Acierto!' };

// Imagen del mono para cada estado (quemando usa la de caliente, con efectos más fuertes)
const IMAGEN_MONO = { quemando: 'caliente' };

// Qué tan lejos (en proporción al rango) cuenta como cada temperatura
function calcularTemperatura(numero, secreto, tope) {
  const distancia = Math.abs(numero - secreto);
  const r = distancia / tope;
  if (distancia === 0) return 'victoria';
  if (distancia === 1 || r <= 0.03) return 'quemando';   // a 1, o muy, muy cerca
  if (r <= 0.10) return 'caliente';
  if (r <= 0.25) return 'tibio';
  if (r <= 0.50) return 'frio';
  return 'congelado';
}

function calcularPuntos(max, usados) {
  return (max - usados + 1) * 100;
}
