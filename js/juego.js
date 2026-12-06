// Lógica del juego: estado + funciones que actualizan la página.
// Los datos (niveles, textos, colores) están en js/datos.js.

// ===== Estado =====
const estado = {
  pantalla: 'inicio',   // 'inicio' | 'juego' | 'fin' | 'ranking'
  nivel: 0,
  tope: 0,
  max: 0,
  secreto: 0,
  historial: [],        // [{ n, est, dir }]
  mono: 'base',         // estado visual del mono
  fin: '',              // 'victoria' | 'derrota'
  mejor: 0
};

// ===== Atajos al DOM =====
const $ = (id) => document.getElementById(id);
const pantallas = {
  inicio: $('pantalla-inicio'),
  juego: $('pantalla-juego'),
  fin: $('pantalla-fin'),
  ranking: $('pantalla-ranking')
};
const inputNum = $('num');

// ===== Acciones =====
function empezar(idNivel) {
  const c = NIVELES[idNivel];
  Object.assign(estado, {
    pantalla: 'juego',
    nivel: idNivel,
    tope: c.tope,
    max: c.max,
    secreto: Math.floor(Math.random() * c.tope) + 1,
    historial: [],
    mono: 'base',
    fin: ''
  });
  mostrarError('');
  inputNum.value = '';
  render();
  inputNum.focus();
}

function irInicio() {
  estado.pantalla = 'inicio';
  estado.mono = 'base';
  mostrarError('');
  render();
}

function irRanking() {
  estado.pantalla = 'ranking';
  estado.mono = 'victoria';
  mostrarError('');
  render();
}

function probar(evento) {
  evento.preventDefault();
  const texto = inputNum.value.trim();
  const n = Number(texto);

  if (!/^\d+$/.test(texto) || n < 1 || n > estado.tope) {
    mostrarError('Escribe un número entero entre 1 y ' + estado.tope + '.');
    return;
  }
  if (estado.historial.some((h) => h.n === n)) {
    mostrarError('Ya probaste el ' + n + '.');
    return;
  }

  let temp = calcularTemperatura(n, estado.secreto, estado.tope);
  estado.historial.push({ n, est: temp, dir: n < estado.secreto ? 'sube' : 'baja' });

  if (temp === 'victoria') {
    estado.pantalla = 'fin';
    estado.fin = 'victoria';
    estado.mejor = Math.max(estado.mejor, calcularPuntos(estado.max, estado.historial.length));
  } else if (estado.historial.length >= estado.max) {
    estado.pantalla = 'fin';
    estado.fin = 'derrota';
    temp = 'derrota';
  }

  estado.mono = temp;
  inputNum.value = '';
  mostrarError('');
  render();
  if (estado.pantalla === 'juego') inputNum.focus();
}

function mostrarError(texto) {
  $('error').textContent = texto;
  $('error').hidden = !texto;
}

// ===== Render =====
function render() {
  // Pantalla visible
  for (const nombre in pantallas) pantallas[nombre].hidden = nombre !== estado.pantalla;

  // Navegación
  $('nav-jugar').classList.toggle('activo', estado.pantalla !== 'ranking');
  $('nav-ranking').classList.toggle('activo', estado.pantalla === 'ranking');

  if (estado.pantalla === 'juego') renderJuego();
  if (estado.pantalla === 'fin') renderFin();
  if (estado.pantalla === 'ranking') renderRanking();

  renderMono();
}

function renderJuego() {
  const usados = estado.historial.length;
  $('juego-nivel').textContent = NIVELES[estado.nivel].nombre + ' · 1 a ' + estado.tope;
  $('juego-intento').textContent = 'Intento ' + Math.min(usados + 1, estado.max) + ' de ' + estado.max;

  // Termómetro
  const termometro = $('termometro');
  termometro.innerHTML = '';
  for (const t of TEMPERATURAS) {
    const seg = document.createElement('div');
    seg.className = 'segmento' + (estado.mono === t.id ? ' activo' : '');
    seg.style.background = t.color;
    seg.textContent = t.nombre;
    termometro.appendChild(seg);
  }

  // Historial
  $('bloque-historial').hidden = usados === 0;
  const historial = $('historial');
  historial.innerHTML = '';
  for (const h of estado.historial) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.style.background = CHIP_COLOR[h.est];
    const flecha = h.est === 'victoria' ? '✓' : (h.dir === 'sube' ? '↑' : '↓');
    chip.innerHTML = h.n + ' ' + flecha + ' <small>' + CHIP_NOMBRE[h.est] + '</small>';
    historial.appendChild(chip);
  }
}

function renderFin() {
  const usados = estado.historial.length;
  $('fin-victoria').hidden = estado.fin !== 'victoria';
  $('fin-derrota').hidden = estado.fin !== 'derrota';
  document.querySelectorAll('.fin-secreto').forEach((el) => { el.textContent = estado.secreto; });
  $('fin-usados').textContent = usados;
  $('fin-puntos').textContent = calcularPuntos(estado.max, usados) + ' puntos';
}

function renderRanking() {
  const lista = $('ranking');
  lista.innerHTML = '';
  for (let p = 1; p <= 5; p++) {
    const li = document.createElement('li');
    li.innerHTML = '<span class="ranking-pos">' + p + '</span>' +
                   '<span class="ranking-barra" style="width:' + (78 - p * 9) + '%"></span>';
    lista.appendChild(li);
  }
  $('mejor').hidden = estado.mejor <= 0;
  $('mejor').textContent = 'Tu mejor puntaje en esta sesión: ' + estado.mejor;
}

function renderMono() {
  const est = estado.mono;

  // Mensaje del globo
  let msg = MENSAJES[est];
  const ultimo = estado.historial[estado.historial.length - 1];
  if (ultimo && ['congelado', 'frio', 'tibio', 'caliente'].includes(est)) {
    msg += ultimo.dir === 'sube' ? ' Prueba más alto ↑' : ' Prueba más bajo ↓';
  }
  if (est === 'derrota') msg = 'Era el ' + estado.secreto + '. ¡Otra vez!';
  if (estado.pantalla === 'ranking') msg = 'Aquí verás a los mejores.';
  $('mensaje').textContent = msg;

  // Escenario e imagen
  const escenario = $('escenario');
  escenario.style.background = FONDO_ESTADO[est];
  escenario.setAttribute('aria-label', ALT_MONO[est]);
  $('mono').className = 'mono ' + (ANIMACION[est] || '');
  document.querySelectorAll('#mono img').forEach((img) => {
    img.classList.toggle('visible', img.dataset.estado === est);
  });
}

// ===== Inicio =====
function crearBotonesNivel() {
  const cont = $('niveles');
  for (const id of [1, 2, 3]) {
    const c = NIVELES[id];
    const btn = document.createElement('button');
    btn.className = 'nivel';
    btn.style.background = c.bg;
    btn.innerHTML =
      '<span class="nivel-nombre">' + c.nombre + '</span>' +
      '<span class="nivel-rango">1 a ' + c.tope + '</span>' +
      '<span>' + c.max + ' intentos</span>';
    btn.addEventListener('click', () => empezar(id));
    cont.appendChild(btn);
  }
}

$('nav-jugar').addEventListener('click', irInicio);
$('nav-ranking').addEventListener('click', irRanking);
$('btn-otra').addEventListener('click', irInicio);
$('btn-ver-ranking').addEventListener('click', irRanking);
$('form-intento').addEventListener('submit', probar);
inputNum.addEventListener('input', () => mostrarError(''));

crearBotonesNivel();
render();
