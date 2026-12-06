// Lógica del juego: estado + funciones que actualizan la página.
// Los datos (niveles, textos, colores) están en js/datos.js.

// ===== Estado =====
const estado = {
  pantalla: 'home',     // 'home' | 'niveles' | 'juego' | 'fin' | 'ranking'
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
  home: $('pantalla-home'),
  niveles: $('pantalla-niveles'),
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

function irHome() {
  estado.pantalla = 'home';
  estado.mono = 'base';
  mostrarError('');
  render();
}

function irNiveles() {
  estado.pantalla = 'niveles';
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

  // La home y "Elige tu reto" ocupan toda la ventana: se esconde el resto de la app (header, panel y mono)
  const pantallaCompleta = estado.pantalla === 'home' || estado.pantalla === 'niveles';
  document.querySelector('.app').hidden = pantallaCompleta;

  // Navegación
  $('nav-jugar').classList.toggle('activo', ['niveles', 'juego', 'fin'].includes(estado.pantalla));
  $('nav-ranking').classList.toggle('activo', estado.pantalla === 'ranking');

  if (pantallaCompleta) return;

  if (estado.pantalla === 'juego') renderJuego();
  if (estado.pantalla === 'fin') renderFin();
  if (estado.pantalla === 'ranking') renderRanking();
  renderHistorial();

  renderMono();
}

function renderJuego() {
  const usados = estado.historial.length;
  $('juego-nivel').textContent = NIVELES[estado.nivel].nombre + ' · 1 a ' + estado.tope;
  $('juego-intento').textContent = 'Intento ' + Math.min(usados + 1, estado.max) + ' de ' + estado.max;

  actualizarTermometro(estado.mono);

  // Rango posible: lo que se deduce de los intentos ("El número está entre 76 y 79")
  const rango = calcularRango();
  $('termo-rango').hidden = usados === 0;
  $('termo-rango').textContent = rango.min === rango.max
    ? '¡Solo queda el ' + rango.min + '!'
    : 'El número está entre ' + rango.min + ' y ' + rango.max;
}

function calcularRango() {
  let min = 1, max = estado.tope;
  for (const h of estado.historial) {
    if (h.dir === 'sube') min = Math.max(min, h.n + 1);
    else max = Math.min(max, h.n - 1);
  }
  return { min, max };
}

// Historial: se ve en el juego y en el fin. Solo se agregan los intentos nuevos,
// así cada chip entra con su animación una vez.
function renderHistorial() {
  const usados = estado.historial.length;
  const visible = (estado.pantalla === 'juego' || estado.pantalla === 'fin') && usados > 0;
  $('bloque-historial').hidden = !visible;
  const historial = $('historial');
  if (historial.children.length > usados) historial.innerHTML = '';
  for (const h of estado.historial.slice(historial.children.length)) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.style.background = CHIP_COLOR[h.est];
    if (h.est === 'victoria') {
      chip.innerHTML = '<strong>' + h.n + '</strong> ✓ ¡Acierto!';
      chip.setAttribute('aria-label', h.n + ': ¡acierto!');
    } else {
      // Triángulo grueso y la palabra: se entiende aunque no se lea el globo
      const sube = h.dir === 'sube';
      chip.innerHTML = '<strong>' + h.n + '</strong> <span class="chip-dir">' + (sube ? '▲ subir' : '▼ bajar') + '</span>';
      chip.setAttribute('aria-label', h.n + ': ' + CHIP_NOMBRE[h.est] + ', el número es ' + (sube ? 'mayor' : 'menor'));
    }
    historial.appendChild(chip);
  }
}

// Termómetro: los nombres bajo la barra se crean una vez; el marcador se mueve con la clase p-<estado>
function crearTermometro() {
  for (const t of TEMPERATURAS) {
    const et = document.createElement('span');
    et.dataset.temp = t.id;
    et.textContent = t.corto;
    $('termo-etiquetas').appendChild(et);
  }
}

function actualizarTermometro(est) {
  const termo = $('termometro');
  termo.className = 'termometro p-' + est;
  const t = TEMPERATURAS.find((x) => x.id === est);
  termo.setAttribute('aria-label', t ? 'Temperatura: ' + t.nombre : 'Temperatura: aún sin pista');
  $('termo-etiquetas').querySelectorAll('span').forEach((el) => {
    el.classList.toggle('activa', el.dataset.temp === est);
  });
  $('termo-pista').hidden = !!t;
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

let vecesGlobo = 0;

function renderMono() {
  const est = estado.mono;

  // Mensaje del globo: la temperatura y, en grande, hacia dónde ir ("▼ Es menor que 80")
  let msg = MENSAJES[est];
  let pista = '';
  const ultimo = estado.historial[estado.historial.length - 1];
  const esTemperatura = TEMPERATURAS.some((t) => t.id === est);
  if (ultimo && esTemperatura && estado.pantalla === 'juego') {
    pista = ultimo.dir === 'sube' ? '▲ Es mayor que ' + ultimo.n : '▼ Es menor que ' + ultimo.n;
  }
  if (est === 'derrota') msg = 'Era el ' + estado.secreto + '. ¡Otra vez!';
  if (estado.pantalla === 'ranking') msg = 'Aquí verás a los mejores.';
  const globo = $('mensaje');
  if ($('globo-texto').textContent !== msg || $('globo-pista').textContent !== pista) {
    // Mensaje nuevo: se alterna pop0/pop1 para que la animación vuelva a empezar
    vecesGlobo++;
    globo.className = 'globo pop' + (vecesGlobo % 2);
    $('globo-texto').textContent = msg;
    $('globo-pista').textContent = pista;
    $('globo-pista').hidden = !pista;
  }

  // Escena: la clase e-<estado> enciende los efectos y m-<estado> anima al mono
  $('escena').className = 'juego-escena e-' + est;
  $('escena-arte').setAttribute('aria-label', ALT_MONO[est]);
  $('mono').className = 'mono m-' + est;
  const imagen = IMAGEN_MONO[est] || est;
  document.querySelectorAll('#mono img').forEach((img) => {
    img.classList.toggle('visible', img.dataset.estado === imagen);
  });
}

// ===== Tema según la hora =====
// Tema de día (6:00–17:59): selva verde, panel y barra verdes.
// Tema de tarde (18:00–5:59): atardecer, panel y barra cafés.
// Los colores y las imágenes de cada tema están en css/home.css (.home--dia / .home--tarde),
// css/niveles.css (.niveles--tarde) y css/juego.css (.app--tarde).
function elegirTema() {
  const hora = new Date().getHours();
  const esDeDia = hora >= 6 && hora < 18;
  const home = $('pantalla-home');
  home.classList.toggle('home--dia', esDeDia);
  home.classList.toggle('home--tarde', !esDeDia);
  $('pantalla-niveles').classList.toggle('niveles--tarde', !esDeDia);
  document.querySelector('.app').classList.toggle('app--tarde', !esDeDia);
  $('home-imagen').setAttribute('aria-label', esDeDia
    ? 'El mono sentado en una rama de la selva, pensando en un número secreto'
    : 'El mono sentado en una rama de la selva al atardecer, pensando en un número secreto');
}

// ===== Efectos de la escena =====
// Copos (congelado), confeti (victoria) y luciérnagas (tarde): posiciones y tiempos variados.
function crearEfectos() {
  const azar = (min, max) => min + Math.random() * (max - min);
  const llenar = (id, cuantos, estilo) => {
    const capa = $(id);
    for (let i = 0; i < cuantos; i++) {
      const s = document.createElement('span');
      estilo(s, i);
      capa.appendChild(s);
    }
  };
  llenar('copos', 16, (s) => {
    s.textContent = '❄';
    s.style.left = azar(4, 96) + '%';
    s.style.fontSize = Math.round(azar(14, 28)) + 'px';
    s.style.animationDuration = azar(7, 13) + 's';
    s.style.animationDelay = -azar(0, 10) + 's';
  });
  const colores = ['#FFE08A', '#FF6B57', '#5EE0B5', '#7AA2FF', '#FFB547', '#FF8A5B'];
  llenar('confeti', 24, (s, i) => {
    s.style.left = azar(2, 98) + '%';
    s.style.background = colores[i % colores.length];
    s.style.width = Math.round(azar(8, 16)) + 'px';
    s.style.height = Math.round(azar(12, 20)) + 'px';
    s.style.animationDuration = azar(4, 7) + 's';
    s.style.animationDelay = -azar(0, 6) + 's';
  });
  llenar('luces', 10, (s) => {
    s.style.left = azar(6, 94) + '%';
    s.style.top = azar(30, 90) + '%';
    s.style.animationDuration = azar(5, 9) + 's';
    s.style.animationDelay = -azar(0, 4) + 's';
  });
}

// ===== Elegir dificultad =====
// Una columna por nivel: escenario de fondo, el mono del nivel y una tarjeta con los datos.
// Toda la columna es el botón que empieza la partida.
function crearBotonesNivel() {
  const cont = $('niveles');
  for (const id of [1, 2, 3]) {
    const c = NIVELES[id];
    const btn = document.createElement('button');
    btn.className = 'nivel-col';
    btn.style.backgroundImage = 'url(' + c.fondo + ')';
    btn.setAttribute('aria-label', c.nombre + ': del 1 al ' + c.tope + ', ' + c.max + ' intentos. Empezar');
    btn.innerHTML =
      '<img class="nivel-mono" src="' + c.mono + '" alt="' + c.alt + '">' +
      '<span class="nivel-tarjeta">' +
        '<span class="nivel-nombre">' + c.nombre + '</span>' +
        '<span class="nivel-datos">Del 1 al ' + c.tope + ' · ' + c.max + ' intentos</span>' +
        '<span class="nivel-pie">' +
          '<span class="nivel-puntos">hasta ' + calcularPuntos(c.max, 1) + ' pts</span>' +
          '<span class="nivel-empezar">Empezar →</span>' +
        '</span>' +
      '</span>';
    btn.addEventListener('click', () => empezar(id));
    cont.appendChild(btn);
  }
}

// ===== Salir a mitad de partida =====
// Si ya probaste al menos un número, se pregunta antes de salir (se perdería la partida).
const dialogoSalida = $('confirmar-salida');
let accionPendiente = null;

function partidaEmpezada() {
  return estado.pantalla === 'juego' && estado.historial.length > 0;
}

function salirDelJuego(accion) {
  if (!partidaEmpezada()) return accion();
  accionPendiente = accion;
  dialogoSalida.showModal();
  $('dialogo-quedarse').focus();
}

$('dialogo-quedarse').addEventListener('click', () => dialogoSalida.close());
$('dialogo-salir').addEventListener('click', () => {
  const accion = accionPendiente;
  accionPendiente = null;
  dialogoSalida.close();
  if (accion) accion();
});
// Clic fuera de la caja (en el fondo oscuro) = seguir jugando
dialogoSalida.addEventListener('click', (e) => {
  const caja = dialogoSalida.getBoundingClientRect();
  const fuera = e.clientX < caja.left || e.clientX > caja.right || e.clientY < caja.top || e.clientY > caja.bottom;
  if (fuera) dialogoSalida.close();
});
// Al cerrar sin salir (botón, Esc o clic fuera), el cursor vuelve al campo del número
dialogoSalida.addEventListener('close', () => { if (estado.pantalla === 'juego') inputNum.focus(); });

// Cerrar o recargar la pestaña a mitad de partida: el navegador muestra su propio aviso
window.addEventListener('beforeunload', (e) => {
  if (partidaEmpezada()) { e.preventDefault(); e.returnValue = ''; }
});

$('logo').addEventListener('click', () => salirDelJuego(irHome));
$('nav-jugar').addEventListener('click', () => salirDelJuego(irNiveles));
$('nav-ranking').addEventListener('click', () => salirDelJuego(irRanking));
$('btn-home-jugar').addEventListener('click', irNiveles);
$('home-ranking').addEventListener('click', irRanking);
$('niveles-logo').addEventListener('click', irHome);
$('niveles-volver').addEventListener('click', irHome);
$('btn-otra').addEventListener('click', () => empezar(estado.nivel));   // otra partida del mismo nivel
$('btn-ver-ranking').addEventListener('click', irRanking);
$('form-intento').addEventListener('submit', probar);
inputNum.addEventListener('input', () => mostrarError(''));

elegirTema();
crearBotonesNivel();
crearTermometro();
crearEfectos();
render();
