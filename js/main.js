// La fuga de Eme · boceto jugable del nivel 1.

import { NIVEL, NIVELES, MATERIALES, usarNivel, mundoDe } from './nivel.js';
import {
  prepararRecorrido, nuevaSimulacion, avanzar, muestra, energias, analizar, sDeX, etiquetasPerdida,
  columnas, filas, altoTablero, anchoTablero, inicioRepisa, cambioDe, cambioPorCasilla, huecosDe,
} from './pista.js';
import {
  C, FUENTE, dibujarTablero, dibujarResaltes, dibujarBandera, dibujarMiniatura, dibujarEme,
  vistaTablero, cuadradito, rectCelda,
} from './dibujo.js';
import { Fantasma } from './arrastre.js';
import { mostrarHistoria, historiaVista } from './historia.js';
import { mostrarFinCuaderno, finCuadernoVisto } from './fin-cuaderno.js';
import { mostrarFinLibro, finLibroVisto } from './fin-libro.js';
import { mostrarLlegadaLibro, llegadaLibroVista } from './llegada-libro.js';
import { mostrarInicio } from './inicio.js';
import { arrancar } from './transicion.js';
import { abrirOpciones } from './opciones.js';
import { iniciarTutorial } from './tutorial.js';
import { mostrarFoco, quitarFoco } from './foco.js';
import { mostrarBienvenida, mostrarPrimerPlano, bienvenidaVista } from './bienvenida.js';
import { sinCortes, prepararEscritura, mostrarLetras } from './escritura.js';
import { mostrarNiveles } from './niveles.js';
import { estrellasDe, guardarEstrellas } from './progreso.js';
import { serio, coma, valorE, energia, aAltura, unidadE, julitoEnJ } from './unidades.js';
import { iniciarCalculadora } from './calculadora.js';

const $ = (id) => document.getElementById(id);
const app = $('app');
const lienzo = $('lienzo');
const ctx = lienzo.getContext('2d');
// Capa de Eme (y la bandera y las etiquetas): sobresale CABEZA cuadritos por encima del
// tablero, para que con la meta muy alta no se corten la bandera ni los saltos de la
// celebración. En la guía, además, queda por encima del oscurecimiento.
const CABEZA = 1.4;
const lienzoEme = $('lienzo-eme');
const ctxEme = lienzoEme.getContext('2d');
const marcador = $('regla-eme');
const DURACION_FIESTA = 1.1;   // segundos de saltitos hasta la bandera

const estado = {
  modo: 'montaje',            // montaje | directo | resultado
  colocadas: {},
  seleccion: null,            // id de la pieza levantada
  huecoElegido: null,         // hueco tocado antes de elegir pieza
  avisos: {},                 // casilla -> segundos que parpadea en rojo
  intentos: 0,
  fallos: 0,
  mejor: 0,
  velocidad: 1,
  pausado: false,
  sim: null, rec: null, analisis: null,
  espera: 0, etiquetas: {}, metaVista: false,
  fiesta: null,               // celebración al llegar a la meta: { t, x0, x1 }
  fuera: new Set(),           // piezas que no están en la bandeja (en la mano, volando o colocadas)
  arrastre: null, iman: null, vuelos: 0, mirada: null,
  guia: null,                 // guía del primer movimiento: { pieza, celda }
  encima: false,              // Eme y su bocadillo, por encima del oscurecimiento
  cara: null,                 // cara de Eme mientras habla en el tablero: { expr, px, py }
  huecosEnFoco: false,        // Eme está hablando de los huecos: laten todos
  // En el libro, la primera vez, la regla y las pegatinas empiezan en julitos y la charla de
  // Eme las cambia a metros y julios delante del jugador
  reglaVieja: false, pegatinasViejas: false,
  bocadilloArriba: false,     // en la charla: el bocadillo, encima de Eme y no a su derecha
  bocadilloDebajo: null,      // en la charla: el bocadillo, por debajo de esta altura (cuadritos)
  rival: null,                // en la charla: la cara de EME cuando corre con Eme ({ expr })
  hablaEme: false,            // en la charla: la frase la dice EME (su bocadillo sale de su boca)
  dialogo: false,             // en la charla habla también EME: estilo conversación
  poseHablante: null,         // dónde está EME (lo apunta al dibujarse), para colocar su bocadillo
  explica: null,              // dibujo de la charla sobre el tablero: { tipo, t0 }
};

const pieza = (id) => NIVEL.piezas.find((p) => p.id === id);
const W = () => lienzo.clientWidth;    // ancho del tablero en píxeles
const H = () => lienzo.clientHeight;   // alto (9 cuadritos; el ancho depende de las columnas)
let dpr = 1;
let cache = null;          // tablero estático pre-dibujado
let reloj = 0;
const particulas = [];

// ---------- tamaño y caché del tablero ----------
function ajustar() {
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = W();
  if (!w) return;
  lienzo.width = Math.round(w * dpr);
  lienzo.height = Math.round(H() * dpr);
  lienzoEme.width = lienzo.width;
  lienzoEme.height = Math.round(H() * (1 + CABEZA / altoTablero()) * dpr);
  rehacerTablero();
}

function rehacerTablero() {
  const w = W();
  if (!w) return;
  cache = document.createElement('canvas');
  cache.width = Math.round(w * dpr);
  cache.height = Math.round(H() * dpr);
  const c = cache.getContext('2d');
  c.scale(dpr, dpr);
  dibujarTablero(c, w, NIVEL, estado.colocadas);
}

// ---------- bandeja ----------
const celdaDeForma = (forma) => Number(Object.keys(NIVEL.huecos).find((k) => NIVEL.huecos[k] === forma));
const tarjeta = (id) => document.querySelector(`.pieza[data-id="${id}"]`);
const botonHueco = (c) => document.querySelector(`.hueco[data-celda="${c}"]`);
const rectHueco = (c) => botonHueco(c).getBoundingClientRect();
const rectMini = (id) => tarjeta(id).querySelector('canvas').getBoundingClientRect();
const centro = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const celdaDePieza = (id) => Number(Object.keys(estado.colocadas).find((c) => estado.colocadas[c]?.id === id));

// ---------- piezas dobles ----------
// Una pieza se ancla en una casilla y ocupa los huecos de huecosDe(): ese, o ese y el de al
// lado si es doble. Todos tienen que tener su forma.
const encaja = (p, a) => { const hs = huecosDe(p, a); return !!hs && hs.every((c) => NIVEL.huecos[c] === p.forma); };
/** Casillas donde puede anclarse la pieza. */
const anclas = (p) => Object.keys(NIVEL.huecos).map(Number).filter((a) => encaja(p, a));
/** Ancla para que la pieza ocupe el hueco `celda` (ella misma, o la de su izquierda o encima), o null. */
function anclaPara(p, celda) {
  for (const a of [celda, celda - 1, celda - columnas()]) {
    if (a > 0 && encaja(p, a) && huecosDe(p, a).includes(celda)) return a;
  }
  return null;
}
/** Rectángulo de pantalla de los huecos de la pieza anclada en `a`. */
function rectHuecos(p, a) {
  const rs = (huecosDe(p, a) ?? [a]).map((c) => rectHueco(c));
  const left = Math.min(...rs.map((r) => r.left)), top = Math.min(...rs.map((r) => r.top));
  const right = Math.max(...rs.map((r) => r.right)), bottom = Math.max(...rs.map((r) => r.bottom));
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}
/** Casilla cuya forma dibuja la miniatura de la pieza. */
const celdaMuestra = (p) => (p.doble ? anclas(p)[0] : NIVEL.miniatura?.[p.forma] ?? celdaDeForma(p.forma));
// Vibración corta en móviles que la admiten (solo tras un gesto real, si no Chrome la bloquea)
const vibrar = (ms) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms); };
let suprimirClick = false;

/** Baraja las piezas (nunca en el orden en que están definidas, que es el de los huecos). */
function barajar(lista) {
  if (lista.length < 2) return [...lista];
  let r;
  do {
    r = [...lista];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
  } while (r.every((p, i) => p === lista[i]));
  return r;
}

function crearBandeja() {
  const cont = $('piezas');
  cont.innerHTML = '';
  for (const p of barajar(NIVEL.piezas)) {
    const b = document.createElement('button');
    b.className = 'pieza';
    b.dataset.id = p.id;
    const pierde = cambioDe(p);   // negativo si da julitos
    b.setAttribute('aria-label', p.gana != null
      ? `${p.nombre.join(' ')}: da ${energia(p.gana)}`
      : p.muelle ? `${p.nombre.join(' ')}: constante ${coma(p.muelle.k)} newtons por metro, comprimido ${coma(p.muelle.x)} metros`
      : p.mu != null ? `${p.nombre.join(' ')}: coeficiente de rozamiento ${coma(p.mu)}`
        : `${p.nombre.join(' ')}: pierde ${energia(pierde)}`);
    const cv = document.createElement('canvas');
    // una casilla mide 60 px en la tarjeta; las dobles, algo menos para que la tarjeta no crezca tanto
    const lado = p.doble === 'h' ? 46 : p.doble === 'v' ? 40 : 60;
    const { nx, ny } = { nx: p.doble === 'h' ? 2 : 1, ny: p.doble === 'v' ? 2 : 1 };
    cv.width = lado * nx * dpr;
    cv.height = lado * ny * dpr;
    cv.style.width = `${lado * nx}px`;
    cv.style.height = `${lado * ny}px`;
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    dibujarMiniatura(c, lado, celdaMuestra(p), p);
    b.append(cv);
    b.insertAdjacentHTML('beforeend',
      `<span class="n1">${p.nombre[0]}</span><span class="n2">${p.nombre[1]}</span>` +
      `<span class="pegatina${p.gana != null ? ' gana' : ''}${p.muelle ? ` muelle${p.homologado ? ' homologado' : ''}` : p.mu != null ? ` mu${p.mu ? '' : ' cero'}` : (p.gana ?? pierde) ? '' : ' cero'}">${textoPegatina(p)}</span>`);
    b.addEventListener('pointerdown', (e) => posibleArrastre(e, { pieza: p, desde: 'bandeja' }));
    b.addEventListener('click', () => { if (!suprimirClick) tocarPieza(p.id); });
    cont.append(b);
  }
}

/** Lo que pone la pegatina de una pieza: «−2» en el cuaderno, «−9,8 J» en el libro. */
function textoPegatina(p, viejo = estado.pegatinasViejas) {
  if (p.mu != null) return `μ = ${coma(p.mu)}`;      // en el libro, el coeficiente de rozamiento
  // un muelle: su constante y lo que está comprimido (la energía, ½ · k · x², la calcula el jugador)
  if (p.muelle) return `k = ${String(p.muelle.k)} N/m<br>x = ${coma(p.muelle.x)} m`;
  const n = p.gana ?? cambioDe(p), signo = p.gana != null ? '+' : '−';
  if (serio() && !viejo) return n ? `${signo}${valorE(n)} J` : '0 J';
  return `${signo}${n}`;
}

/** Las pegatinas pasan de julitos a julios: cada una da la vuelta y cambia de número. */
function cambiarPegatinas() {
  if (!estado.pegatinasViejas) return;
  estado.pegatinasViejas = false;
  [...$('piezas').querySelectorAll('.pieza')].forEach((b, i) => {
    const el = b.querySelector('.pegatina'), p = pieza(b.dataset.id);
    if (reducido) { el.textContent = textoPegatina(p); return; }
    setTimeout(() => {
      el.classList.add('gira');
      setTimeout(() => { el.textContent = textoPegatina(p); }, 180);
      setTimeout(() => el.classList.remove('gira'), 400);
    }, 120 * i);
  });
}

function refrescar() {
  const formaFiltro = estado.huecoElegido ? NIVEL.huecos[estado.huecoElegido] : null;
  for (const b of document.querySelectorAll('.pieza')) {
    const p = pieza(b.dataset.id);
    b.classList.toggle('fuera', estado.fuera.has(p.id));
    b.classList.toggle('seleccionada', estado.seleccion === p.id);
    b.classList.toggle('no-encaja', !!formaFiltro && !anclaPara(p, estado.huecoElegido));
    b.classList.toggle('bloqueada', !!estado.guia && p.id !== estado.guia.pieza);
    b.classList.toggle('guiada', !!estado.guia && p.id === estado.guia.pieza);
  }
  $('btn-lanzar').disabled = !!estado.guia;
  $('btn-vaciar').disabled = !!estado.guia;
  for (const c of Object.keys(NIVEL.huecos)) botonHueco(c).classList.toggle('lleno', !!estado.colocadas[c]);
  const completo = Object.keys(NIVEL.huecos).every((c) => estado.colocadas[c]);
  $('btn-lanzar').classList.toggle('atenuado', !completo);

  rehacerTablero();
}

function ocultarBocadillo() { if (!estado.guia) $('bocadillo').classList.add('oculto'); }

// ---------- Eme habla en el tablero: el bocadillo se escribe letra a letra ----------
const LETRAS_POR_SEGUNDO = 38;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
let dicho = null;   // { texto, letras, alTocar }

/**
 * Eme (o EME, en las charlas a dos) dice algo en su bocadillo. Con `alTocar`, sale «Haz clic para
 * continuar» y tocarlo lo llama. Con `quien`, el nombre de quien habla va arriba, en su color.
 */
function decir(texto, { alTocar = null, quien = null } = {}) {
  const b = $('bocadillo');
  texto = sinCortes(texto);
  b.classList.toggle('de-eme', quien === 'EME');
  b.innerHTML = (quien ? `<span class="boc-nombre${quien === 'EME' ? ' eme' : ''}">${quien}</span>` : '')
    + '<span class="boc-texto"></span>'
    + (alTocar ? '<span class="boc-seguir"><span class="con-raton">Haz clic para continuar</span><span class="con-dedo">Toca para continuar</span>&nbsp;▸</span>' : '');
  prepararEscritura(b.querySelector('.boc-texto'), texto);   // el texto entero, invisible: ni saltos ni cortes nuevos
  dicho = { texto, letras: reducido ? texto.length : 0, alTocar };
  b.classList.remove('oculto', 'escrito');
}

const escribiendo = () => !!dicho && dicho.letras < dicho.texto.length;

function avanzarEscritura(dt) {
  if (!dicho) return;
  const b = $('bocadillo'), el = b.querySelector('.boc-texto');
  if (!el) { dicho = null; return; }          // alguien ha cambiado el bocadillo
  if (b.classList.contains('escrito')) return;
  dicho.letras = Math.min(dicho.texto.length, dicho.letras + LETRAS_POR_SEGUNDO * dt);
  mostrarLetras(el, dicho.texto, Math.floor(dicho.letras));
  if (!escribiendo()) b.classList.add('escrito');
}

function tocarBocadillo() {
  if (escribiendo()) { dicho.letras = dicho.texto.length; return; }   // primero, completar
  if (dicho?.alTocar) { dicho.alTocar(); return; }
  ocultarBocadillo();
}

/** Durante la guía, lo que no toca tiembla y no responde. */
function temblar(el) {
  el.classList.remove('tiembla');
  void el.offsetWidth;
  el.classList.add('tiembla');
}
const bloqueadaPorGuia = (id) => estado.guia && id !== estado.guia.pieza;

const ocupado = () => estado.modo !== 'montaje' || estado.arrastre || estado.vuelos > 0;

function tocarPieza(id) {
  if (ocupado()) return;
  if (bloqueadaPorGuia(id)) { temblar(tarjeta(id)); return; }
  ocultarBocadillo();
  const p = pieza(id);
  if (estado.fuera.has(id)) {          // la silueta de una pieza colocada: devolverla
    const c = celdaDePieza(id);
    if (c) quitar(c);
    return;
  }
  if (estado.huecoElegido) {
    const a = anclaPara(p, estado.huecoElegido);
    if (a) colocar(a, p);
    return;
  }
  estado.seleccion = estado.seleccion === id ? null : id;
  refrescar();
}

function tocarHueco(celda) {
  if (ocupado()) return;
  if (estado.guia && celda !== estado.guia.celda) { if (estado.guia.celda) estado.avisos[celda] = 0.6; return; }
  ocultarBocadillo();
  if (estado.seleccion) {
    const p = pieza(estado.seleccion);
    const a = anclaPara(p, celda);
    if (a) {
      colocar(a, p);
    } else {
      estado.avisos[celda] = 0.9;     // no encaja: ese hueco parpadea en rojo
    }
    return;
  }
  if (estado.colocadas[celda]) {
    quitar(celda);
    return;
  }
  estado.huecoElegido = estado.huecoElegido === celda ? null : celda;
  refrescar();
}

// ---------- vuelos animados entre bandeja y tablero ----------
const nuevoFantasma = (p, rect) => new Fantasma(p, celdaMuestra(p), rectHueco(celdaMuestra(p)).width, rect);

/** Lleva la pieza a su hueco anclada en `celda` (volando desde la bandeja o desde el fantasma). */
async function colocar(celda, p, f = null) {
  estado.vuelos++;
  estado.fuera.add(p.id);
  estado.seleccion = null;
  estado.huecoElegido = null;
  f ??= nuevoFantasma(p, rectMini(p.id));
  refrescar();
  f.decaerGiro = true;
  f.arco = true;
  f.ir(() => ({ ...centro(rectHuecos(p, celda)), s: 1, r: 0, alto: 0 }), 18);
  await f.llegar();

  // las piezas que ya ocupaban esos huecos vuelven a la bandeja
  const mias = huecosDe(p, celda);
  for (const previa of new Set(mias.map((c) => estado.colocadas[c]).filter((q) => q && q.id !== p.id))) {
    const a = celdaDePieza(previa.id);
    const rect = rectHuecos(previa, a);
    for (const c of Object.keys(estado.colocadas)) if (estado.colocadas[c] === previa) estado.colocadas[c] = null;
    devolver(previa, nuevoFantasma(previa, rect));
  }
  for (const c of mias) estado.colocadas[c] = p;
  if (estado.guia && p.id === estado.guia.pieza) primerMovimientoHecho(celda);
  // La pieza ya está en su sitio: se libera la interacción sin esperar al rebote, para que
  // una animación congelada (pestaña en segundo plano) nunca deje el tablero bloqueado.
  estado.vuelos--;
  refrescar();
  for (const c of mias) polvo(c);
  vibrar(12);
  await f.rebote();
  f.quitar();
}

/** Devuelve la pieza a su sitio en la bandeja. */
async function devolver(p, f) {
  estado.vuelos++;
  const t = tarjeta(p.id);
  t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  f.decaerGiro = true;
  f.arco = true;
  f.ir(() => {
    const r = rectMini(p.id);
    return { ...centro(r), s: r.width / f.lado, r: 0, alto: 0 };
  }, 15);
  await f.llegar();
  estado.fuera.delete(p.id);
  refrescar();
  t.animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
  f.quitar(false);
  estado.vuelos--;
  refrescar();
}

function quitar(celda) {
  const p = estado.colocadas[celda];
  if (!p) return;
  const f = nuevoFantasma(p, rectHuecos(p, celdaDePieza(p.id)));
  for (const c of Object.keys(estado.colocadas)) if (estado.colocadas[c] === p) estado.colocadas[c] = null;
  refrescar();
  devolver(p, f);
}

function vaciar() {
  if (ocupado() || estado.guia) return;
  estado.seleccion = null;
  estado.huecoElegido = null;
  Object.keys(estado.colocadas)
    .filter((c) => estado.colocadas[c])
    .forEach((c, i) => setTimeout(() => quitar(Number(c)), i * 110));
  refrescar();
}

// ---------- arrastrar ----------
function posibleArrastre(e, info) {
  if (ocupado() || e.button > 0) return;
  if (bloqueadaPorGuia(info.pieza.id)) { if (info.desde === 'bandeja') temblar(tarjeta(info.pieza.id)); return; }
  if (info.desde === 'bandeja' && estado.fuera.has(info.pieza.id)) return;
  const x0 = e.clientX, y0 = e.clientY, id = e.pointerId, tactil = e.pointerType === 'touch';
  const mover = (ev) => {
    if (ev.pointerId !== id) return;
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    // En la bandeja táctil, el gesto horizontal es para deslizarla: solo arrastra un tirón vertical
    const arranca = info.desde === 'bandeja' && tactil
      ? Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)
      : Math.hypot(dx, dy) > 6;
    if (arranca) {
      limpiar();
      iniciarArrastre(ev, info, tactil);
    }
  };
  const limpiar = () => {
    removeEventListener('pointermove', mover);
    removeEventListener('pointerup', limpiar);
    removeEventListener('pointercancel', limpiar);
    if (!estado.arrastre) document.documentElement.classList.remove('arrastrando');
  };
  // Con ratón, la mano se cierra nada más pulsar, aunque la pieza aún no se haya movido
  if (!tactil) document.documentElement.classList.add('arrastrando');
  addEventListener('pointermove', mover);
  addEventListener('pointerup', limpiar);
  addEventListener('pointercancel', limpiar);
}

function iniciarArrastre(ev, info, tactil) {
  ocultarBocadillo();
  suprimirClick = true;
  const p = info.pieza;
  let f;
  if (info.desde === 'bandeja') {
    f = nuevoFantasma(p, rectMini(p.id));
    estado.fuera.add(p.id);
  } else {
    f = nuevoFantasma(p, rectHuecos(p, info.desde));
    for (const c of Object.keys(estado.colocadas)) if (estado.colocadas[c] === p) estado.colocadas[c] = null;
  }
  f.decaerGiro = true;
  estado.seleccion = null;
  estado.huecoElegido = null;
  estado.arrastre = { pieza: p, f, tactil, id: ev.pointerId, vx: 0, lx: ev.clientX, lt: performance.now() };
  document.documentElement.classList.add('arrastrando');
  refrescar();
  vibrar(8);
  seguir(ev);
  addEventListener('pointermove', seguir);
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);
}

function seguir(ev) {
  const a = estado.arrastre;
  if (!a || ev.pointerId !== a.id) return;
  ev.preventDefault?.();
  const ahora = performance.now();
  const dt = Math.max(8, ahora - a.lt);
  a.vx = 0.6 * a.vx + 0.4 * (((ev.clientX - a.lx) / dt) * 1000);
  a.lx = ev.clientX;
  a.lt = ahora;

  // imán: si el dedo está cerca de un hueco compatible (o de la pareja de huecos, si la pieza
  // es doble), la pieza se engancha a él; si hay varios, al más cercano
  let iman = null, mejor = Infinity;
  for (const an of anclas(a.pieza)) {
    const r = rectHuecos(a.pieza, an);
    const m = Math.min(r.width, r.height) * 0.3;
    if (ev.clientX > r.left - m && ev.clientX < r.right + m && ev.clientY > r.top - m && ev.clientY < r.bottom + m) {
      const d = Math.hypot(ev.clientX - (r.left + r.right) / 2, ev.clientY - (r.top + r.bottom) / 2);
      if (d < mejor) { mejor = d; iman = an; }
    }
  }
  if (iman !== estado.iman && iman) vibrar(5);
  estado.iman = iman;
  a.f.enganchar(!!iman);
  if (iman) {
    a.f.ir({ ...centro(rectHuecos(a.pieza, iman)), s: 1.04, r: 0, alto: 8 }, 24);
  } else {
    const s = 0.84;
    const encima = a.tactil ? (a.f.lado * s) / 2 + 14 : 0;   // en móvil, por encima del dedo
    a.f.ir({ x: ev.clientX, y: ev.clientY - encima, s, r: Math.max(-14, Math.min(14, a.vx * 0.012)), alto: 18 }, 28);
  }
  estado.mirada = { x: ev.clientX, y: ev.clientY };
}

function soltar(ev) {
  const a = estado.arrastre;
  if (!a || ev.pointerId !== a.id) return;
  removeEventListener('pointermove', seguir);
  removeEventListener('pointerup', soltar);
  removeEventListener('pointercancel', soltar);
  const iman = ev.type === 'pointerup' ? estado.iman : null;
  estado.arrastre = null;
  estado.iman = null;
  estado.mirada = null;
  document.documentElement.classList.remove('arrastrando');
  a.f.enganchar(false);
  refrescar();
  if (iman) colocar(iman, a.pieza, a.f);
  else devolver(a.pieza, a.f);
  setTimeout(() => { suprimirClick = false; }, 0);
}

function estadosHuecos() {
  const out = {};
  if (estado.guia && !estado.arrastre) {
    for (const c of Object.keys(NIVEL.huecos)) {
      out[c] = Number(c) === estado.guia.celda || estado.huecosEnFoco ? 'activo' : 'apagado';
    }
    return out;
  }
  const pz = estado.arrastre?.pieza ?? (estado.seleccion ? pieza(estado.seleccion) : null);
  const validos = pz ? new Set(anclas(pz).flatMap((a) => huecosDe(pz, a))) : null;
  const enIman = pz && estado.iman ? huecosDe(pz, estado.iman) : [];
  for (const cs of Object.keys(NIVEL.huecos)) {
    const c = Number(cs);
    if (estado.avisos[c] > 0) out[c] = 'aviso';
    else if (pz) out[c] = !validos.has(c) ? 'apagado' : enIman.includes(c) ? 'iman' : 'activo';
    else if (estado.huecoElegido) out[c] = estado.huecoElegido === c ? 'activo' : null;
  }
  return out;
}

/** Nubecilla de polvo al encajar una pieza. */
function polvo(celda) {
  const [x, y, L] = rectCelda(W(), celda);
  for (let i = 0; i < 12; i++) {
    const lado = i % 4;
    const u = Math.random();
    const px = lado === 0 ? x + u * L : lado === 1 ? x + L : lado === 2 ? x + u * L : x;
    const py = lado === 0 ? y : lado === 1 ? y + u * L : lado === 2 ? y + L : y + u * L;
    const ang = Math.atan2(py - (y + L / 2), px - (x + L / 2));
    const v = 40 + Math.random() * 50;
    particula(px, py, '#E8DFCB', { vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 0.55, lado: 7 + Math.random() * 7, forma: 'polvo' });
  }
}

// ---------- lanzamiento ----------
function lanzar() {
  if (ocupado() || estado.guia) return;
  ocultarBocadillo();
  const faltan = Object.keys(NIVEL.huecos).filter((c) => !estado.colocadas[c]);
  if (faltan.length) {
    for (const c of faltan) estado.avisos[c] = 1.4;   // los huecos vacíos parpadean en rojo
    return;
  }
  estado.seleccion = null;
  estado.huecoElegido = null;
  estado.intentos++;
  estado.rec = prepararRecorrido(NIVEL, estado.colocadas);
  estado.sim = nuevaSimulacion(estado.rec, NIVEL);
  estado.analisis = analizar(NIVEL, estado.colocadas);
  estado.escalaE = NIVEL.energia + estado.analisis.ganancias;   // la barra, con lo que darán las escaleras
  estado.choqueVisto = false;
  const E = NIVEL.energia, ganancias = estado.analisis.ganancias;
  $('directo-pie').textContent = ganancias
    ? `Total: sale con ${energia(E)} y ${quienDa(estado.analisis.piezas).toLowerCase()} le ${estado.analisis.piezas.filter((p) => cambioDe(p) < 0).length > 1 ? 'dan' : 'da'} ${energia(ganancias)} más.`
    : `Total: ${energia(E)}. Siempre.`;
  ocultarEnunciado();
  estado.espera = 0;
  estado.etiquetas = {};
  estado.metaVista = false;
  estado.fiesta = null;
  estado.pausado = false;
  $('btn-pausa').classList.remove('pausado');
  ponerModo('directo');
  refrescar();
}

function volverAMontar() {
  estado.sim = null;
  estado.rec = null;
  particulas.length = 0;
  $('hoja').hidden = true;
  ponerModo('montaje');
  estado.escalaE = NIVEL.energia;
  actualizarEnergia({ ep: NIVEL.energia, ec: 0, calor: 0 });
  refrescar();
}

function ponerModo(m) {
  estado.modo = m;
  app.dataset.modo = m;
  const montaje = m === 'montaje';
  $('bandeja').hidden = !montaje;
  $('acciones-montaje').hidden = !montaje;
  $('directo').hidden = montaje;
  $('acciones-directo').hidden = montaje;
}

function ponerVelocidad(v) {
  estado.velocidad = v;
  $('btn-lento').setAttribute('aria-pressed', String(v === 0.5));
  $('btn-normal').setAttribute('aria-pressed', String(v === 1));
}

// ---------- energía en pantalla ----------
function enteros({ ep, ec, calor, ganado = 0 }) {
  const E = NIVEL.energia + Math.round(ganado);   // la que tiene ahora (las escaleras dan más)
  const c = Math.min(Math.round(calor), E);
  const p = Math.min(Math.max(Math.round(ep), 0), E - c);
  return { ep: p, ec: Math.max(E - p - c, 0), calor: c };
}

// Iconos de la energía (trazo en currentColor): montaña = altura (Ep),
// velocímetro = rapidez (Ec), llama = calor.
const ICONOS = {
  Ep: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20 L9.5 7 L13.5 13.5 L16.5 9.5 L22 20 Z"/><path d="M7.6 10.4 L9.5 12 L11.4 10.4" class="nieve"/></svg>',
  Ec: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.2 17.5 A9 9 0 1 1 20.8 17.5"/><path d="M5.6 10.2 L7.2 11.2 M12 5.5 V7.4 M18.4 10.2 L16.8 11.2"/><path d="M12 15.5 L16.6 9.4"/><circle cx="12" cy="15.5" r="1.6" class="nucleo"/></svg>',
  motor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 L5 13.5 H11 L10 22 L19 10 H13 Z"/></svg>',
  muelle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12 H4 L6 6 L8 18 L10 6 L12 18 L14 6 L16 18 L18 6 L20 12 H22"/></svg>',
  calor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 C12.5 6.5 18.5 9 18.5 14.5 A6.5 6.5 0 0 1 5.5 14.5 C5.5 11 8 9.5 8.5 7 C10 9 10.5 10 10.5 11.5 C12.5 9.5 12.5 6 12 2.5 Z"/><path d="M12 21 A2.6 2.6 0 0 1 9.4 18.4 C9.4 16.5 11.5 15.8 12 13.8 C12.8 15.8 14.6 16.6 14.6 18.4 A2.6 2.6 0 0 1 12 21 Z" class="nucleo"/></svg>',
};

// Cómo se escriben: E con subíndice para las energías; «Calor» con mayúscula.
const NOMBRES = { Ep: 'E<sub>p</sub>', Ec: 'E<sub>c</sub>', calor: 'Calor' };
const NOMBRES_LARGOS = { Ep: 'Energía potencial', Ec: 'Energía cinética', calor: 'Calor' };
const EC = 'E<sub>c</sub>';
const EP = 'E<sub>p</sub>';

function actualizarEnergia(e) {
  const E = estado.escalaE ?? NIVEL.energia;
  const [sEp, sEc, sCal] = $('barra-e').children;
  if (serio()) {
    // en el libro, la energía es continua y va en julios (con su coma)
    const ep = Math.max(0, e.ep), calor = Math.max(0, Math.min(e.calor, E)), ec = Math.max(0, Math.min(e.ec, E - calor));
    for (const [el, val, nom] of [[sEp, ep, 'Ep'], [sEc, ec, 'Ec'], [sCal, calor, 'calor']]) {
      el.style.width = `${(100 * val) / E}%`;
      const txt = coma(val * julitoEnJ(), 1), parte = val / E;   // (en directo, una sola cifra decimal)
      const html = parte > 0.3 ? `${ICONOS[nom]}<span>${NOMBRES[nom]} · ${txt} J</span>` : parte > 0.13 ? `${ICONOS[nom]}<span>${txt}</span>` : '';
      if (el.dataset.v === html) continue;
      el.dataset.v = html;
      el.innerHTML = html;
      el.title = `${NOMBRES_LARGOS[nom]}: ${txt} J`;
    }
    return;
  }
  const n = enteros(e);
  for (const [el, val, nom] of [[sEp, n.ep, 'Ep'], [sEc, n.ec, 'Ec'], [sCal, n.calor, 'calor']]) {
    el.style.width = `${(100 * val) / E}%`;
    if (el.dataset.v === String(val)) continue;     // solo se rehace cuando cambia
    el.dataset.v = val;
    el.innerHTML = val >= 2 ? `${ICONOS[nom]}<span>${NOMBRES[nom]} · ${val}</span>`
      : val === 1 ? `${ICONOS[nom]}<span>1</span>` : '';
    el.title = `${NOMBRES_LARGOS[nom]}: ${val} ${val === 1 ? 'julito' : 'julitos'}`;
  }
}

// ---------- resultado ----------
const TEXTOS = {
  meta: { titulo: '¡Conseguido!', cita: '«Ni más, ni menos.»' },
  pasaste: { titulo: '¡Te pasaste!', cita: '«¡Frenoooo!»' },
  nollega: { titulo: '¡No llega!', cita: '«¿Eso era todo?»' },
};

function grupo(n, clase, etiqueta) {
  const g = document.createElement('div');
  g.className = `grupo ${clase}`;
  const fs = document.createElement('div');
  fs.className = 'fs';
  for (let i = 0; i < Math.floor(n + 1e-9); i++) fs.append(Object.assign(document.createElement('i'), { className: `ficha ${clase}` }));
  // medio julito (cimas a media altura): media ficha
  if (n % 1 > 0.25) fs.append(Object.assign(document.createElement('i'), { className: `ficha ${clase} media` }));
  const icono = ICONOS[{ ep: 'Ep', ec: 'Ec', calor: 'calor', gana: 'motor', muelle: 'muelle' }[clase]];
  const txt = document.createElement('small');
  txt.innerHTML = `${icono}<span>${etiqueta} · ${valorE(n)}${unidadE()}</span>`;
  g.append(fs, txt);
  return g;
}

function mostrarResultado() {
  const { tipo, perdidas, ganancias, llegada, piezas, atasco } = estado.analisis;
  const E = NIVEL.energia, hm = NIVEL.meta.altura;
  const t = TEXTOS[tipo];
  estado.modo = 'resultado';
  app.dataset.modo = 'resultado';
  $('hoja-titulo').textContent = t.titulo;
  $('cita').textContent = t.cita;

  // Una estrella por nivel superado. «¡A la primera!» solo cuenta la primera vez que se supera:
  // después, reintentar sirve para trastear y ver otras posibilidades.
  const aLaPrimera = tipo === 'meta' && estado.fallos === 0 && !estado.mejor;
  let estrellas = 0;
  // superarlo por primera vez desbloquea el siguiente: se verá abrirse al volver al mapa
  if (tipo === 'meta' && !estrellasDe(NIVEL.numero) && !NIVEL.finMundo) porAbrir = NIVEL.numero + 1;
  if (tipo === 'meta') {
    estrellas = 1;
    estado.mejor = 1;
    guardarEstrellas(NIVEL.numero);
  } else {
    estado.fallos++;
  }
  pintarEstrellas($('hoja-estrellas'), estrellas);
  pintarEstrellas($('estrellas'), estado.mejor);

  const bal = $('balance');
  bal.innerHTML = '';
  const conPerdida = piezas.filter((p) => cambioDe(p) > 0);
  const piezasGrupos = () => conPerdida.forEach((p) => bal.append(grupo(cambioDe(p), 'calor', MATERIALES[p.material].nombre)));
  const perdidasPiezas = conPerdida.map((p) => cambioDe(p));
  // escaleras mecánicas: lo que dan se suma a la energía de salida
  const conGanancia = piezas.filter((p) => cambioDe(p) < 0);
  const gananciasGrupos = () => conGanancia.forEach((p) => bal.append(p.muelle
    ? grupo(-cambioDe(p), 'muelle', 'muelle')
    : grupo(p.gana, 'gana', 'escalera')));
  // las cuentas: en el cuaderno, números sueltos (7 = 4 + 3); en el libro, en julios (29,4 J = 9,8 J + …)
  const u = unidadE();
  const suma = (xs) => xs.map((x) => `${valorE(x)}${u}`).join(' + ');
  const entra = suma([E, ...conGanancia.map((p) => -cambioDe(p))]);   // lado izquierdo del balance
  const metaTxt = serio() ? `${aAltura(hm)} (allí, ${EP} = ${energia(hm)})` : aAltura(hm);
  let msg, ecu;
  const ch = estado.analisis.choque;
  if (ch) {
    // El choque: lo que trae Eme (la caída y el muelle) = lo que se pierde en el choque + lo que
    // les quita el suelo a los dos juntos (+ lo que les sobra o les falta)
    const k = 1 / ch.r, masa = coma(NIVEL.unidades.m + NIVEL.choque.M, 1);
    const caida = E - ch.hc, muelle = ganancias, quedan = ch.ecDespues * k, suelo = ch.perdidasDespues * k;
    bal.append(grupo(caida, 'ep', 'caída'));
    conGanancia.forEach((p) => bal.append(grupo(-cambioDe(p), 'muelle', 'muelle')));
    bal.append(grupo(ch.calor, 'calor', 'choque'));
    ch.despues.forEach((p) => bal.append(grupo(cambioDe(p) * k, 'calor', `${MATERIALES[p.material].nombre} (los dos)`)));
    const antes = `Eme choca con EME con ${energia(ch.ecAntes)} de ${EC}. Se quedan pegados: van a 1/6 de la velocidad y solo les queda 1/6 de esa energía, ${energia(quedan)}; en el choque se pierden ${energia(ch.calor)}.`;
    if (tipo === 'meta') {
      msg = `${antes} Juntos (${masa} kg), el suelo les quita justo eso y se paran en la salida. ${aLaPrimera ? '¡A la primera!' : ''}`;
      ecu = `${suma([caida, muelle])} = ${suma([ch.calor, suelo])}`;
    } else if (tipo === 'pasaste') {
      const sobran = quedan - suelo;
      bal.append(grupo(sobran, 'ec', 'sobran'));
      msg = `${antes} El suelo solo les quita ${energia(suelo)}: les sobraban ${energia(sobran)}, cruzaron la salida y cayeron de la página.`;
      ecu = `${suma([caida, muelle])} = ${suma([ch.calor, suelo, sobran])}`;
    } else {
      msg = `${antes} Pero el suelo les quita ${energia(suelo)}: se pararon antes de la salida.`;
      ecu = `${valorE(quedan)}${u} < ${valorE(suelo)}${u}`;
    }
  } else if (tipo === 'meta') {
    msg = `Llega a la meta con ${energia(0)} de ${EC} y se queda justo en la bandera. ${aLaPrimera ? '¡A la primera!' : ''}`;
    gananciasGrupos();
    bal.append(grupo(hm, 'ep', 'altura meta'));
    piezasGrupos();
    ecu = `${entra} = ${suma([hm, ...perdidasPiezas])}`;
  } else if (tipo === 'pasaste') {
    msg = `Llegó a la meta con ${energia(llegada)} de ${EC}: le sobraba energía, ` +
      'cruzó la repisa y cayó por el precipicio.';
    gananciasGrupos();
    bal.append(grupo(hm, 'ep', 'altura meta'));
    piezasGrupos();
    bal.append(grupo(llegada, 'ec', 'sobran'));
    ecu = `${entra} = ${suma([hm, ...perdidasPiezas, llegada])}`;
  } else if (atasco?.frenado) {
    // se quedó frenado en una bajada: roza más de lo que baja
    msg = `Se quedó frenado en una bajada: el rozamiento le quitaba más ${serio() ? 'julios' : 'julitos'} de los que ganaba al bajar, ` +
      'y se le acabó la energía antes de llegar abajo.' + (serio() ? ' Se quedó en reposo… como EME.' : '')
      + (llegada === 0 ? ' Las cuentas cuadraban… ¡pero el orden de las piezas importa!' : '');
    gananciasGrupos();
    piezasGrupos();
    ecu = `${entra} = ${suma([hm, ...perdidasPiezas])}`;
  } else if (atasco) {
    // se quedó en una cuesta por el camino (una colina, o una escalera averiada que no subió)
    const julitos = (x) => energia(x);
    const forma = NIVEL.huecos[atasco.celda];
    const nombre = { colina: 'la colina', escalera: 'la escalera' }[forma] ?? 'la cuesta';
    const margen = E - atasco.cima;      // lo que podía perder antes de la cima (sin escaleras de por medio)
    const tenia = E - atasco.antes;      // la energía que tenía al llegar arriba (atasco.antes ya descuenta lo ganado)
    const orden = llegada === 0 ? ' Las cuentas cuadraban… ¡pero el orden de las piezas importa!' : '';
    if (margen > 0 && atasco.antes >= 0) {
      msg = `No pudo subir ${nombre}. Su cima está ${aAltura(atasco.cima)}: para pasarla tenía que llegar arriba ` +
        `habiendo perdido menos de ${julitos(margen)}, y perdió ${julitos(atasco.antes)}.` + orden;
      bal.append(grupo(atasco.cima, 'ep', 'cima'));
      bal.append(grupo(margen, 'ec', 'margen'));
      ecu = `${valorE(E)}${u} = ${valorE(atasco.cima)}${u} (cima) + ${valorE(margen)}${u} (margen)`;
    } else {
      const averiada = forma === 'escalera' && estado.colocadas[atasco.celda]?.gana === 0;
      msg = `No pudo subir ${nombre}: para llegar arriba, ${aAltura(atasco.cima)}, necesitaba más de ` +
        `${julitos(atasco.cima)}, y solo tenía ${julitos(tenia)}.` +
        (averiada ? ' La averiada no da julitos: hay que llegar a ella con impulso.' : '') + orden;
      bal.append(grupo(atasco.cima, 'ep', 'altura'));
      bal.append(grupo(Math.max(tenia, 0), 'ec', 'tenía'));
      ecu = `${valorE(tenia)}${u} < ${valorE(atasco.cima)}${u}`;
    }
  } else {
    const tiene = E + ganancias - perdidas;   // la energía con la que podía subir
    msg = ganancias
      ? `${quienDa(conGanancia)} le ${conGanancia.length > 1 ? 'dieron' : 'dio'} ${energia(ganancias)}: en total tenía ${energia(tiene)}, y la meta está ${metaTxt}. No le llegaba para subir.`
      : `Por el camino perdió ${energia(perdidas)}: solo le quedaban ${energia(tiene)} para subir, y la meta está ${metaTxt}.`;
    gananciasGrupos();
    bal.append(grupo(Math.max(tiene, 0), 'ep', 'altura máx.'));
    piezasGrupos();
    ecu = `${entra} = ${suma([tiene, ...perdidasPiezas])}`;
  }
  $('hoja-msg').innerHTML = msg;
  $('ecuacion').textContent = ecu;
  const pista = $('pista-ayuda');
  pista.hidden = !(tipo !== 'meta' && estado.fallos >= 2);
  const enMeta = serio() ? 'Eₚ en la meta' : 'altura de la meta';
  pista.textContent = ch
    ? `Pista: al revés. Lo que quita el suelo a los dos = lo que les queda tras el choque = 1/6 de lo que trae Eme.`
    : NIVEL.piezas.some((p) => p.gana != null || p.muelle)
    ? `Pista: ${valorE(E)}${u} + ¿? (lo que tiene que dar ${quienDa(NIVEL.piezas).toLowerCase()}) = ${valorE(hm)}${u} (${enMeta})`
    : `Pista: ${valorE(E)}${u} = ${valorE(hm)}${u} (${enMeta}) + ¿? (lo que tienen que perder las piezas)`;
  // «Al mapa» (allí se ve desbloquearse el siguiente nivel). Si está superado, es el botón
  // principal; si no, lo es «Reintentar». En el último nivel de un mundo superado, «¡A escapar!»
  // lanza la escena del final.
  const superado = tipo === 'meta' || estrellasDe(NIVEL.numero) > 0;
  const escapar = NIVEL.finMundo && superado;
  $('btn-al-mapa').classList.toggle('principal', superado);
  $('btn-reintentar').classList.toggle('principal', !superado);
  $('btn-al-mapa').title = escapar ? `Escaparse del ${mundoDe(NIVEL.numero) === 'libro' ? 'libro' : 'cuaderno'}` : 'Volver al mapa de niveles';
  $('al-mapa-texto').textContent = escapar ? '¡A escapar!' : 'Al mapa';
  $('hoja').hidden = false;
  $('btn-reintentar').focus({ preventScroll: true });
}

/** Quién da energía entre unas piezas: «La escalera», «Las escaleras», «El muelle»… */
function quienDa(piezas) {
  const dan = piezas.filter((p) => p.gana != null || p.muelle);
  const muelles = dan.some((p) => p.muelle), escaleras = dan.some((p) => p.gana != null);
  if (muelles && escaleras) return 'Los muelles y las escaleras';
  const varias = new Set(Object.values(estado.colocadas ?? {}).filter((p) => dan.includes(p))).size > 1;
  return muelles ? (varias ? 'Los muelles' : 'El muelle') : (varias ? 'Las escaleras' : 'La escalera');
}

function pintarEstrellas(cont, n) {
  [...cont.children].forEach((s, i) => s.classList.toggle('llena', i < n));
  cont.setAttribute?.('aria-label', n ? 'Nivel superado' : 'Nivel sin superar');
}

// Vueltas (cambios de sentido) tras las que, si no se ha parado, se da por mareado:
// dos ciclos completos de ida y vuelta.
const VUELTAS_MAREO = 4;
const mareado = (s) => s.estado === 'rodando' && s.vueltas >= VUELTAS_MAREO;

function comprobarResultado(dt) {
  if (estado.modo !== 'directo') return;
  const s = estado.sim;
  const tipo = estado.analisis.tipo;
  let listo = s.t > 90 || s.estado === 'parado';
  if (tipo === 'meta') listo ||= s.estado === 'meta';
  if (tipo === 'pasaste') listo ||= s.estado === 'cayendo';
  if (tipo === 'nollega') listo ||= mareado(s);   // se para solo, o se marea tras dos ciclos
  if (!listo) return;
  estado.espera += dt;
  const retardo = tipo === 'meta' ? DURACION_FIESTA + 0.6
    : tipo === 'pasaste' ? 1.7
      : mareado(s) ? 1.4 : 0.9;
  if (estado.espera > retardo) {
    if (tipo === 'meta' && NIVEL.despues && !visto(`despues-${NIVEL.numero}`) && !estado.guia) {
      estado.modo = 'charla';            // (para no volver a entrar aquí mientras se habla)
      charlar(NIVEL.despues, () => { terminarGuia(); if (estado.sim) mostrarResultado(); }, { clave: `despues-${NIVEL.numero}` });
      return;
    }
    if (estado.modo === 'directo') mostrarResultado();
  }
}

// ---------- partículas ----------
function particula(x, y, color, { vx = 0, vy = -30, vida = 1.2, lado = 8, forma = 'cuadro' } = {}) {
  particulas.push({ x, y, vx, vy, vida, t: 0, color, lado, forma, ang: Math.random() * 1.2 - 0.6, va: (Math.random() - 0.5) * 6 });
}

function moverParticulas(dt) {
  for (let i = particulas.length - 1; i >= 0; i--) {
    const p = particulas[i];
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.forma === 'cambio') {         // la etiqueta ±1 sube despacio y frena
      const f = Math.exp(-1.6 * dt);
      p.vx *= f;
      p.vy *= f;
    } else if (p.forma === 'polvo') {   // el polvo frena enseguida y se hincha
      const f = Math.exp(-5 * dt);
      p.vx *= f;
      p.vy *= f;
      p.lado *= 1 + 0.9 * dt;
    } else {
      p.vy += (p.color === C.julito ? 90 : -10) * dt;
    }
    p.ang += p.va * dt;
    if (p.t > p.vida) particulas.splice(i, 1);
  }
}

// ---------- pintado ----------
function poseEme(w) {
  const v = vistaTablero(w);
  const B = v.k * 1.02;
  const o = { seed: 3 + (Math.floor(reloj * 8) % 3), expr: 'idle' };
  let x, h, tx = 1, th = 0, salto = 0;

  if (!estado.sim) {
    const rec = estado.recMontaje;
    const m = muestra(rec, sDeX(rec, NIVEL.salidaX));
    ({ x, h, tx, th } = m);
    const completo = Object.keys(NIVEL.huecos).every((c) => estado.colocadas[c]);
    if (estado.mirada) {
      // Eme sigue con la mirada la pieza que arrastras
      const r = lienzo.getBoundingClientRect();
      const [ex, ey] = v.px(x, h + 0.6);
      const dx = estado.mirada.x - r.left - ex, dy = estado.mirada.y - r.top - ey;
      const d = Math.hypot(dx, dy) || 1;
      o.px = (dx / d) * 0.95;
      o.py = (dy / d) * 0.95;
      o.lid = 0;
    } else if (completo) o.expr = 'gulp';
    else if (estado.seleccion) {
      o.px = 0.2;
      o.py = 0.95;      // mira hacia la bandeja
    } else {
      const ciclo = reloj % 4.2;
      o.lid = ciclo > 3.9 && ciclo < 4.05 ? 1 : 0.12;
      o.px = Math.sin(reloj * 0.7) > 0.85 ? 0.8 : 0.3;
      o.py = 0.3;
    }
    o.sy = 1 + 0.025 * Math.sin(reloj * 3.1);
    o.sx = 2 - o.sy;
    // Mientras habla: la cara de lo que dice, y mueve la boca al escribirse el bocadillo
    if (estado.cara && !estado.mirada) {
      Object.assign(o, estado.cara);
      if (o.expr === 'idle') {
        const ciclo = reloj % 4.2;
        o.lid = ciclo > 3.9 && ciclo < 4.05 ? 1 : 0.12;
        if (escribiendo() && !estado.hablaEme) { o.habla = 0.35 + 0.65 * Math.abs(Math.sin(reloj * 15)); o.lid = 0.12; }
      }
    }
  } else {
    const s = estado.sim;
    if (s.estado === 'cayendo') {
      ({ x, h } = s.caida);
      o.expr = 'fast';
      o.susto = true;
      o.extraAng = s.caida.giro;
    } else {
      const m = muestra(estado.rec, s.s);
      ({ x, h, tx, th } = m);
      const dens = estado.rec.dens[m.i];
      const { ec } = energias(s, estado.rec);
      const mat = estado.rec.mats[m.i];
      if (s.estado === 'meta') {
        // Celebración: se ha parado en el borde con 0 de Ec; ahora avanza a saltitos hasta la
        // bandera (la repisa es plana: la Ep no cambia) y se la pone de sombrero.
        tx = 1; th = 0;
        const f = estado.fiesta;
        const p = f ? Math.min(1, f.t / DURACION_FIESTA) : 0;
        const u = p * p * (3 - 2 * p);
        if (f) x = f.x0 + (f.x1 - f.x0) * u;
        const brinco = Math.abs(Math.sin(2 * Math.PI * p));   // dos saltitos
        salto = 0.45 * brinco;
        if (p < 1) { o.expr = 'ice'; o.sy = 1 + 0.07 * brinco; o.sx = 2 - o.sy; }
        else { o.expr = 'win'; o.bandera = true; o.sy = 1.04; o.sx = 0.96; }
      }
      else if (s.estado === 'parado') o.expr = 'bored';
      else if (mareado(s)) { o.expr = 'mareado'; o.giro = reloj * 7; }
      else if (dens > 0) o.expr = 'effort';
      else if (ec > 3) { o.expr = 'fast'; o.px = s.dir * 0.6; }
      else if (mat === 'hielo') o.expr = 'ice';
      else { o.expr = 'idle'; o.px = s.dir * 0.7; o.lid = 0.15; }
    }
  }
  // colocar a Eme apoyado sobre la pista
  const [px, py] = v.px(x, h + salto);
  const tl = Math.hypot(tx, th) || 1;
  const ux = tx / tl, uy = -th / tl;        // tangente en píxeles (y hacia abajo)
  const nx = uy, ny = -ux;                  // normal hacia fuera del terreno
  const ang = Math.atan2(uy, ux) + (o.extraAng ?? 0);
  return { cx: px + nx * B / 2 * (o.sy ?? 1), cy: py + ny * B / 2 * (o.sy ?? 1), B, ang, o, h };
}

/** Borde izquierdo del bocadillo encima o debajo de Eme: empieza junto a él, pero sin salirse por la derecha. */
function xBocadillo(b, pose) {
  const ancho = Math.min(W() * 0.64, b.offsetWidth || W() * 0.64);
  return Math.max(4, Math.min(pose.cx - pose.B * 0.45, W() - ancho - 6));
}

/**
 * Coloca el bocadillo de modo que su pico salga de la boca de Eme. Con `estado.bocadilloArriba`
 * (lo pide una frase de la charla), va encima de su cabeza con el pico hacia abajo, si cabe.
 */
function bocadilloEnLaBoca(pose) {
  const b = $('bocadillo');
  // En las charlas a dos, estilo conversación: el bocadillo de EME, encima de él; el de Eme,
  // debajo (si no cabe, al otro lado). El pico, siempre hacia la boca de quien habla.
  const deEme = estado.hablaEme && estado.poseHablante;
  if (deEme || (estado.dialogo && !estado.bocadilloArriba && estado.bocadilloDebajo == null)) {
    const e = deEme ? estado.poseHablante : pose, alto = b.offsetHeight;
    const libre = $('tablero').getBoundingClientRect().top - document.querySelector('.barra-sup').getBoundingClientRect().bottom;
    const encima = e.cy - e.B / 2 - 16 - alto, debajo = e.cy + e.B / 2 + 14;
    const cabeEncima = encima >= -Math.max(0, libre - 6), cabeDebajo = debajo + alto <= H() - 4;
    const top = deEme ? (cabeEncima || !cabeDebajo ? encima : debajo) : (cabeDebajo || !cabeEncima ? debajo : encima);
    const x = xBocadillo(b, e);
    const modo = top > e.cy ? 'debajo' : 'arriba';
    if (b.classList.contains(modo) && Math.abs(x - (b._x ?? -99)) < 2 && Math.abs(top - (b._y ?? -99)) < 2 && alto === b._alto) return;
    b._x = x; b._y = top; b._alto = alto;
    b.classList.remove('arriba', 'debajo');
    b.classList.add(modo);
    b.style.setProperty('--px', `${(e.cx - x).toFixed(1)}px`);
    b.style.setProperty('--bx', `${x.toFixed(1)}px`);
    b.style.setProperty('--by', `${(modo === 'debajo' ? top : top + alto).toFixed(1)}px`);
    b.style.setProperty('--top', `${top.toFixed(1)}px`);
    return;
  }
  if (estado.bocadilloArriba) {
    const alto = b.offsetHeight;
    const top = pose.cy - pose.B / 2 - 16 - alto;
    // (puede subir por encima del tablero, por el hueco libre que queda hasta el título)
    const libre = $('tablero').getBoundingClientRect().top - document.querySelector('.barra-sup').getBoundingClientRect().bottom;
    if (top >= -Math.max(0, libre - 6)) {
      const x = xBocadillo(b, pose);
      if (b.classList.contains('arriba') && Math.abs(x - (b._x ?? -99)) < 2 && Math.abs(top - (b._y ?? -99)) < 2 && alto === b._alto) return;
      b._x = x; b._y = top; b._alto = alto;
      b.classList.add('arriba');
      b.style.setProperty('--px', `${(pose.cx - x).toFixed(1)}px`);
      b.style.setProperty('--bx', `${x.toFixed(1)}px`);
      b.style.setProperty('--by', `${(top + alto).toFixed(1)}px`);
      b.style.setProperty('--top', `${top.toFixed(1)}px`);
      return;
    }
  }
  if (estado.bocadilloDebajo != null) {
    // por debajo de lo que se explica (los huecos de una fila, por ejemplo), con el pico hacia arriba
    const alto = b.offsetHeight;
    const top = vistaTablero(W()).px(0, estado.bocadilloDebajo)[1] + 14;
    if (top + alto <= H() - 4) {
      const x = xBocadillo(b, pose);
      if (b.classList.contains('debajo') && Math.abs(x - (b._x ?? -99)) < 2 && Math.abs(top - (b._y ?? -99)) < 2 && alto === b._alto) return;
      b._x = x; b._y = top; b._alto = alto;
      b.classList.add('debajo');
      b.style.setProperty('--px', `${(pose.cx - x).toFixed(1)}px`);
      b.style.setProperty('--bx', `${x.toFixed(1)}px`);
      b.style.setProperty('--by', `${top.toFixed(1)}px`);
      b.style.setProperty('--top', `${top.toFixed(1)}px`);
      return;
    }
  }
  if (b.classList.contains('arriba') || b.classList.contains('debajo')) { b.classList.remove('arriba', 'debajo'); b._x = null; }
  const x = pose.cx + pose.B / 2 + 17;     // a la derecha de Eme, lo que mide el pico y un poco más
  const y = pose.cy + 0.18 * pose.B;       // a la altura de la boca
  const alto = b.offsetHeight;
  // (solo si se ha movido de verdad: la respiración de Eme no debe hacerlo temblar)
  if (Math.abs(x - (b._x ?? -99)) < 2 && Math.abs(y - (b._y ?? -99)) < 2 && alto === b._alto) return;
  b._x = x; b._y = y; b._alto = alto;
  // El pico, a la altura de la primera línea; si el bocadillo no cabe por debajo (Eme está
  // abajo del todo), sube lo justo para no salirse del tablero y el pico baja hasta la boca.
  const top = Math.max(4, Math.min(y - 21, H() - alto - 4));
  b.style.setProperty('--bx', `${x.toFixed(1)}px`);
  b.style.setProperty('--by', `${Math.min(y, top + alto - 14).toFixed(1)}px`);
  b.style.setProperty('--top', `${top.toFixed(1)}px`);
}

function pintar() {
  const w = W();
  if (!w || !cache) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, H());
  ctx.drawImage(cache, 0, 0, w, H());
  if (estado.modo === 'montaje') dibujarResaltes(ctx, w, estadosHuecos(), reloj);

  const pose = poseEme(w);
  if (!estado.sim || estado.guia) bocadilloEnLaBoca(pose);
  estado.poseHablante = null;      // (lo vuelve a apuntar EME al dibujarse)
  marcador.style.setProperty('--h', Math.max(-0.4, Math.min(altoTablero() + 0.4, pose.h)).toFixed(3));
  // capa de Eme: el origen, en la esquina de arriba del tablero (por encima queda la «cabeza»)
  const cabeza = (H() * CABEZA) / altoTablero();
  ctxEme.setTransform(dpr, 0, 0, dpr, 0, cabeza * dpr);
  ctxEme.clearRect(0, -cabeza, w, H() + cabeza);
  // la bandera, en la capa de Eme (puede asomar por arriba), salvo en la guía, en la que esa
  // capa queda por encima del oscurecimiento
  if (!pose.o.bandera) dibujarBandera(estado.encima ? ctx : ctxEme, w, NIVEL);

  // líneas de velocidad
  const s = estado.sim;
  if (s && s.estado === 'rodando' && s.v > 4) {
    ctx.save();
    ctx.translate(pose.cx, pose.cy);
    ctx.rotate(pose.ang);
    ctx.strokeStyle = 'rgba(110,104,98,0.7)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    const d = -s.dir;
    for (const k of [-0.25, 0.05, 0.3]) {
      ctx.beginPath();
      ctx.moveTo(d * pose.B * 0.7, k * pose.B);
      ctx.lineTo(d * pose.B * (0.7 + 0.25 * s.v / 3), k * pose.B);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (NIVEL.rival) dibujarRival(ctxEme, w);
  if (NIVEL.choque) dibujarBloqueo(ctxEme, w);
  dibujarEme(ctxEme, pose.cx, pose.cy, pose.B, { ...pose.o, ang: pose.ang });
  if (estado.explica) dibujarExplicacion(ctxEme, w);

  // partículas y etiquetas ±1, también en la capa de Eme
  const ce = ctxEme;
  for (const p of particulas) {
    ce.globalAlpha = Math.max(0, 1 - p.t / p.vida);
    if (p.forma === 'cambio') {
      dibujarCambio(ce, p);
      continue;
    }
    if (p.forma === 'polvo') {
      ce.fillStyle = p.color;
      ce.strokeStyle = 'rgba(110,104,98,0.6)';
      ce.lineWidth = 1;
      ce.beginPath();
      ce.arc(p.x, p.y, p.lado / 2, 0, 6.29);
      ce.fill();
      ce.stroke();
    } else {
      cuadradito(ce, p.x, p.y, p.lado, p.color, p.ang);
    }
  }
  ce.globalAlpha = 1;

  if (s && s.estado === 'cayendo') gritar(w, s, pose);
  return pose;
}

/**
 * Lo que se dibuja sobre el tablero mientras Eme explica las unidades del libro:
 *   julitos: los cuadritos de altura de la salida se llenan, uno a uno, con lo que vale cada uno (4,9 J)
 *   total:   lo mismo, con una llave y lo que suman (la Eₚ de la salida)
 *   eme:     EME asoma por la esquina de arriba con una nota en rojo
 */
function dibujarExplicacion(c, w) {
  const ex = estado.explica, t = reloj - ex.t0;
  const v = vistaTablero(w);
  const aparece = (desde, dura = 0.25) => (reducido ? 1 : Math.max(0, Math.min(1, (t - desde) / dura)));
  c.save();
  if (ex.tipo === 'julitos' || ex.tipo === 'total') {
    const E = NIVEL.energia, lado = v.k * 0.84;
    for (let k = 0; k < E; k++) {
      const a = ex.tipo === 'total' ? 1 : aparece(0.3 + 0.3 * k);
      if (a <= 0) continue;
      const [x, y] = v.px(0.55, k + 0.5);
      const esc = a < 1 ? 0.4 + 0.6 * a + 0.25 * Math.sin(a * Math.PI) : 1;
      c.save();
      c.translate(x, y);
      c.scale(esc, esc);
      cuadradito(c, 0, 0, lado, C.julito, 0);
      c.font = `${Math.round(lado * 0.36)}px ${FUENTE}`;
      c.fillStyle = C.lapiz;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(valorE(1), 0, 1);
      c.restore();
    }
    if (ex.tipo === 'total') {
      const a = aparece(0.1, 0.4);
      const [xa, ya] = v.px(1.08, E - 0.05), [, yb] = v.px(1.08, 0.05);
      c.globalAlpha = a;
      c.strokeStyle = C.lapiz; c.lineWidth = 2; c.lineCap = 'round';
      const m = (ya + yb) / 2, d = v.k * 0.22;
      c.beginPath();      // llave: } de arriba abajo
      c.moveTo(xa, ya); c.quadraticCurveTo(xa + d, ya, xa + d, ya + d);
      c.lineTo(xa + d, m - d); c.quadraticCurveTo(xa + d, m, xa + 2 * d, m);
      c.quadraticCurveTo(xa + d, m, xa + d, m + d);
      c.lineTo(xa + d, yb - d); c.quadraticCurveTo(xa + d, yb, xa, yb);
      c.stroke();
      const txt = energia(E), tam = Math.round(v.k * 0.62);
      c.font = `${tam}px ${FUENTE}`;
      c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,254,249,0.95)';
      c.strokeText(txt, xa + 2.6 * d, m);
      c.fillStyle = C.calor;
      c.fillText(txt, xa + 2.6 * d, m);
    }
  }
  if (ex.tipo === 'medida' || ex.tipo === 'medidaDoble') {
    // cotas de lo que miden en horizontal los huecos de unas formas (los de suelo, si no se dice):
    // una por columna, o una sola de punta a punta (`medidaDoble`, para la pieza doble)
    const cols = columnas(), formas = ex.formas ?? ['suelo'];
    const xs = [...new Set(Object.keys(NIVEL.huecos).filter((cs) => formas.includes(NIVEL.huecos[cs]))
      .map((cs) => ((Number(cs) - 1) % cols) * 3))].sort((a, b) => a - b);
    const tramos = ex.tipo === 'medida' ? xs.map((x) => [x, x + 3]) : [[Math.min(...xs), Math.max(...xs) + 3]];
    // (la cota va por encima del bocadillo de Eme, o a la altura que diga la frase, con líneas de
    // referencia hasta el suelo)
    const suelo = NIVEL.suelo ?? 0.5, h = ex.alto ?? Math.min(altoTablero() - 0.8, NIVEL.energia + 2);
    tramos.forEach(([a, b], i) => {
      const ap = aparece(0.2 + 0.4 * i, 0.4);
      if (ap <= 0) return;
      const [x0, y] = v.px(a + 0.04, h), [x1] = v.px(b - 0.04, h);
      const xf = x0 + (x1 - x0) * ap, f = v.k * 0.22;
      c.save();
      c.globalAlpha = ap;
      c.setLineDash([4, 4]); c.strokeStyle = 'rgba(61,106,153,0.7)'; c.lineWidth = 1.4;
      const [, ys] = v.px(0, suelo);
      c.beginPath(); c.moveTo(x0, y - f); c.lineTo(x0, ys); c.moveTo(x1, y - f); c.lineTo(x1, ys); c.stroke();
      c.restore();
      c.strokeStyle = '#3d6a99'; c.fillStyle = '#3d6a99'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y - f); c.lineTo(x0, y + f); c.moveTo(x0, y); c.lineTo(xf, y); c.stroke();
      // puntas de flecha
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + f, y - f * 0.6); c.lineTo(x0 + f, y + f * 0.6); c.closePath(); c.fill();
      if (ap >= 1) {
        c.beginPath(); c.moveTo(x1, y - f); c.lineTo(x1, y + f); c.stroke();
        c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 - f, y - f * 0.6); c.lineTo(x1 - f, y + f * 0.6); c.closePath(); c.fill();
      }
      const txt = `d = ${coma((b - a) * NIVEL.unidades.cuadrito)} m`, tam = Math.round(v.k * 0.55);
      c.globalAlpha = ap;
      c.font = `${tam}px ${FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'bottom';
      c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,254,249,0.95)';
      c.strokeText(txt, (x0 + x1) / 2, y - f * 1.2);
      c.fillText(txt, (x0 + x1) / 2, y - f * 1.2);
      c.globalAlpha = 1;
    });
  }
  if (ex.tipo === 'eme') {
    const a = aparece(0.2, 0.5), s = a * a * (3 - 2 * a);
    const B = v.k * 2.1;
    const [x1, y1] = v.px(anchoTablero(), altoTablero());
    const cx = x1 - B * 0.6 + (1 - s) * B * 1.3, cy = y1 + B * 0.62;
    c.beginPath(); c.rect(0, y1 - v.k * 1.4, x1, H() + v.k * 3); c.clip();   // asoma desde el borde del tablero
    dibujarEme(c, cx, cy, B, { primo: true, expr: ex.cara ?? 'serio', px: -0.9, py: 0.2, seed: 8, habla: hablaEme() });
    estado.poseHablante = { cx, cy, B };
    // (una nota en rojo, solo si la frase la pone; ahora EME habla con su propio bocadillo)
    const nota = ex.nota ? aparece(0.8, 0.4) : 0;
    if (nota > 0) {
      c.globalAlpha = nota;
      const tam = Math.round(v.k * 0.6);
      c.font = `${tam}px ${FUENTE}`;
      c.textAlign = 'right'; c.textBaseline = 'middle';
      const xt = cx - B * 0.62, yt = cy - B * 0.15;
      c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,254,249,0.95)';
      const frase = ex.nota;
      c.strokeText(frase, xt, yt);
      c.fillStyle = '#B4503F';
      c.fillText(frase, xt, yt);
      const ancho = c.measureText(frase).width;
      c.strokeStyle = '#B4503F'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(xt - ancho, yt + tam * 0.62); c.lineTo(xt, yt + tam * 0.55); c.stroke();
    }
  }
  c.restore();
}

/**
 * EME bloqueando la salida (nivel 18, el choque): espera quieto en el llano, justo delante del
 * punto del choque. Cuando Eme llega, se quedan pegados y EME va delante, empujado. Si se pasan,
 * cae con él por el borde de la página.
 */
function dibujarBloqueo(c, w) {
  const v = vistaTablero(w);
  const s = estado.sim;
  const Be = v.k * 1.02, B = Be * 1.3;
  const rec = s ? estado.rec : estado.recMontaje;
  const separa = (Be / 2 + B / 2) / v.k;      // de centro a centro, pegados
  const sc = sDeX(rec, NIVEL.choque.x);
  let x, h, ang = 0, expr = 'serio', extra = {};
  if (s?.estado === 'cayendo' && s.choque) {
    ({ x, h } = s.caida);
    x += separa; ang = s.caida.giro;
    expr = 'fast'; extra = { susto: true };
  } else {
    const q = s?.choque ? (s.estado === 'cayendo' ? s.sChoque : s.s) + separa : sc + separa;
    ({ x, h } = muestra(rec, Math.min(q, rec.total)));
    if (s?.choque) {
      const desde = s.t - s.choque.t;
      if (s.estado === 'meta') expr = 'gulp';
      else if (s.estado === 'parado') expr = 'serio';
      else if (desde < 0.7) { expr = 'fast'; extra = { susto: true }; }
      else expr = 'enfado';
    } else if (s && s.estado === 'rodando' && sc - s.s < 4) expr = 'gulp';   // ¡ahí viene!
  }
  if (estado.rival?.expr) { expr = estado.rival.expr; extra = {}; }
  const [px, py] = v.px(x, h);
  const cx = px, cy = py - B / 2;
  dibujarEme(c, cx, cy, B, { primo: true, expr, px: -0.7, py: 0.1, seed: 8, ang, ...extra, habla: hablaEme() });
  estado.poseHablante = { cx, cy, B };
}

/** Lo que abre EME la boca mientras se escribe su bocadillo (0 si no habla él). */
const hablaEme = () => (estado.hablaEme && escribiendo() ? 0.35 + 0.65 * Math.abs(Math.sin(reloj * 14)) : 0);

/**
 * EME corriendo con Eme (nivel 17, «M contra m»). Como la masa se va en las cuentas, hace el
 * mismo recorrido que Eme: va por la misma pista, a ras de suelo, justo detrás de él (algo más
 * grande, con la cara asomando por detrás de Eme). Cuando Eme llega a la meta, EME se queda donde
 * se ha parado (no celebra). Va serio todo el rato; deprisa, solo se le abren un poco los ojos.
 * Su cara y su nota en la charla las pone `estado.rival`.
 */
function dibujarRival(c, w) {
  const v = vistaTablero(w);
  const s = estado.sim;
  const B = vistaTablero(w).k * 1.02 * 1.3;
  const rec = s ? estado.rec : estado.recMontaje;
  const detras = (B * 0.85) / v.k;                    // cuánto va por detrás, en cuadritos de pista
  let x, h, tx = 1, th = 0, ang = 0;
  let expr = 'serio', extra = {};
  if (s && s.estado === 'cayendo') {
    ({ x, h } = s.caida);
    x -= detras;
    ang = s.caida.giro;
    expr = 'fast'; extra = { susto: true };
  } else {
    const q = s ? s.s : sDeX(rec, NIVEL.salidaX);
    // En la salida, detrás de Eme sin salirse del tablero; y desde ahí, lo mismo que avance Eme:
    // salen a la vez y van siempre a la misma distancia. (Al llegar a la meta se para justo donde
    // se ha parado Eme, en la repisa: «al mismo sitio»; Eme sigue a saltitos hasta la bandera.)
    const inicio = sDeX(rec, NIVEL.salidaX);
    const hueco = inicio - Math.max(sDeX(rec, B / 2 / v.k + 0.05), inicio - detras);
    const m = muestra(rec, s?.estado === 'meta' ? q : Math.max(0, q - hueco));
    ({ x, h, tx, th } = m);
    if (s?.estado === 'meta') {       // derecho, al principio de la repisa
      expr = 'gulp';
      x = Math.max(x, inicioRepisa() + 0.2); h = NIVEL.meta.altura; tx = 1; th = 0;
    }
    else if (s && s.estado === 'rodando' && s.v > 2.2) { expr = 'idle'; extra = { lid: 0 }; }   // un leve cambio: abre los ojos
  }
  if (estado.rival?.expr) { expr = estado.rival.expr; extra = {}; }
  const [px, py] = v.px(x, h);
  const tl = Math.hypot(tx, th) || 1;
  const ux = tx / tl, uy = -th / tl, nx = uy, ny = -ux;
  const cx = px + nx * B / 2, cy = py + ny * B / 2;
  dibujarEme(c, cx, cy, B, { primo: true, expr, px: 0.6, py: 0.1, seed: 8, ang: ang + Math.atan2(uy, ux), ...extra, habla: hablaEme() });
  estado.poseHablante = { cx, cy, B };
  // su nota, encima de la cabeza
  const nota = estado.rival?.nota;
  if (nota) {
    const tam = Math.round(v.k * 0.55);
    c.save();
    c.font = `${tam}px ${FUENTE}`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const ancho = c.measureText(nota).width;
    const xt = Math.max(ancho / 2 + 4, Math.min(w - ancho / 2 - 4, cx)), yt = cy - B * 0.85;
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,254,249,0.95)';
    c.strokeText(nota, xt, yt);
    c.fillStyle = '#B4503F';
    c.fillText(nota, xt, yt);
    c.restore();
  }
}

/** Etiqueta flotante «−1 ■» / «+1 ■» junto a Eme. */
function cambioJulitos(n, pose, dir = 1) {
  particulas.push({
    forma: 'cambio', n,
    x: pose.cx + dir * pose.B * 0.15, y: pose.cy - pose.B * 0.95,
    vx: -dir * 6, vy: -26, t: 0, vida: 1.5, lado: pose.B * 0.38, color: n < 0 ? C.calor : C.julito, ang: 0, va: 0,
  });
}

function dibujarCambio(ctx, p) {
  // aparece con un «pop», se mantiene y se desvanece suavemente
  const entrada = Math.min(1, p.t / 0.18);
  const pop = 0.6 + 0.4 * (1 - (1 - entrada) ** 3) + 0.12 * Math.sin(Math.min(1, p.t / 0.3) * Math.PI);
  const salida = p.t < 0.55 ? 1 : Math.max(0, 1 - (p.t - 0.55) / (p.vida - 0.55));
  ctx.save();
  ctx.globalAlpha = Math.min(entrada * 1.5, 1) * salida * salida * (3 - 2 * salida);
  ctx.translate(p.x, p.y);
  ctx.scale(pop, pop);
  const tam = p.lado * 1.25;
  const texto = (p.n < 0 ? '−' : '+') + valorE(Math.abs(p.n)) + unidadE();
  ctx.font = `${tam}px ${FUENTE}`;
  ctx.textBaseline = 'middle';
  const ancho = ctx.measureText(texto).width;
  const total = ancho + 4 + p.lado;
  const x0 = -total / 2;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,254,249,0.95)';
  ctx.strokeText(texto, x0, 0);
  ctx.fillStyle = p.n < 0 ? C.calor : '#3C8D3C';
  ctx.fillText(texto, x0, 0);
  cuadradito(ctx, x0 + ancho + 4 + p.lado / 2, 0, p.lado, p.color, 0);
  ctx.restore();
}

/** «¡Aaaaah!» que se alarga mientras cae, tiembla, se aleja y se desvanece. */
function gritar(w, s, pose) {
  const t = s.t - s.caida.t0;
  const alfa = Math.max(0, Math.min(1, 1.6 - t));
  if (alfa <= 0) return;
  const texto = '¡A' + 'a'.repeat(Math.min(9, 1 + Math.floor(t * 9))) + 'h!';
  const tam = w * 0.07 * (1 - 0.3 * Math.min(t, 1.4) / 1.4);
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.font = `${tam}px ${FUENTE}`;
  ctx.fillStyle = C.lapiz;
  ctx.textBaseline = 'middle';
  const ancho = ctx.measureText(texto).width;
  // sigue a Eme, pero sin salirse del tablero
  const x1 = Math.min(Math.max(pose.cx + pose.B * 0.2, ancho + 8), w - 8);
  const y = Math.min(Math.max(pose.cy - pose.B * 1.1, tam), w - tam);
  let x = x1 - ancho;
  [...texto].forEach((letra, i) => {
    const temblor = Math.sin(reloj * 40 + i * 1.7) * tam * 0.08;
    ctx.fillText(letra, x, y + temblor + i * tam * 0.035);
    x += ctx.measureText(letra).width;
  });
  ctx.restore();
}

// ---------- bucle ----------
let ultimo = performance.now();
function fotograma(ahora) {
  const dt = Math.min(0.05, (ahora - ultimo) / 1000);
  ultimo = ahora;
  reloj += dt;
  avanzarEscritura(dt);
  for (const c in estado.avisos) estado.avisos[c] = Math.max(0, estado.avisos[c] - dt);

  const s = estado.sim;
  const paso = estado.pausado ? 0 : dt * estado.velocidad;
  if (s && paso > 0) {
    avanzar(s, estado.rec, NIVEL, paso);
    if (s.estado === 'meta') {
      estado.fiesta ??= { t: 0, x0: muestra(estado.rec, s.s).x, x1: NIVEL.choque ? muestra(estado.rec, s.s).x : NIVEL.meta.bandera - 0.25 };
      estado.fiesta.t += paso;
    }
    comprobarResultado(paso);
  }
  moverParticulas(paso || (estado.sim ? 0 : dt));

  const pose = pintar();

  if (s) {
    let e = energias(s, estado.rec);
    if (s.choque) {
      // Tras el choque, la barra es de los dos juntos (en julitos de Eme: por kilo, por (m + M)/m),
      // y el calor incluye lo que se perdió en el choque
      const ch = s.choque, k = 1 / ch.r;
      if (!estado.choqueVisto) {
        estado.choqueVisto = true;
        estado.escalaE = k * ch.hc + ch.ecAntes + ch.perdidoAntes;
        // (los números, los de las cuentas: la simulación arrastra restos de la integración)
        const a = estado.analisis.choque;
        $('directo-pie').textContent = `¡Choque! Se pierden ${energia(a.calor)}. Juntos (${coma((NIVEL.unidades.m + NIVEL.choque.M), 1)} kg) les quedan ${energia(a.ecDespues / a.r)} de Ec.`;
        if (pose) {
          cambioJulitos(-a.calor, pose, 1);
          particulas[particulas.length - 1].y -= pose.B * 0.9;     // (por encima de la del muelle)
          for (let i = 0; i < 14; i++) {
            particula(pose.cx + pose.B * 0.6, pose.cy, 'rgba(229,83,61,0.5)',
              { forma: 'polvo', vx: (Math.random() - 0.3) * 120, vy: -40 - Math.random() * 80, vida: 0.9, lado: pose.B * 0.25 });
          }
        }
      }
      e = { ep: k * e.ep, ec: k * e.ec, calor: ch.perdidoAntes + ch.ecAntes * (1 - ch.r) + k * (s.perdido - ch.perdidoAntes), ganado: e.ganado };
    }
    actualizarEnergia(e);
    // cada julito perdido aparece como «−1 ■» junto a Eme, repartidos a lo largo de la pieza
    for (const [c, L] of Object.entries(s.perdidoCelda)) {
      if (estado.colocadas[c]?.mu != null) continue;      // (las de μ, abajo)
      const n = MATERIALES[estado.colocadas[c]?.material ?? 'fijo'].pierde;
      const deben = etiquetasPerdida(L, n);
      while (pose && (estado.etiquetas[c] ?? 0) < deben) {
        estado.etiquetas[c] = (estado.etiquetas[c] ?? 0) + 1;
        cambioJulitos(-1, pose, s.dir);
      }
    }
    // en el libro, lo que quita una pieza con μ sale de una vez, al acabar de recorrerla: «−7,35 J ■»
    for (const p of new Set(Object.values(estado.colocadas).filter((q) => q?.mu != null))) {
      const L = Object.keys(estado.colocadas).filter((c) => estado.colocadas[c] === p)
        .reduce((a, c) => a + (s.perdidoCelda[c] ?? 0), 0);
      const n = cambioDe(p);
      if (pose && n > 0 && L >= n - 1e-6 && !estado.etiquetas[p.id]) {
        estado.etiquetas[p.id] = 1;
        // (tras el choque roza la pareja: la etiqueta, lo que les quita a los dos)
        const pareja = s.choque && !estado.analisis.choque?.antes.includes(p) ? 1 / s.choque.r : 1;
        cambioJulitos(-n * pareja, pose, s.dir);
      }
    }
    // lo que da un muelle, también de una vez: «+19,6 J ■»
    for (const p of new Set(Object.values(estado.colocadas).filter((q) => q?.muelle))) {
      const L = Object.keys(estado.colocadas).filter((c) => estado.colocadas[c] === p)
        .reduce((a, c) => a + (s.ganadoCelda[c] ?? 0), 0);
      const n = -cambioDe(p);
      if (pose && n > 0 && L >= n - 1e-6 && !estado.etiquetas[p.id]) {
        estado.etiquetas[p.id] = 1;
        cambioJulitos(n, pose, s.dir);
      }
    }
    // y cada julito que da una escalera mecánica, como «+1 ■»
    for (const [c, L] of Object.entries(s.ganadoCelda)) {
      if (estado.colocadas[c]?.muelle) continue;
      const n = Math.max(0, -cambioPorCasilla(estado.colocadas[c]));
      const deben = etiquetasPerdida(L, n);
      while (pose && (estado.etiquetas[`+${c}`] ?? 0) < deben) {
        estado.etiquetas[`+${c}`] = (estado.etiquetas[`+${c}`] ?? 0) + 1;
        cambioJulitos(1, pose, s.dir);
      }
    }
    if (pose && estado.fiesta?.t >= DURACION_FIESTA && !estado.metaVista) {
      estado.metaVista = true;
      for (let i = 0; i < 26; i++) {
        particula(pose.cx, pose.cy - pose.B, C.julito,
          { vx: (Math.random() - 0.5) * 220, vy: -80 - Math.random() * 160, vida: 1.8, lado: pose.B * 0.22 });
      }
    }
  }
  requestAnimationFrame(fotograma);
}

// ---------- arranque ----------
// ---------- guía del primer movimiento ----------
let temporizadorGuia = null;
let manoTutorial = null;     // la mano fantasma (se aparta al terminar la guía)

const FUNDIDO_GUIA = 800;     // ms del fundido del oscurecimiento (como en el CSS)

/** Eme y su bocadillo, por encima del oscurecimiento (o de vuelta a su sitio). */
function ponerEncima(si) {
  estado.encima = si;
  $('tablero').classList.toggle('guiado', si);
}

/** ¿Tiene este nivel algo que contar o enseñar al empezar? */
const hayGuia = (n) => !!NIVELES[n].guia && !estrellasDe(n);
const hayCharla = (n) => !!NIVELES[n].charla && !visto(`charla-${n}`);

/**
 * Ayuda al empezar un nivel, por orden y solo cuando toca: la bienvenida de Eme en primer
 * plano, su charla desde el tablero y la guía del primer movimiento.
 */
function empezarAyuda() {
  const tapado = ['inicio', 'niveles', 'historia'].some((id) => !$(id).hidden) || $('cargando') || document.querySelector('dialog[open]');
  if (estado.modo !== 'montaje' || estado.arrastre || estado.vuelos || tapado) {
    temporizadorGuia = setTimeout(empezarAyuda, 500);   // aún no se ve el nivel: esperar
    return;
  }
  if (Object.values(estado.colocadas).some(Boolean)) return;   // ya ha empezado solo: no hace falta
  const n = NIVEL.numero;
  const guia = () => (hayGuia(n) ? guiarPrimerMovimiento() : terminarGuia());
  const charlaYGuia = () => (hayCharla(n) ? charlar(NIVEL.charla, guia) : guia());
  if (NIVEL.bienvenida && !bienvenidaVista()) {
    mostrarBienvenida({ frases: NIVEL.bienvenida, alTerminar: charlaYGuia });
    return;
  }
  charlaYGuia();
}

const visto = (k) => { try { return localStorage.getItem(`fuga-eme-${k}-vista`) === '1'; } catch { return false; } };
const marcarVisto = (k) => { try { localStorage.setItem(`fuga-eme-${k}-vista`, '1'); } catch { /* da igual */ } };

/** Lo que se puede iluminar mientras Eme habla (uno o varios rectángulos de pantalla). */
function zona(nombre) {
  if (nombre === 'huecos') return Object.keys(NIVEL.huecos).map((c) => rectHueco(c));
  if (nombre === 'pegatinas') return [...$('piezas').querySelectorAll('.pegatina')].map((el) => el.getBoundingClientRect());
  const v = vistaTablero(W()), r = lienzo.getBoundingClientRect();
  const enTablero = (xa, ha, xb, hb) => {
    const [x0, y0] = v.px(xa, ha), [x1, y1] = v.px(xb, hb);
    return { left: r.left + x0, top: r.top + y0, width: x1 - x0, height: y1 - y0 };
  };
  // el número de una altura en la regla
  const enRegla = (h) => [...$('regla').querySelectorAll('.regla-n')]
    .find((el) => Number(el.style.getPropertyValue('--h')) === h)?.getBoundingClientRect() ?? null;
  // la repisa de la meta con su bandera
  const bandera = () => enTablero(inicioRepisa() - 0.3, NIVEL.meta.altura + 2.6, anchoTablero(), NIVEL.meta.altura - 1.1);
  if (nombre === 'bandera') return bandera();
  if (nombre === 'regla') {      // la regla y, si se ve, su interruptor de unidades
    const u = $('regla').querySelector('.regla-u');
    return [$('regla').getBoundingClientRect(), u?.offsetWidth ? u.getBoundingClientRect() : null];
  }
  if (nombre === 'enunciado') return $('enunciado').getBoundingClientRect();
  if (nombre === 'calculadora') return $('btn-calculadora').getBoundingClientRect();
  // la columna de cuadritos de altura de la salida (con su total al lado)
  if (nombre === 'columna') return enTablero(0, NIVEL.energia + 0.2, 3.2, -0.1);
  // la esquina de arriba a la derecha, por donde asoma EME
  if (nombre === 'esquina') return enTablero(anchoTablero() - 7.5, altoTablero() + 0.3, anchoTablero(), altoTablero() - 2.6);
  // salida: Eme en su plataforma y su altura en la regla; meta: la bandera y su altura en la regla
  if (nombre === 'salida') return [enTablero(0, NIVEL.energia + 1.4, NIVEL.salidaX + 0.8, NIVEL.energia - 0.4), enRegla(NIVEL.energia)];
  if (nombre === 'meta') return [bandera(), enRegla(NIVEL.meta.altura)];
  const el = {
    regla: $('regla'),
    bandeja: $('piezas'),
    lanzar: $('btn-lanzar'),
    vaciar: $('btn-vaciar'),
  }[nombre];
  return el ? el.getBoundingClientRect() : null;
}

/**
 * Eme habla desde su sitio en el tablero, por encima del oscurecimiento. Cada frase
 * ({ texto, expr?, px?, py?, zonas? }) avanza al tocar el bocadillo; todo lo demás está bloqueado.
 */
function charlar(frases, alTerminar, { clave = `charla-${NIVEL.numero}` } = {}) {
  estado.guia = { pieza: null, celda: null };
  estado.seleccion = null;
  estado.huecoElegido = null;
  ponerEncima(true);
  refrescar();
  let n = -1;
  const siguiente = () => {
    n++;
    if (n >= frases.length) {
      estado.huecosEnFoco = false;
      estado.bocadilloArriba = false;
      estado.rival = null;
      estado.hablaEme = false;
      estado.dialogo = false;
      estado.bocadilloDebajo = null;
      estado.explica = null;
      ocultarEnunciado();
      cambiarRegla();
      ponerReglaEn(reglaEnJ);
      cambiarPegatinas();
      marcarVisto(clave);
      alTerminar();
      return;
    }
    const f = frases[n];
    // lo que se anima mientras habla (en el libro: la regla y las pegatinas cambian de unidades,
    // los cuadritos de altura se convierten en julios, EME asoma por una esquina…)
    if (f.anim === 'regla') cambiarRegla();
    if (f.anim === 'reglaJ') ponerReglaEn(true); else ponerReglaEn(reglaEnJ);
    if (f.anim === 'pegatinas') cambiarPegatinas();
    if (f.anim === 'enunciado') mostrarEnunciado(f.ficha); else ocultarEnunciado();
    const dibujo = { julitos: 'julitos', total: 'total', eme: 'eme', medida: 'medida', medidaDoble: 'medidaDoble' }[f.anim];
    if (dibujo !== estado.explica?.tipo) estado.explica = dibujo ? { tipo: dibujo, t0: reloj } : null;
    if (estado.explica) Object.assign(estado.explica, { formas: f.medir, alto: f.altoCota, nota: f.nota, cara: f.caraEme });   // (cotas: qué medir y a qué altura; EME: su nota y su cara)
    estado.cara = { expr: f.expr ?? 'idle', px: f.px ?? 0.3, py: f.py ?? 0.3 };
    estado.bocadilloArriba = !!f.arriba;
    estado.rival = f.rival ?? null;
    estado.hablaEme = f.habla === 'EME';
    estado.dialogo = frases.some((g) => g.habla === 'EME');
    estado.bocadilloDebajo = f.debajo ?? null;
    estado.huecosEnFoco = !!f.zonas?.includes('huecos');   // los huecos laten mientras se habla de ellos
    mostrarFoco(() => (f.zonas ?? []).flatMap(zona));
    // en las charlas a dos (con EME), cada bocadillo lleva el nombre de quien habla
    const quien = frases.some((g) => g.habla === 'EME') ? (f.habla === 'EME' ? 'EME' : 'Eme') : null;
    decir(f.texto, { alTocar: siguiente, quien });
  };
  siguiente();
}

/** Oscurece todo salvo Eme, su bocadillo, el primer hueco y su pieza, y bloquea lo demás. */
function guiarPrimerMovimiento() {
  const p = pieza(NIVEL.guia.pieza);
  estado.guia = { pieza: p.id, celda: celdaDeForma(p.forma) };
  estado.seleccion = null;
  estado.huecoElegido = null;
  tarjeta(p.id).scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  estado.cara = { expr: 'idle', px: 0.2, py: 0.95 };   // mira hacia la bandeja
  decir(NIVEL.guia.texto);
  refrescar();
  ponerEncima(true);
  mostrarFoco(() => [rectHueco(estado.guia?.celda ?? 4),
    estado.guia ? tarjeta(estado.guia.pieza).getBoundingClientRect() : null]);
}

/** El jugador ha colocado la pieza de la guía: Eme vuelve en primer plano a felicitarlo. */
function primerMovimientoHecho(celda) {
  if (!NIVEL.felicitacion) { terminarGuia(); return; }
  // Todo sigue bloqueado; se ve un momento cómo encaja la pieza y llega Eme
  estado.guia = { pieza: null, celda: null };
  estado.cara = null;
  manoTutorial?.parar();
  $('bocadillo').classList.add('oculto');
  ponerEncima(false);
  refrescar();
  mostrarFoco(() => [rectHueco(celda)]);
  setTimeout(() => mostrarPrimerPlano({
    frases: NIVEL.felicitacion,
    etiqueta: 'Eme te felicita',
    alTerminar: terminarGuia,     // se va el oscurecimiento y el juego sigue
  }), 700);
}

function terminarGuia() {
  if (!estado.guia) return;
  estado.guia = null;
  estado.cara = null;
  manoTutorial?.parar();
  quitarFoco();
  $('bocadillo').classList.add('oculto');
  // Eme y el bocadillo bajan a su capa cuando el oscurecimiento ya se ha ido
  setTimeout(() => { if (!estado.guia) ponerEncima(false); }, FUNDIDO_GUIA);
  refrescar();
}

// En el libro, la regla puede marcar las alturas en metros o la Eₚ de cada altura en julios
// (se cambia tocándola). Lo que prefiere el jugador se recuerda.
const CLAVE_REGLA = 'fuga-eme-regla-julios';
let reglaEnJ = (() => { try { return localStorage.getItem(CLAVE_REGLA) === '1'; } catch { return false; } })();

/** El número de la regla a la altura h: en julitos (cuadritos) o, en el libro, en metros o en julios. */
function numeroRegla(h, viejo = estado.reglaVieja) {
  if (!serio() || viejo) return String(h);
  return estado.reglaEnJ ? coma(h * julitoEnJ()) : coma(h * NIVEL.unidades.cuadrito);
}

/** Lo que dice la regla, para lectores de pantalla. */
function describirRegla() {
  const n = altoTablero();
  if (!serio() || estado.reglaVieja) return `Regla de alturas en julitos, de 0 a ${n}`;
  return estado.reglaEnJ
    ? `Regla de energía potencial en julios, de 0 a ${numeroRegla(n)} J`
    : `Regla de alturas en metros, de 0 a ${numeroRegla(n)} m`;
}

/** El interruptor de arriba de la regla: m o J, con el que está puesto marcado. */
function pintarInterruptor() {
  const b = $('regla').querySelector('.regla-u');
  if (!b) return;
  b.classList.toggle('en-j', !!estado.reglaEnJ);
  b.setAttribute('aria-pressed', String(!!estado.reglaEnJ));
}

/** Regla de alturas: un número por cuadrito, todos iguales, de 0 al alto del tablero. */
function construirRegla() {
  const regla = $('regla');
  const n = altoTablero();
  estado.reglaEnJ ??= reglaEnJ;
  const hm = NIVEL.meta.altura;
  const clave = `${n}|${hm}|${serio() ? NIVEL.unidades.cuadrito + '|' + julitoEnJ() : ''}|${estado.reglaVieja}|${estado.reglaEnJ}`;
  if (regla.dataset.clave === clave) return;
  regla.dataset.clave = clave;
  regla.style.setProperty('--n', n);
  regla.classList.toggle('metros', serio() && !estado.reglaVieja);
  regla.classList.toggle('julios', serio() && !estado.reglaVieja && !!estado.reglaEnJ);
  regla.setAttribute('aria-label', describirRegla());
  regla.querySelectorAll('.regla-n, .regla-u').forEach((el) => el.remove());
  for (let h = 0; h <= n; h++) {
    const el = document.createElement('span');
    el.className = 'regla-n';
    el.style.setProperty('--h', h);
    el.textContent = numeroRegla(h);
    regla.append(el);
  }
  // la meta entre dos marcas (en el libro, a 0,25 m…): su propio número
  if (!Number.isInteger(hm)) {
    const el = document.createElement('span');
    el.className = 'regla-n entre';
    el.style.setProperty('--h', hm);
    el.textContent = numeroRegla(hm);
    regla.append(el);
  }
  // en el libro, arriba del todo, el interruptor de la unidad: m (altura) o J (energía potencial)
  regla.insertAdjacentHTML('beforeend', `<button class="regla-u" type="button" aria-pressed="false"
    aria-label="Regla en julios de energía potencial" title="Cambiar la regla entre metros y julios">
    <span class="u-m">m</span><span class="u-j">J</span></button>`);
  pintarInterruptor();
}

/**
 * Regla horizontal, debajo del tablero (solo en el libro): una marca por cuadrito y, en cada
 * borde de casilla, la distancia en metros (0 · 1,5 · 3,0 · …). Así se ven las d de μ · m · g · d.
 */
function construirReglaX() {
  const rx = $('regla-x'), zona = $('tablero').closest('.tablero-zona');
  if (!serio()) {
    rx.hidden = true;
    zona.style.removeProperty('--abajo');
    return;
  }
  const n = anchoTablero(), c = NIVEL.unidades.cuadrito;
  zona.style.setProperty('--abajo', '22px');       // (el tablero deja sitio debajo para ella)
  rx.hidden = false;
  rx.setAttribute('aria-label', `Regla de distancias en metros, de 0 a ${coma(n * c)}`);
  rx.innerHTML = Array.from({ length: n + 1 }, (_, i) => {
    const pos = `left:${((100 * i) / n).toFixed(4)}%`, mayor = i % 3 === 0;
    return `<span class="rx-t${mayor ? ' mayor' : ''}" style="${pos}"></span>`
      + (mayor ? `<span class="rx-n${i === n ? ' ultima' : ''}" style="${pos}">${coma(i * c)}${i === n ? '\u00a0m' : ''}</span>` : '');
  }).join('');
}

/** Los números de la regla dan la vuelta, de abajo arriba, y cambian a lo que toque. */
function girarRegla() {
  const regla = $('regla');
  regla.dataset.clave = '';      // (la próxima construcción la rehace entera)
  regla.setAttribute('aria-label', describirRegla());
  const nums = [...regla.querySelectorAll('.regla-n')];
  nums.forEach((el, i) => {
    const h = Number(el.style.getPropertyValue('--h'));
    if (reducido) { el.textContent = numeroRegla(h); return; }
    setTimeout(() => {
      el.classList.add('gira');
      setTimeout(() => { el.textContent = numeroRegla(h); }, 180);
      setTimeout(() => el.classList.remove('gira'), 400);
    }, (reducido ? 0 : 60) * i);
  });
  return nums.length;
}

/** La regla pasa de cuadritos a metros (en la charla del primer nivel del libro). */
function cambiarRegla() {
  if (!estado.reglaVieja) return;
  estado.reglaVieja = false;
  const regla = $('regla');
  const n = girarRegla();
  setTimeout(() => {
    regla.classList.add('metros');
    regla.classList.toggle('julios', !!estado.reglaEnJ);
    pintarInterruptor();
  }, reducido ? 0 : 60 * n + 200);
}

/** Cambia la regla a julios (enJ) o a metros. `recordar`: lo ha elegido el jugador. */
function ponerReglaEn(enJ, { recordar = false } = {}) {
  if (recordar) {
    reglaEnJ = enJ;
    try { localStorage.setItem(CLAVE_REGLA, enJ ? '1' : '0'); } catch { /* da igual */ }
  }
  if (!serio() || estado.reglaVieja || !!estado.reglaEnJ === enJ) return;
  estado.reglaEnJ = enJ;
  $('regla').classList.toggle('julios', enJ);
  pintarInterruptor();
  girarRegla();
}

/**
 * La ficha del enunciado del problema (en el libro): se ve en la charla y al tocar el título.
 * Con `ficha`, la de otro problema (en la charla del 16, la del problema de EME).
 */
function mostrarEnunciado(ficha = null) {
  const e = ficha ?? NIVEL.enunciado;
  if (!e) return;
  const el = $('enunciado');
  el.innerHTML = `<b>Problema ${e.problema}</b><p>${e.texto}</p>`;
  el.hidden = false;
}
function ocultarEnunciado() { $('enunciado').hidden = true; }

/** Prepara todo lo que depende del nivel: textos, huecos, bandeja, estrellas… */
function cargarNivel(n) {
  usarNivel(n);
  // en el libro, la primera vez, la charla cambia la regla y las pegatinas a metros y julios
  const cambia = serio() && hayCharla(n);
  estado.reglaVieja = cambia && NIVEL.charla.some((f) => f.anim === 'regla');
  estado.pegatinasViejas = cambia && NIVEL.charla.some((f) => f.anim === 'pegatinas');
  estado.explica = null;
  estado.reglaEnJ = reglaEnJ;
  ocultarEnunciado();
  $('titulo-nivel').classList.toggle('con-enunciado', !!NIVEL.enunciado);
  $('btn-calculadora').hidden = !serio();
  calculadora?.cerrar();
  $('titulo-nivel').title = NIVEL.enunciado ? 'Ver el enunciado' : '';
  // tablero con las filas y columnas del nivel; la capa de Eme sobresale CABEZA cuadritos por arriba
  $('tablero').style.setProperty('--cols', columnas());
  $('tablero').style.setProperty('--filas', filas());
  const asoma = (100 * CABEZA) / altoTablero();
  lienzoEme.style.top = `${-asoma}%`;
  lienzoEme.style.height = `${100 + asoma}%`;
  construirRegla();
  construirReglaX();
  estado.colocadas = Object.fromEntries(Object.keys(NIVEL.huecos).map((c) => [c, null]));
  estado.seleccion = null;
  estado.huecoElegido = null;
  estado.fuera = new Set();
  estado.avisos = {};
  estado.intentos = 0;
  estado.fallos = 0;
  estado.mejor = estrellasDe(n);
  estado.recMontaje = prepararRecorrido(NIVEL, estado.colocadas);
  $('titulo-nivel').textContent = `Nivel ${NIVEL.numero} · ${NIVEL.titulo}`;
  terminarGuia();
  clearTimeout(temporizadorGuia);
  $('bocadillo').textContent = sinCortes(NIVEL.frase);
  // Con algo que contar, el nivel arranca limpio (sin bocadillo) y al segundo llega la ayuda:
  // la bienvenida (la primera vez), la charla de Eme y la guía del primer movimiento
  const conAyuda = hayGuia(n) || hayCharla(n);
  $('bocadillo').classList.toggle('oculto', conAyuda);
  if (conAyuda) temporizadorGuia = setTimeout(empezarAyuda, 1000);
  // (de dónde sale y adónde llega se ve en el tablero y la regla; para lectores de pantalla, aquí)
  lienzo.setAttribute('aria-label', `Tablero del nivel: Eme sale ${aAltura(NIVEL.energia)} (${energia(NIVEL.energia)}) `
    + `y tiene que pararse en la bandera, ${aAltura(NIVEL.meta.altura)}`);
  for (const r of $('regla').querySelectorAll('.regla-n')) {
    r.classList.toggle('meta', Number(r.style.getPropertyValue('--h')) === NIVEL.meta.altura);
  }
  crearHuecos();
  crearBandeja();
  pintarEstrellas($('estrellas'), estado.mejor);
  volverAMontar();
}

/** Botones invisibles sobre las casillas vacías del nivel (para tocar y arrastrar). */
function crearHuecos() {
  $('tablero').querySelectorAll('.hueco').forEach((b) => b.remove());
  for (const [cs, forma] of Object.entries(NIVEL.huecos)) {
    const celda = Number(cs);
    const b = document.createElement('button');
    b.className = 'hueco';
    b.dataset.celda = celda;
    b.setAttribute('aria-label', `Hueco de ${forma}, casilla ${celda}`);
    const cols = columnas();
    b.style.left = `${((celda - 1) % cols) * (100 / cols)}%`;
    b.style.top = `${Math.floor((celda - 1) / cols) * (100 / filas())}%`;
    b.style.width = `${100 / cols}%`;
    b.style.height = `${100 / filas()}%`;
    b.addEventListener('click', () => { if (!suprimirClick) tocarHueco(celda); });
    b.addEventListener('pointerdown', (e) => {
      const p = estado.colocadas[celda];
      if (p) posibleArrastre(e, { pieza: p, desde: celdaDePieza(p.id) });   // (las dobles, desde su ancla)
    });
    $('bocadillo').before(b);
  }
}


function iniciar() {
  // Herramientas de desarrollo: solo con «?dev» en la dirección
  if (new URLSearchParams(location.search).has('dev')) {
    // (desde cualquier pantalla: primero se quitan la portada y el mapa, que taparían lo demás)
    const despejar = () => { for (const id of ['inicio', 'niveles']) $(id).hidden = true; };
    import('./dev.js').then((m) => m.iniciarDev({
      jugar: (n) => { despejar(); cargarNivel(n); },
      abrirMapa: () => { despejar(); abrirNiveles(); },
      verHistoria: () => { despejar(); mostrarHistoria(); },
      verFin: () => { despejar(); verFinMundo('cuaderno'); },
      verFinLibro: () => { despejar(); verFinMundo('libro'); },
      verLlegada: () => { despejar(); verEscenaMundo('libro'); },
    }));
  }
  $('bocadillo').addEventListener('click', tocarBocadillo);
  calculadora = iniciarCalculadora({ junto: () => $('tablero').getBoundingClientRect() });
  $('regla').addEventListener('click', () => {
    if (!serio() || estado.reglaVieja || estado.guia) return;
    ponerReglaEn(!estado.reglaEnJ, { recordar: true });
  });
  $('titulo-nivel').addEventListener('click', () => {
    if (!NIVEL.enunciado || estado.guia) return;
    if ($('enunciado').hidden) mostrarEnunciado(); else ocultarEnunciado();
  });
  $('enunciado').addEventListener('click', () => { if (!estado.guia) ocultarEnunciado(); });
  $('btn-lanzar').addEventListener('click', lanzar);
  $('btn-vaciar').addEventListener('click', vaciar);
  $('btn-pausa').addEventListener('click', () => {
    estado.pausado = !estado.pausado;
    $('btn-pausa').classList.toggle('pausado', estado.pausado);
    $('btn-pausa').setAttribute('aria-label', estado.pausado ? 'Seguir' : 'Pausa');
    $('btn-pausa').querySelector('small').textContent = estado.pausado ? 'seguir' : 'pausa';
  });
  $('btn-lento').addEventListener('click', () => ponerVelocidad(0.5));
  $('btn-normal').addEventListener('click', () => ponerVelocidad(1));
  $('btn-parar').addEventListener('click', volverAMontar);
  $('btn-reintentar').addEventListener('click', volverAMontar);
  $('btn-al-mapa').addEventListener('click', () => {
    if (NIVEL.finMundo && estrellasDe(NIVEL.numero) > 0) {   // final del mundo: la escena y, después, el mapa
      verFinMundo(mundoDe(NIVEL.numero));
      return;
    }
    abrirNiveles({ ir: mundoDe(NIVEL.numero) });
  });
  $('btn-menu').addEventListener('click', () => {
    $('acerca').returnValue = '';
    $('btn-ver-fin1').hidden = !finCuadernoVisto();   // solo cuando ya se ha visto
    $('btn-ver-fin2').hidden = !finLibroVisto();
    $('btn-ver-libro').hidden = !llegadaLibroVista();
    $('acerca').showModal();
  });
  $('acerca').addEventListener('close', () => {
    if ($('acerca').returnValue === 'historia') mostrarHistoria();
    if ($('acerca').returnValue === 'fin1') mostrarFinCuaderno();
    if ($('acerca').returnValue === 'fin2') mostrarFinLibro();
    if ($('acerca').returnValue === 'libro') mostrarLlegadaLibro();
    if ($('acerca').returnValue === 'niveles') abrirNiveles({ ir: mundoDe(NIVEL.numero) });
    if ($('acerca').returnValue === 'opciones') abrirOpciones();
  });

  ajustar();
  cargarNivel(1);
  new ResizeObserver(() => ajustar()).observe($('tablero'));
  requestAnimationFrame(fotograma);
  // Tutorial: una mano fantasma enseña a colocar las piezas y a lanzar
  manoTutorial = iniciarTutorial({
    activo: () => !!estado.guia?.pieza && estado.modo === 'montaje' && !estado.arrastre && !estado.vuelos
      && !estado.fuera.has(estado.guia.pieza),
    siguiente: () => (estado.guia ? { desde: rectMini(estado.guia.pieza), hasta: rectHueco(estado.guia.celda) } : null),
  });
  // carga → inicio → (JUGAR) → historia, solo la primera vez → elige nivel → nivel
  // La portada se coloca debajo de la pantalla de carga y la hoja de la carga se arranca.
  quitarCarga(abrirInicio);
}

// ---------- pantallas: inicio → niveles → nivel ----------
function abrirInicio() {
  // JUGAR: la primera vez, la historia (que termina contando el plan) y luego el mapa de niveles
  mostrarInicio({ alJugar: () => (historiaVista() ? abrirNiveles() : mostrarHistoria({ alTerminar: abrirNiveles })) });
}

/** La escena del final de un mundo y, después, el mapa con el mundo siguiente recién abierto. */
function verFinMundo(id) {
  if (id === 'cuaderno') mostrarFinCuaderno({ alTerminar: () => abrirNiveles({ recien: 'libro' }) });
  if (id === 'libro') mostrarFinLibro({ alTerminar: () => abrirNiveles({ recien: 'pizarra' }) });
}

/** Las escenas de entrada de los mundos: si ya se han visto y su primer nivel. */
const ESCENAS_MUNDO = { libro: { vista: llegadaLibroVista, mostrar: mostrarLlegadaLibro, primero: 11 } };
const escenaVista = (id) => ESCENAS_MUNDO[id]?.vista() ?? true;

let calculadora = null;     // la calculadora del libro (se pone en marcha al iniciar)

/** Nivel recién desbloqueado (al superar el anterior por primera vez): se abre con animación en el mapa. */
let porAbrir = null;

function abrirNiveles({ recien, abre = porAbrir, ir } = {}) {
  porAbrir = null;
  mostrarNiveles({ alElegir: entrarNivel, alVolver: abrirInicio, alEscena: verEscenaMundo, escenaVista, recien, abre, ir });
}

/**
 * La escena de entrada de un mundo; al acabar, vuelta al mapa, a ese mundo. La primera vez,
 * además, se desbloquea su primer nivel (con la animación del candado).
 */
function verEscenaMundo(id) {
  const esc = ESCENAS_MUNDO[id];
  if (!esc) return;
  const primeraVez = !esc.vista();
  esc.mostrar({ alTerminar: () => abrirNiveles(primeraVez ? { abre: esc.primero } : { ir: id }) });
}

/** Entra en un nivel. Al primer nivel de un mundo se llega, la primera vez, por su escena de entrada. */
function entrarNivel(n) {
  const id = Object.keys(ESCENAS_MUNDO).find((k) => ESCENAS_MUNDO[k].primero === n);
  if (id && !escenaVista(id)) { verEscenaMundo(id); return; }
  cargarNivel(n);
}

// La pantalla de carga se queda al menos 2 s (contados desde que empezó a cargar la página)
const CARGA_MINIMA = 2000;
function quitarCarga(antes) {
  const pantalla = $('cargando');
  setTimeout(() => {
    arrancar(pantalla, { antes }).then(() => pantalla.remove());
  }, Math.max(0, CARGA_MINIMA - performance.now()));
}

// Espera a la fuente manuscrita (sin bloquear si no llega)
Promise.race([document.fonts.load(`20px ${FUENTE}`), new Promise((r) => setTimeout(r, 1500))])
  .catch(() => {})
  .finally(iniciar);
