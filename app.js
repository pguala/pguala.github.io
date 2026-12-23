const celdasEl = document.querySelector('.celdas');
const palEls = [...document.querySelectorAll('.pal')];
function medirLetras() {
  const cv = document.createElement('canvas').getContext('2d');
  const cs = getComputedStyle(celdasEl);
  cv.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  document.querySelectorAll('.c').forEach(c => {
    const l = c.querySelector('.l'), m = cv.measureText(l.textContent);
    const margen = .006;
    c.style.setProperty('--iw', (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 100 + margen * 2);
    l.style.textIndent = (m.actualBoundingBoxLeft / 100 + margen) + 'em';
  });
}
function ajustarNombre() {
  const W = document.querySelector('.portada').clientWidth;
  const compu = matchMedia('(min-width: 800px)').matches;
  celdasEl.style.fontSize = ''; palEls.forEach(p => p.style.fontSize = '');
  const objetivos = compu ? [celdasEl] : palEls;
  objetivos.forEach(el => {
    el.style.fontSize = '100px';
    let f = 100 * W / el.getBoundingClientRect().width;
    if (compu) f = Math.min(f, window.innerHeight * 0.42);
    el.style.fontSize = f + 'px';
  });
}
medirLetras(); ajustarNombre();
document.fonts.ready.then(() => { medirLetras(); ajustarNombre(); });
window.addEventListener('resize', e => { if (cambioAncho(e)) ajustarNombre(); });

const indice = document.getElementById('indice');
const preview = document.getElementById('preview');
const inicio = document.getElementById('inicio');
const vista = document.getElementById('proyecto');
let datos = [];
const spans = [3, 2, 4, 3, 2, 3], ys = ['0', '8vh', '2vh', '10vh', '4vh', '0'];
const rots = [-3, 2, -1.5, 3, -2, 1.5], ars = ['4 / 5', '1 / 1', '3 / 4', '4 / 5', '1 / 1', '3 / 4'];
const desplazamientos = [0, 8, 3, 14, 5, 11];
const giros = [-2, 1.5, -1, 2, -2.5, 1];

let anchoVentana = innerWidth, ultimo = null, cambio = false;
function cambioAncho(e) {
  if (e !== ultimo) { ultimo = e; cambio = innerWidth !== anchoVentana; anchoVentana = innerWidth; }
  return cambio;
}
const EXT = ['avif', 'webp', 'jpg', 'jpeg', 'png', 'gif', 'svg'];
const cache = new Map();
function existeArchivo(u) {
  if (!cache.has(u)) cache.set(u, fetch(u, { method: 'HEAD' }).then(r => r.ok).catch(() => false));
  return cache.get(u);
}
async function archivoNumero(base, n) {
  const nn = String(n).padStart(2, '0');
  const hits = await Promise.all(EXT.map(e => existeArchivo(`${base}${nn}.${e}`).then(ok => ok ? `${base}${nn}.${e}` : null)));
  return hits.find(Boolean) || null;
}
async function descubrir(id) {
  const base = `img/${id}/`, out = [];
  for (let ini = 1; ini <= 60; ini += 4) {
    const lote = await Promise.all([0, 1, 2, 3].map(k => archivoNumero(base, ini + k)));
    for (const u of lote) { if (!u) return out; out.push(u); }
  }
  return out;
}
function candidatosPortada(id) {
  const b = `img/${id}/`;
  return [...EXT.map(e => `${b}portada.${e}`), ...EXT.map(e => `${b}01.${e}`)];
}
function ponerSrc(img, urls, alFallar) {
  let n = 0;
  img.onerror = () => { n++; if (n < urls.length) img.src = urls[n]; else if (alFallar) alFallar(); };
  img.src = urls[0];
}

fetch('proyectos.json')
  .then(r => r.json())
  .then(({ proyectos }) => {
    datos = proyectos;
    const tira = document.getElementById('tira');
    proyectos.slice(0, 6).forEach((p, i) => {
      const m = document.createElement('a');
      m.className = 'mini';
      m.style.cssText = `--s:${spans[i]};--y:${ys[i]};--r:${rots[i]}deg;--a:${ars[i]}`;
      m.href = '#' + p.id;
      m.innerHTML = `<span class="caja"><img alt="" loading="lazy" decoding="async" onload="this.classList.add('ok')" onerror="this.hidden=true;this.classList.add('ok')"></span><span class="num">${String(i + 1).padStart(2, '0')}</span>`;
      const im = m.querySelector('img');
      ponerSrc(im, candidatosPortada(p.id), () => im.remove());
      tira.appendChild(m);
    });
    proyectos.forEach((p, i) => {
      const a = document.createElement('a');
      a.className = 'item';
      a.href = '#' + p.id;
      a.dataset.id = p.id;
      if (window.innerWidth >= 800) a.style.setProperty('--x', desplazamientos[i % desplazamientos.length] + '%');
      a.style.setProperty('--r', giros[i % giros.length] + 'deg');
      a.innerHTML = `${p.titulo}<sup>${p.anio}</sup>`;
      a.addEventListener('mouseenter', () => {
        if (esMovil.matches) return;
        ponerSrc(preview, candidatosPortada(p.id), () => { preview.hidden = true; });
        preview.dataset.giro = giros[(i + 2) % giros.length] * 2;
        preview.hidden = false;
      });
      a.addEventListener('mouseleave', () => { preview.hidden = true; });
      indice.appendChild(a);
    });
  })
  .then(ruta)
  .catch(() => { indice.textContent = 'No se pudo cargar proyectos.json'; });

const esMovil = matchMedia('(hover: none), (max-width: 799px)');
let activo = null;
const observador = new IntersectionObserver(entradas => {
  entradas.forEach(e => {
    e.target.classList.toggle('activo', e.isIntersecting);
    if (!esMovil.matches) return;
    if (e.isIntersecting) {
      activo = e.target;
      ponerSrc(preview, candidatosPortada(e.target.dataset.id), () => { preview.hidden = true; });
      preview.style.setProperty('--giro', (Math.random() > .5 ? 4 : -4) + 'deg');
      preview.hidden = false;
    } else if (activo === e.target) {
      activo = null;
      preview.hidden = true;
    }
  });
}, { rootMargin: '-45% 0px -45% 0px' });
new MutationObserver(() => {
  indice.querySelectorAll('.item').forEach(el => observador.observe(el));
}).observe(indice, { childList: true });

window.addEventListener('mousemove', e => {
  if (esMovil.matches) return;
  const giro = preview.dataset.giro || 0;
  preview.style.transform =
    `translate(${e.clientX + 24}px, ${e.clientY - 60}px) rotate(${giro}deg)`;
});

function idYoutube(v) {
  const s = (typeof v === 'string' ? v : (v.url || v.id || '')).trim();
  const m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : (/^[\w-]{11}$/.test(s) ? s : null);
}

async function listarImagenes(p) {
  const videos = [].concat(p.video || []).map(v => ({ video: idYoutube(v), tipo: 'video', ancho: v.ancho || 12, pie: v.pie })).filter(v => v.video);
  return [...videos, ...(await listarFotos(p))];
}
async function listarFotos(p) {
  const det = p.detalles || {};
  const urls = await descubrir(p.id);
  const revista = `img/${p.id}/revista.pdf`;
  if (await existeArchivo(revista)) urls.push(revista);
  return urls.map((url, k) => {
    const nombre = url.split('/').pop();
    const d = det[String(k + 1).padStart(2, '0')] || det[nombre] || {};
    return { url, archivo: url, pdf: /\.pdf$/i.test(url), tipo: d.tipo || p.tipo || 'foto', ancho: d.ancho, pie: d.pie, ajuste: d.ajuste };
  });
}

function medir(im) {
  return new Promise(r => {
    const i = new Image();
    i.onload = () => { im.w = i.naturalWidth; im.h = i.naturalHeight; r(); };
    i.onerror = () => { im.w = 4; im.h = 3; r(); };
    i.src = im.url;
  });
}

async function mostrarProyecto(i) {
  const p = datos[i];
  const sig = datos[(i + 1) % datos.length];
  vista.innerHTML = `${marca()}
    <header class="cabecera"><h2>${p.titulo}</h2>
      <p class="chico fila"><span>${[p.anio, p.categoria].filter(Boolean).join(', ')}</span></p>
      <p class="desc">${p.descripcion || ''}</p></header>
    <div class="mosaico"></div>
    <a class="siguiente" href="#${sig.id}"><small>siguiente</small>${sig.titulo}</a>`;
  const mosaico = vista.querySelector('.mosaico');
  let items = await listarImagenes(p);
  await Promise.all(items.map(im => im.video || im.pdf ? 0 : medir(im)));
  if (!vista.contains(mosaico)) return;
  mosaico._items = items;
  pintarMosaico(mosaico, items);
}

function pintarMosaico(mosaico, items) {
  const W = mosaico.clientWidth;
  if (!W) return;
  const g = 16, T = innerWidth >= 800 ? 340 : 200;
  const ar = im => im.video ? 16 / 9 : (im.pdf && !im.doc) ? 1.4 : ((im.w / im.h) || 1);
  const especial = im => im.video || im.ancho === 12 || im.pdf;
  const suma = fila => fila.reduce((s, im) => s + ar(im), 0);
  const filas = [];
  let just = [], col = [], span = 0;
  const cerrarJust = () => { if (just.length) { filas.push({ tipo: 'just', items: just }); just = []; } };
  const cerrarCol = () => { if (col.length) { filas.push({ tipo: 'col', items: col }); col = []; span = 0; } };
  for (const im of items) {
    if (especial(im)) { cerrarJust(); cerrarCol(); filas.push({ tipo: 'solo', items: [im] }); continue; }
    if (im.ancho) {
      cerrarJust();
      if (span + im.ancho > 12) cerrarCol();
      col.push(im); span += im.ancho;
      if (span === 12) cerrarCol();
    } else {
      cerrarCol();
      just.push(im);
      if ((W - g * (just.length - 1)) / suma(just) <= T) cerrarJust();
    }
  }
  cerrarJust(); cerrarCol();

  const idx = new Map(items.map((im, k) => [im, k]));
  mosaico.innerHTML = filas.map(f => {
    const fila = f.items, n = fila.length, disp = W - g * (n - 1);
    if (f.tipo === 'solo' && fila[0].pdf) return `<div class="revista-in" data-k="${idx.get(fila[0])}"></div>`;
    const colW = (W - 11 * g) / 12, px = im => colW * im.ancho + g * (im.ancho - 1);
    let h;
    const max = innerHeight * 0.8;
    if (f.tipo === 'solo') h = W / ar(fila[0]);
    else if (f.tipo === 'col') h = fila.reduce((s, im) => s + px(im) / ar(im), 0) / n;
    else h = disp / suma(fila);
    const capada = f.tipo !== 'col' && h > max;
    if (capada) h = max;
    const mb = fila.some(im => im.pie) ? ' style="margin-bottom:2.4rem"' : '';
    return `<div class="fila-m"${mb}>` + fila.map(im => celda(im, h, idx.get(im), f.tipo === 'col' ? `0 0 ${px(im)}px` : capada ? `0 0 ${Math.round(h * ar(im))}px` : ar(im))).join('') + '</div>';
  }).join('');
  mosaico.querySelectorAll('.revista-in').forEach(el => {
    const im = items[el.dataset.k];
    el.innerHTML = `<div class="rev-marco"><iframe src="${im.archivo}#view=FitH&toolbar=0&navpanes=0" title="Revista" loading="lazy"></iframe></div>
      <p class="chico"><a class="boton" href="${im.archivo}" target="_blank" rel="noopener">${im.pie ? im.pie + ' · ' : ''}abrir revista</a></p>`;
    const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add('visible'); obs.disconnect(); } }), { rootMargin: '0px 0px -10% 0px' });
    obs.observe(el);
  });
}

function celda(im, h, k, a) {
  const pie = im.pie ? `<figcaption>${im.pie}</figcaption>` : '';
  if (im.video) return `<figure class="celda video" style="flex:1 1 0">
      <iframe style="width:100%;height:${h}px;border:0;display:block" src="https://www.youtube-nocookie.com/embed/${im.video}?rel=0" title="Video del proyecto" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>${pie}</figure>`;
  const fl = typeof a === 'string' ? a : `${a} 1 0`;
  return `<figure class="celda ${im.ajuste === 'contener' ? 'contener' : ''}" style="flex:${fl};height:${h}px"><img src="${im.url}" alt="" draggable="false" loading="lazy" decoding="async" onload="this.classList.add('ok')" onerror="this.hidden=true;this.classList.add('ok')">${pie}</figure>`;
}
addEventListener('resize', e => {
  if (!cambioAncho(e)) return;
  const cp = document.querySelector('.contacto-pag');
  if (cp) cp.querySelectorAll('.papel').forEach(e => ponerEnCaja(e, cp));
  const m = document.querySelector('.mosaico');
  if (m && m._items) pintarMosaico(m, m._items);
});

const CONTACTO = { email: 'gualapab@gmail.com', instagram: '', texto: '' };
function mostrarContacto() {
  vista.innerHTML = `${marca()}
    <section class="contacto-pag">
      <h2 class="contacto-h">contacto</h2>
      <p class="contacto-txt">${CONTACTO.texto}</p>
      <p class="contacto-t"><a href="mailto:${CONTACTO.email}">${CONTACTO.email}</a></p>
      ${CONTACTO.instagram ? `<p class="chico"><a href="${CONTACTO.instagram}" target="_blank" rel="noopener">instagram</a></p>` : ''}
    </section>`;
  const sec = vista.querySelector('.contacto-pag');
  papeles.forEach(p => {
    const el = document.createElement('img');
    el.className = 'papel'; el.alt = ''; el.draggable = false;
    el.onload = () => ponerEnCaja(el, sec);
    el.src = p.getAttribute('src');
    sec.prepend(el);
  });
}
function ponerEnCaja(el, cont) {
  const W = cont.clientWidth, H = cont.clientHeight;
  if (!W || !H) return;
  const w = Math.min(W * .3, 300);
  el.style.width = w + 'px';
  el.style.left = (Math.random() * Math.max(0, W - w)) + 'px';
  el.style.top = (Math.random() * Math.max(0, H - el.offsetHeight)) + 'px';
  el.style.transform = `rotate(${Math.random() * 1440 - 720}deg)`;
}

function ruta() {
  const id = location.hash.slice(1);
  const i = datos.findIndex(p => p.id === id);
  preview.hidden = true;
  if (id === 'contacto') { mostrarContacto(); inicio.hidden = true; vista.hidden = false; window.scrollTo(0, 0); setTimeout(animarMarca, 400); return; }
  if (i < 0) { vista.hidden = true; inicio.hidden = false; requestAnimationFrame(() => { tirar(); papeles.forEach(colocarUno); }); }
  else { mostrarProyecto(i); inicio.hidden = true; vista.hidden = false; setTimeout(animarMarca, 400); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', ruta);
function animarMarca() {
  const v = document.querySelector('.volver');
  if (!v || !esMovil.matches) return;
  v.style.setProperty('--t', 1); v.classList.add('mov');
  setTimeout(() => { v.style.setProperty('--t', 0); v.classList.remove('mov'); }, 1600);
}
setInterval(() => { if (!vista.hidden) animarMarca(); }, 8000);

const pila = document.getElementById('pila');
function tirar() {
  let stickers = pila.querySelectorAll('.sticker');
  if (!stickers.length) {
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      s.className = 'sticker';
      s.textContent = 'pablo guala';
      pila.appendChild(s);
    }
    stickers = pila.querySelectorAll('.sticker');
  }
  const W = pila.clientWidth, H = pila.clientHeight;
  const cols = W < 800 ? 3 : 6, filas = Math.ceil(stickers.length / cols);
  const orden = [...stickers].sort(() => Math.random() - .5);
  orden.forEach((s, k) => {
    const c = k % cols, f = Math.floor(k / cols);
    const cx = (c + .5 + (Math.random() - .5) * .8) * W / cols;
    const cy = (f + .5 + (Math.random() - .5) * .8) * H / filas;
    s.style.left = (cx - s.offsetWidth / 2) + 'px';
    s.style.top = (cy - s.offsetHeight / 2) + 'px';
    s.style.transform = `rotate(${Math.random() * 120 - 60}deg)`;
  });
}
tirar();
pila.addEventListener('click', () => { tirar(); papeles.forEach(colocarUno); });
window.addEventListener('resize', e => { if (cambioAncho(e) && !inicio.hidden) { tirar(); papeles.forEach(colocarUno); } });

const elNombre = document.querySelector('.nombre');
window.addEventListener('scroll', () => {
  if (!esMovil.matches) return;
  elNombre.style.setProperty('--t', Math.min(1, window.scrollY / (window.innerHeight * 0.2)));
}, { passive: true });

document.addEventListener('dragstart', e => e.preventDefault());

const hfImg = document.getElementById('halftone');
const hf = hfImg.parentElement;
hfImg.onload = () => { hfImg.hidden = false; };
ponerSrc(hfImg, ['svg', ...EXT].map(e => `img/halftone.${e}`), () => hf.remove());
window.addEventListener('scroll', () => {
  hf.style.transform = `translate3d(0, ${window.scrollY * 0.25}px, 0)`;
}, { passive: true });

const papeles = [];
function colocarUno(el) {
  const W = pila.clientWidth, H = pila.clientHeight;
  if (!W || !H) return;
  const w = el.offsetWidth || 300, h = el.offsetHeight || 300;
  el.style.left = (Math.random() * Math.max(0, W - w)) + 'px';
  el.style.top = (Math.random() * Math.max(0, H - h)) + 'px';
  el.style.transform = `rotate(${Math.random() * 1440 - 720}deg)`;
}
async function cargarPapeles() {
  for (let n = 1; n <= 20; n++) {
    const nn = String(n).padStart(2, '0');
    let url = null;
    for (const e of ['svg', ...EXT]) { const u = `img/papeles/${nn}.${e}`; if (await existeArchivo(u)) { url = u; break; } }
    if (!url) break;
    const el = document.createElement('img');
    el.className = 'papel'; el.alt = ''; el.draggable = false;
    el.onload = () => colocarUno(el);
    el.src = url;
    pila.appendChild(el); papeles.push(el);
  }
}
cargarPapeles();

const LETRAS_MARCA = [['p',0,0,1.1,0],['a',0,-8,1.1,0],['b',0,0,1.1,14],['l',-12,0,1.3,0],['o',0,18,1.3,0],
                      ['g',0,0,1.1,-16],['u',0,-16,1.2,0],['a',14,0,1,10],['l',0,14,1.2,0],['a',0,0,1.1,-12]];
function marca() {
  const tramo = ls => ls.map(([ch,x,y,s,r]) => `<span class="tc"><span class="tl" style="--x:${x};--y:${y};--s:${s};--r:${r}">${ch}</span></span>`).join('');
  return `<a class="volver" href="#" aria-label="pablo guala">${tramo(LETRAS_MARCA.slice(0,5))} ${tramo(LETRAS_MARCA.slice(5))}</a><a class="logo-home" href="#" aria-label="inicio"><img src="img/logo.svg" alt="" onerror="this.parentNode.remove()"></a>`;
}
window.addEventListener('scroll', () => {
  if (!esMovil.matches) return;
  const t = Math.min(1, window.scrollY / (window.innerHeight * 0.2));
  document.querySelectorAll('.volver').forEach(el => { el.style.setProperty('--t', t); el.classList.toggle('mov', t > 0); });
}, { passive: true });
