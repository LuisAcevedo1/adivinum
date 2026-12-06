// Configuración y textos del juego. Cambia aquí niveles, colores o mensajes
// sin tocar la lógica de js/juego.js.

const NIVELES = {
  1: { nombre: 'Fácil',      tope: 10,   max: 4,  bg: '#9CF0CF' },
  2: { nombre: 'Intermedio', tope: 100,  max: 7,  bg: '#FFE08A' },
  3: { nombre: 'Difícil',    tope: 1000, max: 10, bg: '#FFB3A7' }
};

// Color de fondo del escenario según el estado del mono
const FONDO_ESTADO = {
  base: '#FDE9C0', tibio: '#FFD9A0', caliente: '#FFB8A0', frio: '#CFE3FF',
  congelado: '#B7ECF7', victoria: '#C9F2C7', derrota: '#E6DDD6'
};

// Lo que dice el mono
const MENSAJES = {
  base: '¡Hola! Pienso en un número. ¿Lo adivinas?',
  congelado: '¡Brrr! Estás helado.',
  frio: 'Frío, frío…',
  tibio: 'Mmm… tibio.',
  caliente: '¡Caliente, caliente!',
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
  victoria: 'El mono celebra con un trofeo',
  derrota: 'El mono está triste'
};

// Animación CSS del mono por estado
const ANIMACION = { caliente: 'bounce', victoria: 'bounce', frio: 'shiver', tibio: 'sway' };

// Termómetro y chips del historial
const TEMPERATURAS = [
  { id: 'congelado', nombre: 'Congelado', color: '#4CC9F0' },
  { id: 'frio',      nombre: 'Frío',      color: '#7AA2FF' },
  { id: 'tibio',     nombre: 'Tibio',     color: '#FFB547' },
  { id: 'caliente',  nombre: 'Caliente',  color: '#FF6B57' }
];
const CHIP_COLOR = { congelado: '#4CC9F0', frio: '#7AA2FF', tibio: '#FFB547', caliente: '#FF6B57', victoria: '#5EE0B5' };
const CHIP_NOMBRE = { congelado: 'Congelado', frio: 'Frío', tibio: 'Tibio', caliente: 'Caliente', victoria: '¡Acierto!' };

// Qué tan lejos (en proporción al rango) cuenta como cada temperatura
function calcularTemperatura(numero, secreto, tope) {
  const distancia = Math.abs(numero - secreto);
  const r = distancia / tope;
  if (distancia === 0) return 'victoria';
  if (r <= 0.10) return 'caliente';
  if (r <= 0.25) return 'tibio';
  if (r <= 0.50) return 'frio';
  return 'congelado';
}

function calcularPuntos(max, usados) {
  return (max - usados + 1) * 100;
}
