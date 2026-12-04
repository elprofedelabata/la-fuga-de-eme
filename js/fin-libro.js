// Final del Mundo II: «El final del libro».
//
// Sigue al choque del nivel 18: el empujón saca a EME de su problema (el «Problema 7.3» se
// queda vacío, con su silueta punteada) y los dos caen del libro a la bandeja de la tiza, al
// pie de la pizarra. EME grita «¡Vuelva a su problema!»… pero él ya no tiene problema al que
// volver (tercera grieta). Los dos ven el borrador y la nota «Al acabar la clase, borrar todo».
// Usa el reproductor de la historia; se recuerda en localStorage.

import { C, dibujarEme, lapiz, trazar, azar, FUENTE } from './dibujo.js';
import { reproducir, suave, bocadillo, boca, IMPRENTA } from './historia.js';
import { mesa, libro } from './fin-cuaderno.js';

const CLAVE = 'fuga-eme-fin-libro-visto';
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function finLibroVisto() {
  try { return localStorage.getItem(CLAVE) === '1'; } catch { return false; }
}
function marcarVisto() {
  try { localStorage.setItem(CLAVE, '1'); } catch { /* sin almacenamiento: da igual */ }
}

// ---------- decorado ----------
const NOTA = '#3b2c1c';
const TIZA = '#f4f1e8';

/** El «Problema 7.3» de la página, con el hueco punteado de EME: ya no está. */
function problemaVacio(ctx, alfa = 1) {
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.fillStyle = '#fbfaf6'; ctx.fillRect(34, 54, 150, 96);
  ctx.strokeStyle = '#7d9cbf'; ctx.lineWidth = 1.2; ctx.strokeRect(34, 54, 150, 96);
  ctx.font = `bold 10.5px ${IMPRENTA}`;
  ctx.fillStyle = '#3d6a99'; ctx.textBaseline = 'middle';
  ctx.fillText('Problema 7.3', 42, 66);
  // el plano inclinado, y en él la silueta de EME, vacía
  ctx.fillStyle = '#efe8d8';
  trazar(ctx, [[52, 104], [168, 142], [52, 142]], true); ctx.fill();
  lapiz(ctx, [[52, 104], [168, 142], [52, 142]], { ancho: 1.4, cerrado: true, doble: false, amp: 0.3 });
  ctx.setLineDash([4, 3]); ctx.strokeStyle = '#B4503F'; ctx.lineWidth = 1.4;
  ctx.translate(96, 116); ctx.rotate(Math.atan2(38, 116)); ctx.strokeRect(-17, -34, 34, 34);
  ctx.setLineDash([]);
  ctx.font = `12px ${FUENTE}`; ctx.fillStyle = 'rgba(180,80,63,0.55)'; ctx.textAlign = 'center';
  ctx.fillText('M', 0, -17);
  ctx.restore();
}

/** La pizarra, con su marco, la bandeja de la tiza (arriba, a y = 230) y el borrador. */
function pizarra(ctx, { borrador = true, formulas = true } = {}) {
  ctx.fillStyle = '#e9e2d2'; ctx.fillRect(0, 0, 400, 300);           // la pared
  ctx.fillStyle = '#7a5a3a'; ctx.fillRect(10, 6, 380, 226);          // el marco
  ctx.fillStyle = '#2f5d48'; ctx.fillRect(20, 16, 360, 210);         // el verde
  // restos de borrar: pasadas de polvo de tiza
  const r = azar(18);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 18; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = 40 + r() * 300, y = 40 + r() * 160;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 10 + r() * 20, x + 90, y + r() * 10); ctx.stroke();
  }
  if (formulas) {      // lo que queda escrito de la clase, a tiza
    ctx.save();
    ctx.fillStyle = 'rgba(244,241,232,0.5)'; ctx.font = `17px ${FUENTE}`;
    ctx.fillText('Eₘ = E꜀ + Eₚ', 44, 58);
    ctx.fillText('v = √(2·g·h)', 52, 92);
    ctx.strokeStyle = 'rgba(244,241,232,0.45)'; ctx.lineWidth = 2;
    lapiz(ctx, [[60, 196], [150, 132], [150, 196]], { ancho: 2, color: 'rgba(244,241,232,0.45)', cerrado: true, doble: false, amp: 0.5 });
    ctx.restore();
  }
  // la bandeja
  ctx.fillStyle = 'rgba(60,40,20,0.25)'; ctx.fillRect(8, 248, 390, 6);
  ctx.fillStyle = '#8b6a45'; ctx.fillRect(4, 230, 392, 14);
  ctx.fillStyle = '#6d5236'; ctx.fillRect(4, 244, 392, 5);
  lapiz(ctx, [[4, 230], [396, 230]], { ancho: 1.6, doble: false, amp: 0.3 });
  // tizas
  for (const [x, col, l] of [[54, '#f8f6ef', 22], [82, '#f4e08a', 16], [372, '#f8f6ef', 12]]) {
    ctx.fillStyle = col; ctx.strokeStyle = 'rgba(60,50,40,0.5)'; ctx.lineWidth = 1;
    ctx.fillRect(x, 224, l, 6); ctx.strokeRect(x, 224, l, 6);
  }
  if (borrador) dibujarBorrador(ctx, 300, 230);
}

/** El borrador: un taco de madera con el fieltro gris debajo, apoyado en (x, yBase). */
function dibujarBorrador(ctx, x, y, escala = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  ctx.fillStyle = '#5c5f66'; ctx.fillRect(-30, -9, 60, 9);            // fieltro
  ctx.fillStyle = '#c99a63'; ctx.fillRect(-30, -24, 60, 15);          // madera
  ctx.strokeStyle = C.lapiz; ctx.lineWidth = 1.4;
  ctx.strokeRect(-30, -24, 60, 15); ctx.strokeRect(-30, -9, 60, 9);
  ctx.strokeStyle = 'rgba(120,80,40,0.5)'; ctx.lineWidth = 1;
  for (const yy of [-19, -14]) { ctx.beginPath(); ctx.moveTo(-26, yy); ctx.lineTo(26, yy + 1); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-30, -3, 60, 3);   // polvo de tiza
  ctx.restore();
}

/** Una goma de borrar (rosa y azul), apoyada en (x, yBase); `aplasta` (0-1) la achata al rebotar. */
function goma(ctx, x, y, aplasta = 0) {
  const w = 150 * (1 + aplasta * 0.12), h = 40 * (1 - aplasta * 0.35);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(60,40,20,0.2)'; ctx.fillRect(-w / 2 + 5, -h + 6, w, h);
  const r = 9;
  ctx.fillStyle = '#f2a7b8'; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w * 0.6, h, [r, 0, 0, r]); ctx.fill();
  ctx.fillStyle = '#7fa6d8'; ctx.beginPath(); ctx.roundRect(-w / 2 + w * 0.6, -h, w * 0.4, h, [0, r, r, 0]); ctx.fill();
  ctx.strokeStyle = C.lapiz; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, r); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w / 2 + w * 0.6, -h); ctx.lineTo(-w / 2 + w * 0.6, 0); ctx.stroke();
  ctx.font = `bold ${Math.round(11 * (1 - aplasta * 0.3))}px ${IMPRENTA}`; ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('GOMA', -w / 2 + w * 0.3, -h / 2);
  ctx.restore();
}

/** El bote de los lápices: un vaso de cartón con lápices de colores, apoyado en (x, yBase). */
function bote(ctx, x, y, tiembla = 0) {
  ctx.save();
  ctx.translate(x + tiembla, y);
  for (const [dx, alto, col, ang] of [[-22, 150, '#e5533d', -0.12], [-6, 175, '#3d8f5a', -0.04], [10, 160, '#f2a33a', 0.05], [24, 140, '#3d6a99', 0.13]]) {
    ctx.save();
    ctx.translate(dx, -60);
    ctx.rotate(ang);
    ctx.fillStyle = col; ctx.fillRect(-5, -(alto - 60), 10, alto - 60);
    ctx.strokeStyle = C.lapiz; ctx.lineWidth = 1.4; ctx.strokeRect(-5, -(alto - 60), 10, alto - 60);
    ctx.fillStyle = '#f3d6a8'; trazar(ctx, [[-5, -(alto - 60)], [5, -(alto - 60)], [0, -(alto - 60) - 16]], true); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(60,40,20,0.2)'; ctx.fillRect(-40, -96, 86, 102);
  ctx.fillStyle = '#c9a477'; ctx.fillRect(-44, -100, 88, 100);
  ctx.strokeStyle = C.lapiz; ctx.lineWidth = 2; ctx.strokeRect(-44, -100, 88, 100);
  ctx.strokeStyle = 'rgba(120,80,40,0.45)'; ctx.lineWidth = 1.2;
  for (const yy of [-78, -54, -30]) { ctx.beginPath(); ctx.moveTo(-44, yy); ctx.lineTo(44, yy + 2); ctx.stroke(); }
  ctx.restore();
}

/** Un golpe: una estrella con su onomatopeya. */
function golpe(ctx, x, y, s, alfa) {
  if (alfa <= 0) return;
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 16 : 30, a = (i * Math.PI) / 8;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = '#fff3b0'; ctx.fill();
  ctx.strokeStyle = C.lapiz; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.font = `bold 17px ${FUENTE}`; ctx.fillStyle = C.lapiz; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s, 0, 1);
  ctx.restore();
}

/** Fondo de la caída: la pared del aula. */
const pared = (ctx) => { ctx.fillStyle = '#e9e2d2'; ctx.fillRect(0, 0, 400, 300); };

/** Movimiento de la boca mientras se escribe un bocadillo (de `desde` a `desde + dura`). */
const habla = (t, desde, dura = 1.2) => (!reducido && t > desde && t < desde + dura ? 0.35 + 0.65 * Math.abs(Math.sin(t * 14)) : 0);

// Los dos en la bandeja: Eme a la izquierda, EME a la derecha
const EME_X = 150, EME_B = 42, M_X = 236, M_B = 62, BANDEJA = 230;
const emeEn = (ctx, o = {}) => dibujarEme(ctx, o.x ?? EME_X, (o.y ?? BANDEJA) - EME_B / 2, EME_B, { seed: 4, px: 0.9, py: -0.2, ...o });
const primoEn = (ctx, o = {}) => dibujarEme(ctx, o.x ?? M_X, (o.y ?? BANDEJA) - M_B / 2, M_B, { primo: true, seed: 8, px: -0.9, py: -0.1, expr: 'serio', ...o });
const bocaEme = () => boca(EME_X, BANDEJA - EME_B / 2, EME_B);
const bocaPrimo = () => boca(M_X, BANDEJA - M_B / 2, M_B);

// ---------- escenas ----------
const ESCENAS = [
  {   // 1 · fuera de su problema
    textos: [{ s: 'El choque sacó a EME de su problema…', x: 18, y: 22, tam: 16, estilo: 'mano', color: NOTA }],
    dur: 4.6,
    dibujar(ctx, t) {
      mesa(ctx);
      libro(ctx, 20, 40, 360, 250, { tenue: true });
      problemaVacio(ctx);
      // los dos, pegados, resbalan hasta el borde de la página… y se caen
      const u = reducido ? 1 : suave(0.4, 3.8, t);
      const x = 215 + 230 * u, caida = Math.max(0, x - 372);
      const y = 262 + caida * caida * 0.012, giro = caida * 0.012;
      dibujarEme(ctx, x + 6, y - 27, 54, { primo: true, expr: 'fast', susto: true, seed: 8, ang: giro });
      dibujarEme(ctx, x - 40, y - 18 + caida * 0.1, 36, { expr: 'effort', seed: 4, ang: giro });
    },
  },
  {   // 2 · la caída
    textos: [{ s: '…y los dos cayeron del libro.', x: 200, y: 40, tam: 18, estilo: 'mano', color: NOTA, alin: 'center' }],
    dur: 3,
    dibujar(ctx, t) {
      ctx.fillStyle = '#e9e2d2'; ctx.fillRect(0, 0, 400, 300);
      // el borde de la mesa y el libro, arriba a la izquierda
      ctx.fillStyle = '#b98d5e'; ctx.fillRect(0, 60, 150, 16);
      ctx.fillStyle = '#8b3a2e'; ctx.fillRect(0, 44, 130, 16);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 47, 126, 10);
      // caen dando vueltas, con líneas de velocidad
      const u = reducido ? 0.5 : Math.min(1, t / 2.6);
      const y = 70 + 330 * u * u, x = 180 + 40 * u;
      ctx.strokeStyle = 'rgba(110,104,98,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (const dx of [-30, 0, 30, 60]) { ctx.beginPath(); ctx.moveTo(x + dx, y - 70); ctx.lineTo(x + dx, y - 40); ctx.stroke(); }
      dibujarEme(ctx, x + 40, y, 54, { primo: true, expr: 'fast', susto: true, seed: 8, ang: t * 3 });
      dibujarEme(ctx, x - 20, y - 30, 36, { expr: 'fast', susto: true, seed: 4, ang: -t * 4 });
    },
  },
  {   // 3 · ¡boing! rebotan en una goma de borrar
    textos: [{ s: 'Rebotaron en una goma de borrar…', x: 200, y: 36, tam: 18, estilo: 'mano', color: NOTA, alin: 'center', desde: 0.2 }],
    dur: 3.4,
    dibujar(ctx, t) {
      pared(ctx);
      ctx.fillStyle = '#b98d5e'; ctx.fillRect(0, 262, 400, 38);       // la mesa
      lapiz(ctx, [[0, 262], [400, 262]], { ancho: 1.6, doble: false, amp: 0.3 });
      // caen hasta la goma (t = 0,9), la aplastan y salen despedidos hacia la derecha
      const impacto = 0.9, u = t - impacto;
      const aplasta = reducido ? 0 : u > 0 && u < 0.3 ? Math.sin((u / 0.3) * Math.PI) : 0;
      goma(ctx, 190, 262, aplasta);
      const cima = 262 - 40 * (1 - aplasta * 0.35);
      let x, y, giro;
      if (u < 0) { x = 170; y = cima - 300 * (u / impacto) * (u / impacto); giro = t * 3; }
      else { x = 170 + 150 * u; y = cima - 230 * u + 130 * u * u; giro = t * 5; }
      if (reducido) { x = 200; y = cima - 60; }
      dibujarEme(ctx, x + 32, y - 31, 54, { primo: true, expr: 'fast', susto: true, seed: 8, ang: giro });
      dibujarEme(ctx, x - 24, y - 24, 36, { expr: 'fast', susto: true, seed: 4, ang: -giro });
      golpe(ctx, 190, cima - 6, '¡Boing!', u > 0 && u < 0.9 ? 1 - u / 0.9 : 0);
    },
  },
  {   // 4 · ¡clonc! se estrellan contra el bote de los lápices
    textos: [{ s: '…se estrellaron contra el bote de los lápices…', x: 200, y: 36, tam: 17, estilo: 'mano', color: NOTA, alin: 'center', desde: 0.2 }],
    dur: 3.4,
    dibujar(ctx, t) {
      pared(ctx);
      // una balda en la pared, con el bote encima (caen por el lado, sin balda debajo)
      ctx.fillStyle = 'rgba(60,40,20,0.2)'; ctx.fillRect(222, 274, 178, 6);
      ctx.fillStyle = '#b98d5e'; ctx.fillRect(215, 262, 185, 12);
      ctx.strokeStyle = C.lapiz; ctx.lineWidth = 1.6; ctx.strokeRect(215, 262, 185, 12);
      ctx.fillStyle = '#8b6a45'; trazar(ctx, [[240, 274], [252, 274], [240, 296]], true); ctx.fill(); ctx.stroke();
      // llegan volando por la izquierda, chocan con el bote (t = 0,8) y rebotan hacia abajo
      const impacto = 0.8, u = t - impacto;
      bote(ctx, 300, 262, !reducido && u > 0 && u < 0.4 ? Math.sin(u * 60) * 4 * (1 - u / 0.4) : 0);
      let x, y, giro;
      if (u < 0) { x = -40 + 270 * (t / impacto); y = 120 + 40 * (t / impacto); giro = t * 4; }
      else { x = 230 - 120 * u; y = 160 - 60 * u + 160 * u * u; giro = -t * 6; }
      if (reducido) { x = 200; y = 160; }
      dibujarEme(ctx, x, y, 54, { primo: true, expr: 'fast', susto: true, seed: 8, ang: giro });
      dibujarEme(ctx, x - 46, y + 8, 36, { expr: 'fast', susto: true, seed: 4, ang: -giro });
      golpe(ctx, 252, 150, '¡Clonc!', u > 0 && u < 0.9 ? 1 - u / 0.9 : 0);
    },
  },
  {   // 5 · la bandeja de la tiza
    textos: [{ s: '…y fueron a caer en la bandeja de la tiza.', x: 200, y: 40, tam: 17, estilo: 'mano', color: TIZA, alin: 'center', desde: 1.6 }],
    dur: 4.4,
    dibujar(ctx, t) {
      pizarra(ctx);
      // caen desde arriba y rebotan un poco
      const cae = (desde) => {
        if (reducido) return 0;
        const u = (t - desde) / 0.55;
        if (u < 1) return -260 * (1 - u * u);
        const b = (t - desde - 0.55) / 0.35;
        return b < 1 ? -12 * Math.sin(Math.PI * b) : 0;
      };
      emeEn(ctx, { y: BANDEJA + cae(0.2), expr: t > 1.6 ? 'mareado' : 'fast', giro: t * 3 });
      primoEn(ctx, { y: BANDEJA + cae(0.5), expr: t > 1.6 ? 'gulp' : 'fast', susto: t < 1.6 });
      bocadillo(ctx, 28, 160, '¡Uf…!', suave(2.8, 3.1, t), { a: bocaEme(), largo: 16 });
    },
  },
  {   // 6 · «¡Vuelva a su problema!»
    textos: [],
    dur: 6.6,
    dibujar(ctx, t) {
      pizarra(ctx);
      const segunda = t > 3;
      emeEn(ctx, { expr: segunda ? 'idle' : 'gulp', px: 0.9, py: -0.3, habla: habla(t, 3.1, 1.3) });
      primoEn(ctx, { expr: t > 4.8 ? 'gulp' : 'enfado', habla: habla(t, 0.4, 1.1) });
      if (!segunda) bocadillo(ctx, 262, 150, '¡Vuelva a su problema!', suave(0.4, 0.7, t), { max: 120, a: bocaPrimo() });
      else bocadillo(ctx, 26, 150, '¿Y tú? ¿Adónde vuelves tú?', suave(3.1, 3.4, t), { max: 110, a: bocaEme() });
    },
  },
  {   // 7 · el borrador
    textos: [
      { s: 'Al acabar la clase,', x: 250, y: 44, tam: 17, estilo: 'mano', color: TIZA, rot: -0.04, desde: 0.6 },
      { s: 'borrar todo.', x: 262, y: 66, tam: 17, estilo: 'mano', color: TIZA, rot: -0.04 },
    ],
    dur: 6,
    dibujar(ctx, t) {
      pizarra(ctx, { borrador: false });
      // el borrador, más cerca y más grande, que asoma con una sacudida de polvo
      const pulso = reducido ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - 3) / 0.6)) * Math.PI)) * 0.08;
      dibujarBorrador(ctx, 322, 230, 1.15 + pulso);
      // los dos miran la nota, arriba; a Eme le cae una gota de sudor
      emeEn(ctx, { expr: 'idle', px: 0.6, py: -0.95, lid: 0, susto: t > 3 });
      primoEn(ctx, { expr: 'serio', px: 0.4, py: -0.95 });
      bocadillo(ctx, 262, 150, '…', suave(4.2, 4.5, t), { a: bocaPrimo() });
    },
  },
  {   // 8 · el reto
    textos: [
      { s: 'Mundo III · La pizarra', x: 200, y: 64, tam: 24, estilo: 'mano', color: C.lapiz, alin: 'center', marca: true, desde: 0.6 },
    ],
    dur: Infinity,
    dibujar(ctx, t) {
      pizarra(ctx);
      const cartel = suave(0.3, 0.6, t);
      if (cartel > 0) {
        ctx.save();
        ctx.globalAlpha = cartel;
        ctx.translate(200, 64);
        ctx.rotate(-0.02);
        const caja = [[-150, -22], [150, -22], [150, 22], [-150, 22]];
        ctx.fillStyle = 'rgba(20,20,20,0.3)';
        trazar(ctx, caja.map(([a, b]) => [a + 4, b + 5]), true); ctx.fill();
        ctx.fillStyle = '#fffef9';
        trazar(ctx, caja, true); ctx.fill();
        lapiz(ctx, caja, { ancho: 1.6, cerrado: true, doble: false, amp: 0.3 });
        ctx.restore();
      }
      const salto = reducido ? 0 : Math.abs(Math.sin(t * 3)) * 8;
      emeEn(ctx, { expr: 'effort', y: BANDEJA - salto, px: 0.9, py: -0.6 });
      primoEn(ctx, { expr: 'serio', px: -0.6, py: -0.4 });
    },
  },
];

/** Reproduce el final del libro y, al terminar, llama a `alTerminar`. */
export function mostrarFinLibro({ alTerminar } = {}) {
  reproducir(ESCENAS, { alTerminar, alVer: marcarVisto, etiqueta: 'El final del libro', vamos: '¡A la pizarra!' });
}
