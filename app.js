/* Primer Play (antes Antena Lanzamiento) — By Ferrer Leon · Antena Studio
   App web instalable (PWA). Todo el contenido editable vive en contenido.json. */
{
'use strict';

/* ---------- Configuración ---------- */
const APP_VERSION = '1.18.2';           // súbelo en cada entrega (también en index.html: app.js?v=…)
const CONFIG = {
  contenidoUrl: 'contenido.json',      // en tu hosting: el mismo archivo que actualizas cada semana
  secreto: 'PP-HRMPUYVBAZI8XPAV',           // cámbialo antes de vender y úsalo igual en generador-codigos.html
  claveStore: 'antenaLanzamiento.v1',
  claveContenido: 'antenaLanzamiento.contenido',
  smartBase: ''                        // opcional: 'https://lanzamiento.antenastudio.com/l.html' para fijar el dominio de los smart links
};

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MES3 = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const DIAS = ['dom','lun','mar','mié','jue','vie','sáb'];
const parseDia = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const hoy0 = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const addDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fechaLarga = d => `${d.getDate()} de ${MESES[d.getMonth()]}`;
const fechaCorta = d => `${d.getDate()} ${MES3[d.getMonth()]}`;
const mxn = n => '$' + Math.round(n).toLocaleString('es-MX');
const num = v => { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : null; };

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); toast('Copiado'); }
  catch { const ta = document.createElement('textarea'); ta.value = texto; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Copiado'); } catch { toast('No se pudo copiar'); } ta.remove(); }
}
function descargar(blob, nombre) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  catch { toast('Tu navegador bloqueó la descarga'); }
}
function leerLS(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } }
function guardarLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('No se pudo guardar en este dispositivo'); } }

/* ---------- Estado ---------- */
let C = null;                                   // contenido
let S = leerLS(CONFIG.claveStore, { activado: null, proyectos: [], actual: null });
const UI = { vista: 'plan', sub: 'menu', crear: 'portada', tono: 'cercano', nombreMsg: '' };
const guardar = () => guardarLS(CONFIG.claveStore, S);
const P = () => S.proyectos.find(p => p.id === S.actual) || null;

/* ---------- Activación (pago único) ---------- */
const B32 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function fnv(s) { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h; }
function checksum(cuerpo) { const h = fnv(CONFIG.secreto + cuerpo); return B32[h % 32] + B32[(h >>> 5) % 32]; }
function normalizarCodigo(c) {
  const x = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^AL[A-Z2-9]{10}$/.test(x) ? `AL-${x.slice(2, 6)}-${x.slice(6, 10)}-${x.slice(10)}` : String(c || '').trim().toUpperCase();
}
function codigoEnTexto(t) {
  const s = String(t || '').toUpperCase();
  const m = s.match(/AL[\s-]?[A-Z2-9]{4}[\s-]?[A-Z2-9]{4}[\s-]?[A-Z2-9]{2}/); if (m && codigoValido(normalizarCodigo(m[0]))) return normalizarCodigo(m[0]);
  const n = s.match(/\b[A-Z]{2,4}-[A-Z2-9]{4}-[A-Z2-9]{4}\b/); return n ? n[0] : (m ? normalizarCodigo(m[0]) : '');
}
function codigoValido(c) {   // códigos de siempre (AL-…): se validan sin internet
  const m = String(c).toUpperCase().replace(/\s/g, '').match(/^AL-([A-Z2-9]{4})-([A-Z2-9]{4})-([A-Z2-9]{2})$/);
  return !!m && checksum(m[1] + m[2]) === m[3];
}

/* ---------- Licencias en línea (PP-… clientes, CAM-… y otros prefijos: instituciones) ---------- */
const LIC = {
  url: (window.PP_LIC?.url || '').replace(/\/+$/, ''), anon: window.PP_LIC?.anon || '',
  graciaDias: 15,                         // días que funciona sin internet desde la última verificación
  cadaHoras: 6,                          // cada cuánto se vuelve a verificar con internet
  formato(c) { const x = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); const m = x.match(/^([A-Z]{2,4})([A-Z2-9]{4})([A-Z2-9]{4})$/); return m && !m[1].startsWith('AL') ? `${m[1]}-${m[2]}-${m[3]}` : ''; },
  dispositivo() { let d = leerLS('primerPlay.dispositivo', ''); if (!d) { d = uid() + uid(); guardarLS('primerPlay.dispositivo', d); } return d; },
  async rpc(fn, body) {
    if (!LIC.url || !LIC.anon) throw new Error('sin_config');
    const r = await fetch(`${LIC.url}/rest/v1/rpc/${fn}`, { method: 'POST', cache: 'no-store', headers: { apikey: LIC.anon, 'Content-Type': 'application/json', ...(LIC.anon.startsWith('eyJ') ? { Authorization: 'Bearer ' + LIC.anon } : {}) }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('red'); return r.json();
  },
  MOTIVOS: {
    no_existe: 'Ese código no existe. Revísalo o pídelo a quien te lo dio.',
    en_uso: 'Ese código ya está activado con otro correo. Cada licencia es para una sola persona.',
    suspendida: 'Esta licencia está suspendida. Escríbele a Antena Studio para revisarla.',
    vencida: 'Esta licencia ya venció. Pregunta en tu escuela o en Antena Studio cómo renovarla.',
    liberada: 'Esta licencia se desactivó. Pide un código nuevo a tu escuela o a Antena Studio.',
    otra_sesion: 'Tu licencia ya está abierta en otros 2 equipos, así que aquí se cerró. Cada licencia funciona en 2 equipos a la vez. Para usarla aquí, vuelve a activarla con tu mismo correo.',
    limite_cambios: 'Esta licencia ya cambió de dispositivo varias veces. Escríbele a Antena Studio para liberarla.',
    correo: 'Escribe un correo válido. Con él queda amarrada tu licencia.',
    sin_config: 'La activación en línea todavía no está lista. Escríbele a Antena Studio.',
    red: 'No hay conexión con el servidor de licencias. Revisa tu internet e inténtalo de nuevo.',
    sin_internet: 'Hace más de 15 días que la app no se conecta. Conéctate a internet para verificar tu licencia.'
  },
  vencida() { return !!S.lic && Date.now() - (S.lic.ok || 0) > LIC.graciaDias * 864e5; },
  async revisar(forzar) {
    if (!S.lic || !navigator.onLine) return;
    if (!forzar && Date.now() - (S.lic.ok || 0) < LIC.cadaHoras * 36e5) return;
    let r; try { r = await LIC.rpc('verificar_licencia', { p_codigo: S.activado, p_sesion: S.lic.sesion }); } catch { return; }
    if (r.ok) { Object.assign(S.lic, { ok: Date.now(), grupo: r.grupo, tipo: r.tipo, vence: r.vence }); S.avisoLic = ''; guardar(); if (forzar) render(); return; }
    S.avisoLic = LIC.MOTIVOS[r.motivo] || LIC.MOTIVOS.no_existe;
    S.licAnterior = { codigo: S.activado, correo: S.lic.correo, titular: S.lic.titular };
    S.activado = null; S.lic = null; guardar(); render();   // tus lanzamientos se quedan guardados en el dispositivo
  }
};

/* ---------- Contenido (actualizable) ---------- */
async function cargarContenido(forzar) {
  const local = leerLS(CONFIG.claveContenido, null);
  try {
    const r = await fetch(CONFIG.contenidoUrl + '?v=' + (forzar ? Date.now() : APP_VERSION), { cache: forzar ? 'no-store' : 'no-cache' });
    if (!r.ok) throw 0;
    const nuevo = await r.json();
    if (!local || nuevo.version >= local.version || forzar) { guardarLS(CONFIG.claveContenido, nuevo); return { c: nuevo, nuevo: !local || nuevo.version !== local.version }; }
    return { c: local, nuevo: false };
  } catch { return { c: local, nuevo: false, error: true }; }
}

/* ---------- Plantillas ---------- */
const esCat = p => p?.tipo === 'catalogo';
const planBase = p => esCat(p) ? (C.planCatalogo || []) : C.plan;
const motivoDe = p => (C.motivos || []).find(m => m.id === p.motivo) || (C.motivos || [])[0] || { id: 'impulso', t: 'Impulso', etiqueta: 'Escúchala ya', gancho: '' };
const aniosDe = p => { const y = Math.max(1, Math.floor((hoy0() - parseDia(p.fecha)) / (365.25 * 864e5))); return y + (y === 1 ? ' año' : ' años'); };
const diaCampana = p => Math.round((hoy0() - parseDia(p.inicio || isoLocal(hoy0()))) / 864e5) + 1;
function vars(p, extra = {}) {
  const o = varsBase(p, extra);
  if (esCat(p)) { const m = motivoDe(p); o.gancho = rellenar(m.gancho, o).replace(/:\s*$/, ''); o.ganchoMin = o.gancho.replace(/^\p{Lu}/u, c => c.toLowerCase()); o.etiquetaCat = rellenar(m.etiqueta, o); }
  else { o.gancho = ''; o.ganchoMin = ''; o.etiquetaCat = 'Ya disponible'; }
  return Object.assign(o, extra);
}
function varsBase(p, extra = {}) {
  const f = parseDia(p.fecha);
  const tag = s => '#' + String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '');
  const hist = (p.historia || '').trim();
  const corta = hist ? (hist.match(/^[^.!?]+[.!?]?/) || [hist])[0].trim() : '';
  const base = (C.hashtags[p.genero] || C.hashtags.Otro || '');
  return Object.assign({
    artista: p.artista, titulo: p.titulo, tituloTag: tag(p.titulo).slice(1),
    fechaLarga: fechaLarga(f), fechaCorta: fechaCorta(f), link: p.link || 'link en mi perfil',
    ciudad: p.ciudad || 'mi ciudad', genero: p.genero, historia: hist, historiaCorta: corta,
    hashtags: [tag(p.titulo), tag(p.artista), base].filter(x => x.length > 1).join(' '),
    estudio: p.estudio || 'el estudio', contacto: p.contacto || '', nombre: '',
    publicada: fechaLarga(f) + ' de ' + String(p.fecha || '').slice(0, 4), motivoTxt: esCat(p) ? motivoDe(p).t.toLowerCase() : 'estreno', detalle: p.detalleMotivo || 'algo nuevo', anios: aniosDe(p), similares: p.similares || 'tu género'
  }, extra);
}
function rellenar(tpl, v) {
  return String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m))
    .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').replace(/ ([.,!?:])/g, '$1')
    .replace(/,([!?:.])/g, '$1').replace(/¡,\s*/g, '¡').replace(/^,\s*/, '').trim().replace(/^\p{Ll}/u, c => c.toUpperCase());
}

/* ---------- Plan ---------- */
/* Cada lanzamiento arranca con su propia combinación de ideas y textos (semilla por proyecto) */
function mezcla(t) { let h = fnv(t); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; }
function semilla(p, id) { return mezcla(p.id + '|' + id); }
function variantes(t) {
  const base = { tipo: t.tipo, titulo: t.titulo, detalle: t.detalle, copys: [t.copy, ...(t.copys || [])].filter(Boolean), crear: t.crear, msg: t.msg, smart: t.smart, pitch: t.pitch };
  return [base, ...(t.alt || []).map(a => ({ tipo: a.tipo || t.tipo, titulo: a.titulo, detalle: a.detalle, copys: (a.copys || [a.copy]).filter(Boolean), crear: a.crear, msg: a.msg }))];
}
function resolverTarea(p, t) {
  const vs = variantes(t); const vi = (p.var?.[t.id] ?? semilla(p, t.id)) % vs.length; const v = vs[vi];
  const ci = v.copys.length ? (p.cv?.[t.id] ?? semilla(p, t.id + 'c')) % v.copys.length : 0;
  const ed = p.edTarea?.[t.id] || {};
  return { ...t, ...v, id: t.id, vi, nVar: vs.length, ci, nCopy: v.copys.length,
    titulo: ed.titulo ?? v.titulo, detalle: ed.detalle ?? v.detalle, copy: ed.copy ?? v.copys[ci] ?? '', editada: !!p.edTarea?.[t.id] };
}
function planDe(p) {
  const cat = esCat(p), r = cat ? parseDia(p.inicio || isoLocal(hoy0())) : parseDia(p.fecha), mot = p.motivo || 'impulso';
  return planBase(p).map(dia => ({
    ...dia, fecha: addDias(r, cat ? dia.d - 1 : dia.d),
    tareas: [...dia.tareas.filter(t => (!t.requiereAds || p.presupuesto > 0) && !p.ocultas?.[t.id] && (!t.motivos || t.motivos.includes(mot))).map(t => ({ ...resolverTarea(p, t), dia: dia.d })),
      ...((p.propias || {})[dia.d] || []).map(t => ({ ...t, propia: true, nVar: 1, nCopy: 1, dia: dia.d }))]
  }));
}
function progreso(p) {
  const ts = planDe(p).flatMap(d => d.tareas);
  const hechas = ts.filter(t => p.hecho[t.id]).length;
  return { hechas, total: ts.length, pct: ts.length ? Math.round(hechas * 100 / ts.length) : 0 };
}
function exportarICS(p) {
  const v = vars(p); const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Antena Studio//Primer Play//ES', 'CALSCALE:GREGORIAN'];
  const f = d => isoLocal(d).replace(/-/g, '');
  const escI = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  planDe(p).forEach(dia => dia.tareas.forEach((t, i) => {
    const hh = String(10 + i * 2).padStart(2, '0');
    lines.push('BEGIN:VEVENT', `UID:${p.id}-${t.id}@antenastudio`, `DTSTAMP:${f(new Date())}T000000`,
      `DTSTART:${f(dia.fecha)}T${hh}0000`, `DURATION:PT30M`,
      `SUMMARY:${escI(`${p.titulo} · ${t.titulo}`)}`,
      `DESCRIPTION:${escI(t.detalle + (t.copy ? '\n\nTexto sugerido:\n' + rellenar(t.copy, v) : ''))}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT15M', `DESCRIPTION:${escI(t.titulo)}`, 'END:VALARM', 'END:VEVENT');
  }));
  lines.push('END:VCALENDAR');
  descargar(new Blob([lines.join('\r\n')], { type: 'text/calendar' }), `Plan ${p.titulo}.ics`.replace(/[^\w .-]/g, ''));
}

/* ---------- Iconos ---------- */
const IC = {
  contratos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 13h8M8 17h5"/></svg>',
  plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  crear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
  camp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  mas: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'
};

/* ---------- Render principal ---------- */
function render() {
  const app = $('#app');
  if (!S.activado) { app.innerHTML = vistaActivacion(); return; }
  if (LIC.vencida()) { app.innerHTML = vistaSinVerificar(); return; }
  if (!C) { app.innerHTML = '<div class="gate"><p>Cargando contenido…</p></div>'; return; }
  const p = P();
  if (!p) { app.innerHTML = vistaBienvenida(); return; }
  const tabs = [['plan', 'Plan'], ['crear', 'Crear'], ['camp', 'Campañas'], ['msg', 'Mensajes'], ['contratos', 'Contratos'], ['mas', 'Más']];
  const cuerpo = { plan: vistaPlan, crear: vistaCrear, camp: vistaCampanas, msg: vistaMensajes, contratos: vistaContratos, mas: vistaMas }[UI.vista](p);
  app.innerHTML = `
  <header class="top"><div class="wrap">
    <span class="onair" aria-hidden="true"></span>
    <div class="brand">${esc(p.titulo)}<small>${esc(p.artista)} · ${esCat(p) ? 'impulso · publicada ' + esc(fechaCorta(parseDia(p.fecha))) + ' ' + esc(p.fecha.slice(0, 4)) : 'estreno ' + esc(fechaLarga(parseDia(p.fecha)))}</small></div>
    <button class="btn sm" data-sub="lanzamientos" data-irlanz="1" style="border-color:rgba(255,255,255,.35);color:#fff;flex:none" aria-label="Mis lanzamientos">☰ Lanzamientos${S.proyectos.length > 1 ? ` (${S.proyectos.length})` : ''}</button>
  </div></header>
  <main class="wrap" id="main">${cuerpo}${LEGAL}</main>
  <nav class="tabs" aria-label="Secciones"><div class="wrap">${tabs.map(([k, t]) => `<button data-tab="${k}" class="${UI.vista === k ? 'on' : ''}" aria-current="${UI.vista === k}">${IC[k]}${t}</button>`).join('')}</div></nav>`;
  if (UI.vista === 'crear') montarCrear(p);
  if (UI.vista === 'contratos') montarContratos(p);
  if (UI.vista === 'mas' && UI.sub === 'registro') pintarFormatos();
}

/* ---------- Vistas: activación y bienvenida ---------- */
const CONFIANZA = `<ul class="confianza">
  <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg><span><b style="color:#fff">Respaldada por Antena Studio.</b> Hecha por productores que lanzan música todos los días.</span></li>
  <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg><span><b style="color:#fff">Tus datos son tuyos.</b> Tu música, tus fotos y tus datos personales se quedan en tu dispositivo.</span></li>
  <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg><span><b style="color:#fff">Al día con la industria.</b> Formatos oficiales de INDAUTOR y recomendaciones que se actualizan cada semana.</span></li>
  <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg><span><b style="color:#fff">Tú tienes el control.</b> Nada se publica ni se cobra solo: todo queda listo para que tú lo revises.</span></li></ul>`;
const LEGAL = `<p class="legal">© ${new Date().getFullYear()} Primer Play · Antena Studio · By Ferrer Leon. Todos los derechos reservados. Software, textos, plantillas y contratos protegidos por la Ley Federal del Derecho de Autor. Prohibida su copia, distribución o reventa sin autorización por escrito.</p>`;
const INVITA = (() => { try { const q = new URLSearchParams(location.search); const c = normalizarCodigo(q.get('c') || ''); return { c: codigoValido(c) ? c : LIC.formato(c), n: (q.get('n') || '').replace(/[<>]/g, '').trim().slice(0, 40) }; } catch { return { c: '', n: '' }; } })();
function vistaSinVerificar() {
  return `<div class="gatebg"><div class="gate">
    <div class="eyebrow"><span class="onair"></span>PRIMER PLAY · LICENCIA</div>
    <h1 style="font-size:clamp(34px,9vw,52px)">Conéctate para seguir</h1>
    <p style="font-size:18px;color:#d0d5dd">${esc(LIC.MOTIVOS.sin_internet)} Tus lanzamientos siguen guardados aquí.</p>
    <p class="acciones"><button class="btn pri" data-act="verificarLic">Verificar ahora</button></p>
    <p id="actErr" class="small" style="color:#ff8a9b;min-height:1.4em"></p>${LEGAL}
  </div></div>`;
}
function vistaActivacion() {
  const prev = S.licAnterior || {};
  const cod = INVITA.c || prev.codigo || '';
  return `<div class="gatebg"><div class="gate">
    <div class="pplogo" aria-label="Primer Play"><svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a45"/><stop offset=".55" stop-color="#ff2348"/><stop offset="1" stop-color="#c2185b"/></linearGradient></defs><rect x="8.00" y="6.80" width="3.29" height="34.40" rx="1.64" fill="url(#pg)"/><rect x="13.67" y="9.56" width="3.29" height="28.88" rx="1.64" fill="url(#pg)"/><rect x="19.33" y="12.32" width="3.29" height="23.36" rx="1.64" fill="url(#pg)"/><rect x="25.00" y="15.08" width="3.29" height="17.84" rx="1.64" fill="url(#pg)"/><rect x="30.67" y="17.84" width="3.29" height="12.32" rx="1.64" fill="url(#pg)"/><rect x="36.33" y="20.60" width="3.29" height="6.80" rx="1.64" fill="url(#pg)"/></svg><span><small>PRIMER</small>PLAY</span></div>
    <div class="eyebrow"><span class="onair"></span>ANTENA STUDIO · LA APP PARA LANZAR TU MÚSICA</div>
    <h1 style="font-size:clamp(40px,11vw,64px);font-variation-settings:'wdth' 118">${INVITA.n ? `Hola, ${esc(INVITA.n)}. Tu lanzamiento empieza aquí.` : 'Tu lanzamiento, con método de estudio.'}</h1>
    <p style="font-size:18px;margin:16px 0 0;color:#d0d5dd">Plan de 20 días, contenido para redes, campañas, pitch para playlists y registro de tu obra, en un solo lugar.</p>
    ${CONFIANZA}
    <form id="fAct" style="margin-top:22px">
      <label for="codigo">Código de activación <span class="h" style="color:#98a2b3">(viene con tu paquete)</span></label>
      ${S.avisoLic ? `<p class="small" style="color:#ffd27a;margin:0 0 10px">${esc(S.avisoLic)}</p>` : ''}
      <div class="row" style="gap:8px;flex-wrap:nowrap"><input id="codigo" autocomplete="off" autocapitalize="characters" placeholder="PP-XXXX-XXXX" required value="${esc(cod)}" style="flex:1;min-width:0">${navigator.clipboard?.readText ? '<button type="button" class="btn" data-act="pegarCodigo" style="flex:none">Pegar</button>' : ''}</div>
      ${INVITA.c ? '<p class="small" style="color:#a6f4c5;margin:6px 0 0">Tu código ya está escrito. Completa tus datos y toca Activar.</p>' : ''}
      <div id="licDatos"${/^AL/.test(cod) ? ' hidden' : ''}>
        <label for="licNombre">Tu nombre</label><input id="licNombre" autocomplete="name" value="${esc(prev.titular || INVITA.n)}">
        <label for="licCorreo">Tu correo <span class="h" style="color:#98a2b3">(tu licencia queda amarrada a él)</span></label><input id="licCorreo" type="email" autocomplete="email" inputmode="email" value="${esc(prev.correo || '')}">
      </div>
      <p id="actErr" class="small" style="color:#ff8a9b;min-height:1.4em"></p>
      <button class="btn pri" style="width:100%">Activar</button>
    </form>
    <p class="small mute" style="margin-top:18px">By Ferrer Leon · Antena Studio</p>${LEGAL}
  </div></div>`;
}
function vistaBienvenida() {
  return `<div class="gatebg"><div class="gate">
    <div class="pplogo" aria-label="Primer Play"><svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a45"/><stop offset=".55" stop-color="#ff2348"/><stop offset="1" stop-color="#c2185b"/></linearGradient></defs><rect x="8.00" y="6.80" width="3.29" height="34.40" rx="1.64" fill="url(#pg)"/><rect x="13.67" y="9.56" width="3.29" height="28.88" rx="1.64" fill="url(#pg)"/><rect x="19.33" y="12.32" width="3.29" height="23.36" rx="1.64" fill="url(#pg)"/><rect x="25.00" y="15.08" width="3.29" height="17.84" rx="1.64" fill="url(#pg)"/><rect x="30.67" y="17.84" width="3.29" height="12.32" rx="1.64" fill="url(#pg)"/><rect x="36.33" y="20.60" width="3.29" height="6.80" rx="1.64" fill="url(#pg)"/></svg><span><small>PRIMER</small>PLAY</span></div>
    <div class="eyebrow"><span class="onair"></span>ANTENA STUDIO · LA APP PARA LANZAR TU MÚSICA</div>
    <h1 style="font-size:clamp(36px,9vw,56px)">Vamos a preparar tu estreno</h1>
    <p style="font-size:18px;color:#d0d5dd">Contesta unas preguntas sobre tu canción y armo tu plan de 10 días antes y 10 días después del lanzamiento, con textos, mensajes y anuncios listos para que tú los revises y publiques.</p>
    ${CONFIANZA}
    <p class="acciones"><button class="btn pri" data-act="nuevo">Preparar un estreno</button><button class="btn" data-act="nuevoCat" style="color:#fff;border-color:rgba(255,255,255,.4)">Impulsar una canción ya publicada</button></p>
    <p class="small mute">¿Tienes un respaldo? <button class="btn sm" data-act="importar">Restaurar respaldo</button></p>
    ${LEGAL}
  </div></div>`;
}

/* ---------- Cuestionario del proyecto ---------- */
function formProyecto(p, opciones = {}) {
  const nuevo = !p;
  const desde = opciones.desde ? S.proyectos.find(x => x.id === opciones.desde) : null;
  if (desde && !opciones.base) opciones.base = desde.id;
  const baseId = nuevo ? (opciones.base ?? (S.proyectos.length ? [...S.proyectos].sort((a, b) => (b.creado || 0) - (a.creado || 0))[0].id : '')) : '';
  const base = S.proyectos.find(x => x.id === baseId);
  const estilo = opciones.estilo || (base ? 'parecida' : 'cero');
  p = p || (base ? { artista: base.artista, titulo: '', genero: base.genero, fecha: isoLocal(addDias(hoy0(), 21)), ciudad: base.ciudad, edad: base.edad, similares: base.similares, redes: [...(base.redes || [])], link: '', presupuesto: base.presupuesto, historia: '', estudio: base.estudio, contacto: base.contacto, distribuidora: base.distribuidora }
    : { artista: '', titulo: '', genero: 'Pop', fecha: isoLocal(addDias(hoy0(), 12)), ciudad: '', edad: '18-34', similares: '', redes: ['Instagram', 'Facebook', 'TikTok'], link: '', presupuesto: 0, historia: '', estudio: 'Antena Studio', contacto: '', distribuidora: '' });
  if (nuevo && desde) Object.assign(p, { titulo: desde.titulo, fecha: desde.fecha, link: desde.link, historia: desde.historia });
  const tipo = p.tipo || opciones.tipo || 'estreno', cat = tipo === 'catalogo';
  if (nuevo && cat && parseDia(p.fecha) > hoy0()) p.fecha = '';
  const motivoSel = p.motivo || 'impulso';
  const redes = ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'X'];
  const estilos = [['parecida', 'Parecida', 'Repite las ideas, textos y ajustes que usaste en ese lanzamiento.'], ['distinta', 'Distinta', 'Cambia las ideas a propósito para que tu público vea algo nuevo.'], ['cero', 'Desde cero', 'Un plan nuevo, sin tomar nada del anterior salvo tus datos.']];
  return `<form id="fProy" data-nuevo="${nuevo ? 1 : ''}">
    <h2 style="margin-top:0">${p.id ? 'Datos del lanzamiento' : 'Nuevo lanzamiento'}</h2>
    ${nuevo ? `<div class="seg" style="margin:0 0 12px" role="radiogroup" aria-label="Tipo de campaña"><label class="${!cat ? 'on' : ''}" style="margin:0"><input type="radio" name="q_tipo" value="estreno" ${!cat ? 'checked' : ''} hidden>Estreno de canción nueva</label><label class="${cat ? 'on' : ''}" style="margin:0"><input type="radio" name="q_tipo" value="catalogo" ${cat ? 'checked' : ''} hidden>Canción ya publicada</label></div>` : `<input type="hidden" name="q_tipo" value="${tipo}">`}
    <div id="catBox" ${cat ? '' : 'hidden'} class="card" style="margin-top:0"><b>Campaña de impulso (21 días)</b><p class="small mute" style="margin:4px 0 8px">Para darle una segunda vida a una canción que ya está en plataformas. El plan cambia según tu motivo.</p>
      <div class="grid2"><div><label for="q_motivo">¿Por qué la vas a impulsar ahora?</label><select id="q_motivo">${(C.motivos || []).map(m => `<option value="${m.id}" ${m.id === motivoSel ? 'selected' : ''}>${esc(m.t)}</option>`).join('')}</select><p class="small mute" id="motivoDesc" style="margin:4px 0 0">${esc(((C.motivos || []).find(m => m.id === motivoSel) || {}).d || '')}</p></div>
      <div><label for="q_inicio">¿Cuándo empiezas la campaña?</label><input id="q_inicio" type="date" value="${esc(p.inicio || isoLocal(addDias(hoy0(), 1)))}"></div></div>
      <label for="q_detalle">Detalle del motivo <span class="h">(opcional: “versión acústica”, “Foro Independencia, 24 de enero”…)</span></label><input id="q_detalle" value="${esc(p.detalleMotivo || '')}"></div>
    ${nuevo && S.proyectos.length ? `<div class="card" style="margin-top:0"><label for="q_base" style="margin-top:0">Basado en un lanzamiento anterior</label>
      <select id="q_base"><option value="">Ninguno (empezar en blanco)</option>${[...S.proyectos].sort((a, b) => (b.creado || 0) - (a.creado || 0)).map(x => `<option value="${esc(x.id)}" ${x.id === baseId ? 'selected' : ''}>${esc(x.titulo)} · ${esc(x.artista)}</option>`).join('')}</select>
      ${base ? `<label>¿Cómo quieres la campaña?</label><div style="display:grid;gap:8px">${estilos.map(([k, t, d]) => `<label style="margin:0;display:flex;gap:10px;align-items:flex-start;font-weight:500;padding:10px 12px;border:1px solid ${estilo === k ? 'var(--red)' : 'var(--line)'};border-radius:10px;background:var(--card)"><input type="radio" name="q_estilo" value="${k}" ${estilo === k ? 'checked' : ''} style="width:20px;height:20px;min-height:0;margin-top:2px;accent-color:var(--red)"><span><b>${t}</b><br><span class="small mute">${d}</span></span></label>`).join('')}</div>
      <p class="small mute" style="margin-bottom:0">Ya llené los datos del artista con los de “${esc(base.titulo)}”. Revisa el título, la fecha y la historia de la canción nueva.</p>` : ''}</div>` : ''}
    <div class="grid2">
      <div><label for="q_artista">Nombre artístico</label><input id="q_artista" required value="${esc(p.artista)}"></div>
      <div><label for="q_titulo">Título de la canción</label><input id="q_titulo" required value="${esc(p.titulo)}"></div>
      <div><label for="q_genero">Género</label><select id="q_genero">${Object.keys(C.hashtags).map(g => `<option ${g === p.genero ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></div>
      <div><label for="q_fecha" id="lblFecha">${cat ? 'Fecha en que se publicó' : 'Fecha de estreno'}</label><input id="q_fecha" type="date" required value="${esc(p.fecha)}"></div>
      <div><label for="q_ciudad">Ciudad base</label><input id="q_ciudad" placeholder="Guadalajara" value="${esc(p.ciudad)}"></div>
      <div><label for="q_edad">Edad de tu público</label><select id="q_edad">${['13-17', '18-24', '18-34', '25-44', '35-54', '45-65+'].map(e => `<option ${e === p.edad ? 'selected' : ''}>${e}</option>`).join('')}</select></div>
    </div>
    <label for="q_historia">¿De qué trata la canción? <span class="h">(2 o 3 frases, se usan en tus textos)</span></label>
    <textarea id="q_historia" placeholder="La escribí una madrugada después de…">${esc(p.historia)}</textarea>
    <label for="q_similares">Artistas parecidos a ti <span class="h">(para dirigir anuncios)</span></label>
    <input id="q_similares" placeholder="Separados por comas" value="${esc(p.similares)}">
    <label>Redes donde vas a publicar</label>
    <div class="row">${redes.map(r => `<label style="margin:0;font-weight:500;display:flex;gap:6px;align-items:center"><input type="checkbox" name="q_redes" value="${r}" ${p.redes.includes(r) ? 'checked' : ''} style="width:22px;min-height:0;height:22px">${r}</label>`).join('')}</div>
    <div class="grid2">
      <div><label for="q_link">Link de la canción o smart link <span class="h">(opcional)</span></label><input id="q_link" type="url" inputmode="url" placeholder="https://" value="${esc(p.link)}"></div>
      <div><label for="q_presupuesto">Presupuesto total para anuncios (MXN) <span class="h">0 = sin anuncios</span></label><input id="q_presupuesto" type="number" min="0" step="100" inputmode="numeric" value="${esc(p.presupuesto)}"></div>
      <div><label for="q_estudio">Estudio de grabación</label><input id="q_estudio" value="${esc(p.estudio)}"></div>
      <div><label for="q_distribuidora">Distribuidora <span class="h">(opcional)</span></label><input id="q_distribuidora" placeholder="DistroKid, ONErpm, CD Baby…" value="${esc(p.distribuidora)}"></div>
    </div>
    <label for="q_contacto">Tu contacto para medios <span class="h">(correo o teléfono, aparece en tus correos)</span></label>
    <input id="q_contacto" value="${esc(p.contacto)}">
    <div class="row" style="margin-top:20px"><button class="btn pri">${p.id ? 'Guardar cambios' : cat ? 'Crear mi campaña de impulso' : 'Crear mi plan'}</button><button type="button" class="btn" data-act="cerrarModal">Cancelar</button></div>
  </form>`;
}
function leerFormProyecto(base) {
  const g = id => $('#q_' + id).value.trim();
  return Object.assign(base || { id: uid(), hecho: {}, pre: {}, adsOk: {}, metricas: [], creado: Date.now() }, {
    artista: g('artista'), titulo: g('titulo'), genero: g('genero'), fecha: g('fecha'), ciudad: g('ciudad'), edad: g('edad'),
    historia: g('historia'), similares: g('similares'), link: g('link'), presupuesto: Math.max(0, num(g('presupuesto')) || 0),
    estudio: g('estudio'), distribuidora: g('distribuidora'), contacto: g('contacto'),
    redes: $$('input[name=q_redes]:checked').map(i => i.value),
    tipo: $('input[name=q_tipo]:checked')?.value || $('input[name=q_tipo]')?.value || 'estreno',
    ...($('input[name=q_tipo]:checked')?.value === 'catalogo' || $('input[name=q_tipo][type=hidden]')?.value === 'catalogo' ? { inicio: $('#q_inicio').value || isoLocal(hoy0()), motivo: $('#q_motivo').value, detalleMotivo: $('#q_detalle').value.trim() } : {})
  });
}
function modal(html) { cerrarModal(); const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal'; m.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; m.addEventListener('click', e => { if (e.target === m) cerrarModal(); }); document.body.appendChild(m); }
function cerrarModal() { $('#modal')?.remove(); }
function confirmar(texto, okTxt, fn) {
  modal(`<h3>${esc(texto)}</h3><div class="row" style="margin-top:18px"><button class="btn pri" id="mOk">${esc(okTxt)}</button><button class="btn" data-act="cerrarModal">Cancelar</button></div>`);
  $('#mOk').onclick = () => { cerrarModal(); fn(); };
}

/* ---------- Historial de lanzamientos ---------- */
function heredarCampana(p, base, estilo) {
  p.var = {}; p.cv = {};
  const mismoTipo = (base.tipo || 'estreno') === (p.tipo || 'estreno');
  if (mismoTipo) planBase(p).forEach(d => d.tareas.forEach(t => {
    const n = variantes(t).length; const prev = resolverTarea(base, t);
    if (estilo === 'parecida') { p.var[t.id] = prev.vi; p.cv[t.id] = prev.ci; }
    else if (n > 1) { p.var[t.id] = (prev.vi + 1 + mezcla(p.id + t.id) % (n - 1)) % n; p.cv[t.id] = mezcla(p.id + t.id + 'c'); }
  }));
  if (estilo === 'parecida' && mismoTipo) {
    p.edTarea = JSON.parse(JSON.stringify(base.edTarea || {}));
    p.ocultas = { ...(base.ocultas || {}) };
    p.propias = Object.fromEntries(Object.entries(base.propias || {}).map(([d, ts]) => [d, ts.map(t => ({ ...t, id: 'u' + uid() }))]));
    if (base.adsVar) p.adsVar = { ...base.adsVar };
  }
  if (estilo === 'parecida' && base.dis) p.dis = JSON.parse(JSON.stringify(base.dis));
  if (base.pitch) { const pi = base.pitch; p.pitch = { idioma: pi.idioma, subgeneros: pi.subgeneros, moods: estilo === 'parecida' ? [...(pi.moods || [])] : [], instrumentos: pi.instrumentos, idiomaCancion: pi.idiomaCancion, cultura: pi.cultura, unico: '', momentum: pi.momentum, objetivos: [...(pi.objetivos || [])], curador: '', referencia: '', edit: {}, en: { historia: '', unico: '', instrumentos: pi.en?.instrumentos || '', subgeneros: pi.en?.subgeneros || '', momentum: pi.en?.momentum || '' }, var: estilo === 'parecida' ? { ...(pi.var || {}) } : {} }; }
  if (base.smart) p.smart = { color: base.smart.color, msg: '', credito: base.smart.credito, links: Object.fromEntries(Object.entries(base.smart.links || {}).filter(([k]) => ['tk', 'ig', 'fb'].includes(k))), url: '' };
  p.basadoEn = base.id; p.estiloCampana = estilo;
}
function estadoLanz(x) {
  if (esCat(x)) { const n = diaCampana(x); return n < 1 ? ['Próximo', `impulso en ${1 - n} día${n === 0 ? '' : 's'}`, 'red'] : n <= 21 ? ['En curso', `impulso: día ${n} de 21`, 'red'] : ['Terminado', `impulso terminado · publicada el ${varsBase(x).publicada}`, 'line']; }
  const d = Math.round((parseDia(x.fecha) - hoy0()) / 864e5);
  return d > 0 ? ['Próximo', `faltan ${d} día${d === 1 ? '' : 's'}`, 'red'] : d >= -10 ? ['En curso', d === 0 ? 'hoy es el estreno' : `día ${-d} de 10`, 'red'] : ['Terminado', `salió el ${fechaLarga(parseDia(x.fecha))} ${x.fecha.slice(0, 4)}`, 'line'];
}
function vistaLanzamientos() {
  const lista = [...S.proyectos].sort((a, b) => (b.inicio || b.fecha).localeCompare(a.inicio || a.fecha));
  const grupos = [['Próximos y en curso', lista.filter(x => estadoLanz(x)[0] !== 'Terminado')], ['Terminados', lista.filter(x => estadoLanz(x)[0] === 'Terminado')]];
  return `${volver}<div class="row" style="justify-content:space-between;margin-top:12px"><h1>Mis lanzamientos</h1><div class="row"><button class="btn pri" data-act="nuevo">+ Nuevo lanzamiento</button><button class="btn" data-act="nuevoCat">+ Impulsar canción publicada</button></div></div>
  <p class="small mute">Todos tus sencillos quedan guardados con su plan, textos, campañas y registro. Puedes basar uno nuevo en cualquiera de ellos.</p>
  ${grupos.map(([tit, xs]) => xs.length ? `<h2>${tit}</h2>${xs.map(x => { const [est, det, col] = estadoLanz(x); const pr = progreso(x); const base = S.proyectos.find(b => b.id === x.basadoEn);
    return `<div class="card" style="${x.id === S.actual ? 'border-color:var(--red)' : ''}">
      <div class="row" style="justify-content:space-between;align-items:flex-start"><div><h3>${esc(x.titulo)}</h3><p class="small mute" style="margin:2px 0 0">${esc(x.artista)} · ${esc(fechaLarga(parseDia(x.fecha)))} ${esc(x.fecha.slice(0, 4))}</p></div><span class="tag ${col}">${est}</span></div>${esCat(x) ? `<p class="small" style="margin:6px 0 0"><span class="tag line">Impulso de catálogo</span> ${esc(motivoDe(x).t)}</p>` : ''}
      <p class="small" style="margin:8px 0 4px">${esc(det)} · ${pr.hechas} de ${pr.total} tareas</p><div class="prog"><b style="width:${pr.pct}%"></b></div>
      ${base ? `<p class="small mute">Campaña ${x.estiloCampana === 'parecida' ? 'parecida a' : 'distinta de'} “${esc(base.titulo)}”</p>` : ''}
      <div class="row" style="margin-top:10px">${x.id === S.actual ? '<span class="tag">Abierto</span>' : `<button class="btn sm pri" data-abrir="${esc(x.id)}">Abrir</button>`}
        <button class="btn sm" data-duplicar="${esc(x.id)}">Nuevo basado en este</button>
        ${parseDia(x.fecha) <= hoy0() ? `<button class="btn sm" data-impulsar="${esc(x.id)}">Impulsar esta canción</button>` : ''}
        <button class="btn sm" style="border-color:var(--line)" data-borralanz="${esc(x.id)}">Borrar</button></div></div>`; }).join('')}` : '').join('')}`;
}

/* ---------- Vista: Plan ---------- */
function vistaPlan(p) {
  const dif = Math.round((parseDia(p.fecha) - hoy0()) / 864e5);
  const pr = progreso(p); const plan = planDe(p); const v = vars(p);
  const hoyIso = isoLocal(hoy0());
  let big, unit;
  if (dif > 0) { big = dif; unit = dif === 1 ? 'día para el estreno' : 'días para el estreno'; }
  else if (dif === 0) { big = 'HOY'; unit = 'es el día del estreno'; }
  else { big = 'D+' + (-dif); unit = -dif <= 10 ? 'días desde el estreno' : 'el plan de 20 días terminó'; }
  const regla = plan.map(d => {
    const iso = isoLocal(d.fecha); const todas = d.tareas.length && d.tareas.every(t => p.hecho[t.id]);
    return `<i class="${!esCat(p) && d.d === 0 ? 'zero' : ''} ${todas ? 'done' : ''} ${iso === hoyIso ? 'today' : ''}" title="${esCat(p) ? 'Día ' + d.d : d.d >= 0 ? 'D+' + d.d : 'D' + d.d}"></i>`;
  }).join('');
  const cat = esCat(p), PRE = cat ? (C.prerequisitosCatalogo || []) : C.prerequisitos, nDia = cat ? diaCampana(p) : 0;
  if (cat) { if (nDia < 1) { big = 1 - nDia; unit = big === 1 ? 'día para empezar tu campaña' : 'días para empezar tu campaña'; } else if (nDia <= 21) { big = 'DÍA ' + nDia; unit = 'de 21 de tu campaña de impulso'; } else { big = 'FIN'; unit = 'la campaña de 21 días terminó'; } }
  const preHechos = PRE.filter(x => p.pre[x.id]).length;
  return `
  <section class="hero">
    <div class="eyebrow"><span class="onair"></span>${cat ? `IMPULSO DE CATÁLOGO · ${esc(motivoDe(p).t.toUpperCase())}` : `PLAN DE LANZAMIENTO · ${esc((p.genero || '').toUpperCase())}`}</div>
    <div class="big ${!cat && dif === 0 ? 'red' : ''}">${esc(big)}</div>
    <div class="unit">${esc(unit)}</div>
    <div class="ruler" aria-hidden="true">${regla}</div>
    <div class="ruler-lab">${cat ? '<span>Preparar y relanzar</span><span style="color:var(--red);font-weight:700">Empujar</span><span>Escalar y medir</span>' : '<span>10 días antes</span><span style="color:var(--red);font-weight:700">Estreno</span><span>10 días después</span>'}</div>
    <div class="row" style="justify-content:space-between;margin-top:14px"><span class="small"><b>${pr.hechas}</b> de ${pr.total} tareas</span><span class="small mute">${pr.pct}%</span></div>
    <div class="prog"><b style="width:${pr.pct}%"></b></div>
    <div class="row" style="margin-top:12px"><button class="btn sm" data-act="ics">Agregar a mi calendario</button><button class="btn sm" data-act="irHoy">Ir a hoy</button></div>
  </section>
  ${cat ? `<div class="card aviso"><b>Cómo funciona esta campaña.</b> <span class="small">Una canción ya publicada no compite por el pitch editorial de Spotify: crece cuando la gente la guarda, la agrega a sus playlists y la usa en sus videos. Por eso este plan cuenta la historia otra vez, prueba varios ganchos cortos, mide cuál funciona y concentra ahí el esfuerzo (y el presupuesto, si tienes). Publicada el ${esc(v.publicada)} · motivo: ${esc(motivoDe(p).t.toLowerCase())}${p.detalleMotivo ? ' (' + esc(p.detalleMotivo) + ')' : ''}.</span></div>` : ''}
  <details class="card" ${preHechos < PRE.length && (cat ? nDia < 2 : dif > 3) ? 'open' : ''}>
    <summary>Antes de empezar <span class="tag ${preHechos === PRE.length ? '' : 'red'}" style="margin-left:8px">${preHechos}/${PRE.length}</span></summary>
    ${PRE.map(x => `<label class="task" style="font-weight:400;margin:0"><input type="checkbox" data-pre="${esc(x.id)}" ${p.pre[x.id] ? 'checked' : ''}><span>${esc(x.t)}</span></label>`).join('')}
  </details>
  ${p.presupuesto > 0 ? '' : '<p class="small mute">No pusiste presupuesto para anuncios, así que el plan es 100% orgánico. Puedes agregarlo en Más → Ajustes del lanzamiento.</p>'}
  <div>${plan.map(d => {
    const iso = isoLocal(d.fecha);
    return `<article class="day ${iso === hoyIso ? 'today' : ''} ${!cat && d.d === 0 ? 'zero' : ''}" id="dia${d.d}">
      <div><div class="dn">${cat ? 'Día ' + d.d : d.d === 0 ? 'D0' : (d.d > 0 ? 'D+' + d.d : 'D' + d.d)}</div><div class="dd">${DIAS[d.fecha.getDay()]} ${fechaCorta(d.fecha)}${iso === hoyIso ? '<br><span class="tag red">Hoy</span>' : ''}</div></div>
      <div><h3>${esc(d.tema)}${cat && d.fase ? ` <span class="tag line" style="vertical-align:middle">${esc(d.fase)}</span>` : ''}</h3>${d.tareas.map(t => tareaHTML(t, p, v)).join('')}<button class="btn sm" style="border-style:dashed;margin-top:6px" data-agregatarea="${d.d}">+ Agregar tarea</button></div>
    </article>`;
  }).join('')}</div>
  ${Object.values(p.ocultas || {}).some(Boolean) ? `<p class="small mute" style="margin-top:16px">Quitaste ${Object.values(p.ocultas).filter(Boolean).length} tarea(s). <button class="btn sm" data-act="restauraOcultas">Volver a mostrarlas</button></p>` : ''}
  <div class="card" style="margin-top:16px"><b>¿No te convence el plan?</b><p class="small">Cambia cualquier idea con “Otra idea”, prueba otro copy con “Otro texto”, edítala a tu gusto o quítala. También puedes revolver todo el plan de una vez.</p><button class="btn sm" data-act="revolverPlan">↻ Revolver todo el plan</button></div>`;
}
/* Botones para crear el material de cada tarea dentro de la app, con formato y etiqueta del día */
function etiquetaDia(p, d) { if (esCat(p)) return vars(p).etiquetaCat; const f = fechaCorta(parseDia(p.fecha)); return d < -3 ? 'Muy pronto' : d < -1 ? `Estreno ${f}` : d === -1 ? 'Mañana' : d === 0 ? 'Ya disponible' : 'Ya disponible'; }
function botonesCrear(t, p) {
  const tipo = t.tipo, b = [];
  const btn = (modo, fmt, txt) => `<button class="btn sm" data-ircrear="${modo}" data-fmt="${fmt}" data-dia="${t.dia}">${txt}</button>`;
  if (tipo === 'reel' || (t.crear === 'clip' && tipo !== 'story')) b.push(btn('clip', 'v', '🎬 Hacer el video'));
  if (tipo === 'post') b.push(btn('portada', t.crear === 'portada' ? 'cuadradoRed' : 'post', '🖼 Diseñar imagen'), btn('clip', 'p', '🎬 Video para el feed'));
  if (tipo === 'story') b.push(btn('portada', 'story', '🖼 Imagen para story'), btn('clip', 'v', '🎬 Video para story'));
  return b.join('');
}
function tareaHTML(t, p, v) {
  const tipoTxt = { post: 'Post', story: 'Story', reel: 'Reel', tarea: 'Tarea', ads: 'Anuncio', mensaje: 'Mensaje', revision: 'Revisión' }[t.tipo] || t.tipo;
  if (UI.editTarea === t.id) {
    return `<div class="task"><span></span><div class="card" style="margin:0">
      ${t.propia ? `<label for="et_tipo">Tipo</label><select id="et_tipo">${[['post', 'Post'], ['reel', 'Reel'], ['story', 'Story'], ['tarea', 'Tarea'], ['mensaje', 'Mensaje']].map(([k, n]) => `<option value="${k}" ${t.tipo === k ? 'selected' : ''}>${n}</option>`).join('')}</select>` : ''}
      <label for="et_titulo">Tarea</label><input id="et_titulo" value="${esc(t.titulo)}">
      <label for="et_detalle">Qué hacer</label><textarea id="et_detalle">${esc(t.detalle)}</textarea>
      ${t.tipo !== 'tarea' && t.tipo !== 'revision' && t.tipo !== 'ads' ? `<label for="et_copy">Texto para publicar <span class="h">(puedes usar {titulo}, {link}, {hashtags}, {fechaCorta})</span></label><textarea id="et_copy">${esc(t.copy)}</textarea>` : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm pri" data-guardatarea="${esc(t.id)}">Guardar</button><button class="btn sm" data-act="cancelaTarea">Cancelar</button>
      ${t.editada ? `<button class="btn sm" data-restauratarea="${esc(t.id)}">Volver al original</button>` : ''}</div></div></div>`;
  }
  const copy = t.copy ? rellenar(t.copy, v) : '';
  return `<div class="task ${p.hecho[t.id] ? 'done' : ''}">
    <input type="checkbox" data-hecho="${esc(t.id)}" ${p.hecho[t.id] ? 'checked' : ''} aria-label="Marcar ${esc(t.titulo)}">
    <div><div><span class="tag ${t.tipo === 'ads' ? 'red' : 'line'}">${tipoTxt}</span> <span class="tt">${esc(t.titulo)}</span>${t.editada || t.propia ? ' <span class="small mute">· editada</span>' : ''}</div>
      <p class="small mute">${esc(rellenar(t.detalle, v))}</p>
      ${copy ? `<div class="copybox">${esc(copy)}</div>` : ''}
      <div class="row">${copy ? `<button class="btn sm" data-copy="${esc(copy)}">Copiar texto</button>` : ''}
        ${botonesCrear(t, p)}
        ${t.smart ? '<button class="btn sm" data-irsmart="1">Crear smart link</button>' : ''}
        ${t.pitch ? '<button class="btn sm" data-irpitch="1">Armar pitch</button>' : ''}
        ${t.msg ? `<button class="btn sm" data-irmsg="${esc(t.msg)}">Ver mensaje</button>` : ''}
        ${t.tipo === 'ads' || t.tipo === 'revision' ? '<button class="btn sm" data-tab="camp">Ir a Campañas</button>' : ''}
      </div>
      <div class="row" style="margin-top:6px;gap:4px">
        ${t.nVar > 1 && !t.editada ? `<button class="btn sm" style="border-color:var(--line)" data-otraidea="${esc(t.id)}" title="Cambiar por otra idea">↻ Otra idea</button>` : ''}
        ${t.nCopy > 1 && !t.editada ? `<button class="btn sm" style="border-color:var(--line)" data-otrotexto="${esc(t.id)}">↻ Otro texto</button>` : ''}
        <button class="btn sm" style="border-color:var(--line)" data-editatarea="${esc(t.id)}">✎ Editar</button>
        <button class="btn sm" style="border-color:var(--line)" data-quitatarea="${esc(t.id)}">Quitar</button>
      </div></div></div>`;
}

/* ---------- Vista: Crear (editor de plantillas para imágenes y videos) ---------- */
const PL = window.PLANTILLAS || { por: [], clip: [], PALETAS: [{ n: 'Antena', A: '#e4002b', F: '#0c1220', T: '#ffffff', S: '#f5b700', C: '#ffffff' }], CATS: [['todas', 'Todas']] };
const FORMATOS = { cuadrado: [3000, 3000, 'Portada 3000×3000 (distribuidora)'], post: [1080, 1350, 'Post vertical 1080×1350'], story: [1080, 1920, 'Story / Reel 1080×1920'], cuadradoRed: [1080, 1080, 'Post cuadrado 1080×1080'] };
const FORM_CLIP = { v: [720, 1280, 'Vertical 9:16 (Reels, TikTok, Shorts)'], c: [720, 720, 'Cuadrado 1:1'], p: [720, 900, 'Vertical 4:5 (feed)'] };
const FUENTES = [['Archivo Black', 'Archivo Black', 400], ['Archivo', 'Archivo', 700], ['Anton', 'Anton', 400], ['Bebas Neue', 'Bebas Neue', 400], ['Oswald', 'Oswald', 700], ['Montserrat', 'Montserrat', 800], ['Space Grotesk', 'Space Grotesk', 700], ['Syne', 'Syne', 800], ['Unbounded', 'Unbounded', 800], ['Rubik Mono One', 'Rubik Mono One', 400], ['Playfair Display', 'Playfair (itálica)', 800, 1], ['DM Serif Display', 'DM Serif', 400], ['Abril Fatface', 'Abril Fatface', 400], ['Cormorant Garamond', 'Cormorant (itálica)', 600, 1], ['Caveat', 'Caveat (manuscrita)', 700], ['Permanent Marker', 'Permanent Marker', 400], ['Pacifico', 'Pacifico', 400], ['Monoton', 'Monoton (neón)', 400]];
const FUENTE = Object.fromEntries(FUENTES.map(f => [f[0], { fam: f[0], peso: f[2], it: !!f[3] }]));
const CON_PESO = ['Archivo', 'Montserrat', 'Space Grotesk', 'Oswald'];
const MOVS = [['fijo', 'Fija (sin movimiento)'], ['zoomIn', 'Acercamiento lento'], ['zoomOut', 'Alejamiento lento'], ['panDer', 'Paneo a la derecha'], ['panIzq', 'Paneo a la izquierda'], ['subir', 'Subir (de abajo hacia arriba)'], ['bajar', 'Bajar (de arriba hacia abajo)'], ['pulso', 'Pulso con el ritmo'], ['mano', 'Cámara en mano'], ['punch', 'Golpe de zoom al inicio'], ['giro', 'Giro suave'], ['variado', 'Variado (uno distinto por foto)']];
const TRANS = [['fundido', 'Fundido'], ['corte', 'Corte directo'], ['deslizar', 'Deslizar'], ['zoom', 'Zoom'], ['flash', 'Destello']];
const ANIMS = [['ninguna', 'Sin animación'], ['aparecer', 'Aparecer'], ['subir', 'Subir'], ['bajar', 'Bajar'], ['zoom', 'Zoom'], ['deslizar', 'Deslizar'], ['escribir', 'Máquina de escribir'], ['golpe', 'Golpe con el ritmo']];
const FILTROS = [['ninguno', 'Original'], ['bn', 'Blanco y negro'], ['calido', 'Cálido'], ['frio', 'Frío'], ['contraste', 'Alto contraste'], ['duotono', 'Duotono (color de acento)'], ['cine', 'Cine (desaturado)']];
const AUDIOS = [['barras', 'Barras'], ['espejo', 'Ecualizador al centro'], ['onda', 'Onda'], ['anillos', 'Anillos de antena'], ['circulo', 'Disco con barras']];
const opt = (arr, val) => arr.map(([k, t]) => `<option value="${k}" ${String(k) === String(val) ? 'selected' : ''}>${t}</option>`).join('');
const azar = arr => arr[Math.floor(Math.random() * arr.length)];
const clon = o => JSON.parse(JSON.stringify(o));
const POR = { img: null, cache: null, cacheKey: '', minis: new Map() };
const CLIP = { archivo: null, buf: null, fotos: [], video: null, inicio: 0, dur: 15, ac: null, reproduciendo: false, resultado: null, _e: null };
const ED = { sel: null, tab: { portada: 'plantillas', clip: 'plantillas' }, cat: 'todas', hist: [], fut: [], drag: null, guia: null, editando: false, raf: 0 };
const modoEd = () => UI.crear === 'clip' ? 'clip' : 'portada';
const plantillasDe = m => m === 'clip' ? PL.clip : PL.por;

/* --- Documento de diseño --- */
function docDesde(tpl, modo, previo) {
  const base = tpl.doc ? clon(tpl.doc) : null;
  const d = base || { pal: clon(PL.PALETAS[tpl.pal || 0]), fondo: tpl.fondo || 'foto', filtro: tpl.filtro || tpl.clip?.filtro || 'ninguno', osc: tpl.osc || 0, vineta: !!tpl.vineta, grano: !!tpl.grano, capas: clon(tpl.capas) };
  d.tpl = tpl.id; d.capas.forEach(c => { c.id = uid(); if (!base) c.orig = c.txt; });
  d.foto = previo?.foto || d.foto || { z: 1, fx: 0.5, fy: 0.5 };
  d.fmt = previo?.fmt || d.fmt || (modo === 'clip' ? 'v' : 'cuadrado');
  if (modo === 'clip') d.clip = base?.clip || { mov: tpl.clip?.mov || 'zoomIn', trans: tpl.clip?.trans || 'fundido', int: tpl.clip?.int || 'media' };
  return d;
}
function docDe(p, m = modoEd()) {
  p.dis = p.dis || {};
  if (!p.dis[m] || !Array.isArray(p.dis[m].capas)) p.dis[m] = docDesde(plantillasDe(m)[0], m);
  const fm = m === 'clip' ? FORM_CLIP : FORMATOS; if (!fm[p.dis[m].fmt]) p.dis[m].fmt = Object.keys(fm)[0];
  return p.dis[m];
}
function varsDe(p) {
  const v = p.disVars || {}; const r = parseDia(p.fecha); const d = Math.round((r - hoy0()) / 864e5);
  return { titulo: v.titulo ?? p.titulo, artista: v.artista ?? p.artista, extra: v.extra ?? (esCat(p) ? vars(p).etiquetaCat : 'Estreno ' + fechaCorta(r)), frase: v.frase ?? 'Escribe aquí una línea de tu canción',
    fecha: fechaCorta(r), fechaLarga: fechaLarga(r), genero: p.genero || '', estudio: p.estudio || '',
    dias: d > 0 ? String(d) : d === 0 ? 'HOY' : 'YA', diasTxt: d > 1 ? 'DÍAS' : d === 1 ? 'DÍA' : d === 0 ? 'ES EL ESTRENO' : 'DISPONIBLE', faltan: d > 1 ? 'FALTAN' : d === 1 ? 'FALTA' : '' };
}
const resolver = (txt, V) => String(txt || '').replace(/\{(\w+)\}/g, (m, k) => V[k] ?? '').replace(/^[\s·—–-]+|[\s·—–-]+$/g, '').replace(/\s+([·—])\s+(?=[·—]|$)/g, ' ');
const colorDe = (c, pal) => (c && pal[c]) || c || pal.T;
function hexA(hex, a) { const h = String(hex).replace('#', ''); if (h.length < 6) return `rgba(0,0,0,${a})`; const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); return `rgba(${r},${g},${b},${a})`; }
function cajaDe(l, W, H) { const w = l.w * W; return { x: l.x * W, y: l.y * H, w, h: l.ar ? w * l.ar : l.h * H }; }
function fuenteCss(l, size) { const F = FUENTE[l.fuente] || FUENTE['Archivo']; const peso = CON_PESO.includes(F.fam) && l.peso ? l.peso : F.peso; return `${F.it ? 'italic ' : ''}${peso} ${Math.max(1, size).toFixed(1)}px "${F.fam}"`; }
const fuentesDoc = doc => [...new Set(doc.capas.flatMap(l => l.tipo === 'texto' ? [fuenteCss(l, 40)] : l.pie ? [fuenteCss({ fuente: l.pieFuente || 'Caveat' }, 40)] : []))];
async function cargarFuentes(lista) { try { await Promise.all(lista.map(f => document.fonts.load(f))); } catch {} }
const todasLasFuentes = () => FUENTES.map(f => fuenteCss({ fuente: f[0] }, 40)).concat(['500 40px "Archivo"', '600 40px "Archivo"', '800 40px "Archivo"']);

/* --- Dibujo de capas --- */
function lineasTexto(x, l, txt, bw, bh, u) {
  const lh = l.lh || 1.05, max = l.max || 3; let size = Math.max(4, (l.tam || 8) * u), r = null;
  for (let n = 0; n < 70; n++) {
    x.font = fuenteCss(l, size); const e = (l.esp || 0) * size * 0.05;
    const med = s => x.measureText(s).width + e * Math.max(0, [...s].length - 1);
    const lineas = [];
    for (const parr of txt.split('\n')) { let li = ''; for (const w of parr.split(/\s+/).filter(Boolean)) { const pr = li ? li + ' ' + w : w; if (med(pr) > bw && li) { lineas.push(li); li = w; } else li = pr; } lineas.push(li); }
    r = { size, lineas, e, med };
    if (lineas.length <= max && lineas.every(s => med(s) <= bw + 0.5) && size * (1 + (lineas.length - 1) * lh) <= bh * 1.08) break;
    if (size < 5) break; size *= 0.94;
  }
  return r;
}
function dibujarTexto(x, l, b, V, pal, u, st) {
  let txt = resolver(l.txt, V); if (l.mayus) txt = txt.toLocaleUpperCase('es-MX'); if (!txt.trim()) return;
  const { size, lineas, e, med } = lineasTexto(x, l, txt, b.w, b.h, u); const lh = l.lh || 1.05;
  const color = colorDe(l.color || 'T', pal); const bloque = size * (1 + (lineas.length - 1) * lh);
  const va = l.va || 'arriba'; const y0 = va === 'centro' ? b.y + (b.h - bloque) / 2 : va === 'abajo' ? b.y + b.h - bloque : b.y;
  const anchos = lineas.map(med), maxW = Math.max(...anchos), alin = l.alin || 'izq';
  let ox = 0;
  if (l.caja) {
    const px = size * 0.55, py = size * 0.3, cw = maxW + px * 2, ch = bloque + py * 2;
    const cx = alin === 'centro' ? b.x + (b.w - cw) / 2 : alin === 'der' ? b.x + b.w - cw : b.x; ox = alin === 'izq' ? px : alin === 'der' ? -px : 0;
    x.save(); x.fillStyle = colorDe(l.caja, pal); x.beginPath(); x.roundRect(cx, y0 - py, cw, ch, lineas.length === 1 ? ch / 2 : size * 0.3); x.fill(); x.restore();
  }
  x.font = fuenteCss(l, size); x.fillStyle = color; x.strokeStyle = color; x.lineWidth = Math.max(1, size * 0.035); x.textAlign = 'left';
  const pintar = (s, tx, ty) => {
    if (!e) { l.contorno ? x.strokeText(s, tx, ty) : x.fillText(s, tx, ty); return; }
    let cx = tx; for (const ch of s) { l.contorno ? x.strokeText(ch, cx, ty) : x.fillText(ch, cx, ty); cx += x.measureText(ch).width + e; }
  };
  const total = lineas.join(' ').length; let restan = st && st.escribir != null ? Math.floor(total * st.escribir) : Infinity;
  const pasadas = l.brillo ? 2 : 1;
  for (let k = 0; k < pasadas; k++) {
    if (l.brillo) { x.shadowColor = color; x.shadowBlur = size * (k ? 0.12 : 0.45); }
    else if (l.sombra) { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = size * 0.12; x.shadowOffsetY = size * 0.03; }
    let r = restan;
    lineas.forEach((s, i) => { const ch = [...s]; const vis = ch.slice(0, Math.max(0, r)).join(''); r -= ch.length + 1; const tx = (alin === 'centro' ? b.x + (b.w - anchos[i]) / 2 : alin === 'der' ? b.x + b.w - anchos[i] : b.x) + ox; if (vis) pintar(vis, tx, y0 + size * 0.8 + i * size * lh); });
  }
  x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
}
function trazoForma(x, f, b, radio) {
  x.beginPath();
  if (f === 'circulo') x.ellipse(b.x + b.w / 2, b.y + b.h / 2, Math.abs(b.w / 2), Math.abs(b.h / 2), 0, 0, Math.PI * 2);
  else if (f === 'arco') { const r = b.w / 2; x.moveTo(b.x, b.y + b.h); x.lineTo(b.x, b.y + r); x.arc(b.x + r, b.y + r, r, Math.PI, 0); x.lineTo(b.x + b.w, b.y + b.h); x.closePath(); }
  else x.roundRect(b.x, b.y, b.w, b.h, Math.max(0, Math.min(radio || 0, Math.abs(b.w) / 2, Math.abs(b.h) / 2)));
}
function dibujarForma(x, l, b, pal, u) {
  const col = colorDe(l.color || 'A', pal);
  if (l.f === 'grad') {
    const d = l.dir || 'abajo'; const g = d === 'radial' ? x.createRadialGradient(b.x + b.w / 2, b.y + b.h / 2, 0, b.x + b.w / 2, b.y + b.h / 2, Math.hypot(b.w, b.h) / 2)
      : x.createLinearGradient(d === 'der' ? b.x : d === 'izq' ? b.x + b.w : b.x, d === 'abajo' ? b.y : d === 'arriba' ? b.y + b.h : b.y, d === 'der' ? b.x + b.w : d === 'izq' ? b.x : b.x, d === 'abajo' ? b.y + b.h : d === 'arriba' ? b.y : b.y);
    g.addColorStop(0, hexA(col, d === 'radial' ? 0 : 0)); g.addColorStop(1, hexA(col, 1)); x.fillStyle = g; x.fillRect(b.x, b.y, b.w, b.h); return;
  }
  if (l.sombra) { x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = u * 3; x.shadowOffsetY = u; }
  trazoForma(x, l.f, b, (l.radio || 0) * u);
  if (l.trazo) { x.lineWidth = l.trazo * u; x.strokeStyle = col; x.stroke(); } else { x.fillStyle = col; x.fill(); }
  x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
}
function pintarFuente(x, fuente, ix, iy, iw, ih, pal, u) {
  if (fuente) { const [sx, sy, sw, sh] = recorteCentro(fuente, fuente.width, fuente.height, iw, ih); x.drawImage(fuente, sx, sy, sw, sh, ix, iy, iw, ih); return; }
  const g = x.createLinearGradient(ix, iy, ix + iw, iy + ih); g.addColorStop(0, hexA(pal.S, 0.85)); g.addColorStop(1, hexA(pal.A, 0.85)); x.fillStyle = g; x.fillRect(ix, iy, iw, ih);
  x.fillStyle = 'rgba(255,255,255,.85)'; x.font = `700 ${Math.max(8, Math.min(iw, ih) * 0.09)}px Archivo`; x.textAlign = 'center'; x.fillText('Tu foto aquí', ix + iw / 2, iy + ih / 2); x.textAlign = 'left';
}
function dibujarFoto(x, l, b, pal, u, o) {
  const pad = (l.mpad || 0) * u, pie = l.marco ? Math.max(pad, (l.mpie || 0) * u) : pad;
  if (l.marco) { if (l.sombra) { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = u * 4; x.shadowOffsetY = u * 1.5; } x.fillStyle = colorDe(l.marco, pal); x.fillRect(b.x, b.y, b.w, b.h); x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; }
  const ib = { x: b.x + pad, y: b.y + pad, w: b.w - pad * 2, h: b.h - pad - pie };
  if (l.sombra && !l.marco) { x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = u * 4; x.shadowOffsetY = u * 1.5; trazoForma(x, l.f, ib, (l.radio || 0) * u); x.fillStyle = pal.F; x.fill(); x.restore(); }
  x.save(); trazoForma(x, l.f, ib, (l.radio || 0) * u); x.clip(); pintarFuente(x, o.fuente, ib.x, ib.y, ib.w, ib.h, pal, u); x.restore();
  if (l.borde) { trazoForma(x, l.f, ib, (l.radio || 0) * u); x.lineWidth = l.borde * u; x.strokeStyle = colorDe(l.bordeColor || 'A', pal); x.stroke(); }
  if (l.marco && l.pie) dibujarTexto(x, { txt: l.pie, fuente: l.pieFuente || 'Caveat', tam: (l.mpie || 10) * 0.6, alin: 'centro', va: 'centro', max: 1, color: l.pieColor || '#1b1b1b' }, { x: ib.x, y: ib.y + ib.h, w: ib.w, h: pie }, o.V, pal, u, null);
}
function dibujarAudio(x, l, b, pal, u, o) {
  const col = colorDe(l.color || 'A', pal), d = o.datos, t = o.t ?? 2, e = o.e ?? 0.45;
  const val = i => d ? d[Math.min(d.length - 1, Math.floor(i))] / 255 : 0.22 + 0.22 * Math.sin(i * 0.7 + t * 6) + 0.12 * Math.sin(i * 1.9 - t * 4);
  x.fillStyle = col; x.strokeStyle = col;
  if (l.estilo === 'barras' || l.estilo === 'espejo') {
    const nb = 32, bw = b.w / nb;
    for (let i = 0; i < nb; i++) { const v = val(d ? i * d.length * 0.6 / nb : i); const bh = Math.max(u * 0.6, v * b.h); x.beginPath(); x.roundRect(b.x + i * bw + bw * 0.15, l.estilo === 'espejo' ? b.y + (b.h - bh) / 2 : b.y + b.h - bh, bw * 0.7, bh, bw * 0.2); x.fill(); }
  } else if (l.estilo === 'onda') {
    x.lineWidth = Math.max(1.5, u * 0.5); x.beginPath(); const n = 128;
    for (let i = 0; i <= n; i++) { const v = o.td ? (o.td[Math.floor(i / n * (o.td.length - 1))] - 128) / 128 : Math.sin(i * 0.32 + t * 5) * 0.5 * (0.6 + 0.4 * Math.sin(i * 0.05 + t)); const px = b.x + i / n * b.w, py = b.y + b.h / 2 + v * b.h / 2; i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
  } else if (l.estilo === 'anillos') {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, R = Math.min(b.w, b.h) / 2;
    for (let j = 1; j <= 4; j++) { x.globalAlpha *= 1; x.save(); x.globalAlpha *= 0.7 / j; x.strokeStyle = pal.T; x.lineWidth = u * 0.7; x.beginPath(); x.arc(cx, cy, R * (0.22 + j * 0.17) * (1 + e * 0.35), 0, Math.PI * 2); x.stroke(); x.restore(); }
    x.beginPath(); x.arc(cx, cy, R * (0.1 + e * 0.12), 0, Math.PI * 2); x.fill();
  } else if (l.estilo === 'circulo') {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, R = Math.min(b.w, b.h) / 2, r = R * 0.6, n = 72;
    x.lineWidth = Math.max(2, 2 * Math.PI * r / n * 0.5); x.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; const v = val(d ? (i < n / 2 ? i : n - i) * d.length * 0.5 / (n / 2) : i); const L = r * 1.06 + v * (R - r * 1.06); x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 1.06, cy + Math.sin(a) * r * 1.06); x.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); x.stroke(); }
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip();
    if (l.foto !== false) { x.translate(cx, cy); x.rotate((o.t ?? 0) * 0.5); pintarFuente(x, o.fuente, -r, -r, r * 2, r * 2, pal, u); }
    else { x.fillStyle = '#111'; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
    x.restore();
    x.beginPath(); x.arc(cx, cy, r * 0.16, 0, Math.PI * 2); x.fillStyle = pal.F; x.fill(); x.lineWidth = u * 0.5; x.strokeStyle = col; x.stroke();
  }
}
function estadoAnim(l, o, u, W) {
  if (o.t == null || !l.anim || l.anim.e === 'ninguna') return null;
  const a = l.anim, d = a.d || (a.e === 'escribir' ? 1.6 : 0.7), q = Math.min(1, Math.max(0, (o.t - (a.t0 || 0)) / d)), s = { alfa: 1, dx: 0, dy: 0, esc: 1 };
  if (a.e === 'aparecer') s.alfa = suave(q);
  else if (a.e === 'subir' || a.e === 'bajar') { s.alfa = q; s.dy = (a.e === 'subir' ? 1 : -1) * (1 - salida(q)) * u * 8; }
  else if (a.e === 'zoom') { s.alfa = Math.min(1, q * 1.6); s.esc = 1 + 0.35 * (1 - salida(q)); }
  else if (a.e === 'deslizar') { s.alfa = Math.min(1, q * 2); s.dx = -(1 - salida(q)) * W * 0.7; }
  else if (a.e === 'escribir') { s.escribir = q; s.alfa = q > 0 ? 1 : 0; }
  else if (a.e === 'golpe') { s.alfa = Math.min(1, q * 2); s.esc = 1 + 0.07 * (o.k || 1) * (o.e || 0) + 0.25 * (1 - salida(q)); }
  return s;
}
function dibujarDoc(x, W, H, doc, o) {
  const u = Math.min(W, H) / 100, pal = doc.pal; o.cajas = {};
  x.save(); x.textBaseline = 'alphabetic'; x.globalAlpha = 1;
  if (doc.fondo === 'color') { x.fillStyle = pal.F; x.fillRect(0, 0, W, H); }
  else if (doc.fondo === 'grad') { const g = x.createLinearGradient(0, 0, W * 0.45, H); g.addColorStop(0, pal.A); g.addColorStop(1, pal.F); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if (doc.fondo === 'foto' && o.fuente) x.drawImage(o.fuente, 0, 0, W, H);
  else fondoOndas(x, W, H, pal.A, o.t || 0);
  if (doc.osc) { x.fillStyle = `rgba(0,0,0,${doc.osc})`; x.fillRect(0, 0, W, H); }
  for (const l of doc.capas) {
    if (l.oculto) continue; const b = cajaDe(l, W, H); o.cajas[l.id] = b;
    const st = estadoAnim(l, o, u, W); if (st && st.alfa <= 0.002) continue;
    x.save(); x.globalAlpha = Math.max(0, Math.min(1, (l.op ?? 1) * (st ? st.alfa : 1)));
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2; x.translate(cx + (st?.dx || 0), cy + (st?.dy || 0)); if (l.rot) x.rotate(l.rot * Math.PI / 180); if (st && st.esc !== 1) x.scale(st.esc, st.esc); x.translate(-cx, -cy);
    if (l.tipo === 'texto') dibujarTexto(x, l, b, o.V, pal, u, st);
    else if (l.tipo === 'forma') dibujarForma(x, l, b, pal, u);
    else if (l.tipo === 'foto') dibujarFoto(x, l, b, pal, u, o);
    else if (l.tipo === 'audio') dibujarAudio(x, l, b, pal, u, o);
    else if (l.tipo === 'progreso') { const q = o.t == null ? 0.35 : Math.min(1, o.t / (o.dur || 15)); x.fillStyle = hexA(colorDe(l.color || 'T', pal), 0.28); x.fillRect(b.x, b.y, b.w, b.h); x.fillStyle = colorDe(l.color || 'T', pal); x.fillRect(b.x, b.y, b.w * q, b.h); }
    x.restore();
  }
  acabados(x, W, H, { vineta: doc.vineta, grano: doc.grano, mover: o.t != null });
  x.restore();
}
function marcarSeleccion(x, doc, o, escala) {
  const l = doc.capas.find(c => c.id === ED.sel); const b = l && o.cajas[l.id]; if (!b) return;
  const hr = 11 * escala; x.save();
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2; x.translate(cx, cy); if (l.rot) x.rotate(l.rot * Math.PI / 180);
  x.strokeStyle = '#ffffff'; x.lineWidth = 2 * escala; x.setLineDash([6 * escala, 4 * escala]); x.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
  x.strokeStyle = '#e4002b'; x.lineDashOffset = 5 * escala; x.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h); x.setLineDash([]);
  const asa = (px, py, c) => { x.beginPath(); x.arc(px, py, hr, 0, Math.PI * 2); x.fillStyle = c; x.fill(); x.lineWidth = 2 * escala; x.strokeStyle = '#fff'; x.stroke(); };
  x.beginPath(); x.moveTo(0, -b.h / 2); x.lineTo(0, -b.h / 2 - 26 * escala); x.strokeStyle = '#fff'; x.stroke();
  asa(b.w / 2, b.h / 2, '#e4002b'); asa(0, -b.h / 2 - 26 * escala, '#0c1220');
  x.restore();
  if (ED.guia) { x.save(); x.strokeStyle = '#22d3ee'; x.lineWidth = 1.5 * escala; x.setLineDash([5 * escala, 5 * escala]); const W = x.canvas.width, H = x.canvas.height; if (ED.guia.v) { x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke(); } if (ED.guia.h) { x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); } x.restore(); }
}

/* --- Fotos, filtros y fondo --- */
function filtroPixeles(x, w, h, filtro, color) {
  if (!filtro || filtro === 'ninguno') return;
  const d = x.getImageData(0, 0, w, h), a = d.data; const [cr, cg, cb] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < a.length; i += 4) {
    let r = a[i], g = a[i + 1], b = a[i + 2]; const l = 0.299 * r + 0.587 * g + 0.114 * b;
    if (filtro === 'bn') r = g = b = l;
    else if (filtro === 'calido') { r = r * 1.1 + 12; g = g * 1.02 + 4; b = b * 0.88; }
    else if (filtro === 'frio') { r = r * 0.9; b = b * 1.12 + 10; }
    else if (filtro === 'contraste') { const k = 1.45; r = (r - 128) * k + 128; g = (g - 128) * k + 128; b = (b - 128) * k + 128; }
    else if (filtro === 'duotono') { const t = l / 255; r = cr * t + 8 * (1 - t); g = cg * t + 8 * (1 - t); b = cb * t + 10 * (1 - t); }
    else if (filtro === 'cine') { const k = 1.2, m = 0.45; r = ((r * m + l * (1 - m)) - 128) * k + 120; g = ((g * m + l * (1 - m)) - 128) * k + 128; b = ((b * m + l * (1 - m)) - 128) * k + 134; }
    a[i] = r; a[i + 1] = g; a[i + 2] = b;
  }
  x.putImageData(d, 0, 0);
}
function fotoEncuadre(img, W, H, f, filtro, color) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const w0 = img.videoWidth || img.width, h0 = img.videoHeight || img.height;
  const s = Math.max(W / w0, H / h0) * (f?.z || 1); const iw = w0 * s, ih = h0 * s;
  x.drawImage(img, (W - iw) * (f?.fx ?? 0.5), (H - ih) * (f?.fy ?? 0.5), iw, ih); filtroPixeles(x, W, H, filtro, color); return c;
}
function fuentePortada(doc, W, H) {
  if (!POR.img) return null; const f = doc.foto || {};
  const key = [W, H, doc.filtro, doc.pal.A, f.z, f.fx, f.fy, POR.img.src].join('|');
  if (POR.cacheKey !== key) { POR.cache = fotoEncuadre(POR.img, W, H, f, doc.filtro, doc.pal.A); POR.cacheKey = key; }
  return POR.cache;
}
function fondoOndas(x, w, h, color, t) {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0e0e0e'); g.addColorStop(1, '#1d1d1b'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const cx = w * 0.72, cy = h * 0.34, m = Math.max(w, h);
  x.lineWidth = m * 0.006;
  for (let i = 1; i <= 9; i++) { x.strokeStyle = i % 3 === 0 ? color : 'rgba(255,255,255,0.16)'; x.globalAlpha = Math.max(0.15, 1 - i * 0.09); x.beginPath(); x.arc(cx, cy, (m * 0.06) * i + (t * m * 0.02) % (m * 0.06), 0, Math.PI * 2); x.stroke(); }
  x.globalAlpha = 1; x.fillStyle = color; x.beginPath(); x.arc(cx, cy, m * 0.03, 0, Math.PI * 2); x.fill();
}
let GRANO = null;
function texturaGrano() { if (GRANO) return GRANO; GRANO = document.createElement('canvas'); GRANO.width = GRANO.height = 192; const g = GRANO.getContext('2d'); const d = g.createImageData(192, 192); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return GRANO; }
function acabados(x, w, h, { vineta, grano, mover }) {
  if (vineta) { const g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.hypot(w, h) * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  if (grano) { x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.22; const pat = x.createPattern(texturaGrano(), 'repeat'); const ox = mover ? Math.random() * 192 : 0, oy = mover ? Math.random() * 192 : 0; x.translate(-ox, -oy); x.fillStyle = pat; x.fillRect(ox, oy, w + 192, h + 192); x.restore(); }
}
function recorteCentro(src, sw, sh, dw, dh) { const r = Math.max(dw / sw, dh / sh); const cw = dw / r, ch = dh / r; return [(sw - cw) / 2, (sh - ch) / 2, cw, ch]; }
function cargarImagen(file) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); }); }

/* --- Video: movimiento de cámara y fondo por cuadro --- */
const suave = q => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, q)));
const salida = q => 1 - Math.pow(1 - Math.min(1, Math.max(0, q)), 3);
function dibujarMov(x, src, sw, sh, w, h, loc, t, mov, e, k) {
  const base = Math.max(w / sw, h / sh); const E = suave(loc);
  let z = 1, ox = 0, oy = 0, rot = 0;
  const holgura = zz => [(sw * base * zz - w) / 2, (sh * base * zz - h) / 2];
  switch (mov) {
    case 'zoomIn': z = 1 + 0.16 * k * E; break;
    case 'zoomOut': z = 1 + 0.16 * k * (1 - E); break;
    case 'panDer': case 'panIzq': { z = 1 + 0.14 * k; const [hx] = holgura(z); ox = (mov === 'panDer' ? 1 : -1) * hx * (1 - 2 * E); break; }
    case 'subir': case 'bajar': { z = 1 + 0.14 * k; const [, hy] = holgura(z); oy = (mov === 'subir' ? -1 : 1) * hy * (1 - 2 * E); break; }
    case 'pulso': z = 1.02 + 0.09 * k * e; break;
    case 'mano': z = 1.05 + 0.02 * k; ox = w * 0.007 * k * (Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.1)); oy = h * 0.005 * k * (Math.cos(t * 1.3) + 0.5 * Math.sin(t * 2.3)); rot = 0.004 * k * Math.sin(t * 0.9); break;
    case 'punch': z = loc < 0.12 ? 1 + 0.3 * k * Math.pow(1 - loc / 0.12, 2) : 1 + 0.04 * k * (loc - 0.12); break;
    case 'giro': z = 1.16 + 0.03 * k; rot = (E - 0.5) * 0.07 * k; break;
  }
  x.save(); x.translate(w / 2 + ox, h / 2 + oy); if (rot) x.rotate(rot); const s = base * z; x.drawImage(src, -sw * s / 2, -sh * s / 2, sw * s, sh * s); x.restore();
}
const MOVS_VARIADO = ['zoomIn', 'panDer', 'zoomOut', 'panIzq', 'subir', 'giro', 'bajar'];
const movDe = (mov, i) => mov === 'variado' ? MOVS_VARIADO[i % MOVS_VARIADO.length] : mov;
function filtroFrame(x, w, h, f, color) {
  if (!f || f === 'ninguno') return;
  x.save();
  if (f === 'bn' || f === 'cine' || f === 'duotono') { x.globalCompositeOperation = 'saturation'; x.globalAlpha = f === 'cine' ? 0.55 : 1; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; }
  if (f === 'duotono') { x.globalCompositeOperation = 'color'; x.globalAlpha = 0.85; x.fillStyle = color || '#e4002b'; x.fillRect(0, 0, w, h); }
  if (f === 'contraste' || f === 'cine') { x.globalCompositeOperation = 'overlay'; x.globalAlpha = f === 'cine' ? 0.3 : 0.5; x.drawImage(x.canvas, 0, 0, x.canvas.width, x.canvas.height, 0, 0, w, h); }
  if (f === 'calido' || f === 'frio' || f === 'cine') { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = f === 'cine' ? 0.18 : 0.32; x.fillStyle = f === 'calido' ? '#ff9a3c' : f === 'frio' ? '#3c8cff' : '#2a9d8f'; x.fillRect(0, 0, w, h); }
  x.restore();
}
let BG = null;
function fondoClip(W, H, t, e, k, doc) {
  if (!(CLIP.video && CLIP.video.readyState >= 2) && !CLIP.fotos.length) return null;
  if (!BG) BG = document.createElement('canvas'); if (BG.width !== W || BG.height !== H) { BG.width = W; BG.height = H; }
  const x = BG.getContext('2d'), dur = CLIP.dur, mov = doc.clip?.mov || 'zoomIn', tr = doc.clip?.trans || 'fundido';
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  if (CLIP.video && CLIP.video.readyState >= 2) dibujarMov(x, CLIP.video, CLIP.video.videoWidth, CLIP.video.videoHeight, W, H, t / dur, t, movDe(mov, 0), e, k);
  else {
    const f = CLIP.fotos, n = f.length, seg = dur / n, i = Math.min(n - 1, Math.floor(t / seg)), loc = (t - i * seg) / seg;
    const dib = (j, l) => dibujarMov(x, f[j], f[j].width, f[j].height, W, H, l, t, movDe(mov, j), e, k);
    const trW = Math.min(0.6, seg * 0.3), falta = (i + 1) * seg - t;
    dib(i, loc);
    if (i < n - 1 && falta < trW && !['corte', 'flash'].includes(tr)) {
      const q = 1 - falta / trW;
      if (tr === 'fundido') { x.globalAlpha = q; dib(i + 1, 0); x.globalAlpha = 1; }
      else if (tr === 'deslizar') { x.save(); x.translate(W * (1 - salida(q)), 0); dib(i + 1, 0); x.restore(); }
      else if (tr === 'zoom') { x.save(); x.globalAlpha = q; x.translate(W / 2, H / 2); const sc = 1.3 - 0.3 * salida(q); x.scale(sc, sc); x.translate(-W / 2, -H / 2); dib(i + 1, 0); x.restore(); }
    }
  }
  filtroFrame(x, W, H, doc.filtro, doc.pal.A); return BG;
}
function frameDoc(x, W, H, t, an, doc, V) {
  const k = { suave: 0.55, media: 1, fuerte: 1.6 }[doc.clip?.int] || 1; let datos = null, td = null, e;
  if (an) { datos = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(datos); td = new Uint8Array(an.fftSize); an.getByteTimeDomainData(td); let s = 0; for (let i = 0; i < 24; i++) s += datos[i]; e = s / (24 * 255); }
  else e = 0.35 + 0.3 * Math.max(0, Math.sin(t * Math.PI * 2 * 1.9));
  CLIP._e = CLIP._e == null ? e : CLIP._e * 0.55 + e * 0.45; e = CLIP._e;
  const o = { fuente: fondoClip(W, H, t, e, k, doc), t, e, k, datos, td, dur: CLIP.dur, V };
  dibujarDoc(x, W, H, doc, o);
  if (doc.clip?.trans === 'flash' && CLIP.fotos.length > 1) { const seg = CLIP.dur / CLIP.fotos.length, b = Math.round(t / seg) * seg, d0 = Math.abs(t - b); if (b > 0 && b < CLIP.dur - 0.01 && d0 < 0.22) { x.fillStyle = `rgba(255,255,255,${(1 - d0 / 0.22) * 0.85})`; x.fillRect(0, 0, W, H); } }
  return o;
}

/* --- Vista del editor --- */
function vistaCrear(p) {
  return `<div class="seg" role="tablist"><button data-crear="portada" class="${UI.crear === 'portada' ? 'on' : ''}">Imágenes y portadas</button><button data-crear="clip" class="${UI.crear === 'clip' ? 'on' : ''}">Video con tu canción</button></div>
  <div id="crearCuerpo">${htmlEditor(p)}</div>`;
}
function htmlEditor(p) {
  const m = modoEd(); const tabs = [['plantillas', 'Plantillas'], ['textos', 'Textos'], ['elemento', 'Elemento'], ['estilo', 'Estilo']].concat(m === 'clip' ? [['mov', 'Movimiento']] : []);
  const dTot = CLIP.buf ? CLIP.buf.duration : 0;
  const subidas = m === 'portada'
    ? `<label class="drop" for="porFoto">${POR.img ? 'Cambiar foto' : 'Toca para elegir tu foto'} <span class="h">(arrastra el fondo para encuadrarla)</span></label><input type="file" id="porFoto" accept="image/*" hidden>`
    : `<div class="grid2">
      <div><label class="drop" for="clipAudio">${CLIP.archivo ? '🎵 ' + esc(CLIP.archivo) : 'Sube tu canción (WAV o MP3)'}</label><input type="file" id="clipAudio" accept="audio/*" hidden></div>
      <div><label class="drop" for="clipFotos">${CLIP.video ? 'Video de fondo listo' : CLIP.fotos.length ? CLIP.fotos.length + ' foto(s) cargadas' : 'Fotos o un video de fondo'}</label><input type="file" id="clipFotos" accept="image/*,video/*" multiple hidden></div></div>
      ${CLIP.archivo ? '' : `<details class="card small"><summary>¿No encuentras tu canción?</summary>${ayudaArchivos()}</details>`}
      ${CLIP.buf ? `<label for="clipInicio">Fragmento: empieza en <b id="lblInicio">${fmtT(CLIP.inicio)}</b> de ${fmtT(dTot)}</label>
      <canvas id="cvOnda" height="70" style="width:100%;height:70px;background:var(--field);border-radius:10px;display:block"></canvas>
      <input type="range" id="clipInicio" min="0" max="${Math.max(0, dTot - CLIP.dur).toFixed(1)}" step="0.5" value="${CLIP.inicio}" style="padding:0;min-height:44px;background:none;border:0">` : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm" data-act="clipPrev">${CLIP.reproduciendo ? 'Detener' : CLIP.buf ? '▶ Vista previa con audio' : '▶ Ver la animación'}</button></div>`;
  return `<div class="stage ed"><canvas id="cvEd" width="600" height="600" aria-label="Diseño: toca un elemento para editarlo"></canvas></div>
  ${barraHerr(m)}
  ${subidas}
  <div class="seg chico" id="edTabs">${tabs.map(([k, t]) => `<button data-ed-tab="${k}" class="${ED.tab[m] === k ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div id="edPanel">${panelHTML(p)}</div>
  <div class="row" style="margin-top:16px">${m === 'portada' ? '<button class="btn pri" data-act="porExport">Guardar imagen</button>' : `<button class="btn pri" data-act="clipExport" ${CLIP.buf ? '' : 'disabled'}>Crear video</button>${CLIP.buf ? '' : '<span class="small mute">Sube tu canción para crear el video.</span>'}`}<button class="btn sm" data-ed="guardarMio">☆ Guardar en Mis diseños</button></div>
  ${m === 'portada' ? '<div id="porResultado"></div>' : `<div id="clipEstado" class="small" style="margin-top:10px"></div><div id="clipResultado">${CLIP.resultado ? resultadoClipHTML() : ''}</div><p class="small mute">El video se graba en tiempo real: uno de 15 segundos tarda 15 segundos. No cambies de app mientras se crea.</p>`}
  ${m === 'portada' ? `<details class="card"><summary>Reglas de portada para distribuidoras</summary><ul class="small">
    <li>3000 × 3000 px, JPG o PNG, RGB. Usa las plantillas de la categoría “Portada (distribuidora)”.</li><li>Sin logos de redes sociales, URLs, precios ni datos de contacto.</li>
    <li>Sin fechas ni “estreno”: esos textos son para posts y stories.</li><li>El nombre del artista y el título deben coincidir con lo que capturaste en la distribuidora.</li>
    <li>Usa fotos propias o con permiso del fotógrafo.</li></ul></details>` : ''}`;
}
function barraHerr(m) {
  const l = capaSel(); const b = (ed, txt, tit, off) => `<button class="tb" data-ed="${ed}" title="${tit}" aria-label="${tit}" ${off ? 'disabled' : ''}>${txt}</button>`;
  return `<div class="toolbar" id="edBarra">${b('deshacer', '↶', 'Deshacer', !ED.hist.length)}${b('rehacer', '↷', 'Rehacer', !ED.fut.length)}<span class="sep"></span>
    ${b('addTexto', 'T+', 'Agregar texto')}${b('addEtiqueta', '◖◗', 'Agregar etiqueta')}${b('addForma', '■', 'Agregar rectángulo')}${b('addCirculo', '●', 'Agregar círculo')}${b('addFoto', '🖼', 'Agregar marco de foto')}${m === 'clip' ? b('addAudio', '▮▮▮', 'Agregar animación de audio') : ''}<span class="sep"></span>
    ${b('dup', '⧉', 'Duplicar', !l)}${b('alFrente', '⬆', 'Traer al frente', !l)}${b('alFondo', '⬇', 'Enviar atrás', !l)}${b('borrar', '🗑', 'Borrar', !l)}</div>`;
}
const capaSel = () => { const p = P(); if (!p || !ED.sel) return null; return docDe(p).capas.find(c => c.id === ED.sel) || null; };
const nombreCapa = (l, V) => l.tipo === 'texto' ? '“' + (resolver(l.txt, V) || 'Texto').slice(0, 28) + '”' : l.tipo === 'foto' ? 'Marco de foto' : l.tipo === 'audio' ? 'Audio: ' + (AUDIOS.find(a => a[0] === l.estilo)?.[1] || '') : l.tipo === 'progreso' ? 'Barra de progreso' : l.f === 'grad' ? 'Degradado' : l.f === 'circulo' ? 'Círculo' : 'Rectángulo';
function swatches(prop, val, pal, extra = []) {
  const ops = [['A', 'Acento'], ['T', 'Texto'], ['F', 'Fondo'], ['S', 'Secundario'], ['C', 'Sobre acento'], ['#ffffff', 'Blanco'], ['#000000', 'Negro']].concat(extra);
  const hex = colorDe(val, pal);
  return `<div class="sw">${ops.map(([k, t]) => `<button data-ed-color="${prop}|${k}" class="${val === k ? 'on' : ''}" title="${t}" aria-label="${t}" style="background:${k === 'ninguno' ? 'repeating-linear-gradient(45deg,#fff 0 4px,#e5e7eb 4px 8px)' : colorDe(k, pal)}"></button>`).join('')}<input type="color" data-lp="${prop}" value="${/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#ffffff'}" title="Otro color" aria-label="Otro color"></div>`;
}
const rango = (lbl, attr, val, min, max, step, sufijo = '') => `<div><label>${lbl} <b class="val">${typeof val === 'number' ? +val.toFixed(2) : val}${sufijo}</b></label><input type="range" ${attr} min="${min}" max="${max}" step="${step}" value="${val}" class="rng"></div>`;
const casilla = (lbl, attr, on) => `<label class="chk"><input type="checkbox" ${attr} ${on ? 'checked' : ''}>${lbl}</label>`;
function panelHTML(p) {
  const m = modoEd(), doc = docDe(p), V = varsDe(p), tab = ED.tab[m];
  if (tab === 'plantillas') {
    const lista = ED.cat === 'mias' ? (S.misDisenos || []).filter(d => d.modo === m) : plantillasDe(m).filter(t => ED.cat === 'todas' || t.cat.includes(ED.cat));
    return `<div class="chips">${PL.CATS.filter(([k]) => k === 'todas' || k === 'mias' || plantillasDe(m).some(t => t.cat.includes(k))).map(([k, t]) => `<button data-ed-cat="${k}" class="${ED.cat === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="row" style="margin:4px 0 10px"><button class="btn sm" data-ed="azar">🎲 Sorpréndeme</button><span class="small mute">Elige una plantilla y luego toca cualquier texto o forma para cambiarlo.</span></div>
    ${lista.length ? `<div class="tgal">${lista.map(t => `<div class="tpl ${doc.tpl === t.id ? 'on' : ''}"><button data-ed-tpl="${t.id}" aria-label="Plantilla ${esc(t.n)}"><canvas data-mini="${t.id}"></canvas></button><span>${esc(t.n)}</span>${ED.cat === 'mias' ? `<button class="x" data-ed-delmio="${t.id}" aria-label="Quitar ${esc(t.n)}">×</button>` : ''}</div>`).join('')}</div>`
      : `<p class="small mute">${ED.cat === 'mias' ? 'Aún no guardas diseños. Cuando un diseño te guste, toca “☆ Guardar en Mis diseños” y podrás usarlo en tus próximos lanzamientos.' : 'No hay plantillas en esta categoría.'}</p>`}`;
  }
  if (tab === 'textos') {
    const f = (k, t, h) => `<div><label for="v_${k}">${t}${h ? ` <span class="h">${h}</span>` : ''}</label>${k === 'frase' ? `<textarea id="v_${k}" data-var="${k}" rows="2">${esc(V[k])}</textarea>` : `<input id="v_${k}" data-var="${k}" value="${esc(V[k])}">`}</div>`;
    return `<p class="small mute">Estos textos se usan en todas las plantillas de este lanzamiento. Para cambiar solo un texto del diseño, tócalo en la imagen.</p>
    <div class="grid2">${f('titulo', 'Título')}${f('artista', 'Artista')}${f('extra', 'Etiqueta', '(Ya disponible, Pre-guárdala, Estreno…)')}${f('frase', 'Frase de la canción')}</div>
    <datalist id="etqs"><option>Ya disponible</option><option>Pre-guárdala</option><option>Estreno ${esc(V.fecha)}</option><option>Muy pronto</option><option>Nuevo sencillo</option></datalist>`;
  }
  if (tab === 'estilo') {
    const fm = m === 'clip' ? FORM_CLIP : FORMATOS;
    return `<div class="grid2"><div><label>Formato</label><select data-dp="fmt">${opt(Object.entries(fm).map(([k, v]) => [k, v[2]]), doc.fmt)}</select></div>
      <div><label>Fondo</label><select data-dp="fondo">${opt([['foto', 'Tu foto'], ['color', 'Color sólido'], ['grad', 'Degradado'], ['ondas', 'Ondas Antena']], doc.fondo)}</select></div></div>
    <label>Paleta de colores</label><div class="pals">${PL.PALETAS.map((q, i) => `<button data-ed-pal="${i}" title="${q.n}" aria-label="Paleta ${q.n}" class="${['A', 'F', 'T', 'S'].every(k => doc.pal[k] === q[k]) ? 'on' : ''}">${['F', 'A', 'S', 'T'].map(k => `<i style="background:${q[k]}"></i>`).join('')}</button>`).join('')}</div>
    <div class="pal5">${[['A', 'Acento'], ['F', 'Fondo'], ['T', 'Texto'], ['S', 'Secundario'], ['C', 'Sobre acento']].map(([k, t]) => `<label>${t}<input type="color" data-pal="${k}" value="${esc(doc.pal[k])}"></label>`).join('')}</div>
    <div class="grid2"><div><label>Filtro de foto</label><select data-dp="filtro">${opt(FILTROS, doc.filtro)}</select></div>
      ${rango('Oscurecer la foto', 'data-dp="osc"', doc.osc || 0, 0, 0.8, 0.05)}
      ${m === 'portada' ? rango('Zoom de la foto', 'data-dp="foto.z"', doc.foto?.z || 1, 1, 3, 0.05, '×') : ''}
      <div><label>Acabado</label><div class="row" style="min-height:46px">${casilla('Viñeta', 'data-dp="vineta"', doc.vineta)}${casilla('Grano de película', 'data-dp="grano"', doc.grano)}</div></div></div>`;
  }
  if (tab === 'mov') {
    return `<div class="grid2"><div><label>Movimiento sobre la foto</label><select data-dp="clip.mov">${opt(MOVS, doc.clip.mov)}</select></div>
      <div><label>Intensidad</label><select data-dp="clip.int">${opt([['suave', 'Suave'], ['media', 'Media'], ['fuerte', 'Fuerte']], doc.clip.int)}</select></div>
      <div><label>Transición entre fotos</label><select data-dp="clip.trans">${opt(TRANS, doc.clip.trans)}</select></div>
      <div><label for="clipDur">Duración</label><select id="clipDur">${opt([[7, '7 segundos'], [15, '15 segundos'], [30, '30 segundos'], [60, '60 segundos']], CLIP.dur)}</select></div></div>
    <p class="small mute">Con una sola foto el movimiento da vida al video; con varias, cada foto dura lo mismo y cambia con la transición elegida. La animación de cada texto se cambia en “Elemento”.</p>`;
  }
  // Elemento
  const l = capaSel();
  const capas = `<details class="card" ${l ? '' : 'open'}><summary>Capas (${doc.capas.length})</summary><div class="capas">${doc.capas.slice().reverse().map(c => `<div class="capa ${c.id === ED.sel ? 'on' : ''}"><button data-ed-sel="${c.id}">${esc(nombreCapa(c, V))}</button><button class="ojo" data-ed-ojo="${c.id}" aria-label="${c.oculto ? 'Mostrar' : 'Ocultar'}">${c.oculto ? '◌' : '●'}</button></div>`).join('')}</div></details>`;
  if (!l) return `<p class="small mute">Toca un texto, forma o foto en el diseño para editarlo, o agrega uno nuevo con la barra de arriba. Arrastra para moverlo, la esquina roja cambia el tamaño y el punto de arriba lo gira.</p>${capas}`;
  const comun = `${rango('Transparencia', 'data-lp="op"', l.op ?? 1, 0.05, 1, 0.05)}${rango('Girar', 'data-lp="rot"', l.rot || 0, -45, 45, 0.5, '°')}`;
  const animar = m === 'clip' && l.tipo !== 'progreso' ? `<div><label>Animación de entrada</label><select data-lp="anim.e">${opt(ANIMS, l.anim?.e || 'ninguna')}</select></div>${rango('Empieza en', 'data-lp="anim.t0"', l.anim?.t0 || 0, 0, 6, 0.1, ' s')}` : '';
  let props = '';
  if (l.tipo === 'texto') {
    const ligado = /\{\w+\}/.test(l.txt);
    props = `<label for="lpTxt">Texto ${ligado ? '<span class="h">(ligado a los Textos del lanzamiento)</span>' : ''}</label><textarea id="lpTxt" data-lp="txt" rows="2">${esc(resolver(l.txt, V))}</textarea>
    ${!ligado && l.orig && /\{\w+\}/.test(l.orig) ? '<button class="btn sm" data-ed="religar" style="margin-top:6px">↺ Volver a ligarlo al texto original</button>' : ''}
    <div class="grid2"><div><label>Tipografía</label><select data-lp="fuente">${opt(FUENTES.map(f => [f[0], f[1]]), l.fuente || 'Archivo')}</select></div>
      ${rango('Tamaño', 'data-lp="tam"', l.tam || 8, 2, 50, 0.5)}
      <div><label>Alineación</label><div class="row al">${[['izq', '⟸ Izq.'], ['centro', '≡ Centro'], ['der', 'Der. ⟹']].map(([k, t]) => `<button class="btn sm ${(l.alin || 'izq') === k ? 'dark' : ''}" data-ed-alin="${k}">${t}</button>`).join('')}</div></div>
      <div><label>Líneas máximo</label><select data-lp="max">${opt([1, 2, 3, 4, 5, 6].map(n => [n, n]), l.max || 3)}</select></div>
      ${rango('Espacio entre letras', 'data-lp="esp"', l.esp || 0, -1, 8, 0.25)}${rango('Interlineado', 'data-lp="lh"', l.lh || 1.05, 0.75, 1.6, 0.05)}
      <div><label>Fondo del texto</label><select data-lp="caja">${opt([['', 'Sin fondo'], ['A', 'Acento'], ['S', 'Secundario'], ['T', 'Color de texto'], ['F', 'Color de fondo'], ['#ffffff', 'Blanco'], ['#000000', 'Negro']], l.caja || '')}</select></div>
      <div><label>Efectos</label><div class="row">${casilla('Mayúsculas', 'data-lp="mayus"', l.mayus)}${casilla('Sombra', 'data-lp="sombra"', l.sombra)}${casilla('Brillo neón', 'data-lp="brillo"', l.brillo)}${casilla('Solo contorno', 'data-lp="contorno"', l.contorno)}</div></div></div>
    <label>Color</label>${swatches('color', l.color || 'T', doc.pal)}`;
  } else if (l.tipo === 'forma') {
    props = `<div class="grid2">${l.f === 'grad' ? `<div><label>Dirección</label><select data-lp="dir">${opt([['abajo', 'Hacia abajo'], ['arriba', 'Hacia arriba'], ['der', 'Hacia la derecha'], ['izq', 'Hacia la izquierda'], ['radial', 'Desde el centro']], l.dir || 'abajo')}</select></div>`
      : `<div><label>Forma</label><select data-lp="f">${opt([['rect', 'Rectángulo'], ['circulo', 'Círculo / óvalo']], l.f)}</select></div><div><label>Estilo</label><select data-lp="trazo">${opt([['', 'Relleno'], ['0.4', 'Contorno delgado'], ['0.9', 'Contorno grueso']], l.trazo ? String(l.trazo >= 0.7 ? 0.9 : 0.4) : '')}</select></div>${l.f === 'rect' ? rango('Esquinas redondas', 'data-lp="radio"', l.radio || 0, 0, 20, 0.5) : ''}<div><label>Efectos</label>${casilla('Sombra', 'data-lp="sombra"', l.sombra)}</div>`}</div>
    <label>Color</label>${swatches('color', l.color || 'A', doc.pal)}`;
  } else if (l.tipo === 'foto') {
    props = `<div class="grid2"><div><label>Forma del marco</label><select data-lp="f">${opt([['rect', 'Rectángulo'], ['circulo', 'Círculo / óvalo'], ['arco', 'Arco']], l.f || 'rect')}</select></div>
      ${l.f === 'rect' || !l.f ? rango('Esquinas redondas', 'data-lp="radio"', l.radio || 0, 0, 20, 0.5) : ''}
      <div><label>Borde tipo foto instantánea</label><select data-lp="marco">${opt([['', 'Sin borde'], ['#fbfaf6', 'Blanco'], ['#111111', 'Negro'], ['A', 'Color de acento']], l.marco || '')}</select></div>
      ${l.marco ? `<div><label>Texto al pie</label><input data-lp="pie" value="${esc(resolver(l.pie || '', V))}"></div>` : ''}
      <div><label>Efectos</label>${casilla('Sombra', 'data-lp="sombra"', l.sombra)}</div></div>
    <p class="small mute">La foto que se ve aquí es la que subiste${m === 'clip' ? ' (con su movimiento)' : ''}.</p>`;
  } else if (l.tipo === 'audio') {
    props = `<div class="grid2"><div><label>Estilo</label><select data-lp="estilo">${opt(AUDIOS, l.estilo)}</select></div>${l.estilo === 'circulo' ? `<div><label>Centro</label>${casilla('Tu foto girando como disco', 'data-lp="foto"', l.foto !== false)}</div>` : ''}</div><label>Color</label>${swatches('color', l.color || 'A', doc.pal)}`;
  } else props = `<label>Color</label>${swatches('color', l.color || 'T', doc.pal)}`;
  return `<div class="row" style="justify-content:space-between"><b>${esc(nombreCapa(l, V))}</b><button class="btn sm" data-ed="deselec">Listo</button></div>${props}<div class="grid2">${comun}${animar}</div>${capas}`;
}

/* --- Interacción --- */
function histPush() { const p = P(); if (!p) return; ED.hist.push(JSON.stringify(docDe(p))); if (ED.hist.length > 50) ED.hist.shift(); ED.fut = []; refrescarBarra(); }
function histMover(de, a) { const p = P(); if (!de.length) return; a.push(JSON.stringify(docDe(p))); p.dis[modoEd()] = JSON.parse(de.pop()); if (!capaSel()) ED.sel = null; guardar(); refrescarTodo(); }
let tGuardar = 0; const guardarPronto = () => { clearTimeout(tGuardar); tGuardar = setTimeout(guardar, 400); };
function refrescarBarra() { const b = $('#edBarra'); if (b) b.outerHTML = barraHerr(modoEd()); }
function refrescarPanel() { const el = $('#edPanel'); const p = P(); if (!el || !p) return; const y = scrollY; el.innerHTML = panelHTML(p); $$('#edTabs button').forEach(b => b.classList.toggle('on', b.dataset.edTab === ED.tab[modoEd()])); pintarMinis(); scrollTo(0, y); }
function refrescarTodo() { refrescarBarra(); refrescarPanel(); dibujarEd(); }
function setRuta(o, ruta, v) { const k = ruta.split('.'); let t = o; for (let i = 0; i < k.length - 1; i++) { t[k[i]] = t[k[i]] || {}; t = t[k[i]]; } if (v === '' || v === null) delete t[k[k.length - 1]]; else t[k[k.length - 1]] = v; }
const getRuta = (o, ruta) => ruta.split('.').reduce((a, k) => a?.[k], o);
function dibujarEd() { cancelAnimationFrame(ED.raf); ED.raf = requestAnimationFrame(pintarEd); }
function tamPrev(doc) { const [W, H] = (modoEd() === 'clip' ? FORM_CLIP : FORMATOS)[doc.fmt]; const k = (modoEd() === 'clip' ? 720 : 900) / Math.max(W, H); return [Math.round(W * k), Math.round(H * k)]; }
function pintarEd() {
  const cv = $('#cvEd'); const p = P(); if (!cv || !p) return; const doc = docDe(p), V = varsDe(p); const [w, h] = tamPrev(doc);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const x = cv.getContext('2d'); let o;
  if (modoEd() === 'clip') { if (CLIP.reproduciendo) return; CLIP._e = null; o = frameDoc(x, w, h, ED.tPrev ?? 4, null, doc, V); }
  else { o = { fuente: fuentePortada(doc, w, h), t: null, V }; dibujarDoc(x, w, h, doc, o); }
  ED.cajas = o.cajas; marcarSeleccion(x, doc, o, w / Math.max(1, cv.clientWidth || w));
}
function puntoCanvas(cv, ev) { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height]; }
function local(l, b, px, py) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = -(l.rot || 0) * Math.PI / 180; const dx = px - cx, dy = py - cy; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; }
function tocarCapa(doc, px, py, tol) {
  for (let i = doc.capas.length - 1; i >= 0; i--) {
    const l = doc.capas[i], b = ED.cajas?.[l.id]; if (!b || l.oculto || (l.fijo && l.id !== ED.sel)) continue;
    const [lx, ly] = local(l, b, px, py); const m = Math.max(tol, 0); if (Math.abs(lx) <= Math.abs(b.w) / 2 + m && Math.abs(ly) <= Math.abs(b.h) / 2 + m) return l;
  }
  return null;
}
function montarLienzo(cv) {
  cv.style.touchAction = 'none';
  cv.onpointerdown = ev => {
    const p = P(); const doc = docDe(p); const [px, py] = puntoCanvas(cv, ev); const esc_ = cv.width / cv.getBoundingClientRect().width; const W = cv.width, H = cv.height;
    if (CLIP.reproduciendo) CLIP.stop?.();
    const l = capaSel(), b = l && ED.cajas?.[l.id];
    if (l && b) {
      const [lx, ly] = local(l, b, px, py), hr = 20 * esc_;
      if (Math.hypot(lx - b.w / 2, ly - b.h / 2) < hr) { histPush(); ED.drag = { modo: 'escala', l, b0: { ...b }, x0: px, y0: py, tam0: l.tam, w0: l.w, h0: l.h }; cv.setPointerCapture(ev.pointerId); return; }
      if (Math.hypot(lx, ly + b.h / 2 + 26 * esc_) < hr) { histPush(); ED.drag = { modo: 'gira', l }; cv.setPointerCapture(ev.pointerId); return; }
    }
    const t = tocarCapa(doc, px, py, 6 * esc_);
    if (t) {
      const cambio = ED.sel !== t.id; ED.sel = t.id; histPush(); ED.drag = { modo: 'mueve', l: t, x0: px, y0: py, lx: t.x, ly: t.y, movido: false };
      if (cambio) { ED.tab[modoEd()] = 'elemento'; refrescarBarra(); refrescarPanel(); }
    } else {
      const habia = !!ED.sel; ED.sel = null; if (habia) { refrescarBarra(); refrescarPanel(); }
      if (modoEd() === 'portada' && POR.img && (doc.fondo === 'foto' || doc.capas.some(c => c.tipo === 'foto'))) { histPush(); ED.drag = { modo: 'foto', x0: px, y0: py, f0: { ...(doc.foto || { z: 1, fx: 0.5, fy: 0.5 }) }, W, H }; }
    }
    cv.setPointerCapture(ev.pointerId); dibujarEd();
  };
  cv.onpointermove = ev => {
    const D = ED.drag; if (!D) return; const [px, py] = puntoCanvas(cv, ev); const W = cv.width, H = cv.height, l = D.l; const p = P();
    if (D.modo === 'mueve') {
      let nx = D.lx + (px - D.x0) / W, ny = D.ly + (py - D.y0) / H; const b = cajaDe(l, W, H); const g = {};
      const cxF = nx + b.w / W / 2, cyF = ny + b.h / H / 2;
      if (Math.abs(cxF - 0.5) < 0.012) { nx = 0.5 - b.w / W / 2; g.v = 1; } if (Math.abs(cyF - 0.5) < 0.012) { ny = 0.5 - b.h / H / 2; g.h = 1; }
      l.x = +nx.toFixed(4); l.y = +ny.toFixed(4); ED.guia = (g.v || g.h) ? g : null; D.movido = true;
    } else if (D.modo === 'escala') {
      const [lx, ly] = local(l, D.b0, px, py); const nw = Math.max(12, lx + D.b0.w / 2), nh = Math.max(8, ly + D.b0.h / 2);
      if (l.tipo === 'texto') { const f = nw / D.b0.w; l.w = +(D.w0 * f).toFixed(4); l.h = +(D.h0 * f).toFixed(4); l.tam = +Math.max(1, D.tam0 * f).toFixed(2); }
      else { l.w = +(nw / W).toFixed(4); if (!l.ar) l.h = +(nh / H).toFixed(4); }
    } else if (D.modo === 'gira') {
      const b = ED.cajas[l.id]; let a = Math.atan2(py - (b.y + b.h / 2), px - (b.x + b.w / 2)) * 180 / Math.PI + 90; if (a > 180) a -= 360; if (Math.abs(a) < 3) a = 0; l.rot = Math.round(a * 2) / 2;
    } else if (D.modo === 'foto') {
      const doc = docDe(p); const z = D.f0.z || 1; const img = POR.img; const s = Math.max(D.W / img.width, D.H / img.height) * z; const sx = D.W - img.width * s, sy = D.H - img.height * s;
      doc.foto = { ...D.f0, fx: sx ? Math.min(1, Math.max(0, D.f0.fx + (px - D.x0) / sx)) : 0.5, fy: sy ? Math.min(1, Math.max(0, D.f0.fy + (py - D.y0) / sy)) : 0.5 };
    }
    dibujarEd();
  };
  cv.onpointerup = cv.onpointercancel = () => { const D = ED.drag; ED.drag = null; ED.guia = null; if (!D) return; if (D.modo === 'mueve' && !D.movido) ED.hist.pop(); guardarPronto(); refrescarBarra(); if (D.modo !== 'mueve' || D.movido) { if (ED.tab[modoEd()] === 'elemento' && D.modo !== 'foto') refrescarPanel(); } dibujarEd(); };
  cv.ondblclick = () => { const t = $('#lpTxt'); if (t) { t.focus(); t.select(); } };
}
function nuevaCapa(tipo) {
  const m = modoEd(); const base = { id: uid(), x: 0.2, y: 0.4, w: 0.6, h: 0.12 };
  if (tipo === 'addTexto') return { ...base, tipo: 'texto', txt: 'Tu texto', fuente: 'Archivo Black', tam: 9, alin: 'centro', va: 'centro', max: 2, color: 'T', sombra: true, ...(m === 'clip' ? { anim: { e: 'subir', t0: 0.5 } } : {}) };
  if (tipo === 'addEtiqueta') return { ...base, y: 0.08, h: 0.06, tipo: 'texto', txt: '{extra}', orig: '{extra}', fuente: 'Archivo', peso: 800, tam: 3.6, alin: 'centro', va: 'centro', max: 1, caja: 'A', color: 'C', ...(m === 'clip' ? { anim: { e: 'aparecer', t0: 0.8 } } : {}) };
  if (tipo === 'addForma') return { ...base, x: 0.3, y: 0.42, w: 0.4, h: 0.16, tipo: 'forma', f: 'rect', color: 'A' };
  if (tipo === 'addCirculo') return { ...base, x: 0.35, y: 0.4, w: 0.3, h: 0, ar: 1, tipo: 'forma', f: 'circulo', color: 'A' };
  if (tipo === 'addFoto') return { ...base, x: 0.25, y: 0.25, w: 0.5, h: 0, ar: 1, tipo: 'foto', f: 'rect', radio: 2, sombra: true };
  if (tipo === 'addAudio') return { ...base, x: 0.1, y: 0.6, w: 0.8, h: 0.08, tipo: 'audio', estilo: 'barras', color: 'A' };
}
async function aplicarPlantilla(p, tpl) {
  const m = modoEd(); histPush(); const prev = docDe(p); p.dis[m] = docDesde(tpl, m, prev); ED.sel = null; guardar();
  await cargarFuentes(fuentesDoc(p.dis[m])); refrescarTodo();
}
function accionEd(ed, p) {
  const m = modoEd(), doc = docDe(p), l = capaSel();
  if (ed === 'deshacer') return histMover(ED.hist, ED.fut);
  if (ed === 'rehacer') return histMover(ED.fut, ED.hist);
  if (ed === 'deselec') { ED.sel = null; refrescarTodo(); return; }
  if (ed === 'azar') { const lista = plantillasDe(m); const t = azar(lista.filter(x => x.id !== doc.tpl)); aplicarPlantilla(p, t).then(() => { if (Math.random() < 0.6) { docDe(p).pal = clon(azar(PL.PALETAS)); guardar(); refrescarTodo(); } }); return; }
  if (ed === 'guardarMio') { const nombre = prompt('Nombre para este diseño:', `${PL.por.concat(PL.clip).find(t => t.id === doc.tpl)?.n || 'Mi diseño'} — ${p.artista}`); if (!nombre) return; S.misDisenos = S.misDisenos || []; const d = clon(doc); d.capas.forEach(c => delete c.id); S.misDisenos.unshift({ id: 'mio-' + uid(), n: nombre.slice(0, 40), modo: m, cat: ['mias'], doc: d }); guardar(); toast('Guardado en Mis diseños'); return; }
  if (ed.startsWith('add')) { histPush(); const c = nuevaCapa(ed); doc.capas.push(c); ED.sel = c.id; ED.tab[m] = 'elemento'; guardar(); refrescarTodo(); if (c.tipo === 'texto' && ed === 'addTexto') setTimeout(() => { const t = $('#lpTxt'); t?.focus(); t?.select(); }, 60); return; }
  if (!l) return;
  histPush(); const i = doc.capas.indexOf(l);
  if (ed === 'borrar') { doc.capas.splice(i, 1); ED.sel = null; }
  else if (ed === 'dup') { const c = { ...clon(l), id: uid(), x: l.x + 0.03, y: l.y + 0.03 }; doc.capas.splice(i + 1, 0, c); ED.sel = c.id; }
  else if (ed === 'alFrente') { doc.capas.splice(i, 1); doc.capas.push(l); }
  else if (ed === 'alFondo') { doc.capas.splice(i, 1); doc.capas.unshift(l); }
  else if (ed === 'religar') { l.txt = l.orig; }
  guardar(); refrescarTodo();
}
let minisTarea = 0;
async function pintarMinis() {
  const cvs = $$('canvas[data-mini]'); if (!cvs.length) return; const p = P(); const m = modoEd(); const tarea = ++minisTarea;
  const V = varsDe(p); const fmt = docDe(p).fmt; const [W, H] = (m === 'clip' ? FORM_CLIP : FORMATOS)[fmt]; const k = 170 / Math.max(W, H); const w = Math.round(W * k), h = Math.round(H * k);
  await cargarFuentes(todasLasFuentes()); if (tarea !== minisTarea) return;
  const src = m === 'clip' ? (CLIP.fotos[0] || (CLIP.video?.readyState >= 2 ? CLIP.video : null)) : POR.img;
  for (const cv of cvs) {
    if (tarea !== minisTarea) return; const id = cv.dataset.mini;
    const tpl = plantillasDe(m).find(t => t.id === id) || (S.misDisenos || []).find(t => t.id === id); if (!tpl) continue;
    const d = docDesde(tpl, m, { fmt, foto: { z: 1, fx: 0.5, fy: 0.5 } }); cv.width = w; cv.height = h;
    let fuente = null; if (src) { const key = [id, w, h, d.filtro, d.pal.A, src.src || 'v', m].join('|'); fuente = POR.minis.get(key); if (!fuente) { fuente = fotoEncuadre(src, w, h, null, d.filtro, d.pal.A); POR.minis.set(key, fuente); } }
    dibujarDoc(cv.getContext('2d'), w, h, d, { fuente, t: m === 'clip' ? 6 : null, V, e: 0.5, dur: 15 });
    await new Promise(r => setTimeout(r, 0));
  }
}
function montarEditor(p) {
  const cuerpo = $('#crearCuerpo'); const cv = $('#cvEd'); if (!cuerpo || !cv) return;
  montarLienzo(cv);
  cargarFuentes(fuentesDoc(docDe(p))).then(dibujarEd); dibujarEd(); pintarMinis();
  cuerpo.onclick = ev => {
    const b = ev.target.closest('button'); if (!b || !cuerpo.contains(b)) return; const d = b.dataset; const p = P(); const doc = docDe(p);
    if (d.ed) return accionEd(d.ed, p);
    if (d.edTab) { ED.tab[modoEd()] = d.edTab; refrescarPanel(); return; }
    if (d.edCat) { ED.cat = d.edCat; refrescarPanel(); return; }
    if (d.edTpl) { const t = plantillasDe(modoEd()).find(x => x.id === d.edTpl) || (S.misDisenos || []).find(x => x.id === d.edTpl); if (t) aplicarPlantilla(p, t).then(() => { const st = $('.stage.ed'); if (st && st.getBoundingClientRect().top < 0) st.scrollIntoView({ behavior: 'smooth', block: 'start' }); toast('Plantilla aplicada: toca cualquier elemento para editarlo'); }); return; }
    if (d.edDelmio) { const t = (S.misDisenos || []).find(x => x.id === d.edDelmio); confirmar(`¿Quitar “${t?.n}” de Mis diseños?`, 'Quitar', () => { S.misDisenos = S.misDisenos.filter(x => x.id !== d.edDelmio); guardar(); refrescarPanel(); }); return; }
    if (d.edPal !== undefined) { histPush(); doc.pal = clon(PL.PALETAS[+d.edPal]); guardar(); refrescarPanel(); dibujarEd(); return; }
    if (d.edSel) { ED.sel = d.edSel; refrescarTodo(); return; }
    if (d.edOjo) { histPush(); const c = doc.capas.find(x => x.id === d.edOjo); c.oculto = !c.oculto; guardar(); refrescarPanel(); dibujarEd(); return; }
    const l = capaSel(); if (!l) return;
    if (d.edColor) { histPush(); const [prop, val] = d.edColor.split('|'); l[prop] = val; guardar(); refrescarPanel(); dibujarEd(); return; }
    if (d.edAlin) { histPush(); l.alin = d.edAlin; guardar(); refrescarPanel(); dibujarEd(); return; }
  };
  const panel = $('#edPanel');
  panel.oninput = ev => {
    const t = ev.target, d = t.dataset; const p = P(); const doc = docDe(p);
    if (!ED.editando && (d.lp || d.dp || d.pal)) { histPush(); ED.editando = true; }
    const val = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value;
    if (t.type === 'range') { const v = t.previousElementSibling?.querySelector('.val'); if (v) v.textContent = +(+t.value).toFixed(2) + (v.textContent.match(/[^\d.\-]+$/)?.[0] || ''); }
    if (d.var) { p.disVars = p.disVars || {}; p.disVars[d.var] = t.value; guardarPronto(); dibujarEd(); return; }
    if (d.pal) { doc.pal[d.pal] = t.value; POR.cacheKey = ''; guardarPronto(); dibujarEd(); return; }
    if (d.dp) { setRuta(doc, d.dp, d.dp === 'fmt' || d.dp === 'fondo' || d.dp.startsWith('clip') || d.dp === 'filtro' ? t.value : val); guardarPronto(); dibujarEd(); if (d.dp === 'fmt') pintarMinis(); return; }
    if (d.lp) {
      const l = capaSel(); if (!l) return; let v = val;
      if (d.lp === 'txt' || d.lp === 'pie') v = t.value; else if (['trazo', 'max'].includes(d.lp)) v = t.value === '' ? '' : +t.value;
      if (d.lp === 'anim.e' && !l.anim) l.anim = { t0: 0.3 };
      setRuta(l, d.lp, v);
      if (d.lp === 'f' && l.tipo === 'forma' && t.value === 'circulo' && !l.ar) { l.ar = +((l.h * (cv.height / cv.width)) / l.w).toFixed(3) || 1; }
      if (d.lp === 'estilo' && l.estilo === 'circulo' && !l.ar) { l.ar = 1; }
      guardarPronto(); dibujarEd();
      if (['f', 'marco', 'estilo', 'fuente'].includes(d.lp)) { cargarFuentes(fuentesDoc(doc)).then(dibujarEd); refrescarPanel(); }
    }
  };
  panel.onchange = ev => { ED.editando = false; refrescarBarra(); const d = ev.target.dataset; if (d.lp === 'txt') refrescarCapas(); if (ev.target.id === 'clipDur') { CLIP.dur = +ev.target.value; if (CLIP.buf) { CLIP.inicio = Math.min(CLIP.inicio, Math.max(0, CLIP.buf.duration - CLIP.dur)); render(); } } };
  const refrescarCapas = () => { const c = $('.capas'); if (c) { const y = scrollY; refrescarPanel(); scrollTo(0, y); } };
  if (modoEd() === 'portada') {
    $('#porFoto').onchange = async e => { const f = e.target.files[0]; if (!f) return; POR.img = await cargarImagen(f); POR.cacheKey = ''; POR.minis.clear(); docDe(P()).foto = { z: 1, fx: 0.5, fy: 0.5 }; $('label[for=porFoto]').firstChild.textContent = 'Cambiar foto '; dibujarEd(); pintarMinis(); };
  } else {
    dibujarOnda();
    $('#clipAudio').onchange = async e => {
      const f = e.target.files[0]; if (!f) return; const est = $('#clipEstado'); est.textContent = 'Leyendo la canción…';
      try { const ac = contextoAudio(); CLIP.buf = await ac.decodeAudioData(await f.arrayBuffer()); CLIP.archivo = f.name; CLIP.inicio = Math.min(CLIP.buf.duration * 0.3, Math.max(0, CLIP.buf.duration - CLIP.dur)); CLIP.inicio = Math.round(CLIP.inicio * 2) / 2; render(); }
      catch { est.textContent = 'No pude leer ese archivo de audio. Prueba con WAV o MP3.'; }
    };
    $('#clipFotos').onchange = async e => {
      const fs = [...e.target.files]; if (!fs.length) return;
      const vid = fs.find(f => f.type.startsWith('video/'));
      if (vid) { const v = document.createElement('video'); v.src = URL.createObjectURL(vid); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; await new Promise(r => { v.onloadeddata = r; v.onerror = r; }); CLIP.video = v; CLIP.fotos = []; }
      else { CLIP.video = null; CLIP.fotos = await Promise.all(fs.filter(f => f.type.startsWith('image/')).slice(0, 12).map(cargarImagen)); }
      POR.minis.clear(); render();
    };
    const ini = $('#clipInicio'); if (ini) ini.oninput = () => { CLIP.inicio = +ini.value; $('#lblInicio').textContent = fmtT(CLIP.inicio); dibujarOnda(); };
  }
}
const montarCrear = montarEditor;

/* --- Exportar imagen --- */
async function exportPortada(p) {
  const doc = docDe(p, 'portada'); const [W, H] = FORMATOS[doc.fmt];
  await cargarFuentes(fuentesDoc(doc));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const f = doc.foto || {}; const fuente = POR.img ? fotoEncuadre(POR.img, W, H, f, doc.filtro, doc.pal.A) : null;
  dibujarDoc(cv.getContext('2d'), W, H, doc, { fuente, t: null, V: varsDe(p) });
  cv.toBlob(b => {
    if (!b) return toast('No se pudo generar la imagen');
    const nombre = `${p.titulo} ${doc.fmt}.jpg`.replace(/[^\w .-]/g, '');
    const url = URL.createObjectURL(b);
    $('#porResultado').innerHTML = `<div class="card"><p class="small"><b>Lista.</b> Si no se descargó sola, mantén presionada la imagen y elige “Guardar”.</p><img src="${url}" alt="Imagen generada" style="width:100%;border-radius:8px"></div>`;
    descargar(b, nombre);
  }, 'image/jpeg', 0.93);
}

/* --- Video: audio, vista previa y grabación --- */
function ayudaArchivos() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const comun = '<p>Las canciones de Spotify, Apple Music o YouTube no se pueden usar: necesitas el archivo del máster (WAV o MP3) que te entregó tu estudio. Las fotos y los videos se eligen directo de tu galería.</p>';
  if (ios) return comun + '<ol><li>Abre el link de Drive o el WhatsApp donde te mandaron la canción.</li><li>Toca Compartir → <b>Guardar en Archivos</b> (en WhatsApp: abre el archivo → Compartir → Guardar en Archivos).</li><li>Vuelve aquí, toca “Sube tu canción” y búscala en <b>Archivos</b>. Si tienes la app de Google Drive, también aparece ahí (actívala en Archivos → Explorar → Más ubicaciones).</li></ol>';
  if (android) return comun + '<ol><li>Descarga la canción desde el link de Drive o desde WhatsApp (se guarda en Descargas).</li><li>Vuelve aquí, toca “Sube tu canción” y elígela en <b>Descargas</b> o directamente en <b>Drive</b>.</li></ol>';
  return comun + '<ol><li>Descarga la canción a tu computadora o ábrela desde tu carpeta de Google Drive para escritorio.</li><li>Toca “Sube tu canción” y elige el archivo.</li></ol>';
}
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function resultadoClipHTML() {
  return `<div class="card"><p class="small"><b>Video listo</b> (${esc(CLIP.resultado.ext.toUpperCase())}). Si no se descargó solo, ábrelo y usa Compartir → Guardar video.</p><video src="${CLIP.resultado.url}" controls playsinline style="width:100%;max-height:60vh;border-radius:8px;background:#000"></video>
  <div class="row" style="margin-top:8px"><button class="btn sm" data-act="clipBajar">Descargar de nuevo</button>${navigator.share ? '<button class="btn sm" data-act="clipShare">Compartir</button>' : ''}</div></div>`;
}
function dibujarOnda() {
  const c = $('#cvOnda'); if (!c || !CLIP.buf) return;
  const w = c.clientWidth * (devicePixelRatio || 1), h = 70 * (devicePixelRatio || 1); c.width = w; c.height = h;
  const x = c.getContext('2d'); const d = CLIP.buf.getChannelData(0); const paso = Math.floor(d.length / w) || 1; const dur = CLIP.buf.duration;
  x.fillStyle = getComputedStyle(document.body).color; x.globalAlpha = 0.55;
  for (let i = 0; i < w; i++) { let m = 0; for (let j = 0; j < paso; j += 16) { const v = Math.abs(d[i * paso + j] || 0); if (v > m) m = v; } x.fillRect(i, h / 2 - m * h / 2, 1, Math.max(1, m * h)); }
  x.globalAlpha = 0.28; x.fillStyle = '#e4002b'; x.fillRect(CLIP.inicio / dur * w, 0, CLIP.dur / dur * w, h); x.globalAlpha = 1;
}
function contextoAudio() { if (!CLIP.ac || CLIP.ac.state === 'closed') CLIP.ac = new (window.AudioContext || window.webkitAudioContext)(); return CLIP.ac; }
function grafo(ac, salidas) {
  const src = ac.createBufferSource(); src.buffer = CLIP.buf;
  const gain = ac.createGain(); const an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = 0.75;
  src.connect(gain); gain.connect(an); salidas.forEach(s => an.connect(s));
  const t0 = ac.currentTime + 0.05, d = CLIP.dur;
  gain.gain.setValueAtTime(0, t0); gain.gain.linearRampToValueAtTime(1, t0 + 0.4);
  gain.gain.setValueAtTime(1, t0 + d - 1.2); gain.gain.linearRampToValueAtTime(0, t0 + d);
  src.start(t0, CLIP.inicio, d);
  return { src, an, t0 };
}
async function prevClipAudio() {
  if (CLIP.reproduciendo) { CLIP.stop?.(); return; }
  const p = P(); const doc = docDe(p, 'clip'), V = varsDe(p); await cargarFuentes(fuentesDoc(doc));
  const cv = $('#cvEd'); const x = cv.getContext('2d'); CLIP._e = null; let raf; const [w, h] = tamPrev(doc); cv.width = w; cv.height = h;
  if (!CLIP.buf) {
    const t0 = performance.now(); CLIP.reproduciendo = true; actualizarBotones();
    const loop = () => { const t = (performance.now() - t0) / 1000; frameDoc(x, w, h, Math.min(t, CLIP.dur), null, doc, V); if (t < CLIP.dur && CLIP.reproduciendo) raf = requestAnimationFrame(loop); else CLIP.stop(); };
    CLIP.stop = () => { cancelAnimationFrame(raf); CLIP.reproduciendo = false; actualizarBotones(); dibujarEd(); }; loop(); return;
  }
  const ac = contextoAudio(); await ac.resume();
  const { src, an, t0 } = grafo(ac, [ac.destination]);
  if (CLIP.video) { CLIP.video.currentTime = 0; CLIP.video.play().catch(() => {}); }
  CLIP.reproduciendo = true; actualizarBotones();
  const loop = () => { const t = ac.currentTime - t0; frameDoc(x, w, h, Math.max(0, t), an, doc, V); if (t < CLIP.dur && CLIP.reproduciendo) raf = requestAnimationFrame(loop); else CLIP.stop(); };
  CLIP.stop = () => { cancelAnimationFrame(raf); try { src.stop(); } catch {} CLIP.reproduciendo = false; CLIP.video?.pause(); actualizarBotones(); dibujarEd(); };
  loop();
}
function actualizarBotones() { const b = $('[data-act=clipPrev]'); if (b) b.textContent = CLIP.reproduciendo ? 'Detener' : CLIP.buf ? '▶ Vista previa con audio' : '▶ Ver la animación'; }
async function exportClip(p) {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return toast('Tu navegador no puede grabar video. Prueba con Chrome o Safari actualizados.');
  if (CLIP.reproduciendo) CLIP.stop();
  const doc = docDe(p, 'clip'), V = varsDe(p); await cargarFuentes(fuentesDoc(doc));
  const tipos = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1,opus', 'video/webm;codecs=h264,opus', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
  const mime = tipos.find(t => MediaRecorder.isTypeSupported(t)); if (!mime) return toast('Tu navegador no puede grabar video.');
  const [W, H] = FORM_CLIP[doc.fmt]; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  CLIP._e = null; frameDoc(x, W, H, 0, null, doc, V);
  const ac = contextoAudio(); await ac.resume(); const dest = ac.createMediaStreamDestination();
  const stream = cv.captureStream(30); dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5e6, audioBitsPerSecond: 192e3 });
  const partes = []; rec.ondataavailable = e => e.data.size && partes.push(e.data);
  const estado = $('#clipEstado'); const btn = $('[data-act=clipExport]'); if (btn) btn.disabled = true;
  const listo = new Promise(r => rec.onstop = r);
  rec.start(250);
  const { an, t0 } = grafo(ac, [dest, ac.destination]);
  if (CLIP.video) { CLIP.video.currentTime = 0; CLIP.video.play().catch(() => {}); }
  CLIP._e = null;
  await new Promise(res => {
    const loop = () => {
      const t = ac.currentTime - t0; frameDoc(x, W, H, Math.max(0, t), an, doc, V);
      if (estado) estado.innerHTML = `<div class="prog"><b style="width:${Math.min(100, Math.max(0, t / CLIP.dur * 100)).toFixed(0)}%"></b></div>Grabando… ${fmtT(Math.max(0, t))} / ${fmtT(CLIP.dur)}`;
      if (t >= CLIP.dur + 0.15) res(); else requestAnimationFrame(loop);
    }; loop();
  });
  rec.stop(); await listo; CLIP.video?.pause();
  const ext = mime.includes('mp4') ? 'mp4' : 'webm';
  const blob = new Blob(partes, { type: mime.split(';')[0] });
  if (CLIP.resultado) URL.revokeObjectURL(CLIP.resultado.url);
  CLIP.resultado = { blob, url: URL.createObjectURL(blob), ext, nombre: `${p.titulo} clip ${CLIP.dur}s.${ext}`.replace(/[^\w .-]/g, '') };
  if (estado) estado.innerHTML = ext === 'webm' ? '<span>Tu navegador grabó en WebM. Si Instagram no lo acepta, ábrelo en CapCut o en otra app de video y expórtalo como MP4.</span>' : '';
  if (btn) btn.disabled = false; const res = $('#clipResultado'); if (res) res.innerHTML = resultadoClipHTML();
  descargar(blob, CLIP.resultado.nombre);
}

/* ---------- Vista: Contratos ---------- */
const KC = () => window.CONTRATOS || { cats: [], lista: [], comunes: {}, finales: [] };
const UC = { vista: 'catalogo', cat: 'todas', q: '', id: null, modo: 'llenar', editando: null };
const ORD = ['PRIMERA', 'SEGUNDA', 'TERCERA', 'CUARTA', 'QUINTA', 'SEXTA', 'SÉPTIMA', 'OCTAVA', 'NOVENA', 'DÉCIMA'];
const ordinal = i => i < 10 ? ORD[i] : i < 20 ? 'DÉCIMA ' + ORD[i - 10] : i < 30 ? (i === 20 ? 'VIGÉSIMA' : 'VIGÉSIMA ' + ORD[i - 21]) : String(i + 1);
const ROMANO = ['I', 'II', 'III', 'IV', 'V', 'VI'];
function letras(n) {
  const U = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const D = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const CN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  const cien = m => { if (m === 100) return 'cien'; const c = Math.floor(m / 100), r = m % 100; const t = r ? (r < 30 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? ' y ' + U[r % 10] : '')) : ''; return [c ? CN[c] : '', t].filter(Boolean).join(' '); };
  const apoc = s => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');
  n = Math.floor(Math.abs(n)); if (!n) return 'cero';
  const mm = Math.floor(n / 1e6), mi = Math.floor((n % 1e6) / 1000), re = n % 1000, out = [];
  if (mm) out.push(mm === 1 ? 'un millón' : apoc(cien(mm)) + ' millones');
  if (mi) out.push(mi === 1 ? 'mil' : apoc(cien(mi)) + ' mil');
  if (re) out.push(cien(re));
  return out.join(' ');
}
const numero = s => { const n = parseFloat(String(s).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : null; };
function formatoValor(tipo, v) {
  if (v === undefined || v === null || String(v).trim() === '') return null;
  const n = numero(v);
  if (tipo === 'm' && n !== null) { const cent = Math.round((n - Math.floor(n)) * 100); const l = letras(n); return `$${n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${l}${/millón$|millones$/.test(l) ? ' de' : ''} pesos ${String(cent).padStart(2, '0')}/100 M.N.)`; }
  if (tipo === 'p' && n !== null) { const [e, d] = String(n).split('.'); return `${n}% (${letras(+e)}${d ? ' punto ' + [...d].map(x => letras(+x)).join(' ') : ''} por ciento)`; }
  if (tipo === 'n' && n !== null && /^\s*\d+\s*$/.test(v)) return `${n} (${letras(n)})`;
  if (tipo === 'f' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return fechaLarga(parseDia(v)) + ' de ' + v.slice(0, 4);
  return String(v);
}
const tplDe = id => KC().lista.find(c => c.id === id);
const draftDe = id => (S.contratos || []).find(d => d.id === id);
const camposGenerales = [['lugar', 'Ciudad donde se firma', 't'], ['fecha', 'Fecha de firma', 'f'], ['jurisdiccion', 'Tribunales competentes (ciudad)', 't']];
function textoComun(k, params = {}) { const c = KC().comunes[k]; if (!c) return null; const pr = { periodo: 'semestrales', ...params }; return [c[0], c[1].replace(/\[\[(\w+)\]\]/g, (m, x) => pr[x] ?? m)]; }
function clausulasIniciales(tpl) {
  const out = [];
  for (const c of tpl.cl) {
    if (c[0][0] === '@') { const t = textoComun(c[0].slice(1), c[1]); if (t) out.push({ t: t[0], raw: t[1], on: true }); }
    else out.push({ t: c[0], raw: c[1], on: !(c[2] && c[2].opc && c[2].on === false) });
  }
  if (!tpl.carta) KC().finales.forEach(k => { const t = textoComun(k); if (t) out.push({ t: t[0], raw: t[1], on: true }); });
  return out;
}
function datosParte(rol, p) {
  const base = { tipo: 'física', nombre: '', rep: '', rfc: '', nac: 'mexicana', dom: '', correo: '' };
  const nombre = rol === 'estudio' ? p.estudio : rol === 'artista' ? p.artista : '';
  if (!nombre) return base;
  const g = (S.partes || []).find(x => x.nombre.toLowerCase() === nombre.toLowerCase());
  if (g) return { ...base, ...g };
  const nl = nombre.toLowerCase(); const per = (S.personas || []).find(x => [nombreCompleto(x), [x.nombre, x.ap1].filter(Boolean).join(' '), x.nombre || '', x.seudonimo || ''].some(n => n && n.toLowerCase() === nl));
  return per ? { ...base, ...personaAParte(per) } : { ...base, nombre };
}
const personaAParte = x => ({ tipo: 'física', nombre: nombreCompleto(x), rfc: x.rfc || '', nac: (x.nacionalidad || 'mexicana').toLowerCase(), dom: [[x.calle, x.numExt, x.numInt ? 'int. ' + x.numInt : ''].filter(Boolean).join(' '), x.colonia ? 'col. ' + x.colonia : '', x.cp ? 'C.P. ' + x.cp : '', x.municipio, x.estado].filter(Boolean).join(', '), correo: x.correo || '' });
function nuevoContrato(tplId, p) {
  const tpl = tplDe(tplId); if (!tpl) return null;
  const pv = { titulo: p.titulo, artista: p.artista, estreno: p.fecha, estudio: p.estudio || '' };
  const v = { lugar: S.contratoLugar || 'Guadalajara, Jalisco', fecha: isoLocal(hoy0()), jurisdiccion: S.contratoLugar || 'Guadalajara, Jalisco', testigos: 'no', testigo1: '', testigo2: '' };
  tpl.partes.forEach(([k, , rol]) => { const d = datosParte(rol, p); Object.entries(d).forEach(([c, x]) => v[`${k}_${c}`] = x); });
  tpl.campos.forEach(([k, , , def]) => { v[k] = String(def ?? '').replace(/\{(titulo|artista|estreno|estudio)\}/g, (m, x) => pv[x] || ''); });
  const d = { id: uid(), tpl: tplId, proyecto: p.id, nombre: `${tpl.t} · ${p.titulo}`, v, cl: clausulasIniciales(tpl), creado: Date.now(), mod: Date.now() };
  S.contratos = S.contratos || []; S.contratos.unshift(d); guardar(); return d;
}
/* Arma el contrato como bloques; se usa para la vista, el PDF y el Word */
function armarContrato(d) {
  const tpl = tplDe(d.tpl), v = d.v, B = [];
  const tipos = Object.fromEntries(tpl.campos.map(c => [c[0], c[2]]).concat(camposGenerales.map(c => [c[0], c[2]])));
  const alias = Object.fromEntries(tpl.partes.map(([k, a]) => [k, a]));
  const vacio = '\u0000';
  const val = k => {
    if (alias[k]) return alias[k];
    const m = k.match(/^([A-C])_(\w+)$/); if (m) { const x = v[k]; return x && String(x).trim() ? String(x).toUpperCase() : vacio; }
    let x = v[k]; if (typeof x === 'string') x = x.replace(/\{([A-C])_nombre\}/g, (mm, P) => v[P + '_nombre'] || '');
    const f = formatoValor(tipos[k] || 't', x); return f === null ? vacio : f;
  };
  const sub = s => String(s).replace(/\{(\w+)\}/g, (m, k) => val(k));
  const titulo = tpl.t.toUpperCase();
  B.push({ tipo: 'titulo', txt: titulo });
  const partesTxt = tpl.partes.filter(([k]) => !(tpl.carta && !String(v[k + '_nombre'] || '').trim() && k === 'C' && tpl.id === 'coautoria'));
  if (tpl.carta) {
    B.push({ tipo: 'der', txt: sub('{lugar}, a {fecha}.') });
    B.push({ tipo: 'p', txt: 'Quienes suscriben, ' + partesTxt.map(([k, a]) => `${val(k + '_nombre')} («${a}»)`).join(', ').replace(/, ([^,]*)$/, ' y $1') + ', hacemos constar lo siguiente:' });
  } else {
    const intro = partesTxt.map(([k, a], i) => {
      const moral = v[k + '_tipo'] === 'moral';
      return `${i === 0 ? 'POR UNA PARTE' : i === partesTxt.length - 1 ? 'Y POR LA OTRA' : 'POR OTRA PARTE'}, ${val(k + '_nombre')}${moral ? `, REPRESENTADA EN ESTE ACTO POR ${val(k + '_rep')}` : ''}, A QUIEN EN LO SUCESIVO SE LE DENOMINARÁ «${a}»`;
    }).join('; ');
    B.push({ tipo: 'p', txt: `${titulo} QUE CELEBRAN, ${intro}; Y A QUIENES EN CONJUNTO SE LES DENOMINARÁ «LAS PARTES», AL TENOR DE LAS SIGUIENTES DECLARACIONES Y CLÁUSULAS:` });
    B.push({ tipo: 'h', txt: 'DECLARACIONES' });
    partesTxt.forEach(([k, a], i) => {
      const moral = v[k + '_tipo'] === 'moral';
      B.push({ tipo: 'p', txt: `${ROMANO[i]}. Declara ${a}, ${moral ? 'por conducto de su representante' : 'por su propio derecho'}:` });
      const ds = [moral ? 'Que es una persona moral legalmente constituida conforme a las leyes mexicanas, y que su representante cuenta con facultades suficientes para celebrar este contrato, mismas que no le han sido revocadas ni limitadas.' : `Que es una persona física mayor de edad, de nacionalidad ${v[k + '_nac'] || 'mexicana'}, con plena capacidad para obligarse.`,
        `Que su Registro Federal de Contribuyentes es ${val(k + '_rfc')}.`, `Que señala como domicilio para oír y recibir notificaciones el ubicado en ${v[k + '_dom'] ? v[k + '_dom'] : vacio}, y como correo electrónico ${v[k + '_correo'] ? v[k + '_correo'] : vacio}.`].concat((tpl.decl || {})[k] || []);
      ds.forEach((x, j) => B.push({ tipo: 'li', txt: `${'abcdefgh'[j]}) ${sub(x)}` }));
    });
    B.push({ tipo: 'p', txt: `${ROMANO[partesTxt.length]}. Declaran LAS PARTES:` });
    B.push({ tipo: 'li', txt: 'Única. Que se reconocen mutuamente la personalidad con la que comparecen y que celebran este contrato libremente, sin que exista error, dolo, mala fe ni ningún otro vicio del consentimiento.' });
    B.push({ tipo: 'p', txt: 'Expuesto lo anterior, LAS PARTES se sujetan a las siguientes:' });
    B.push({ tipo: 'h', txt: 'CLÁUSULAS' });
  }
  let n = 0;
  d.cl.forEach((c, i) => { if (!c.on) return; const t = sub(c.t).toUpperCase(); const x = c.x !== undefined ? c.x : sub(c.raw); B.push({ tipo: 'cl', i, cab: tpl.carta ? `${n + 1}. ${t}.` : `${ordinal(n)}. ${t}.`, txt: x, editada: c.x !== undefined, propia: !!c.propia }); n++; });
  B.push({ tipo: 'p', txt: tpl.carta ? 'Firman de conformidad:' : sub('Leído que fue el presente contrato y enteradas LAS PARTES de su contenido y alcance legal, lo firman por duplicado en {lugar}, el {fecha}.') });
  const firmas = partesTxt.map(([k, a]) => ({ nombre: val(k + '_nombre'), rol: a, rep: v[k + '_tipo'] === 'moral' ? val(k + '_rep') : '' }));
  if (v.testigos === 'sí') firmas.push({ nombre: v.testigo1 ? v.testigo1.toUpperCase() : vacio, rol: 'TESTIGO' }, { nombre: v.testigo2 ? v.testigo2.toUpperCase() : vacio, rol: 'TESTIGO' });
  B.push({ tipo: 'firmas', firmas });
  return { titulo, B, vacio };
}
const LINEA = '____________________';
function htmlContrato(d, editable) {
  const { B, vacio } = armarContrato(d);
  const t = s => esc(s).split(vacio).join(`<span class="vacio">${LINEA}</span>`);
  return B.map(b => {
    if (b.tipo === 'titulo') return `<h1>${t(b.txt)}</h1>`;
    if (b.tipo === 'h') return `<h2>${t(b.txt)}</h2>`;
    if (b.tipo === 'der') return `<p class="der">${t(b.txt)}</p>`;
    if (b.tipo === 'li') return `<p class="li">${t(b.txt)}</p>`;
    if (b.tipo === 'cl') {
      if (editable && UC.editando === b.i) return `<div class="cl ed"><input data-clt="${b.i}" value="${esc(d.cl[b.i].t)}" aria-label="Título de la cláusula"><textarea data-clx="${b.i}" rows="7">${esc(b.txt.split(vacio).join(LINEA))}</textarea><div class="row"><button class="btn sm dark" data-ce="ok">Listo</button>${b.editada && !b.propia ? `<button class="btn sm" data-ce="restaurar" data-i="${b.i}">↺ Restaurar texto original</button>` : ''}</div></div>`;
      return `<div class="cl${b.editada ? ' mod' : ''}"><p><b>${t(b.cab)}</b> ${t(b.txt)}</p>${editable ? `<div class="clbar"><button data-ce="editar" data-i="${b.i}">✎ Editar</button><button data-ce="subir" data-i="${b.i}" aria-label="Subir">↑</button><button data-ce="bajar" data-i="${b.i}" aria-label="Bajar">↓</button><button data-ce="quitar" data-i="${b.i}">Quitar</button></div>` : ''}</div>`;
    }
    if (b.tipo === 'firmas') return `<div class="firmas">${b.firmas.map(f => `<div><span class="lin"></span><b>${t(f.nombre)}</b>${f.rep ? `<br><small>Representada por ${t(f.rep)}</small>` : ''}<br><small>«${esc(f.rol)}»</small></div>`).join('')}</div>`;
    return `<p>${t(b.txt)}</p>`;
  }).join('');
}
function pendientes(d) { const { B, vacio } = armarContrato(d); return B.reduce((a, b) => a + (b.tipo === 'firmas' ? b.firmas.filter(f => f.nombre === vacio).length : (b.txt || '').split(vacio).length - 1), 0); }

function vistaContratos(p) {
  if (!window.CONTRATOS) return '<div class="card">No se pudieron cargar los contratos. Revisa tu conexión y vuelve a abrir la app.</div>';
  if (UC.vista === 'editar' && draftDe(UC.id)) return vistaEditorContrato(p, draftDe(UC.id));
  const K = KC(), mis = S.contratos || [];
  const q = UC.q.trim().toLowerCase();
  const lista = K.lista.filter(c => (UC.cat === 'todas' || c.cat === UC.cat) && (!q || (c.t + ' ' + c.d).toLowerCase().includes(q)));
  const grupos = K.cats.map(([k, n, ds]) => [k, n, ds, lista.filter(c => c.cat === k)]).filter(g => g[3].length);
  return `<h1 style="margin-top:12px">Contratos</h1>
  <p class="mute">${K.lista.length} modelos para la industria musical en México, actualizados a ${esc(K.version.slice(0, 4))}. Elige uno, llena los datos y descárgalo en Word o PDF.</p>
  <div class="card aviso"><b>Antes de firmar:</b> son modelos de referencia redactados para la ley mexicana (incluida la reforma de mayo de 2026 sobre inteligencia artificial, voz e imagen). No sustituyen la asesoría de un abogado: si hay montos importantes, cesiones largas o partes extranjeras, pide que lo revise.</div>
  ${mis.length ? `<h2>Mis contratos</h2><div class="mis">${mis.map(m => { const tp = tplDe(m.tpl); const pr = S.proyectos.find(x => x.id === m.proyecto); const pend = tp ? pendientes(m) : 0; return `<div class="card micon"><div><b>${esc(m.nombre)}</b><small>${pr ? esc(pr.titulo) + ' · ' : ''}${new Date(m.mod).toLocaleDateString('es-MX')} · ${pend ? `faltan ${pend} dato${pend > 1 ? 's' : ''}` : 'completo'}</small></div><div class="row"><button class="btn sm pri" data-co="abrir" data-id="${m.id}">Abrir</button><button class="btn sm" data-co="duplicar" data-id="${m.id}">Duplicar</button><button class="btn sm" data-co="borrar" data-id="${m.id}">Borrar</button></div></div>`; }).join('')}</div>` : ''}
  <h2>Modelos</h2>
  <input type="search" id="cBuscar" placeholder="Buscar: producción, management, sincronización…" value="${esc(UC.q)}" aria-label="Buscar contrato">
  <div class="chips" style="margin-top:10px">${[['todas', 'Todas']].concat(K.cats.map(c => [c[0], c[1]])).map(([k, n]) => `<button data-co="cat" data-cat="${k}" class="${UC.cat === k ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>
  ${grupos.map(([k, n, ds, cs]) => `<h3 class="h3c">${esc(n)}</h3><p class="small mute" style="margin-top:-4px">${esc(ds)}</p><div class="clista">${cs.map(c => `<button class="card cmod" data-co="usar" data-tpl="${c.id}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span><em>Usar este modelo →</em></button>`).join('')}</div>`).join('') || '<p class="mute">No encontré contratos con esa búsqueda.</p>'}`;
}
function campoHTML(k, et, tipo, val, ayuda) {
  const id = 'cv_' + k, a = `id="${id}" data-cv="${k}"`;
  let inp;
  if (tipo === 'x') inp = `<textarea ${a} rows="3">${esc(val)}</textarea>`;
  else if (tipo && tipo.startsWith('s:')) { const ops = tipo.slice(2).split('|'); inp = `<select ${a}>${ops.map(o => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`; }
  else if (tipo === 'f') inp = `<input type="date" ${a} value="${esc(val)}">`;
  else if (tipo === 'm') inp = `<div class="pref"><span>$</span><input ${a} inputmode="decimal" value="${esc(val)}" placeholder="0.00"></div>`;
  else if (tipo === 'p') inp = `<div class="pref suf"><input ${a} inputmode="decimal" value="${esc(val)}"><span>%</span></div>`;
  else if (tipo === 'n') inp = `<input ${a} inputmode="numeric" value="${esc(val)}">`;
  else inp = `<input ${a} value="${esc(val)}">`;
  const vacio = !String(val ?? '').trim();
  return `<div class="cvc${vacio ? ' falta' : ''}"><label for="${id}">${esc(et)}${ayuda ? ` <span class="h">${esc(ayuda)}</span>` : ''}</label>${inp}</div>`;
}
function vistaEditorContrato(p, d) {
  const tpl = tplDe(d.tpl); if (!tpl) return '<div class="card">Este modelo ya no existe en la versión actual.</div>';
  const v = d.v, pend = pendientes(d);
  const guard = (S.partes || []).concat((S.personas || []).map(personaAParte));
  const vista = UC.modo === 'texto'
    ? `<p class="small mute">Toca <b>✎ Editar</b> para cambiar el texto de una cláusula, o quítala si no aplica. Las líneas en rojo son datos que faltan.</p>
       <div class="contrato doc">${htmlContrato(d, true)}</div>
       <div class="row" style="margin:12px 0"><button class="btn sm" data-ce="agregar">+ Agregar cláusula</button>${d.cl.some(c => !c.on) ? `<details class="small"><summary>Cláusulas quitadas (${d.cl.filter(c => !c.on).length})</summary>${d.cl.map((c, i) => c.on ? '' : `<div class="row" style="justify-content:space-between"><span>${esc(c.t)}</span><button class="btn sm" data-ce="volver" data-i="${i}">Volver a incluir</button></div>`).join('')}</details>` : ''}</div>`
    : `${tpl.partes.map(([k, a]) => {
        const moral = v[k + '_tipo'] === 'moral';
        return `<div class="card parte"><div class="row" style="justify-content:space-between"><b>«${esc(a)}»</b>${guard.length ? `<select data-cargarparte="${k}" aria-label="Cargar datos guardados" style="max-width:55%"><option value="">Cargar datos guardados…</option>${guard.map((g, i) => `<option value="${i}">${esc(g.nombre)}</option>`).join('')}</select>` : ''}</div>
        <div class="grid2">${campoHTML(k + '_tipo', 'Tipo de persona', 's:física|moral', v[k + '_tipo'])}${campoHTML(k + '_nombre', moral ? 'Razón social' : 'Nombre completo', 't', v[k + '_nombre'])}
        ${moral ? campoHTML(k + '_rep', 'Nombre del representante legal', 't', v[k + '_rep']) : campoHTML(k + '_nac', 'Nacionalidad', 't', v[k + '_nac'])}
        ${campoHTML(k + '_rfc', 'RFC', 't', v[k + '_rfc'])}${campoHTML(k + '_dom', 'Domicilio completo', 't', v[k + '_dom'])}${campoHTML(k + '_correo', 'Correo electrónico', 't', v[k + '_correo'])}</div></div>`;
      }).join('')}
      <div class="card"><b>Condiciones</b><div class="grid2">${tpl.campos.map(([k, et, tipo, , ay]) => campoHTML(k, et, tipo, String(v[k] ?? '').replace(/\{([A-C])_nombre\}/g, (m, P) => v[P + '_nombre'] || `[${(tpl.partes.find(x => x[0] === P) || [])[1] || P}]`), ay)).join('')}</div></div>
      <div class="card"><b>Firma</b><div class="grid2">${camposGenerales.map(([k, et, tipo]) => campoHTML(k, et, tipo, v[k])).join('')}${campoHTML('testigos', '¿Con testigos?', 's:no|sí', v.testigos)}${v.testigos === 'sí' ? campoHTML('testigo1', 'Testigo 1', 't', v.testigo1) + campoHTML('testigo2', 'Testigo 2', 't', v.testigo2) : ''}</div></div>
      ${tpl.notas?.length ? `<div class="card aviso"><b>Para tomar en cuenta</b><ul class="small">${tpl.notas.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}`;
  return `<div class="row" style="justify-content:space-between;margin-bottom:8px"><button class="btn sm" data-co="catalogo">← Contratos</button><span class="small ${pend ? 'rojo' : 'mute'}" id="cPend">${pend ? `Faltan ${pend} dato${pend > 1 ? 's' : ''}` : 'Todos los datos llenos'}</span></div>
  <h1 style="font-size:26px;margin:6px 0 8px">${esc(tpl.t)}</h1><p class="small mute" style="margin-top:-6px">${esc(tpl.d)}</p>
  <div class="seg" style="margin:12px 0"><button data-co="modo" data-m="llenar" class="${UC.modo !== 'texto' ? 'on' : ''}">1. Llenar datos</button><button data-co="modo" data-m="texto" class="${UC.modo === 'texto' ? 'on' : ''}">2. Revisar y editar</button></div>
  <div id="cCuerpo">${vista}</div>
  <div class="card acciones-c"><b>Descargar</b><div class="row"><button class="btn pri" data-co="word">Word (.docx)</button><button class="btn" data-co="pdf">PDF / Imprimir</button>${navigator.share ? '<button class="btn" data-co="compartir">Compartir</button>' : ''}<button class="btn sm" data-co="copiar">Copiar texto</button></div>
  <p class="small mute" style="margin:8px 0 0">El Word se abre en Word, Pages o Google Docs para hacer cualquier cambio adicional. Imprime dos tantos, firma cada hoja al margen y al final.</p></div>`;
}
/* --- Word (.docx) sin librerías --- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipear(archivos) {
  const enc = new TextEncoder(), partes = [], central = []; let off = 0;
  for (const [nombre, contenido] of archivos) {
    const nb = enc.encode(nombre), data = typeof contenido === 'string' ? enc.encode(contenido) : contenido, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
    partes.push(new Uint8Array(h.buffer), nb, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + data.length;
  }
  const tam = central.reduce((a, x) => a + x.length, 0); const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, archivos.length, true); e.setUint16(10, archivos.length, true); e.setUint32(12, tam, true); e.setUint32(16, off, true);
  return new Blob([...partes, ...central, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
function docxContrato(d) {
  const { B, vacio } = armarContrato(d);
  const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').split(vacio).join(LINEA);
  const run = (t, b) => `<w:r>${b ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
  const par = (runs, o = {}) => `<w:p><w:pPr><w:spacing w:after="${o.after ?? 160}" w:line="276" w:lineRule="auto"/>${o.ind ? '<w:ind w:left="567"/>' : ''}<w:jc w:val="${o.jc || 'both'}"/></w:pPr>${runs}</w:p>`;
  let body = '';
  for (const b of B) {
    if (b.tipo === 'titulo') body += par(`<w:r><w:rPr><w:b/><w:sz w:val="26"/></w:rPr><w:t xml:space="preserve">${x(b.txt)}</w:t></w:r>`, { jc: 'center', after: 280 });
    else if (b.tipo === 'h') body += par(run(b.txt, true), { jc: 'center', after: 200 });
    else if (b.tipo === 'der') body += par(run(b.txt), { jc: 'right' });
    else if (b.tipo === 'li') body += par(run(b.txt), { ind: true });
    else if (b.tipo === 'cl') body += par(run(b.cab + ' ', true) + run(b.txt));
    else if (b.tipo === 'firmas') {
      const celdas = b.firmas.map(f => `<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr>${par('', { jc: 'center', after: 600 })}${par(run('______________________________'), { jc: 'center', after: 0 })}${par(run(f.nombre, true), { jc: 'center', after: 0 })}${f.rep ? par(run('Representada por ' + f.rep), { jc: 'center', after: 0 }) : ''}${par(run('«' + f.rol + '»'), { jc: 'center', after: 200 })}</w:tc>`);
      let filas = ''; for (let i = 0; i < celdas.length; i += 2) filas += `<w:tr>${celdas[i]}${celdas[i + 1] || '<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr><w:p/></w:tc>'}</w:tr>`;
      body += `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:jc w:val="center"/></w:tblPr><w:tblGrid><w:gridCol w:w="4500"/><w:gridCol w:w="4500"/></w:tblGrid>${filas}</w:tbl>`;
    } else body += par(run(b.txt));
  }
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const estilos = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="es-MX"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`;
  return zipear([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['word/document.xml', doc], ['word/styles.xml', estilos]
  ]);
}
const nombreArchivoC = d => `${d.nombre}`.replace(/[^\p{L}\d .-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Contrato';
function textoPlanoContrato(d) { const { B, vacio } = armarContrato(d); return B.map(b => b.tipo === 'firmas' ? b.firmas.map(f => `\n\n______________________________\n${f.nombre}\n«${f.rol}»`).join('') : b.tipo === 'cl' ? `${b.cab} ${b.txt}` : b.txt).join('\n\n').split(vacio).join(LINEA); }
function guardarPartesDe(d) {
  const tpl = tplDe(d.tpl); S.partes = S.partes || [];
  tpl.partes.forEach(([k]) => {
    const o = { tipo: d.v[k + '_tipo'], nombre: (d.v[k + '_nombre'] || '').trim(), rep: d.v[k + '_rep'] || '', rfc: d.v[k + '_rfc'] || '', nac: d.v[k + '_nac'] || '', dom: d.v[k + '_dom'] || '', correo: d.v[k + '_correo'] || '' };
    if (!o.nombre || !(o.rfc || o.dom || o.correo)) return;
    const i = S.partes.findIndex(x => x.nombre.toLowerCase() === o.nombre.toLowerCase()); if (i >= 0) S.partes[i] = o; else S.partes.unshift(o);
  });
  S.partes = S.partes.slice(0, 60);
}
let tCont = 0;
function montarContratos(p) {
  const main = $('#main'); if (!main) return;
  const b = $('#cBuscar'); if (b) b.oninput = () => { UC.q = b.value; const y = scrollY; render(); const nb = $('#cBuscar'); nb.focus(); nb.setSelectionRange(nb.value.length, nb.value.length); scrollTo(0, y); };
  main.oninput = ev => {
    const t = ev.target, d = draftDe(UC.id); if (!d) return;
    if (t.dataset.cv) {
      d.v[t.dataset.cv] = t.value; d.mod = Date.now(); t.closest('.cvc')?.classList.toggle('falta', !t.value.trim());
      if (t.dataset.cv === 'lugar') S.contratoLugar = t.value;
      clearTimeout(tCont); tCont = setTimeout(() => { guardarPartesDe(d); guardar(); const pn = pendientes(d), el = $('#cPend'); if (el) { el.textContent = pn ? `Faltan ${pn} dato${pn > 1 ? 's' : ''}` : 'Todos los datos llenos'; el.className = 'small ' + (pn ? 'rojo' : 'mute'); } }, 350);
    }
    if (t.dataset.clx !== undefined) { d.cl[+t.dataset.clx].x = t.value; d.mod = Date.now(); clearTimeout(tCont); tCont = setTimeout(guardar, 400); }
    if (t.dataset.clt !== undefined) { d.cl[+t.dataset.clt].t = t.value; d.mod = Date.now(); clearTimeout(tCont); tCont = setTimeout(guardar, 400); }
  };
  main.onchange = ev => {
    const t = ev.target, d = draftDe(UC.id); if (!d) return;
    if (t.dataset.cargarparte && t.value !== '') { const g = (S.partes || []).concat((S.personas || []).map(personaAParte))[+t.value]; if (g) { Object.entries(g).forEach(([c, x]) => d.v[`${t.dataset.cargarparte}_${c}`] = x); guardar(); render(); toast('Datos cargados: revísalos'); } return; }
    if (t.dataset.cv && /_tipo$|^testigos$/.test(t.dataset.cv)) { guardar(); render(); }
  };
}
function accionContrato(dd, p) {
  const d = draftDe(UC.id);
  switch (dd.co) {
    case 'cat': UC.cat = dd.cat; render(); return;
    case 'usar': { const n = nuevoContrato(dd.tpl, p); if (!n) return; UC.id = n.id; UC.vista = 'editar'; UC.modo = 'llenar'; UC.editando = null; render(); scrollTo(0, 0); toast('Revisa y completa los datos'); return; }
    case 'abrir': UC.id = dd.id; UC.vista = 'editar'; UC.modo = 'llenar'; UC.editando = null; render(); scrollTo(0, 0); return;
    case 'duplicar': { const o = draftDe(dd.id); if (!o) return; const c = { ...JSON.parse(JSON.stringify(o)), id: uid(), nombre: o.nombre + ' (copia)', creado: Date.now(), mod: Date.now() }; S.contratos.unshift(c); guardar(); render(); toast('Copia creada'); return; }
    case 'borrar': { const o = draftDe(dd.id); confirmar(`¿Borrar “${o?.nombre}”? Esta acción no se puede deshacer.`, 'Borrar', () => { S.contratos = S.contratos.filter(x => x.id !== dd.id); guardar(); render(); }); return; }
    case 'catalogo': UC.vista = 'catalogo'; UC.editando = null; render(); scrollTo(0, 0); return;
    case 'modo': UC.modo = dd.m; UC.editando = null; render(); return;
    case 'word': if (!d) return; descargar(docxContrato(d), nombreArchivoC(d) + '.docx'); toast('Contrato descargado en Word'); return;
    case 'pdf': if (!d) return; $('#print').innerHTML = `<div class="contrato impreso">${htmlContrato(d, false)}</div>`; setTimeout(() => { try { window.print(); } catch { toast('Tu navegador no permite imprimir desde aquí'); } }, 50); return;
    case 'compartir': if (!d) return; { const f = new File([docxContrato(d)], nombreArchivoC(d) + '.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); const datos = navigator.canShare?.({ files: [f] }) ? { files: [f], title: d.nombre } : { title: d.nombre, text: textoPlanoContrato(d) }; navigator.share(datos).catch(() => {}); } return;
    case 'copiar': if (!d) return; navigator.clipboard?.writeText(textoPlanoContrato(d)).then(() => toast('Texto copiado'), () => toast('No se pudo copiar')); return;
  }
}
function accionClausula(dd) {
  const d = draftDe(UC.id); if (!d) return; const i = +dd.i;
  if (dd.ce === 'editar') { UC.editando = i; const c = d.cl[i]; if (c.x === undefined) { const { B, vacio } = armarContrato(d); const b = B.find(x => x.tipo === 'cl' && x.i === i); c.x = b.txt.split(vacio).join(LINEA); } render(); setTimeout(() => $(`[data-clx="${i}"]`)?.focus(), 30); return; }
  if (dd.ce === 'ok') { const c = d.cl[UC.editando]; if (c && !c.propia) { const { B, vacio } = armarContrato({ ...d, cl: d.cl.map((x, j) => j === UC.editando ? { ...x, x: undefined } : x) }); const orig = B.find(x => x.tipo === 'cl' && x.i === UC.editando)?.txt.split(vacio).join(LINEA); if (orig === c.x) delete c.x; } UC.editando = null; guardar(); render(); return; }
  if (dd.ce === 'restaurar') { delete d.cl[i].x; UC.editando = null; guardar(); render(); return; }
  if (dd.ce === 'subir' || dd.ce === 'bajar') { const j = dd.ce === 'subir' ? i - 1 : i + 1; if (j < 0 || j >= d.cl.length) return; [d.cl[i], d.cl[j]] = [d.cl[j], d.cl[i]]; guardar(); render(); return; }
  if (dd.ce === 'quitar') { d.cl[i].on = false; guardar(); render(); toast('Cláusula quitada: puedes volver a incluirla abajo'); return; }
  if (dd.ce === 'volver') { d.cl[i].on = true; guardar(); render(); return; }
  if (dd.ce === 'agregar') { d.cl.push({ t: 'NUEVA CLÁUSULA', raw: '', x: '', on: true, propia: true }); UC.editando = d.cl.length - 1; guardar(); render(); setTimeout(() => { const el = $(`[data-clt="${d.cl.length - 1}"]`); el?.focus(); el?.select(); }, 30); return; }
}

/* ---------- Vista: Campañas ---------- */
function anunciosDe(p) {
  const r = parseDia(p.fecha), v = vars(p), rep = C.ads.reparto;
  if (esCat(p)) return anunciosCatalogo(p, v);
  const pre = p.presupuesto * rep.pre, post = p.presupuesto * rep.post;
  const publico = `${p.ciudad || 'Tu ciudad'} y alrededores (radio 40–80 km) · Edad ${p.edad} · Intereses: ${[p.similares, p.genero].filter(Boolean).join(', ')}`;
  const res = a => { const vi = ((p.adsVar || {})[a.id] ?? semilla(p, 'ad' + a.id)); const ed = (p.adsEdit || {})[a.id] || {};
    const limpia = t => rellenar(t, v).replace(/^\s*“/, '“');
    return { ...a, vi, texto: ed.texto ?? limpia(a.textos.filter(t => !t.includes('{historiaCorta}') || v.historiaCorta)[vi % a.textos.filter(t => !t.includes('{historiaCorta}') || v.historiaCorta).length]),
      titulo: ed.titulo ?? limpia(a.titulos[vi % a.titulos.length]).slice(0, 40), editado: !!(p.adsEdit || {})[a.id] }; };
  return [
    { id: 'calentamiento', nombre: 'Calentamiento', fechas: `${fechaCorta(addDias(r, -3))} → ${fechaCorta(addDias(r, -1))} (3 días)`, objetivo: 'Interacción → reproducciones de video (ThruPlay)', diario: pre / 3, total: pre, publico, creativo: 'Reel del coro de 15 s (el del día D-7)', textos: ['Un pedacito de “{titulo}”, lo nuevo de {artista}. Sale el {fechaLarga} 🎧', '¿Ya la escuchaste? “{titulo}” llega el {fechaLarga}. Pre-guárdala y sé de los primeros 🎶', '{historiaCorta} “{titulo}”, el {fechaLarga}.', 'Lo nuevo de {artista} tiene fecha: {fechaLarga}. Escucha un adelanto de “{titulo}” 👀'], titulos: ['{titulo} · {fechaCorta}', 'Nuevo de {artista}', 'Escucha el adelanto', '{titulo}: muy pronto'], cta: 'Más información (o “Escuchar ahora” si aparece)' },
    { id: 'estreno', nombre: 'Estreno', fechas: `${fechaCorta(r)} → ${fechaCorta(addDias(r, 10))} (11 días)`, objetivo: 'Tráfico → clics en el enlace a tu smart link', diario: post / 11, total: post, publico, creativo: 'Reel de estreno con la etiqueta “Ya disponible”', textos: ['“{titulo}” ya está disponible en todas las plataformas. Escúchala y guárdala 🙌', 'Ya salió “{titulo}” de {artista} 🎧 Dale play y guárdala en tu biblioteca.', '{historiaCorta} Escucha “{titulo}” completa.', 'La canción que estabas esperando: “{titulo}”. Disponible ya en tu plataforma favorita.'], titulos: ['Escucha “{titulo}”', 'Ya disponible', '{artista} – {titulo}', 'Dale play ahora'], cta: 'Escuchar ahora / Más información', link: p.link || 'Tu smart link' }
  ].map(res);
}
function anunciosCatalogo(p, v) {
  const ini = parseDia(p.inicio || isoLocal(hoy0())), A = C.adsCatalogo, pre = p.presupuesto * 0.3, post = p.presupuesto * 0.7;
  const publico = `${p.ciudad || 'Tu ciudad'} y alrededores (radio 40–80 km) · Edad ${p.edad} · Intereses: ${[p.similares, p.genero].filter(Boolean).join(', ')}`;
  const res = a => { const vi = ((p.adsVar || {})[a.id] ?? semilla(p, 'ad' + a.id)); const ed = (p.adsEdit || {})[a.id] || {}; const ts = a.textos.filter(t => !t.includes('{historiaCorta}') || v.historiaCorta);
    return { ...a, vi, texto: ed.texto ?? rellenar(ts[vi % ts.length], v), titulo: ed.titulo ?? rellenar(a.titulos[vi % a.titulos.length], v).slice(0, 40), editado: !!(p.adsEdit || {})[a.id] }; };
  return [
    { id: 'prueba', nombre: 'Prueba de creativos', fechas: `${fechaCorta(addDias(ini, 7))} → ${fechaCorta(addDias(ini, 10))} (4 días)`, objetivo: 'Interacción → reproducciones de video (ThruPlay), un conjunto con 3 anuncios', diario: pre / 4, total: pre, publico, creativo: 'Tus 3 ganchos de 7 a 12 s (días 4, 9 y 10), uno por anuncio. Meta repartirá el gasto hacia el que mejor funcione.', textos: A.prueba.textos, titulos: A.prueba.titulos, cta: 'Más información (o “Escuchar ahora” si aparece)' },
    { id: 'escala', nombre: 'Escalar', fechas: `${fechaCorta(addDias(ini, 11))} → ${fechaCorta(addDias(ini, 20))} (10 días)`, objetivo: 'Tráfico → clics al smart link o a tu playlist de artista', diario: post / 10, total: post, publico: publico + ' · Además: personas que vieron al menos el 50% de tus videos (público personalizado)', creativo: 'El gancho ganador de la prueba, con la etiqueta de tu motivo', textos: A.escala.textos, titulos: A.escala.titulos, cta: 'Escuchar ahora / Más información', link: p.link || 'Tu smart link o tu playlist' }
  ].map(res);
}
function vistaCampanas(p) {
  const ads = p.presupuesto > 0 ? anunciosDe(p) : [];
  const fila = (k, val) => `<tr><th style="width:34%">${k}</th><td>${esc(val)}</td></tr>`;
  return `<h1 style="margin-top:22px">Campañas</h1>
  <p>Aquí todo queda <b>armado y listo para que tú lo revises</b>. Nada se publica ni se cobra solo: tú lo capturas en Ads Manager, lo revisas y lo activas.</p>
  ${p.presupuesto > 0 ? `
  <div class="card"><div class="row" style="justify-content:space-between"><div><div class="mute small">Presupuesto total</div><div class="num" style="font-size:36px">${mxn(p.presupuesto)}</div></div>
  <div style="text-align:right"><div class="small">${esCat(p) ? 'Prueba de creativos' : 'Antes del estreno'}: <b>${mxn(p.presupuesto * (esCat(p) ? 0.3 : C.ads.reparto.pre))}</b></div><div class="small">${esCat(p) ? 'Escalar' : 'Después'}: <b>${mxn(p.presupuesto * (esCat(p) ? 0.7 : C.ads.reparto.post))}</b></div></div></div>
  <div class="prog" style="height:12px"><b style="width:${(esCat(p) ? 0.3 : C.ads.reparto.pre) * 100}%"></b></div><p class="small mute">${esCat(p) ? 'Con una canción ya publicada no hay “antes y después”: primero gastas poco para descubrir qué video funciona y luego pones el 70% en el ganador.' : 'El 70% va después del estreno, que es cuando el anuncio puede llevar a la gente a escuchar la canción completa.'}</p></div>
  <h2>Anuncios listos para revisión</h2>
  ${ads.map(a => {
    const ficha = `Campaña: ${p.titulo} – ${a.nombre}\nObjetivo: ${a.objetivo}\nFechas: ${a.fechas}\nPresupuesto: ${mxn(a.diario)} diarios (${mxn(a.total)} en total)\nPúblico: ${a.publico}\nCreativo: ${a.creativo}\nTexto principal: ${a.texto}\nTítulo: ${a.titulo}\nBotón: ${a.cta}${a.link ? '\nEnlace: ' + a.link : ''}`;
    return `<div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(a.nombre)}</h3>${p.adsOk[a.id] ? '<span class="tag">Revisado</span>' : '<span class="tag red">Pendiente de revisión</span>'}</div>
    <div class="scroll"><table>${fila('Objetivo', a.objetivo)}${fila('Fechas', a.fechas)}${fila('Presupuesto diario', mxn(a.diario) + ' (total ' + mxn(a.total) + ')')}${fila('Público', a.publico)}${fila('Creativo', a.creativo)}<tr><th style="width:34%">Texto principal</th><td><textarea data-adedit="${a.id}" data-campo="texto" style="min-height:90px">${esc(a.texto)}</textarea></td></tr><tr><th>Título</th><td><input data-adedit="${a.id}" data-campo="titulo" maxlength="40" value="${esc(a.titulo)}"></td></tr>${fila('Botón', a.cta)}${a.link ? fila('Enlace', a.link) : ''}</table></div>
    <div class="row" style="margin-top:10px"><button class="btn sm" data-adotra="${a.id}">↻ Otra versión del texto</button>${a.editado ? `<button class="btn sm" data-adreset="${a.id}">Volver al generado</button>` : ''}<button class="btn sm" data-copy="${esc(ficha)}">Copiar ficha</button><label style="margin:0;display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" data-adsok="${a.id}" ${p.adsOk[a.id] ? 'checked' : ''} style="width:22px;height:22px;min-height:0;accent-color:var(--red)">Ya lo revisé</label></div></div>`;
  }).join('')}` : `<div class="card"><p><b>Tu plan no tiene presupuesto para anuncios.</b> Puedes estrenar 100% orgánico; si quieres anuncios, agrega un monto en Más → Ajustes del lanzamiento y aquí aparecerán armados.</p></div>`}
  <h2>Mis números</h2>
  <p class="small">Cada 2 o 3 días, revisa tus estadísticas y captúralas aquí. Te digo qué ajustar.</p>
  ${formMetricas(p)}
  ${tablaMetricas(p)}
  ${sugerenciasHTML(p)}
  <details class="card"><summary>Dónde ver tus estadísticas</summary>${C.ads.dondeVer.map(d => `<p><b>${esc(d.t)}</b><br><span class="small">${esc(d.d)}</span>${d.url ? `<br><a class="small" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.url.replace('https://', ''))}</a>` : ''}</p>`).join('')}</details>
  <details class="card"><summary>Cómo agregar presupuesto a tus campañas</summary><ol class="small">${C.ads.pasosPresupuesto.map(x => `<li style="margin:6px 0">${esc(x)}</li>`).join('')}</ol></details>
  <p class="small mute">${esc(C.ads.nota)}</p>`;
}
const CAMPOS_M = [
  ['gasto', 'Gasto en anuncios (MXN)', 'ads'], ['alcance', 'Alcance', 'ads'], ['impresiones', 'Impresiones', 'ads'], ['clics', 'Clics en el enlace', 'ads'], ['retencion', 'Retención de video (%)', 'ads'],
  ['oyentes', 'Oyentes (Spotify)', 'sp'], ['streams', 'Reproducciones (Spotify)', 'sp'], ['guardados', 'Guardados (Spotify)', 'sp'],
  ['seguidores', 'Seguidores nuevos (IG)', 'ig'], ['compartidos', 'Compartidos (IG)', 'ig']
];
function formMetricas(p) {
  const g = (grupo, tit) => `<p class="small" style="font-weight:700;margin:14px 0 0">${tit}</p><div class="grid2">${CAMPOS_M.filter(c => c[2] === grupo).map(([k, t]) => `<div><label for="m_${k}">${t}</label><input id="m_${k}" inputmode="decimal" type="number" min="0" step="any"></div>`).join('')}</div>`;
  return `<details class="card" ${p.metricas.length ? '' : 'open'}><summary>Capturar números de hoy</summary><form id="fMet">
    <label for="m_fecha">Fecha</label><input id="m_fecha" type="date" value="${isoLocal(hoy0())}">
    ${p.presupuesto > 0 ? g('ads', 'Anuncios (Ads Manager, acumulado)') : ''}${g('sp', 'Spotify for Artists (acumulado)')}${g('ig', 'Instagram (últimos días)')}
    <p class="small mute">Deja en blanco lo que no tengas.</p><button class="btn pri" style="margin-top:8px">Guardar y ver sugerencias</button></form></details>`;
}
function derivadas(m) {
  const o = { ...m };
  if (m.impresiones && m.clics != null) o.ctr = m.clics / m.impresiones * 100;
  if (m.gasto && m.clics) o.cpc = m.gasto / m.clics;
  if (m.impresiones && m.alcance) o.frecuencia = m.impresiones / m.alcance;
  if (m.guardados != null && m.oyentes) o.tasaGuardado = m.guardados / m.oyentes * 100;
  return o;
}
function tablaMetricas(p) {
  if (!p.metricas.length) return '';
  const ms = [...p.metricas].sort((a, b) => a.fecha.localeCompare(b.fecha)).map(derivadas);
  const cols = [['fecha', 'Fecha'], ['ctr', 'CTR %'], ['cpc', 'CPC'], ['frecuencia', 'Frec.'], ['oyentes', 'Oyentes'], ['guardados', 'Guard.'], ['tasaGuardado', '% guard.']];
  const f = (k, v) => v == null ? '–' : k === 'fecha' ? fechaCorta(parseDia(v)) : k === 'cpc' ? '$' + v.toFixed(2) : ['ctr', 'tasaGuardado'].includes(k) ? v.toFixed(1) : k === 'frecuencia' ? v.toFixed(2) : Math.round(v).toLocaleString('es-MX');
  return `<div class="scroll"><table><thead><tr>${cols.map(([k, t], i) => `<th class="${i ? 'n' : ''}">${t}</th>`).join('')}<th></th></tr></thead><tbody>${ms.map(m => `<tr>${cols.map(([k], i) => `<td class="${i ? 'n' : ''}">${f(k, m[k])}</td>`).join('')}<td class="n"><button class="btn sm" data-delmet="${esc(m.id)}" aria-label="Borrar registro">×</button></td></tr>`).join('')}</tbody></table></div>`;
}
function sugerencias(p) {
  if (!p.metricas.length) return [];
  const ms = [...p.metricas].sort((a, b) => a.fecha.localeCompare(b.fecha)).map(derivadas);
  const m = ms[ms.length - 1], prev = ms[ms.length - 2], u = C.ads.umbrales, s = [];
  if (m.ctr != null) {
    if (m.ctr < u.ctrBajo) s.push(['', `CTR bajo (${m.ctr.toFixed(2)}%). El anuncio no está enganchando: cambia los primeros 2 segundos del video, prueba otro fragmento (el coro) o un texto más directo. Haz el cambio en un anuncio nuevo dentro del mismo conjunto, sin borrar el actual.`]);
    else if (m.ctr >= u.ctrBueno) s.push(['ok', `Buen CTR (${m.ctr.toFixed(2)}%). Al público le interesa tu anuncio.`]);
  }
  if (m.cpc != null && m.cpc > u.cpcAlto) s.push(['', `Cada clic te cuesta ${'$' + m.cpc.toFixed(2)}, arriba de la referencia (${'$' + u.cpcAlto}). Amplía el público (más ciudades o un rango de edad más amplio) o quita intereses muy específicos.`]);
  if (m.frecuencia != null && m.frecuencia > u.frecuenciaAlta) s.push(['', `Frecuencia de ${m.frecuencia.toFixed(1)}: la misma gente ya vio tu anuncio varias veces. Rota el creativo (sube otro reel) o amplía el público.`]);
  if (m.retencion != null && m.retencion < u.retencionBaja) s.push(['', `Retención de ${m.retencion}%. La gente se va pronto: empieza el video en la parte más fuerte de la canción y pon el título en pantalla desde el primer segundo.`]);
  if (m.ctr != null && m.ctr >= u.ctrBueno && (m.cpc == null || m.cpc <= u.cpcAlto) && (m.frecuencia == null || m.frecuencia <= u.frecuenciaAlta))
    s.push(['ok', `Tu anuncio va bien. Si tu presupuesto lo permite, súbelo de 20 a 30% (por ejemplo, de ${mxn(p.presupuesto * C.ads.reparto.post / 11)} a ${mxn(p.presupuesto * C.ads.reparto.post / 11 * 1.25)} diarios) y espera 2 o 3 días antes de volver a subirlo. Revisa el cambio antes de guardarlo.`]);
  if (m.tasaGuardado != null) {
    if (m.tasaGuardado >= u.guardadosBuenos) s.push(['ok', `${m.tasaGuardado.toFixed(0)}% de tus oyentes guardó la canción: es una señal muy buena para las playlists algorítmicas. Sigue llevando gente nueva.`]);
    else s.push(['', `Solo ${m.tasaGuardado.toFixed(0)}% de tus oyentes guardó la canción. En tus textos y stories pide directamente “guárdala en tu biblioteca”; eso le dice a Spotify que la canción gusta.`]);
  }
  if (m.clics && m.oyentes != null && m.clics > m.oyentes * 3) s.push(['', 'Muchos clics pero pocos oyentes nuevos: revisa que tu link abra directo en la plataforma (smart link) y que funcione bien en el celular.']);
  if (prev && m.oyentes != null && prev.oyentes != null) {
    const dlt = m.oyentes - prev.oyentes;
    s.push([dlt > 0 ? 'ok' : '', dlt > 0 ? `Sumaste ${dlt.toLocaleString('es-MX')} oyentes desde tu último registro.` : 'Tus oyentes no crecieron desde el último registro. Publica un reel nuevo con otro fragmento y vuelve a escribir a curadores.']);
  }
  if (m.compartidos != null && m.compartidos > 0) s.push(['ok', 'Fíjate qué reel tuvo más compartidos y repite ese formato esta semana: es lo que tu público quiere ver.']);
  if (!s.length) s.push(['', 'Captura más datos (anuncios y Spotify) para darte sugerencias más precisas.']);
  return s;
}
function sugerenciasHTML(p) {
  const s = sugerencias(p); if (!s.length) return '';
  return `<h3 style="margin-top:20px">Sugerencias</h3>${s.map(([k, t]) => `<div class="sug ${k}">${esc(t)}</div>`).join('')}<p class="small mute">Son recomendaciones; tú decides y haces los cambios en Ads Manager.</p>`;
}

/* ---------- Vista: Mensajes ---------- */
function vistaMensajes(p) {
  const v = vars(p, { nombre: UI.nombreMsg || '' });
  return `<h1 style="margin-top:22px">Mensajes</h1>
  <p>Mensajes listos para que <b>tú</b> los envíes a mano, uno por uno, por WhatsApp, correo o DM.</p>
  <details class="card"><summary>Cómo no ser spam</summary><ul class="small">${C.antiSpam.map(x => `<li style="margin:4px 0">${esc(x)}</li>`).join('')}</ul></details>
  <div class="grid2"><div><label for="msgNombre">Nombre de la persona</label><input id="msgNombre" placeholder="Ej. Laura" value="${esc(UI.nombreMsg)}"></div>
  <div><label>Tono</label><div class="seg" style="margin:0"><button data-tono="cercano" class="${UI.tono === 'cercano' ? 'on' : ''}">Cercano</button><button data-tono="formal" class="${UI.tono === 'formal' ? 'on' : ''}">Formal</button></div></div></div>
  ${(esCat(p) ? (C.mensajesCatalogo || []) : C.mensajes).map(m => {
    const txt = rellenar(m[UI.tono] || m.cercano, v);
    const asunto = m.asunto ? rellenar(m.asunto, v) : '';
    return `<div class="card" id="msg-${esc(m.id)}"><div class="row" style="justify-content:space-between"><h3>${esc(m.titulo)}</h3><span class="tag line">${esc(m.canal)}</span></div>
    ${asunto ? `<p class="small"><b>Asunto:</b> ${esc(asunto)}</p>` : ''}<div class="copybox">${esc(txt)}</div>
    <div class="row"><button class="btn sm" data-copy="${esc(txt)}">Copiar</button>
    <a class="btn sm" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">WhatsApp</a>
    <a class="btn sm" href="mailto:?subject=${encodeURIComponent(asunto || p.titulo)}&body=${encodeURIComponent(txt)}">Correo</a>
    ${navigator.share ? `<button class="btn sm" data-share="${esc(txt)}">Compartir</button>` : ''}</div></div>`;
  }).join('')}`;
}

/* ---------- Vista: Más ---------- */
function vistaMas(p) {
  if (UI.sub === 'registro') return vistaRegistro(p);
  if (UI.sub === 'directorio') return vistaDirectorio();
  if (UI.sub === 'legal') return vistaLegal();
  if (UI.sub === 'ajustes') return vistaAjustes(p);
  if (UI.sub === 'smart') return vistaSmart(p);
  if (UI.sub === 'pitch') return vistaPitch(p);
  if (UI.sub === 'lanzamientos') return vistaLanzamientos();
  const it = (k, t, d) => `<button class="card" data-sub="${k}" style="display:block;width:100%;text-align:left;border:0;cursor:pointer"><h3>${t}</h3><p class="small mute" style="margin:4px 0 0">${d}</p></button>`;
  return `<h1 style="margin-top:22px">Más</h1><p class="small mute" style="margin-top:-4px">Versión ${esc(APP_VERSION)} · contenido ${esc(C.version)}</p>
  ${it('lanzamientos', `Mis lanzamientos (${S.proyectos.length})`, 'Historial de tus sencillos y botón para crear uno nuevo basado en otro.')}
  ${it('pitch', 'Pitch para playlists', 'Textos para Spotify, tu distribuidora, SubmitHub y Groover, con el largo que pide cada una.')}
  ${it('smart', 'Smart link', 'Un solo link con todas las plataformas, cuenta regresiva y pre-guardar.')}
  ${it('registro', 'Registro de obra (INDAUTOR)', 'Contesta un cuestionario y te dejo la hoja lista para imprimir y firmar.')}
  ${it('directorio', 'Directorio', 'INDAUTOR, IMPI, SACM, ANDI, SOMEXFON: teléfonos, correos y para qué sirve cada uno.')}
  ${it('legal', 'Guía legal básica', 'Derechos de autor, regalías, splits, contratos y tu nombre artístico, explicado fácil.')}
  ${it('ajustes', 'Ajustes', 'Datos del lanzamiento, otros sencillos, actualizaciones y respaldo.')}`;
}
const volver = '<button class="btn sm" data-sub="menu" style="margin-top:18px">← Más</button>';
function vistaDirectorio() {
  return `${volver}<h1 style="margin-top:12px">Directorio</h1>
  ${C.directorio.map(d => `<div class="dir"><h3>${esc(d.nombre)} <span class="mute small" style="font-weight:500">${esc(d.largo)}</span></h3><p class="small">${esc(d.para)}</p>
    <div>${d.tel.map(t => `<a class="l" href="tel:${esc(t.replace(/[^\d+]/g, '').slice(0, 10))}">📞 ${esc(t)}</a>`).join('')}</div>
    <div>${d.correo.map(c => `<a class="l" href="mailto:${esc(c)}">✉ ${esc(c)}</a>`).join('')}</div>
    <p class="small mute">${esc(d.dir)}${d.extra ? '<br>' + esc(d.extra) : ''}</p><a class="small" href="${esc(d.web)}" target="_blank" rel="noopener">${esc(d.web.replace('https://', ''))}</a></div>`).join('')}
  <p class="small mute">Datos verificados en la versión ${esc(C.version)} del contenido. Si un dato cambió, se corrige en la siguiente actualización.</p>`;
}
function vistaLegal() {
  return `${volver}<h1 style="margin-top:12px">Guía legal básica</h1><div class="sug">${esc(C.avisoLegal)}</div>
  ${C.legal.map(l => `<details class="card"><summary>${esc(l.t)}</summary><p>${esc(l.c)}</p></details>`).join('')}`;
}
function vistaAjustes(p) {
  return `${volver}<h1 style="margin-top:12px">Ajustes</h1>
  <div class="card"><h3>Este lanzamiento</h3><p class="small">${esc(p.artista)} – “${esc(p.titulo)}”, ${esc(fechaLarga(parseDia(p.fecha)))}</p>
  <div class="row"><button class="btn sm" data-act="editar">Editar datos</button><button class="btn sm" data-act="nuevo">Nuevo lanzamiento</button><button class="btn sm" data-act="borrar">Borrar este</button></div></div>
  <div class="card"><h3>Actualizaciones</h3><p class="small">Versión del contenido: <b>${esc(C.version)}</b>. ${esc(C.notas || '')}</p>
  ${(C.novedades || []).length ? `<ul class="small">${C.novedades.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
  <button class="btn sm pri" data-act="actualizar">Buscar actualización</button></div>
  <div class="card"><h3>Respaldo</h3><p class="small">Tus datos viven solo en este dispositivo. Guarda un respaldo para pasarlos a otro celular o computadora.</p>
  <div class="row"><button class="btn sm" data-act="exportar">Guardar respaldo</button><button class="btn sm" data-act="importar">Restaurar respaldo</button></div></div>
  <p class="small mute">Primer Play ${esc(APP_VERSION)} · By Ferrer Leon · Antena Studio<br>Licencia activada: ${esc(S.activado)}${S.lic ? ` · ${esc(S.lic.grupo || '')}${S.lic.vence ? ' · vigente hasta ' + esc(fechaLarga(parseDia(S.lic.vence))) + ' ' + esc(String(S.lic.vence).slice(0, 4)) : ''}` : ''}</p>`;
}



/* ---------- Pitch para playlists ---------- */
const MOODS = [['Alegre', 'upbeat'], ['Romántico', 'romantic'], ['Melancólico', 'melancholic'], ['Energético', 'energetic'], ['Relajado', 'chill'], ['Fiesta', 'party'], ['Intenso', 'intense'], ['Nostálgico', 'nostalgic'], ['Sensual', 'sensual'], ['Empoderador', 'empowering'], ['Triste', 'sad'], ['Esperanzador', 'hopeful']];
const GENERO_EN = { 'Regional mexicano': 'Regional Mexican', 'Banda / Norteño': 'banda/norteño', 'Corridos': 'corridos', 'Pop': 'pop', 'Rock': 'rock', 'Urbano / Reggaetón': 'Latin urban/reggaeton', 'Cumbia': 'cumbia', 'Balada / Romántica': 'Latin ballad', 'Indie / Alternativo': 'indie/alternative', 'Jazz / Blues': 'jazz/blues', 'Electrónica': 'electronic', 'Cristiana': 'Christian', 'Otro': 'independent' };
const OBJETIVOS = [['playlists', 'Playlists', 'playlist placements'], ['blogs', 'Reseñas en blogs y medios', 'reviews and press'], ['radio', 'Radio', 'radio play'], ['sellos', 'Contacto con sellos y pros', 'label and industry contacts'], ['feedback', 'Retroalimentación honesta', 'honest feedback']];
function pitchDe(p) { if (!p.pitch) p.pitch = { idioma: 'es', subgeneros: '', moods: [], instrumentos: '', idiomaCancion: 'Español', cultura: 'Mexicana', unico: '', momentum: '', objetivos: ['playlists', 'blogs'], curador: '', referencia: '', edit: {} }; if (!p.pitch.en) p.pitch.en = { historia: '', unico: '', instrumentos: '', subgeneros: '', momentum: '' }; if (!p.pitch.var) p.pitch.var = {}; return p.pitch; }
const lista = (arr, y = 'y') => arr.length < 2 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ` ${y} ` + arr[arr.length - 1];
function ajustar(frases, max) { const out = []; for (const f of frases.filter(Boolean)) { const prueba = [...out, f].join(' '); if (prueba.length <= max) out.push(f); } return out.join(' '); }
/* Elige frases por prioridad hasta el límite y las devuelve en orden natural de lectura */
function ajustarPrioridad(frases, max) {
  const vivas = frases.map((f, i) => ({ ...f, i })).filter(f => f.t);
  const elegidas = new Set(); let largo = -1;
  [...vivas].sort((a, b) => a.pr - b.pr).forEach(f => { if (largo + 1 + f.t.length <= max) { elegidas.add(f.i); largo += 1 + f.t.length; } });
  return vivas.filter(f => elegidas.has(f.i)).map(f => f.t).join(' ');
}
function planTexto(p, en) {
  const partes = en ? ['short-form video content (Reels/TikTok) during 20 days', p.presupuesto > 0 ? 'a paid Meta campaign' : '', 'a smart link with pre-save', `local press and radio outreach in ${p.ciudad || 'Mexico'}`] : ['contenido en Reels y TikTok durante 20 días', p.presupuesto > 0 ? 'campaña pagada en Meta' : '', 'smart link con pre-guardado', `prensa y radio en ${p.ciudad || 'su ciudad'}`];
  return lista(partes.filter(Boolean), en ? 'and' : 'y');
}
function generarPitches(p) {
  const pi = pitchDe(p), en = pi.idioma === 'en';
  const sim = (p.similares || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 2);
  const moods = pi.moods.map(m => en ? (MOODS.find(x => x[0] === m) || [, m])[1] : m.toLowerCase());
  const gen = en ? GENERO_EN[p.genero] || p.genero : p.genero.toLowerCase();
  const fuente = en ? pi.en : { historia: p.historia || '', unico: pi.unico, instrumentos: pi.instrumentos, subgeneros: pi.subgeneros, momentum: pi.momentum };
  const punto = t => { t = (t || '').trim(); return t && !/[.!?]$/.test(t) ? t + '.' : t; };
  const sub = (fuente.subgeneros || '').trim();
  const hist = (fuente.historia || '').trim(); const histCorta = hist ? (hist.match(/^[^.!?]+[.!?]?/) || [hist])[0].trim() : '';
  const T = `“${p.titulo}”`, A = p.artista;
  const V = (k, arr) => arr[((pi.var[k] ?? 0) + semilla(p, 'pitch' + k)) % arr.length];
  const gm = sub || gen, md = moods.length ? lista(moods, en ? 'and' : 'y') : '';
  const simEs = lista(sim), simEn = lista(sim, 'and');
  const hooks = k => en ? [
      `${T} by ${A} is ${md ? md + ' ' : ''}${gm}${sim.length ? ` for fans of ${simEn}` : ''}.`,
      `${A} presents ${T}, a ${md ? md + ' ' : ''}${gm} track${sim.length ? ` in the vein of ${simEn}` : ''}.`,
      `${sim.length ? `For fans of ${simEn}: ` : ''}${T} is the new ${md ? md + ' ' : ''}${gm} single from ${A}.`,
      `${T} is ${A}'s new single: ${md ? md + ' ' : ''}${gm}${sim.length ? ` with echoes of ${simEn}` : ''}.`]
    : [`${T} de ${A} es ${gm}${md ? ' ' + md : ''}${sim.length ? `, para quienes escuchan a ${simEs}` : ''}.`,
      `${A} presenta ${T}, ${gm}${md ? ' ' + md : ''}${sim.length ? ` en la línea de ${simEs}` : ''}.`,
      `${sim.length ? `Para fans de ${simEs}: ` : ''}${T}, lo nuevo de ${A}, es ${gm}${md ? ' ' + md : ''}.`,
      `${T} es la nueva canción de ${A}: ${gm}${md ? ' ' + md : ''}${sim.length ? `, con ecos de ${simEs}` : ''}.`];
  const hookDe = k => V(k + 'h', hooks(k));
  const hook = hookDe('spotify');
  const inst = (fuente.instrumentos || '').trim(), E = p.estudio || (en ? 'an independent studio' : 'un estudio independiente');
  const sonidoDe = k => V(k + 's', en ? [`Produced at ${E}${inst ? ', featuring ' + inst : ''}.`, `Recorded at ${E}${inst ? ', built around ' + inst : ''}.`, `Production by ${E}${inst ? ', with ' + inst + ' up front' : ''}.`]
    : [`Grabada y producida en ${E}${inst ? ', con ' + inst : ''}.`, `Producción de ${E}${inst ? '; destacan ' + inst : ''}.`, `Se grabó en ${E}${inst ? ', con ' + inst + ' al frente' : ''}.`]);
  const sonido = sonidoDe('spotify');
  const unico = punto(fuente.unico), mom = punto(fuente.momentum);
  const planDeK = k => V(k + 'p', en ? [`Release plan: ${planTexto(p, true)}.`, `Backed by ${planTexto(p, true)}.`, `The rollout includes ${planTexto(p, true)}.`]
    : [`Plan de lanzamiento: ${planTexto(p, false)}.`, `La acompañamos con ${planTexto(p, false)}.`, `El lanzamiento incluye ${planTexto(p, false)}.`]);
  const plan = planDeK('spotify');
  const restoHist = hist.slice(histCorta.length).trim();
  const spotify = ajustarPrioridad([{ t: hook, pr: 1 }, { t: histCorta, pr: 4 }, { t: restoHist, pr: 7 }, { t: unico, pr: 3 }, { t: sonido, pr: 5 }, { t: mom, pr: 6 }, { t: plan, pr: 2 }], 500);
  const dsp = ajustarPrioridad([{ t: hookDe('dsp'), pr: 1 }, { t: histCorta, pr: 4 }, { t: restoHist, pr: 7 }, { t: unico, pr: 3 }, { t: sonidoDe('dsp'), pr: 5 }, { t: mom, pr: 6 }, { t: planDeK('dsp'), pr: 2 }], 500);
  const asunto = V('shAsunto', [`${p.titulo} – ${en ? GENERO_EN[p.genero] || p.genero : p.genero}`, `${A} – ${p.titulo}`, `${p.titulo} (${moods[0] || gm})`, en ? `New single: ${p.titulo}` : `Nuevo sencillo: ${p.titulo}`]).slice(0, 35);
  const cierreSH = V('submithubc', en ? ['Would love to know if it fits your playlist. Thanks for listening!', 'Hope it fits your playlist. Thanks for your time!', 'Curious to hear what you think. Thanks for listening!'] : ['Me encantaría saber si encaja en tu playlist. ¡Gracias por escuchar!', 'Ojalá encaje en tu playlist; gracias por tu tiempo.', '¿Te late para tu playlist? ¡Gracias por escucharla!']);
  const palabras = t => t.trim().split(/\s+/).length;
  let shFr = [hookDe('submithub'), histCorta, unico, en ? `Produced at ${E}.` : `Producida en ${E}.`, cierreSH];
  while (palabras(shFr.filter(Boolean).join(' ')) > 90 && shFr.filter(Boolean).length > 2) { const i = [3, 2, 1].find(i => shFr[i]); shFr[i] = ''; }
  const submithub = shFr.filter(Boolean).join(' ');
  const obj = OBJETIVOS.filter(o => pi.objetivos.includes(o[0])).map(o => en ? o[2] : o[1].toLowerCase());
  const MESES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fd = parseDia(p.fecha); const fecha = en ? `${MESES_EN[fd.getMonth()]} ${fd.getDate()}` : fechaLarga(fd);
  const groover = [hookDe('groover'), hist, unico, sonidoDe('groover'), mom,
    en ? `${fd <= hoy0() ? 'Released' : 'Release date'}: ${fecha}. What I'm looking for: ${lista(obj, 'and') || 'playlist placements'}.` : `${fd <= hoy0() ? 'Salió el' : 'Sale el'} ${fecha}. Qué busco con esta campaña: ${lista(obj) || 'playlists'}.`,
    V('grooverc', en ? ['Thanks for your time and your feedback!', 'Looking forward to your feedback. Thanks!', 'Thank you for listening — any feedback helps!'] : ['¡Gracias por tu tiempo y tu retroalimentación!', 'Me encantará leer tu opinión. ¡Gracias!', 'Gracias por escuchar; cualquier comentario me ayuda mucho.'])].filter(Boolean).join(' ');
  const cur = pi.curador.trim() || (en ? '[curator name]' : '[nombre del curador]');
  const ref = pi.referencia.trim();
  const personal = V('grooverPers', en ? [
      `Hi ${cur}! ${ref ? `I saw you shared ${ref} and I think ${T} could sit well next to it.` : `I think ${T} could fit what you share.`} It's a ${md ? md + ' ' : ''}${gm} track${sim.length ? ` for fans of ${simEn}` : ''}. Hope you enjoy it!`,
      `Hey ${cur}, ${ref ? `loved finding ${ref} on your page.` : 'I really like what you curate.'} ${T} is ${md ? md + ' ' : ''}${gm} and I think it matches your vibe. Thanks for giving it a listen!`,
      `Hello ${cur}! ${ref ? `Since you supported ${ref}, ` : ''}I'd love for you to hear ${T}, my new ${gm} single. Any feedback is welcome!`]
    : [`¡Hola, ${cur}! ${ref ? `Vi que compartiste a ${ref} y creo que ${T} podría acompañarlo bien.` : `Creo que ${T} encaja con lo que compartes.`} Es ${gm}${md ? ' ' + md : ''}${sim.length ? `, para quienes escuchan a ${simEs}` : ''}. ¡Ojalá te guste!`,
      `Hola, ${cur}. ${ref ? `Me encantó encontrar a ${ref} en tu página.` : 'Me gusta mucho lo que compartes.'} ${T} es ${gm}${md ? ' ' + md : ''} y creo que va con tu estilo. ¡Gracias por escucharla!`,
      `¡Qué tal, ${cur}! ${ref ? `Como apoyaste a ${ref}, ` : ''}me encantaría que escucharas ${T}, mi nuevo sencillo de ${gm}. ¡Cualquier comentario es bienvenido!`]);
  return {
    spotify: { titulo: 'Spotify for Artists', sub: 'Descripción para editores', max: 500, unidad: 'car', texto: spotify },
    dsp: { titulo: 'Apple Music, Amazon, Deezer y otras', sub: 'Formulario de pitch de tu distribuidora (sin mencionar plataformas)', max: 500, unidad: 'car', texto: dsp },
    shAsunto: { titulo: 'SubmitHub', sub: 'Asunto', max: 35, unidad: 'car', texto: asunto },
    submithub: { titulo: 'SubmitHub', sub: 'Pitch breve', max: 90, unidad: 'pal', texto: submithub },
    groover: { titulo: 'Groover', sub: 'Pitch del proyecto', max: 0, unidad: 'car', texto: groover },
    grooverPers: { titulo: 'Groover', sub: 'Mensaje personalizado para un curador', max: 0, unidad: 'car', texto: personal }
  };
}
function vistaPitch(p) {
  const pi = pitchDe(p); const g = generarPitches(p);
  const dif = Math.round((parseDia(p.fecha) - hoy0()) / 864e5);
  const chips = (arr, sel, attr, max) => `<div class="row" style="gap:6px">${arr.map(([v, t]) => `<button class="btn sm ${sel.includes(v) ? 'dark' : ''}" data-${attr}="${esc(v)}" aria-pressed="${sel.includes(v)}">${esc(t || v)}</button>`).join('')}</div>${max ? `<p class="small mute">Elige hasta ${max}.</p>` : ''}`;
  const cuenta = (k, x, t) => { const n = x.unidad === 'pal' ? t.trim().split(/\s+/).filter(Boolean).length : t.length; return `<span class="tag ${x.max && n > x.max ? 'red' : 'line'}" id="cnt_${k}">${n}${x.max ? ' / ' + x.max : ''} ${x.unidad === 'pal' ? 'palabras' : 'caracteres'}</span>`; };
  const salida = k => { const x = g[k]; const t = pi.edit[k] ?? x.texto; return `<div style="margin-top:14px"><div class="row" style="justify-content:space-between"><b class="small">${esc(x.sub)}</b>${cuenta(k, x, t)}</div>
    <textarea data-pitchedit="${k}" data-max="${x.max}" data-unidad="${x.unidad}" style="min-height:${x.max === 35 ? 46 : 140}px;margin-top:6px">${esc(t)}</textarea>
    <div class="row" style="margin-top:6px"><button class="btn sm pri" data-copyfrom="${k}">Copiar</button><button class="btn sm" data-pitchotra="${k}">↻ Otra versión</button>${pi.edit[k] != null ? `<button class="btn sm" data-pitchreset="${k}">Volver al texto generado</button>` : ''}</div></div>`; };
  return `${volver}<h1 style="margin-top:12px">Pitch para playlists</h1>
  <p>Contesta lo que puedas y te armo los textos para Spotify, tu distribuidora, SubmitHub y Groover, cada uno con el largo que pide cada plataforma. Puedes editarlos antes de copiar.</p>
  ${dif >= 7 ? `<div class="sug ok">Tienes ${dif} días: manda el pitch de Spotify ya. Si lo envías al menos 7 días antes del estreno, la canción llega al Release Radar de tus seguidores.</div>` : dif > 0 ? `<div class="sug">Faltan ${dif} días: ya no alcanza la ventana de 7 días para el Release Radar, pero el pitch a curadores independientes sigue sirviendo.</div>` : '<div class="sug">La canción ya salió: Spotify solo acepta pitch de música inédita, pero SubmitHub, Groover y los curadores independientes siguen abiertos.</div>'}
  <div class="seg"><button data-pidioma="es" class="${pi.idioma === 'es' ? 'on' : ''}">Textos en español</button><button data-pidioma="en" class="${pi.idioma === 'en' ? 'on' : ''}">In English</button></div>
  <p class="small mute" style="margin-top:-6px">Para editores y curadores fuera de Latinoamérica conviene inglés.</p>
  <p class="small">¿No te convence? Toca “Otra versión” en cualquier texto, edítalo directo o <button class="btn sm" data-act="pitchTodo">↻ cambia todos</button></p>
  <details class="card" open><summary>Sobre tu canción</summary>
    <label>Mood</label>${chips(MOODS.map(m => [m[0], m[0]]), pi.moods, 'pmood', 2)}
    <div class="grid2">
      <div><label for="pi_subgeneros">Subgéneros <span class="h">(hasta 3)</span></label><input id="pi_subgeneros" data-pi="subgeneros" placeholder="pop alternativo, folk" value="${esc(pi.subgeneros)}"></div>
      <div><label for="pi_instrumentos">Instrumentos que destacan</label><input id="pi_instrumentos" data-pi="instrumentos" placeholder="guitarra acústica, cuerdas, armónica" value="${esc(pi.instrumentos)}"></div>
      <div><label for="pi_idiomaCancion">Idioma de la letra</label><input id="pi_idiomaCancion" data-pi="idiomaCancion" value="${esc(pi.idiomaCancion)}"></div>
      <div><label for="pi_cultura">Cultura o región</label><input id="pi_cultura" data-pi="cultura" value="${esc(pi.cultura)}"></div>
    </div>
    <label for="pi_unico">¿Qué la hace distinta? <span class="h">(un dato concreto)</span></label><input id="pi_unico" data-pi="unico" placeholder="Se grabó en una sola toma en vivo con el cuarteto de cuerdas" value="${esc(pi.unico)}">
    <label for="pi_momentum">Logros o movimiento reciente <span class="h">(opcional)</span></label><input id="pi_momentum" data-pi="momentum" placeholder="Su sencillo anterior superó 50 mil streams; abrirá para X en marzo" value="${esc(pi.momentum)}">
    <p class="small mute">También uso tu historia, artistas parecidos, género y estudio del cuestionario del lanzamiento.</p>
  </details>
  ${pi.idioma === 'en' ? `<details class="card" open><summary>Tus datos en inglés</summary><p class="small mute">Escríbelos en inglés (puedes pedir ayuda a alguien o a un traductor). Lo que dejes vacío no se incluye, para que el texto no quede mitad en español.</p>
    <label for="pe_historia">Story of the song</label><textarea id="pe_historia" data-pien="historia" placeholder="I wrote it one early morning after a goodbye…">${esc(pi.en.historia)}</textarea>
    <div class="grid2"><div><label for="pe_subgeneros">Subgenres</label><input id="pe_subgeneros" data-pien="subgeneros" placeholder="alternative pop, folk" value="${esc(pi.en.subgeneros)}"></div>
    <div><label for="pe_instrumentos">Featured instruments</label><input id="pe_instrumentos" data-pien="instrumentos" placeholder="acoustic guitar, strings, harmonica" value="${esc(pi.en.instrumentos)}"></div></div>
    <label for="pe_unico">What makes it different</label><input id="pe_unico" data-pien="unico" placeholder="Recorded live in one take with a string quartet" value="${esc(pi.en.unico)}">
    <label for="pe_momentum">Recent achievements</label><input id="pe_momentum" data-pien="momentum" placeholder="Previous single passed 50K streams" value="${esc(pi.en.momentum)}"></details>` : ''}
  <div class="card"><h3>Spotify for Artists</h3>
    <p class="small">En el formulario selecciona: <b>género</b> ${esc(p.genero)}${pi.subgeneros ? `, <b>subgéneros</b> ${esc(pi.subgeneros)}` : ''}${pi.moods.length ? `, <b>moods</b> ${esc(pi.moods.join(', '))}` : ''}${pi.instrumentos ? `, <b>instrumentos</b> ${esc(pi.instrumentos)}` : ''}, <b>idioma</b> ${esc(pi.idiomaCancion)}, <b>cultura</b> ${esc(pi.cultura)}. Después pega la descripción:</p>
    ${salida('spotify')}<p class="small" style="margin-top:8px"><a href="https://artists.spotify.com" target="_blank" rel="noopener">Abrir Spotify for Artists</a> → Música → Próximos lanzamientos → Enviar pitch.</p></div>
  <div class="card"><h3>Otras plataformas</h3><p class="small mute">Muchas distribuidoras tienen un formulario de pitch para Apple Music, Amazon y Deezer. Este texto no menciona plataformas, para que sirva en cualquiera.</p>${salida('dsp')}</div>
  <div class="card"><h3>SubmitHub</h3><p class="small mute">Breve y directo: los curadores escuchan muchas canciones al día.</p>${salida('shAsunto')}${salida('submithub')}
    <p class="small" style="margin-top:8px"><a href="https://www.submithub.com" target="_blank" rel="noopener">Abrir SubmitHub</a></p></div>
  <div class="card"><h3>Groover</h3>
    <label>¿Qué buscas con la campaña?</label>${chips(OBJETIVOS.map(o => [o[0], o[1]]), pi.objetivos, 'pobj')}
    ${salida('groover')}
    <div class="grid2"><div><label for="pi_curador">Nombre del curador</label><input id="pi_curador" data-pi="curador" value="${esc(pi.curador)}"></div><div><label for="pi_referencia">Algo que compartió y se parece a ti</label><input id="pi_referencia" data-pi="referencia" placeholder="Artista o canción de su playlist" value="${esc(pi.referencia)}"></div></div>
    ${salida('grooverPers')}
    <p class="small mute">Personaliza al menos con tus curadores más importantes: se nota cuando escuchaste su playlist.</p>
    <p class="small"><a href="https://groover.co" target="_blank" rel="noopener">Abrir Groover</a></p></div>
  <p class="small mute">Para escribir directo a curadores por correo o DM, usa la plantilla “Curadores” en Mensajes.</p>`;
}

/* ---------- Smart link ---------- */
const PLATAFORMAS = [
  ['ps', 'Pre-guardar (link de tu distribuidora)', null, 'Link de pre-save o pre-add que te dio tu distribuidora'],
  ['sp', 'Spotify', q => `https://open.spotify.com/search/${q}`, 'open.spotify.com/track/…'],
  ['am', 'Apple Music', q => `https://music.apple.com/mx/search?term=${q}`, 'music.apple.com/…'],
  ['ytm', 'YouTube Music', q => `https://music.youtube.com/search?q=${q}`, 'music.youtube.com/…'],
  ['yt', 'YouTube (video)', q => `https://www.youtube.com/results?search_query=${q}`, 'youtu.be/… o youtube.com/watch?v=…'],
  ['az', 'Amazon Music', q => `https://music.amazon.com.mx/search/${q}`, 'music.amazon.com.mx/…'],
  ['dz', 'Deezer', q => `https://www.deezer.com/search/${q}`, 'deezer.com/track/…'],
  ['td', 'Tidal', q => `https://listen.tidal.com/search?q=${q}`, 'tidal.com/…'],
  ['sc', 'SoundCloud', q => `https://soundcloud.com/search?q=${q}`, 'soundcloud.com/…'],
  ['tk', 'TikTok', null, 'tiktok.com/@tuusuario'],
  ['ig', 'Instagram', null, 'instagram.com/tuusuario'],
  ['fb', 'Facebook', null, 'facebook.com/tupagina']
];
function detectarPlataforma(u) {
  const h = (() => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  if (!h) return null;
  if (h.endsWith('spotify.com') || h === 'spotify.link') return 'sp';
  if (h === 'music.apple.com' || h === 'itunes.apple.com') return 'am';
  if (h === 'music.youtube.com') return 'ytm';
  if (h.endsWith('youtube.com') || h === 'youtu.be') return 'yt';
  if (h.includes('amazon.')) return 'az';
  if (h.endsWith('deezer.com') || h === 'deezer.page.link') return 'dz';
  if (h.endsWith('tidal.com')) return 'td';
  if (h.endsWith('soundcloud.com')) return 'sc';
  if (h.endsWith('tiktok.com')) return 'tk';
  if (h.endsWith('instagram.com')) return 'ig';
  if (h.endsWith('facebook.com') || h === 'fb.com') return 'fb';
  if (/distrokid|ffm\.to|hypeddit|show\.co|lnk\.to|feature\.fm|toneden|presave|onerpm|smarturl|bfan\.link|linktr\.ee/.test(h)) return 'ps';
  return null;
}
function smartDe(p) { if (!p.smart) p.smart = { color: p.dis?.portada?.pal?.A || '#e4002b', msg: '', credito: true, links: {}, url: '' }; return p.smart; }
async function codificar(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  const b64 = u8 => { let s = ''; u8.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  if (window.CompressionStream) {
    try { const z = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); return 'z.' + b64(z); } catch {}
  }
  return 'j.' + b64(bytes);
}
async function generarSmart(p) {
  const sm = smartDe(p);
  const l = PLATAFORMAS.map(([k]) => [k, (sm.links[k] || '').trim()]).filter(([, u]) => /^https?:\/\//i.test(u));
  if (!l.length) return toast('Agrega al menos un link');
  const obj = { a: p.artista, t: p.titulo, f: p.fecha, c: sm.color, l };
  if (sm.msg.trim()) obj.m = sm.msg.trim().slice(0, 160);
  if (sm.credito && p.estudio) obj.e = p.estudio;
  const base = CONFIG.smartBase || new URL('l.html', location.href.split('#')[0]).href;
  sm.url = base + '#' + await codificar(obj); guardar(); render();
  setTimeout(() => $('#smartRes')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
}
function vistaSmart(p) {
  const sm = smartDe(p); const q = encodeURIComponent(`${p.artista} ${p.titulo}`);
  const dif = Math.round((parseDia(p.fecha) - hoy0()) / 864e5);
  const local = /claude|localhost|127\.0\.0\.1|usercontent/.test(location.hostname) && !CONFIG.smartBase;
  return `${volver}<h1 style="margin-top:12px">Smart link</h1>
  <p>Un solo link para tu bio y tus mensajes. ${dif > 0 ? `Hasta el estreno muestra la cuenta regresiva, el botón de pre-guardar y “Recordármelo en mi calendario”; desde el ${esc(fechaLarga(parseDia(p.fecha)))} cambia solo a “Escuchar”` : 'Muestra el reproductor y los botones para escuchar en cada plataforma'}.</p>
  <div class="card"><label for="smPega">Pega aquí cualquier link de tu canción</label>
    <input id="smPega" type="url" inputmode="url" placeholder="https://open.spotify.com/track/…">
    <p class="small mute" style="margin-bottom:0">Reconozco la plataforma y lo pongo en su lugar.</p></div>
  <div class="card">${PLATAFORMAS.map(([k, n, busca, ph]) => `<div style="margin-bottom:6px"><label for="sm_${k}">${esc(n)}</label>
    <div class="row" style="flex-wrap:nowrap"><input id="sm_${k}" data-smart="${k}" type="url" inputmode="url" placeholder="${esc(ph)}" value="${esc(sm.links[k] || '')}">
    ${busca && dif <= 0 ? `<a class="btn sm" href="${esc(busca(q))}" target="_blank" rel="noopener" title="Buscar tu canción en ${esc(n)}">Buscar</a>` : ''}</div></div>`).join('')}
    ${dif <= 0 ? '<p class="small mute">“Buscar” abre tu canción en cada plataforma: copia su link (Compartir → Copiar enlace) y pégalo aquí.</p>' : '<p class="small mute">Antes del estreno basta con el link de pre-guardar de tu distribuidora y tus redes. El día del estreno vuelve aquí para agregar los links de cada plataforma.</p>'}
  </div>
  <div class="grid2"><div><label for="smColor">Color de tu página</label><input id="smColor" type="color" value="${esc(sm.color)}" style="padding:4px"></div>
  <div><label for="smMsg">Mensaje corto <span class="h">(opcional)</span></label><input id="smMsg" maxlength="160" placeholder="Gracias por escuchar 🙏" value="${esc(sm.msg)}"></div></div>
  <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="smCred" ${sm.credito ? 'checked' : ''} style="width:22px;height:22px;min-height:0;accent-color:var(--red)">Mostrar “Producida en ${esc(p.estudio || 'tu estudio')}”</label>
  <div class="row" style="margin:18px 0"><button class="btn pri" data-act="smGen">${sm.url ? 'Actualizar smart link' : 'Crear smart link'}</button></div>
  ${sm.url ? `<div class="card" id="smartRes"><h3>Tu smart link</h3><div class="copybox" style="word-break:break-all;max-height:7.5em;overflow:auto">${esc(sm.url)}</div>
    <div class="row"><button class="btn sm pri" data-copy="${esc(sm.url)}">Copiar</button><a class="btn sm" href="${esc(sm.url)}" target="_blank" rel="noopener">Ver página</a>
    ${p.link === sm.url ? '<span class="tag">Ya se usa en tus textos</span>' : '<button class="btn sm" data-act="smUsar">Usar en mis textos y mensajes</button>'}
    ${navigator.share ? `<button class="btn sm" data-share="${esc(sm.url)}">Compartir</button>` : ''}</div>
    <p class="small mute">Si cambias un link, vuelve a tocar “Actualizar” y reemplaza el link en tu bio.</p>
    ${local ? '<p class="small" style="color:var(--red)">Estás probando la app en tu computadora o en la vista previa: este link funcionará para tus fans cuando la app esté publicada en el dominio del estudio.</p>' : ''}</div>` : ''}`;
}

/* ---------- Registro de obra (formato oficial RPDA-01) ---------- */
const personaVacia = () => ({ nombre: '', ap1: '', ap2: '', seudonimo: '', nacionalidad: '', nacimiento: '', lugarNac: '', sexo: '', curp: '', rfc: '', calle: '', numExt: '', numInt: '', colonia: '', cp: '', municipio: '', estado: '', pais: 'México', tel: '', movil: '', correo: '', part: 'Letra y música', pct: 100 });
const autorVacio = personaVacia;
const DERIVADAS = { 'Ampliación': 8, 'Arreglo': 6, 'Adaptación': 4, 'Compilación': 2, 'Colección': 1, 'Traducción': 9, 'Compendio': 7, 'Paráfrasis': 5, 'Transformación': 3 };
const ENTIDADES = { AS: 'Aguascalientes', BC: 'Baja California', BS: 'Baja California Sur', CC: 'Campeche', CL: 'Coahuila', CM: 'Colima', CS: 'Chiapas', CH: 'Chihuahua', DF: 'Ciudad de México', DG: 'Durango', GT: 'Guanajuato', GR: 'Guerrero', HG: 'Hidalgo', JC: 'Jalisco', MC: 'Estado de México', MN: 'Michoacán', MS: 'Morelos', NT: 'Nayarit', NL: 'Nuevo León', OC: 'Oaxaca', PL: 'Puebla', QT: 'Querétaro', QR: 'Quintana Roo', SP: 'San Luis Potosí', SL: 'Sinaloa', SR: 'Sonora', TC: 'Tabasco', TS: 'Tamaulipas', TL: 'Tlaxcala', VZ: 'Veracruz', YN: 'Yucatán', ZS: 'Zacatecas', NE: 'Nacido en el extranjero' };
const CURP_RE = /^[A-Z][AEIOUX][A-Z]{2}\d{6}[HMX][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$/;
function leerCurp(c) {
  c = String(c || '').toUpperCase().trim(); if (!CURP_RE.test(c)) return null;
  const yy = +c.slice(4, 6), siglo = /\d/.test(c[16]) ? 1900 : 2000;
  const ent = c.slice(11, 13);
  return { nacimiento: `${siglo + yy}-${c.slice(6, 8)}-${c.slice(8, 10)}`, sexo: c[10] === 'H' ? 'Hombre' : c[10] === 'M' ? 'Mujer' : '', lugarNac: ENTIDADES[ent] || '', nacionalidad: ent === 'NE' ? '' : 'Mexicana', rfc10: c.slice(0, 10) };
}

/* Diagnóstico: preguntas que deciden qué formatos y secciones necesita el artista */
const DIAG = [
  { id: 'nAutores', q: '¿Cuántas personas escribieron la letra o la música de esta canción?', ayuda: 'Cuenta solo a quienes aportaron letra, melodía o música. Quien solo la cantó, la tocó o la produjo no es autor de la obra: tiene otros derechos que se cobran por ANDI o SOMEXFON.', ops: [['1', 'Solo una persona'], ['2', 'Dos'], ['3', 'Tres'], ['4', 'Cuatro o más']] },
  { id: 'letra', q: '¿La canción tiene letra?', ops: [['si', 'Sí, tiene letra'], ['no', 'No, es instrumental']] },
  { id: 'origen', q: '¿Es una canción nueva o está basada en otra que ya existe?', ayuda: 'Si es un arreglo, una versión con otra letra o una traducción de una canción existente, es una obra derivada. Para registrarla necesitas el permiso del autor original, salvo que la obra sea de dominio público.', ops: [['prim', 'Es nueva, 100% nuestra'], ['Arreglo', 'Es un arreglo de otra canción'], ['Adaptación', 'Es una adaptación o versión'], ['Traducción', 'Es una traducción'], ['Transformación', 'Otro tipo de cambio']] },
  { id: 'nPrim', si: d => d.origen && d.origen !== 'prim', q: '¿En cuántas canciones existentes se basa?', ops: [['1', 'En una'], ['mas', 'En varias (popurrí, mezcla)']] },
  { id: 'publicada', q: '¿La canción ya se dio a conocer?', ayuda: 'Cuenta como “dada a conocer” si ya salió en plataformas, la subiste a redes, sonó en radio o la tocaste en público.', ops: [['no', 'Todavía no'], ['si', 'Sí, ya se conoce']] },
  { id: 'titular', q: '¿Firmaron algún contrato cediendo los derechos de la canción a una editora, disquera u otra persona?', ayuda: 'Si no han firmado nada, los derechos patrimoniales son de ustedes, los autores. Es lo más común en artistas independientes.', ops: [['no', 'No, los derechos son nuestros'], ['si', 'Sí, firmamos una cesión o contrato de edición'], ['nose', 'No estoy seguro']] },
  { id: 'quien', q: '¿Quién va a hacer el trámite?', ops: [['yo', 'Yo, uno de los autores'], ['rep', 'Otra persona en nuestro nombre'], ['empresa', 'La empresa titular de los derechos']] },
  { id: 'seud', q: '¿Quieres registrar con seudónimo para que tu identidad quede oculta?', ayuda: 'Casi nadie lo necesita. Tu nombre artístico no tiene que ir aquí: se protege aparte con una reserva de derechos en INDAUTOR o con una marca en IMPI. Si registras con seudónimo, debes entregar un sobre cerrado con tus datos reales.', ops: [['no', 'No, con mi nombre real (recomendado)'], ['si', 'Sí, con seudónimo']] }
];
function preguntasDiag(d) { return DIAG.filter(x => !x.si || x.si(d)); }
function aplicarDiag(p) {
  const r = regDe(p), d = r.diag.resp;
  const n = +d.nAutores || 1;
  while (r.autores.length < n) r.autores.push(personaVacia());
  if (r.autores.length > n && d.nAutores !== '4') r.autores.length = n;
  if (n === 1) { r.autores[0].pct = 100; }
  r.tipo = d.letra === 'no' ? 'Musical sin letra' : 'Musical con letra';
  if (d.origen === 'prim') { r.origen = 'Primigenia'; r.primExtra = []; } else { r.origen = 'Derivada'; r.tipoDerivada = d.origen; if (d.nPrim === 'mas' && !r.primExtra.length) r.primExtra.push({ titulo: '', autor: '' }); if (d.nPrim !== 'mas') r.primExtra = []; }
  r.estado = d.publicada === 'si' ? 'Publicada' : 'Inédita';
  r.titular = d.titular === 'si' ? 'otro' : 'autores';
  r.rep.activo = d.quien === 'rep' || d.quien === 'empresa';
  if (d.quien === 'empresa' && !r.rep.aQuien) r.rep.aQuien = 'A la empresa titular de los derechos';
  r.usaSeud = d.seud === 'si'; if (!r.usaSeud) r.autores.forEach(a => a.seudonimo = '');
  r.diag.listo = true;
}
function formatosDelCaso(r) {
  const d = r.diag.resp, f = [{ c: 'RPDA-01', t: 'Solicitud de registro de obra', nota: 'La llena la app por ti.' }];
  const n = r.diag.listo ? r.autores.length : (+d.nAutores || r.autores.length);
  const derivada = r.diag.listo ? r.origen === 'Derivada' : (d.origen && d.origen !== 'prim');
  if (n > 1) f.push({ c: 'RPDA-01-A1', t: 'Hoja adjunta de coautores', nota: `Una hoja por cada coautor${d.nAutores === '4' ? ' (agrega a todos los que sean)' : ` (autores 2 a ${n})`}. La app las llena y las agrega al final del mismo PDF.` });
  if (derivada && (r.primExtra.length || d.nPrim === 'mas')) f.push({ c: 'RPDA-01-A2', t: 'Hoja adjunta de obras', nota: 'La primera obra original va en el RPDA-01; las demás en esta hoja (5 por hoja). La app la llena y la agrega al mismo PDF.' });
  return f;
}

function regDe(p) {
  if (!p.registro) {
    const base = (S.personas || [])[0];
    p.registro = { titulo: p.titulo, tipo: 'Musical con letra', estado: 'Inédita', publicacion: '', origen: 'Primigenia', tipoDerivada: 'Arreglo', primTitulo: '', primAutor: '', descripcion: '', soporte: 'CD o USB con el audio y la letra impresa', titular: 'autores', fechaEntrega: '',
      autores: [base ? Object.assign(personaVacia(), copiaPersona(base), { pct: 100 }) : Object.assign(personaVacia(), { nombre: '' })],
      diag: { paso: 0, resp: {}, listo: false } };
  }
  const r = p.registro;
  if (!r.diag) r.diag = { paso: 0, resp: {}, listo: !!(r.autores[0] && r.autores[0].ap1) };
  if (!r.titularDatos) r.titularDatos = Object.assign(personaVacia(), { part: 'Titular de derechos patrimoniales' });
  if (!r.rep || typeof r.rep !== 'object') r.rep = { activo: false, nombre: '', ap1: '', ap2: '', curp: '', rfc: '', tel: '', movil: '', correo: '', aQuien: '', calle: '', numExt: '', numInt: '', colonia: '', cp: '', municipio: '', estado: '', pais: 'México' };
  if (!r.gestor) r.gestor = { nombre: '', ap1: '', ap2: '', curp: '', rfc: '' };
  if (!r.primExtra) r.primExtra = [];
  if (r.origen && r.origen.startsWith('Derivada')) r.origen = 'Derivada';
  if (!('guia' in UI)) UI.guia = true;
  return r;
}
const objReg = (r, ruta) => ruta.split('.').reduce((o, k) => o?.[k], r);

/* Autores guardados para futuras canciones */
const CAMPOS_PERSONA = ['nombre', 'ap1', 'ap2', 'nacionalidad', 'nacimiento', 'lugarNac', 'sexo', 'curp', 'rfc', 'calle', 'numExt', 'numInt', 'colonia', 'cp', 'municipio', 'estado', 'pais', 'tel', 'movil', 'correo', 'part'];
const copiaPersona = o => Object.fromEntries(CAMPOS_PERSONA.map(k => [k, o[k] || '']));
function guardarPersona(o) {
  if (!o.nombre || !o.ap1) return false;
  S.personas = S.personas || [];
  const clave = x => (x.curp || '').toUpperCase() || [x.nombre, x.ap1, x.ap2].join('|').toLowerCase();
  const i = S.personas.findIndex(x => clave(x) === clave(o));
  const datos = Object.assign({ id: i >= 0 ? S.personas[i].id : uid(), usado: Date.now() }, copiaPersona(o));
  if (i >= 0) S.personas[i] = datos; else S.personas.push(datos);
  S.personas.sort((a, b) => b.usado - a.usado); guardar(); return true;
}

/* Guía campo por campo */
function rolDe(ruta) { return ruta.startsWith('autores') ? 'autor' : ruta === 'titularDatos' ? 'titular' : ruta === 'rep' ? 'rep' : ruta === 'gestor' ? 'gestor' : 'obra'; }

const PAG = { autor: 'Página 1 · Datos del autor', titular: 'Página 2 · Titular del derecho patrimonial', rep: 'Página 3 · Representante legal', gestor: 'Página 3 · Persona para recibir notificaciones', obra: 'Datos de la obra' };
function guiaCampo(p, tipo, ruta, k) {
  const r = regDe(p); const rol = tipo === 'r' ? 'obra' : rolDe(ruta); const o = tipo === 'r' ? r : objReg(r, ruta) || {};
  const idx = rol === 'autor' ? +ruta.split('.')[1] : 0; const quien = rol === 'autor' ? (idx === 0 ? 'tu' : `del autor ${idx + 1}`) : rol === 'titular' ? 'del titular' : rol === 'rep' ? 'del representante' : 'de la persona';
  const curp = leerCurp(o.curp); const A0 = r.autores[0];
  const G = { titulo: k, donde: PAG[rol], estado: 'Obligatorio', que: '', caso: '', preguntas: [], auto: null, aviso: '' };
  if (ruta.startsWith('primExtra')) {
    const n = +ruta.split('.')[1] + 2;
    G.donde = 'Hoja RPDA-01-A2 · Datos de la obra primigenia';
    if (k === 'titulo') Object.assign(G, { titulo: `Título de la obra original ${n}`, que: 'El nombre de otra canción en la que se basa la tuya.', caso: 'Escríbelo como se conoce oficialmente; si es tradicional o popular, usa su nombre más común.' });
    else Object.assign(G, { titulo: `Autor de la obra original ${n}`, que: 'Quién compuso esa canción.', caso: 'Si es de autor desconocido o tradicional, escribe “Tradicional (dominio público)”. Si tiene autor, necesitas su permiso por escrito.' }), G.preguntas = [['Es tradicional', 'Tradicional (dominio público)']];
    return G;
  }
  const yaGuardada = (S.personas || []).find(x => x.nombre && (x.curp && x.curp === o.curp));
  const domicilioDeOtro = rol !== 'autor' || idx > 0 ? (A0.calle ? A0 : null) : null;
  const dom = (campo, titulo, que, extra = {}) => {
    Object.assign(G, { titulo, que, caso: rol === 'rep' ? 'Domicilio legal del representante.' : 'Usa el domicilio donde puedes recibir correspondencia; puede ser tu casa o tu oficina.' }, extra);
    if (domicilioDeOtro && !o[campo]) G.auto = { t: 'Usar el mismo domicilio del autor 1', copiaDom: true };
  };
  switch (k) {
    case 'nombre': Object.assign(G, { titulo: rol === 'titular' ? 'Nombre(s) o razón social' : 'Nombre(s)', que: rol === 'titular' ? 'Si el titular es una empresa, escribe su razón social completa (por ejemplo “Ediciones X, S.A. de C.V.”) y deja vacíos los apellidos.' : `Nombre o nombres ${quien === 'tu' ? 'tuyos' : quien} tal como aparecen en la INE.`, caso: rol === 'autor' ? 'No escribas tu nombre artístico aquí; INDAUTOR registra a la persona real.' : '' }); if (rol === 'gestor') G.estado = 'Opcional'; break;
    case 'ap1': Object.assign(G, { titulo: 'Primer apellido', que: 'Apellido paterno, como en la INE.' }); if (rol === 'titular') G.caso = 'Si el titular es una empresa, déjalo vacío.'; if (rol === 'gestor') G.estado = 'Opcional'; break;
    case 'ap2': Object.assign(G, { titulo: 'Segundo apellido', estado: 'Si lo tienes', que: 'Apellido materno, como en la INE. Si no tienes, déjalo vacío.' }); break;
    case 'curp': Object.assign(G, { titulo: 'CURP', estado: 'Opcional, recomendado', que: 'Tus 18 caracteres de la CURP.', caso: 'Aunque el formato dice opcional, ponla: evita confusiones con personas del mismo nombre. Y con ella la app llena por ti fecha y lugar de nacimiento, sexo y el inicio del RFC.' });
      if (o.curp && !curp) G.aviso = 'Esa CURP no tiene el formato correcto. Revísala en tu INE o en gob.mx/curp.';
      if (curp) G.auto = { t: 'Llenar con mi CURP: nacimiento, sexo, lugar y RFC', curpTodo: true }; break;
    case 'rfc': Object.assign(G, { titulo: 'RFC', estado: rol === 'gestor' ? 'Opcional' : 'Obligatorio', que: 'RFC con homoclave (13 caracteres para personas; 12 para empresas). Viene en tu Constancia de Situación Fiscal.', caso: 'Si no tienes RFC, puedes sacarlo gratis en el SAT con tu CURP.' });
      if (curp && !o.rfc) G.auto = { t: `Escribir ${curp.rfc10} (luego agrega tus 3 de homoclave)`, valor: curp.rfc10 };
      if (o.rfc && !/^[A-ZÑ&]{3,4}\d{6}[A-Z\d]{3}$/.test(o.rfc)) G.aviso = o.rfc.length === 10 ? 'Te faltan los 3 caracteres de homoclave del final.' : 'Revisa el RFC: deben ser 13 caracteres (12 si es empresa).'; break;
    case 'sexo': Object.assign(G, { titulo: 'Sexo', que: 'Como aparece en tu acta o CURP.' }); if (curp) G.auto = { t: `Usar el de la CURP: ${curp.sexo}`, valor: curp.sexo }; if (rol === 'titular') G.caso = 'Si el titular es una empresa, déjalo vacío.'; break;
    case 'nacimiento': Object.assign(G, { titulo: 'Fecha de nacimiento', que: 'Día, mes y año.' }); if (curp) G.auto = { t: 'Usar la fecha de la CURP', valor: curp.nacimiento }; if (rol === 'titular') G.caso = 'Si el titular es una empresa, déjalo vacío.'; break;
    case 'lugarNac': Object.assign(G, { titulo: 'Lugar de nacimiento', que: 'Ciudad y estado (o país si naciste fuera de México).' }); if (curp && curp.lugarNac) G.auto = { t: `Usar el de la CURP: ${curp.lugarNac}`, valor: curp.lugarNac }; break;
    case 'nacionalidad': Object.assign(G, { titulo: 'Nacionalidad', estado: 'Opcional', que: 'Por ejemplo: Mexicana.' }); G.preguntas = [['Mexicana', 'Mexicana']]; break;
    case 'calle': dom('calle', 'Calle', 'Nombre de la calle o avenida.'); break;
    case 'numExt': dom('numExt', 'Número exterior', 'El número de la casa o edificio. Si no tiene, escribe S/N.'); G.preguntas = [['Sin número', 'S/N']]; break;
    case 'numInt': dom('numInt', 'Número interior', 'Departamento, local o interior.', { estado: 'Si aplica' }); G.caso = 'Si vives en casa sola, déjalo vacío.'; break;
    case 'colonia': dom('colonia', 'Colonia', 'Colonia o fraccionamiento.'); break;
    case 'cp': dom('cp', 'Código postal', '5 dígitos.'); if (o.cp && !/^\d{5}$/.test(o.cp)) G.aviso = 'El código postal debe tener 5 números.'; break;
    case 'municipio': dom('municipio', 'Municipio o alcaldía', 'Por ejemplo: Zapopan, Tlajomulco de Zúñiga, Guadalajara.'); break;
    case 'estado': dom('estado', 'Estado', 'Entidad federativa.'); G.preguntas = [['Jalisco', 'Jalisco']]; break;
    case 'pais': dom('pais', 'País', ''); G.preguntas = [['México', 'México']]; break;
    case 'tel': Object.assign(G, { titulo: 'Teléfono fijo', estado: 'Opcional', que: 'Con lada.', caso: 'Si no tienes fijo, déjalo vacío.' }); break;
    case 'movil': Object.assign(G, { titulo: 'Teléfono móvil', estado: 'Opcional, recomendado', que: '10 dígitos.', caso: 'Ponlo: si falta algo en tu trámite, INDAUTOR puede localizarte más rápido.' }); break;
    case 'correo': Object.assign(G, { titulo: 'Correo electrónico', estado: 'Opcional, recomendado', que: 'Un correo que revises seguido.', caso: 'Recomendado por la misma razón que el teléfono.' }); break;
    case 'part': Object.assign(G, { titulo: 'Tipo de participación', que: rol === 'titular' ? 'Qué derechos tiene el titular.' : '¿Qué aportó esta persona a la canción?', caso: 'Si tienes dudas, piensa: ¿escribió palabras, creó melodía o armonía, o las dos?' });
      G.preguntas = rol === 'titular' ? [['Titular de derechos patrimoniales', 'Titular de derechos patrimoniales']] : (r.tipo === 'Musical sin letra' ? [['Compuso la música', 'Música'], ['Hizo el arreglo', 'Arreglo']] : [['Escribió la letra', 'Letra'], ['Compuso la música', 'Música'], ['Las dos cosas', 'Letra y música'], ['Hizo el arreglo', 'Arreglo']]); break;
    case 'pct': Object.assign(G, { titulo: 'Porcentaje de participación', que: 'Qué parte de la obra le corresponde. Entre todos los autores deben sumar 100%.', caso: r.autores.length > 1 ? 'Si no lo han platicado, lo más sano es acordarlo antes de registrar. Lo más común es repartir en partes iguales, o 50% letra y 50% música.' : 'Si eres el único autor, es 100%.' });
      if (rol === 'autor') G.preguntas = r.autores.length > 1 ? [['Partes iguales para todos', '__iguales']] : [['100%', 100]]; if (rol === 'titular') G.preguntas = [['100%', 100]]; break;
    case 'seudonimo': Object.assign(G, { titulo: 'Seudónimo', estado: 'Solo si registras con seudónimo', que: 'El nombre con el que firmas la obra para ocultar tu identidad.', caso: 'Tendrás que entregar un sobre cerrado con tus datos reales. Si solo quieres proteger tu nombre artístico, ese trámite es otro.' }); break;
    case 'aQuien': Object.assign(G, { titulo: '¿A quién representa?', que: 'Nombre del autor o de la empresa a la que representas.' }); G.preguntas = [[`A ${nombreCompleto(A0) || 'el autor 1'}`, nombreCompleto(A0)]]; break;
    case 'activo': Object.assign(G, { titulo: 'Representante legal', estado: 'Solo si aplica', que: 'Activa esto solo si alguien hace el trámite en nombre del autor o de la empresa.' }); break;
    // Obra
    case 'titulo': Object.assign(G, { titulo: 'Título de la obra', que: 'El nombre de la canción.', caso: 'Escríbelo exactamente igual que en tu distribuidora y en SACM, con los mismos acentos.' }); if (o.titulo !== p.titulo) G.auto = { t: `Usar “${p.titulo}”`, valor: p.titulo }; break;
    case 'tipo': Object.assign(G, { titulo: 'Rama', que: 'El tipo de obra. Para una canción con letra es “Musical con letra”.', caso: 'Si solo registras la letra sin música, elige “Literaria”.' }); break;
    case 'estado': Object.assign(G, { titulo: '¿Se ha dado a conocer?', que: 'Si ya se publicó, se subió a redes, sonó en radio o se tocó en público, es “Sí”.' }); break;
    case 'publicacion': Object.assign(G, { titulo: 'Fecha en que se dio a conocer', que: 'La primera vez que se publicó o se tocó en público.' }); if (p.fecha && parseDia(p.fecha) <= hoy0()) G.auto = { t: `Usar la fecha de estreno: ${fechaLarga(parseDia(p.fecha))}`, valor: p.fecha }; break;
    case 'origen': Object.assign(G, { titulo: '¿Es primigenia o derivada?', que: 'Primigenia: es original. Derivada: se basa en una obra que ya existe (arreglo, traducción, adaptación).' }); break;
    case 'tipoDerivada': Object.assign(G, { titulo: 'Tipo de obra derivada', que: 'Qué hiciste con la obra original.', caso: 'Arreglo: cambiaste instrumentación o armonía. Adaptación: cambiaste letra o estilo. Traducción: la pasaste a otro idioma.' }); break;
    case 'primTitulo': Object.assign(G, { titulo: 'Título de la obra original', que: 'Nombre de la canción en la que te basaste.' }); break;
    case 'primAutor': Object.assign(G, { titulo: 'Autor de la obra original', que: 'Quién la compuso.', caso: 'Recuerda: necesitas su permiso por escrito, salvo que sea de dominio público.' }); break;
    case 'descripcion': Object.assign(G, { titulo: 'Síntesis', que: 'Dos o tres líneas que describan la obra: de qué trata y qué tipo de canción es.', caso: 'No hace falta poner la letra completa; esa va en los ejemplares.' });
      G.auto = { t: 'Escribirla por mí', valor: [`${r.tipo === 'Musical sin letra' ? 'Obra musical instrumental' : 'Canción'} de género ${String(p.genero || 'popular').toLowerCase()}${r.origen === 'Derivada' && r.primTitulo ? `, ${String(r.tipoDerivada).toLowerCase()} de “${r.primTitulo}”` : ''}.`, (p.historia || '').trim()].filter(Boolean).join(' ').slice(0, 380) }; break;
    case 'soporte': Object.assign(G, { titulo: 'Ejemplares de la obra', que: 'Debes entregar dos ejemplares idénticos.', caso: 'Lo más práctico: dos CD o USB con el audio y la letra impresa, rotulados con título y autor.' }); G.preguntas = [['CD con audio + letra impresa', 'Dos CD con el audio y la letra impresa'], ['USB con audio + letra impresa', 'Dos USB con el audio y la letra impresa'], ['Partitura + letra impresas', 'Dos juegos de partitura y letra impresas']]; break;
    case 'fechaEntrega': Object.assign(G, { titulo: 'Fecha de la solicitud', estado: 'Opcional', que: 'El día en que vas a entregar el trámite.', caso: 'Si no sabes cuándo lo entregarás, déjala vacía y escríbela a mano ese día, con letra de molde.' }); break;
    case 'titular': Object.assign(G, { titulo: '¿El titular es el mismo autor?', que: 'El titular es quien puede explotar la obra (cobrar, licenciar).', caso: 'Si no han firmado ninguna cesión o contrato de edición, el titular son los autores: elige “Sí”.' }); break;
  }
  if (rol === 'gestor') { G.estado = 'Opcional'; G.caso = 'Solo si quieres que otra persona reciba los avisos de INDAUTOR. Si eres tú, déjalo vacío.'; }
  if (rol === 'autor' && (S.personas || []).length && !o.nombre && k === 'nombre') G.auto = { t: 'Elegir un autor guardado', guardados: true };
  return G;
}
function guiaHTML(p, tipo, ruta, k) {
  const G = guiaCampo(p, tipo, ruta, k);
  const chip = /^Obligatorio/.test(G.estado) ? 'red' : 'line';
  return `<div class="guia" id="guia" role="note" aria-live="polite">
    <div class="row" style="justify-content:space-between;gap:6px"><span class="small mute">${esc(G.donde)}</span><button class="btn sm" data-act="guiaOff" aria-label="Ocultar guía">Ocultar guía</button></div>
    <h3 style="margin:4px 0">${esc(G.titulo)} <span class="tag ${chip}">${esc(G.estado)}</span></h3>
    ${G.que ? `<p class="small" style="margin:4px 0"><b>Qué va:</b> ${esc(G.que)}</p>` : ''}
    ${G.caso ? `<p class="small" style="margin:4px 0"><b>En tu caso:</b> ${esc(G.caso)}</p>` : ''}
    ${G.aviso ? `<p class="small" style="margin:6px 0;color:var(--red);font-weight:600">${esc(G.aviso)}</p>` : ''}
    <div class="row" style="margin-top:8px">
      ${G.auto ? `<button class="btn sm pri" data-gauto="1">${esc(G.auto.t)}</button>` : ''}
      ${G.preguntas.map(([t, v]) => `<button class="btn sm" data-gopt="${esc(v)}">${esc(t)}</button>`).join('')}
      <button class="btn sm" data-act="guiaSig">Siguiente campo →</button>
    </div></div>`;
}
function mostrarGuia(el) {
  const p = P(); if (!p || !UI.guia) return;
  const tipo = el.dataset.r !== undefined ? 'r' : 'per';
  const ruta = tipo === 'r' ? '' : el.dataset.per, k = tipo === 'r' ? el.dataset.r : el.dataset.k;
  UI.campo = { tipo, ruta, k, id: el.id };
  $('#guia')?.remove();
  const cont = el.closest('.grid2 > div') || el.closest('label') || el;
  cont.insertAdjacentHTML('afterend', guiaHTML(p, tipo, ruta, k));
  const g = $('#guia'); if (cont.parentElement?.classList.contains('grid2')) g.style.gridColumn = '1 / -1';
}
function aplicarCampo(tipo, ruta, k, valor) {
  const p = P(), r = regDe(p); const o = tipo === 'r' ? r : objReg(r, ruta);
  o[k] = valor; guardar();
}
function refrescarTarea(id) { const y = scrollY; render(); scrollTo(0, y); }
function refrescarConFoco(id) { render(); const el = id && document.getElementById(id); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); } }

/* Vista */
function camposPersona(ruta, o, { participacion = true, sexo = true, nacimiento = true, nombreTxt = 'Nombre(s)' } = {}) {
  const id = ruta.replace(/\W/g, '_'); const p = P();
  const chip = k => { const e = guiaCampo(p, 'per', ruta, k).estado; return /^Obligatorio/.test(e) ? '' : ` <span class="h">(${esc(e.toLowerCase())})</span>`; };
  const inp = (k, t, extra = '') => `<div><label for="${id}_${k}">${t}${chip(k)}</label><input id="${id}_${k}" data-per="${ruta}" data-k="${k}" value="${esc(o[k])}" ${extra}></div>`;
  const sel = (k, t, ops) => `<div><label for="${id}_${k}">${t}${chip(k)}</label><select id="${id}_${k}" data-per="${ruta}" data-k="${k}">${ops.map(x => `<option ${x === o[k] ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`;
  return `<div class="grid2">
    ${inp('nombre', nombreTxt, 'autocomplete="given-name"')}${inp('ap1', 'Primer apellido')}${inp('ap2', 'Segundo apellido')}
    ${inp('curp', 'CURP', 'autocapitalize="characters" maxlength="18"')}${inp('rfc', 'RFC', 'autocapitalize="characters" maxlength="13"')}
    ${sexo ? sel('sexo', 'Sexo', ['', 'Mujer', 'Hombre']) : ''}
    ${nacimiento ? inp('nacimiento', 'Fecha de nacimiento', 'type="date"') + inp('lugarNac', 'Lugar de nacimiento') + inp('nacionalidad', 'Nacionalidad') : ''}
    ${inp('calle', 'Calle')}${inp('numExt', 'Número exterior')}${inp('numInt', 'Número interior')}${inp('colonia', 'Colonia')}
    ${inp('cp', 'Código postal', 'inputmode="numeric" maxlength="5"')}${inp('municipio', 'Municipio o alcaldía')}${inp('estado', 'Estado')}${inp('pais', 'País')}
    ${inp('tel', 'Teléfono fijo', 'type="tel"')}${inp('movil', 'Teléfono móvil', 'type="tel"')}${inp('correo', 'Correo', 'type="email"')}
    ${participacion ? sel('part', 'Tipo de participación', ['Letra y música', 'Letra', 'Música', 'Arreglo', 'Titular de derechos patrimoniales']) + inp('pct', 'Porcentaje (%)', 'type="number" min="0" max="100" step="any" inputmode="decimal"') : ''}
  </div>`;
}
function vistaDiagnostico(p, r) {
  const qs = preguntasDiag(r.diag.resp); const i = Math.min(r.diag.paso, qs.length);
  if (i >= qs.length) {
    const f = formatosDelCaso(r), d = r.diag.resp;
    return `<div class="card"><h2 style="margin-top:0">Tu caso</h2>
      <p>Necesitas ${f.length === 1 ? 'un formato' : f.length + ' formatos'}:</p>
      ${f.map(x => `<p style="margin:8px 0"><span class="tag ${x.c === 'RPDA-01' ? 'red' : ''}">${x.c}</span> <b>${esc(x.t)}</b><br><span class="small mute">${esc(x.nota)}</span></p>`).join('')}
      ${d.titular === 'nose' ? '<div class="sug">Si no recuerdas haber firmado una cesión o un contrato de edición, el titular son los autores; así lo dejé. Si firmaste con una editora, revisa ese contrato antes de entregar.</div>' : ''}
      ${r.origen === 'Derivada' ? '<div class="sug">Como es una obra derivada, necesitas la autorización por escrito del autor original (salvo que la obra sea de dominio público).</div>' : ''}
      ${r.usaSeud ? '<div class="sug">Con seudónimo debes entregar un sobre cerrado con los datos reales del autor.</div>' : ''}
      <div class="row" style="margin-top:14px"><button class="btn pri" data-act="diagFin">Empezar a llenar</button><button class="btn" data-act="diagReset">Volver a contestar</button></div></div>`;
  }
  const q = qs[i];
  return `<div class="card"><p class="small mute">Pregunta ${i + 1} de ${qs.length} · Así sé qué formatos necesitas y te muestro solo lo que te toca</p>
    <h2 style="margin-top:6px">${esc(q.q)}</h2>${q.ayuda ? `<p class="small">${esc(q.ayuda)}</p>` : ''}
    <div style="display:grid;gap:8px;margin-top:12px">${q.ops.map(([v, t]) => `<button class="btn ${r.diag.resp[q.id] === v ? 'dark' : ''}" style="justify-content:flex-start;white-space:normal;text-align:left;min-height:48px;border-radius:12px" data-diag="${esc(q.id)}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>
    ${i > 0 ? '<button class="btn sm" data-act="diagAtras" style="margin-top:12px">← Anterior</button>' : ''}</div>`;
}
function vistaRegistro(p) {
  const r = regDe(p);
  const cab = `${volver}<h1 style="margin-top:12px">Registro de obra</h1>`;
  if (!r.diag.listo) return `${cab}<p>Antes de llenar, contesta unas preguntas rápidas: con eso decido qué formatos de INDAUTOR necesitas y qué partes te tocan llenar.</p>${vistaDiagnostico(p, r)}`;
  const suma = r.autores.reduce((a, x) => a + (num(x.pct) || 0), 0);
  const chipR = k => { const e = guiaCampo(p, 'r', '', k).estado; return /^Obligatorio/.test(e) ? '' : ` <span class="h">(${esc(e.toLowerCase())})</span>`; };
  const inp = (k, t, val, extra = '') => `<div><label for="r_${k}">${t}${chipR(k)}</label><input id="r_${k}" data-r="${k}" value="${esc(val)}" ${extra}></div>`;
  const sel = (k, t, val, ops) => `<div><label for="r_${k}">${t}${chipR(k)}</label><select id="r_${k}" data-r="${k}">${ops.map(o => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
  const guardados = S.personas || [];
  const f = formatosDelCaso(r);
  return `${cab}
  <div class="card"><div class="row" style="justify-content:space-between"><div><span class="small mute">Tu caso necesita</span><div>${f.map(x => `<span class="tag ${x.c === 'RPDA-01' ? 'red' : ''}" style="margin:2px 4px 2px 0">${x.c}</span>`).join('')}</div></div><button class="btn sm" data-act="diagReset">Cambiar respuestas</button></div>
  <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="guiaToggle" ${UI.guia ? 'checked' : ''} style="width:22px;height:22px;min-height:0;accent-color:var(--red)">Guía en tiempo real: al tocar un campo te digo qué va y qué te conviene</label></div>
  <h2>La obra</h2><div class="grid2">
    ${inp('titulo', 'Título de la obra', r.titulo)}${sel('tipo', 'Rama', r.tipo, ['Musical con letra', 'Musical sin letra', 'Literaria (solo letra)'])}
    ${sel('estado', '¿Ya se dio a conocer?', r.estado, ['Inédita', 'Publicada'])}
    ${r.estado === 'Publicada' ? inp('publicacion', 'Fecha en que se dio a conocer', r.publicacion, 'type="date"') : ''}
    ${r.origen === 'Derivada' ? sel('tipoDerivada', 'Tipo de obra derivada', r.tipoDerivada, Object.keys(DERIVADAS)) + inp('primTitulo', 'Título de la obra original', r.primTitulo) + inp('primAutor', 'Autor de la obra original', r.primAutor) : ''}
  </div>
  ${r.origen === 'Derivada' ? `<div class="card"><h3>Otras obras en las que se basa</h3><p class="small mute">Solo si tu canción toma partes de más de una obra (popurrí, mezcla). La primera va arriba; estas van en la hoja RPDA-01-A2.</p>
    ${r.primExtra.map((x, i) => `<div class="grid2"><div><label for="primExtra_${i}_titulo">Título de la obra original ${i + 2}</label><input id="primExtra_${i}_titulo" data-per="primExtra.${i}" data-k="titulo" value="${esc(x.titulo)}"></div><div><label for="primExtra_${i}_autor">Autor</label><input id="primExtra_${i}_autor" data-per="primExtra.${i}" data-k="autor" value="${esc(x.autor)}"></div></div><button class="btn sm" data-quitaprim="${i}" style="margin:6px 0 10px">Quitar</button>`).join('')}
    <button class="btn sm" data-act="agregaPrim">+ Agregar otra obra original</button></div>` : ''}
  <label for="r_descripcion">Síntesis</label><textarea id="r_descripcion" data-r="descripcion" maxlength="400">${esc(r.descripcion)}</textarea>
  <h2>${r.autores.length > 1 ? 'Autores' : 'Autor'} ${r.autores.length > 1 ? `<span id="sumaTag" class="tag ${Math.abs(suma - 100) < 0.01 ? '' : 'red'}">Suma ${suma}%</span>` : ''}</h2>
  ${r.autores.length > 1 ? '<p class="small mute">El autor 1 va en el RPDA-01 y cada coautor en su propia hoja RPDA-01-A1; la app arma todo en un solo PDF.</p>' : ''}
  ${r.autores.map((a, i) => `<div class="card"><div class="row" style="justify-content:space-between"><h3>Autor ${i + 1}${i === 0 && r.diag.resp.quien === 'yo' ? ' (tú)' : ''}</h3>${r.autores.length > 1 ? `<button class="btn sm" data-quitaautor="${i}">Quitar</button>` : ''}</div>
    ${guardados.length ? `<label for="cargar_${i}">Autores guardados</label><select id="cargar_${i}" data-cargar="${i}"><option value="">Elegir para llenar todo automáticamente…</option>${guardados.map(g => `<option value="${esc(g.id)}">${esc(nombreCompleto(g))}${g.curp ? ' · ' + esc(g.curp.slice(0, 4)) + '…' : ''}</option>`).join('')}</select>` : ''}
    ${camposPersona('autores.' + i, a)}
    ${r.usaSeud ? `<div class="grid2"><div><label for="autores_${i}_seudonimo">Seudónimo</label><input id="autores_${i}_seudonimo" data-per="autores.${i}" data-k="seudonimo" value="${esc(a.seudonimo)}"></div></div>` : ''}
    <button class="btn sm" data-guardaper="autores.${i}" style="margin-top:10px">Guardar para futuras canciones</button></div>`).join('')}
  <button class="btn sm" data-act="agregaAutor">+ Agregar autor</button>
  <h2>Titular de los derechos</h2>
  ${sel('titular', '¿El titular es el mismo autor?', r.titular === 'autores' ? 'Sí, el mismo autor' : 'No, es otra persona o empresa', ['Sí, el mismo autor', 'No, es otra persona o empresa'])}
  ${r.titular !== 'autores' ? `<div class="card">${camposPersona('titularDatos', r.titularDatos, { nombreTxt: 'Nombre(s) o razón social' })}<button class="btn sm" data-guardaper="titularDatos" style="margin-top:10px">Guardar para futuras canciones</button></div>` : '<p class="small mute">Listo: en el formato se marca “Sí” y no hay que llenar la página 2.</p>'}
  ${r.rep.activo ? `<h2>Representante legal</h2><div class="card">${camposPersona('rep', r.rep, { participacion: false, sexo: false, nacimiento: false })}<label for="rep_aQuien">¿A quién representa?</label><input id="rep_aQuien" data-per="rep" data-k="aQuien" value="${esc(r.rep.aQuien)}"></div>` : ''}
  <details class="card"><summary>Persona para recibir notificaciones (opcional)</summary><div class="grid2">
    ${['nombre:Nombre(s)', 'ap1:Primer apellido', 'ap2:Segundo apellido', 'curp:CURP', 'rfc:RFC'].map(x => { const [k, t] = x.split(':'); return `<div><label for="gestor_${k}">${t}</label><input id="gestor_${k}" data-per="gestor" data-k="${k}" value="${esc(r.gestor[k])}"></div>`; }).join('')}
  </div></details>
  <h2>Entrega</h2>
  <div class="grid2">${inp('soporte', 'Los dos ejemplares que entregarás', r.soporte)}${inp('fechaEntrega', 'Fecha de la solicitud', r.fechaEntrega, 'type="date"')}</div>
  <details class="card"><summary>Formatos oficiales y hoja de pago</summary><div id="formatosBox"><p class="small mute">Revisando versiones…</p></div>
    ${C.registro.tarifa ? `<p class="small" style="margin-top:8px"><b>Pago de derechos:</b> ${esc(C.registro.tarifa)}</p>` : ''}</details>
  ${revisionHTML(p)}
  <div class="row" style="margin:22px 0"><button class="btn pri" data-act="pdfRegistro">Llenar formato oficial (PDF)</button><button class="btn" data-act="imprimirRegistro">Hoja de apoyo y splits</button></div>
  <div id="regResultado"></div>
  ${guardados.length ? `<details class="card"><summary>Mis autores guardados (${guardados.length})</summary>${guardados.map(g => `<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:6px 0"><span>${esc(nombreCompleto(g))}</span><button class="btn sm" data-borraper="${esc(g.id)}">Olvidar</button></div>`).join('')}</details>` : ''}
  <p class="small mute">Tus datos se guardan solo en este dispositivo y el PDF se arma aquí mismo, sin enviarse a ningún servidor.</p>`;
}
function faltantes(p) {
  const r = regDe(p), f = [];
  const req = (o, ks, quien) => ks.forEach(k => { if (!String(o[k] || '').trim()) f.push(`${quien}: ${guiaCampo(p, 'per', quien === 'Autor 1' ? 'autores.0' : '', k).titulo}`); });
  if (!r.titulo) f.push('Título de la obra'); if (!r.descripcion) f.push('Síntesis');
  r.autores.forEach((a, i) => req(a, ['nombre', 'ap1', 'rfc', 'sexo', 'nacimiento', 'lugarNac', 'calle', 'numExt', 'colonia', 'cp', 'municipio', 'estado', 'pais'], `Autor ${i + 1}`));
  if (r.titular !== 'autores') req(r.titularDatos, ['nombre', 'rfc', 'calle', 'cp', 'municipio', 'estado'], 'Titular');
  if (r.rep.activo) req(r.rep, ['nombre', 'ap1', 'rfc', 'calle', 'cp', 'municipio', 'estado'], 'Representante');
  if (r.estado === 'Publicada' && !r.publicacion) f.push('Fecha en que se dio a conocer');
  if (r.origen === 'Derivada' && (!r.primTitulo || !r.primAutor)) f.push('Título y autor de la obra original');
  if (r.origen === 'Derivada') r.primExtra.forEach((x, i) => { if (!x.titulo || !x.autor) f.push(`Título y autor de la obra original ${i + 2}`); });
  const suma = r.autores.reduce((a, x) => a + (num(x.pct) || 0), 0); if (Math.abs(suma - 100) > 0.01) f.push(`Porcentajes: suman ${suma}%, deben sumar 100%`);
  return f;
}
function revisionHTML(p) {
  const f = faltantes(p);
  return f.length ? `<details class="card"><summary>Te faltan ${f.length} datos <span class="tag red" style="margin-left:8px">${f.length}</span></summary><ul class="small">${f.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="small mute">Puedes generar el PDF así y llenar a mano lo que falte, con letra de molde.</p></details>` : '<div class="sug ok">Todo lo necesario está lleno. Ya puedes generar el formato.</div>';
}

const nombreCompleto = a => [a.nombre, a.ap1, a.ap2].filter(Boolean).join(' ');
/* Formatos oficiales: siempre la versión más reciente publicada por la tarea semanal, con respaldo seguro */
const REQ_FORMATO = {
  RPDA01: ['Nombres', 'Primer apellido', 'CURP', 'RFC', 'Sexo', 'Título_3', 'Síntesis_3', 'Musical con letra', 'TITULAR', 'Casilla de verificación10', 'Casilla de verificación12', 'Nombre y firma del Solicitante o Representante Legal'],
  RPDA01A1: ['Nombres', 'Primer apellido', 'CURP', 'RFC', 'sexo', 'porcentaje de participacion', 'tipo de participacion', 'seudonimo'],
  RPDA01A2: ['Título 1', 'Autor 1', 'Título 5', 'Autor 5']
};
const RESPALDO_FORMATO = { RPDA01: 'RPDA-01.pdf', RPDA01A1: 'RPDA-01-A1.pdf', RPDA01A2: 'RPDA-01-A2.pdf' };
async function manifiestoFormatos() { try { const r = await fetch('formatos.json', { cache: 'no-cache' }); if (r.ok) return await r.json(); } catch {} return null; }
async function cargarFormato(id, man) {
  const { PDFDocument } = window.PDFLib; const info = man?.formatos?.[id];
  if (info?.archivo && !info.revisar) {
    try {
      const buf = await (await fetch(info.archivo, { cache: 'no-cache' })).arrayBuffer();
      const d = await PDFDocument.load(buf); const nombres = new Set(d.getForm().getFields().map(f => f.getName()));
      if (REQ_FORMATO[id].every(n => nombres.has(n))) return { buf, info, reciente: true };
    } catch (e) { console.warn('formato', id, e.message); }
  }
  return { buf: await (await fetch(RESPALDO_FORMATO[id])).arrayBuffer(), info, reciente: false };
}
async function pintarFormatos() {
  const caja = $('#formatosBox'); if (!caja) return;
  const man = await manifiestoFormatos(); if (!$('#formatosBox')) return;
  if (!man) { caja.innerHTML = '<p class="small mute">Sin conexión: se usarán los formatos guardados en el dispositivo.</p>'; return; }
  const f = man.formatos; const fecha = iso => iso ? fechaLarga(parseDia(iso)) + ' ' + iso.slice(0, 4) : '';
  caja.innerHTML = `<p class="small mute">Revisados contra INDAUTOR el ${esc(fecha(man.actualizado))}. Se actualizan solos cada semana.</p>` + Object.entries(f).map(([id, x]) => `
    <div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:8px 0">
      <div><b class="small">${esc(x.nombre)}</b><br><span class="small mute">${x.revisar ? 'Hay versión nueva en revisión; se usa la anterior' : x.cambio ? 'Versión del ' + esc(fecha(x.cambio)) : RESPALDO_FORMATO[id] ? 'Reproducción fiel lista para llenar' : 'Se descarga en la próxima revisión semanal'}</span></div>
      ${x.archivo ? `<a class="btn sm" href="${esc(x.archivo)}" target="_blank" rel="noopener">${id === 'hapINDAUTOR' ? 'Hoja de pago' : 'En blanco'}</a>` : RESPALDO_FORMATO[id] ? `<a class="btn sm" href="${esc(RESPALDO_FORMATO[id])}" target="_blank" rel="noopener">En blanco</a>` : `<a class="btn sm" href="${esc(x.fuente)}" target="_blank" rel="noopener">Abrir en INDAUTOR</a>`}
    </div>`).join('');
}
function cargarScript(src) { return new Promise((res, rej) => { if (window.PDFLib) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function pdfRegistro(p) {
  const r = regDe(p); const suma = r.autores.reduce((a, x) => a + (num(x.pct) || 0), 0);
  if (Math.abs(suma - 100) > 0.01) return toast(`Los porcentajes suman ${suma}%; deben sumar 100%`);
  const A = r.autores[0]; if (!A.nombre || !r.titulo) return toast('Falta el título o el nombre del autor 1');
  const caja = $('#regResultado'); caja.innerHTML = '<p class="small">Llenando el formato…</p>';
  try {
    await cargarScript('pdf-lib.min.js');
    const { PDFDocument, StandardFonts, PDFName } = window.PDFLib;
    const man = await manifiestoFormatos(); const F1 = await cargarFormato('RPDA01', man);
    const doc = await PDFDocument.load(F1.buf);
    const f = doc.getForm();
    const limpio = v => String(v ?? '').replace(/[^\x20-\x7E\xA0-\xFF“”‘’–—…•€]/g, '').trim();
    const T = (n, v) => { try { if (v != null && String(v).trim() !== '') f.getTextField(n).setText(limpio(v)); } catch (e) { console.warn('campo', n, e.message); } };
    const X = n => { try { f.getCheckBox(n).check(); } catch (e) { console.warn('casilla', n, e.message); } };
    const fecha = (iso, d, m, y) => { if (!iso) return; const [yy, mm, dd] = iso.split('-'); T(d, dd); T(m, mm); T(y, yy); };
    const persona = (o, s, nombreCampo) => {
      T('CURP' + s, o.curp); T('RFC' + s, o.rfc); T(nombreCampo || 'Nombres' + s, o.nombre); T('Primer apellido' + s, o.ap1); T('Segundo apellido' + s, o.ap2);
      T('Código postal' + s, o.cp); T('Calle' + s, o.calle); T('Número exterior' + s, o.numExt); T('Número interior' + s, o.numInt); T('Colonia' + s, o.colonia);
      T('Municipio o Alcaldía' + s, o.municipio); T('Estado' + s, o.estado); T('País' + s, o.pais);
      T('Teléfono fijo Opcional' + s, o.tel); T('Teléfono móvil Opcional' + s, o.movil); T('Correo electrónico Opcional' + s, o.correo);
    };
    if (r.fechaEntrega) fecha(r.fechaEntrega, 'Día de la solicitud', 'Mes de la solicitud', 'Año de la solicitud');
    X(A.seudonimo ? 'Seudónimo' : 'Datos del Autor');
    persona(A, ''); T('Sexo', A.sexo); fecha(A.nacimiento, 'Día de nacimiento', 'Mes de nacimiento', 'Año de nacimiento');
    T('Lugar de nacimiento', A.lugarNac); T('Nacionalidad de origen Opcional', A.nacionalidad);
    T('Porcentaje de participación', A.pct); T('Tipo de participación', A.part + (A.seudonimo ? ` (seudónimo: ${A.seudonimo})` : ''));
    if (r.titular === 'autores') f.getRadioGroup('TITULAR').select('SI');
    else {
      const Ti = r.titularDatos; f.getRadioGroup('TITULAR').select('NO');
      persona(Ti, '_2', 'Nombres o Denominación o Razón Social'); T('Sexo_2', Ti.sexo); fecha(Ti.nacimiento, 'Día de nacimiento_2', 'Mes de nacimiento_2', 'Año de nacimiento_2');
      T('Lugar de nacimiento_2', Ti.lugarNac); T('Nacionalidad de origen Opcional_2', Ti.nacionalidad); T('Porcentaje  de participación_2', Ti.pct); T('Tipo de participación_2', Ti.part);
    }
    if (r.rep.activo) { persona(r.rep, '_3'); T('¿A quién representa?_3', r.rep.aQuien); }
    T('Nombres_3a', r.gestor.nombre); T('Primer apellido_3a', r.gestor.ap1); T('Segundo apellido_3a', r.gestor.ap2); T('CURP Opcional_3a', r.gestor.curp); T('RFC Opcional_3a', r.gestor.rfc);
    T('Título_3', r.titulo); T('Síntesis_3', r.descripcion);
    X({ 'Musical con letra': 'Musical con letra', 'Musical sin letra': 'Musical sin letra', 'Literaria (solo letra)': 'Literaria' }[r.tipo] || 'Musical con letra');
    if (r.estado === 'Publicada') { X('Casilla de verificación13'); fecha(r.publicacion, 'Dia', 'Mes', 'Año'); } else X('Casilla de verificación12');
    if (r.origen === 'Derivada') { X('Casilla de verificación11'); X('Casilla de verificación' + DERIVADAS[r.tipoDerivada]); T('Título', r.primTitulo); T('Autor', r.primAutor); }
    else X('Casilla de verificación10');
    X('Comprobante de pago de derechos'); X('Dos ejemplares de la obra idénticos');
    if (r.titular !== 'autores') X('Documento mediante el cual acredite la titularidad de los derechos patrimoniales sobre la obra original');
    if (r.rep.activo) X('Documento que acredite la personalidad del representante legal');
    if (A.seudonimo) X('Sobre cerrado con los datos de identificación del autor solo en caso de ser una obra inscrita bajo seudónimo');
    T('Nombre y firma del Solicitante o Representante Legal', r.rep.activo ? nombreCompleto(r.rep) : nombreCompleto(A));
    f.updateFieldAppearances(await doc.embedFont(StandardFonts.Helvetica));
    // Hoja adjunta RPDA-01-A1: una por cada coautor (autor 2 en adelante)
    if (r.autores.length > 1) {
      const a1 = (await cargarFormato('RPDA01A1', man)).buf;
      for (const co of r.autores.slice(1)) {
        const d2 = await PDFDocument.load(a1); const f2 = d2.getForm();
        const T2 = (n, v) => { try { if (v != null && String(v).trim() !== '') f2.getTextField(n).setText(limpio(v)); } catch (e) { console.warn('A1', n, e.message); } };
        T2('CURP', co.curp); T2('RFC', co.rfc); T2('Nombres', co.nombre); T2('Primer apellido', co.ap1); T2('Segundo apellido', co.ap2); T2('sexo', co.sexo);
        if (co.nacimiento) { const [yy, mm, dd] = co.nacimiento.split('-'); T2('Día de nacimiento_2', dd); T2('Mes de nacimiento_2', mm); T2('Año de nacimiento_2', yy); }
        T2('Lugar de nacimiento', co.lugarNac); T2('Nacionalidad de origen Opcional', co.nacionalidad);
        T2('porcentaje de participacion', co.pct); T2('tipo de participacion', co.part);
        T2('Teléfono fijo Opcional', co.tel); T2('Teléfono móvil Opcional', co.movil); T2('Correo electrónico Opcional', co.correo);
        T2('Código postal', co.cp); T2('Calle', co.calle); T2('Número exterior', co.numExt); T2('Número interior', co.numInt); T2('Colonia', co.colonia);
        T2('Municipio o Alcaldía', co.municipio); T2('Estado', co.estado); T2('pais', co.pais);
        f2.updateFieldAppearances(await d2.embedFont(StandardFonts.Helvetica));
        // El PDF oficial trae mal la lista de opciones de este botón: se marca "Coautor" (estado 1) a bajo nivel
        try { const ac = f2.getRadioGroup('seudonimo').acroField; ac.dict.set(PDFName.of('V'), PDFName.of('1')); ac.getWidgets().forEach(w => { const on = w.getOnValue(); w.setAppearanceState(on && on.decodeText() === '1' ? on : PDFName.of('Off')); }); } catch (e) { console.warn('A1 tipo', e.message); }
        f2.flatten({ updateFieldAppearances: false });
        const [pg] = await doc.copyPages(d2, [0]); doc.addPage(pg);
      }
    }
    // Hoja adjunta RPDA-01-A2: obras primigenias adicionales, 5 por hoja
    const extras = r.origen === 'Derivada' ? r.primExtra.filter(x => x.titulo || x.autor) : [];
    let hojasA2 = 0;
    if (extras.length) {
      const a2 = (await cargarFormato('RPDA01A2', man)).buf;
      for (let i = 0; i < extras.length; i += 5) {
        const d3 = await PDFDocument.load(a2); const f3 = d3.getForm();
        extras.slice(i, i + 5).forEach((x, j) => { try { if (x.titulo) f3.getTextField(`Título ${j + 1}`).setText(limpio(x.titulo)); if (x.autor) f3.getTextField(`Autor ${j + 1}`).setText(limpio(x.autor)); } catch (e) { console.warn('A2', e.message); } });
        f3.updateFieldAppearances(await d3.embedFont(StandardFonts.Helvetica)); f3.flatten();
        const [pg3] = await doc.copyPages(d3, [0]); doc.addPage(pg3); hojasA2++;
      }
    }
    const blob = new Blob([await doc.save()], { type: 'application/pdf' });
    const nombre = `RPDA-01 ${r.titulo}.pdf`.replace(/[^\w .-]/g, '');
    const url = URL.createObjectURL(blob);
    let guardados = 0; r.autores.forEach(a => { if (guardarPersona(a)) guardados++; });
    const extra = [];
    caja.innerHTML = `<div class="card"><p><b>Formato RPDA-01 llenado${r.autores.length > 1 ? ` + ${r.autores.length - 1} hoja${r.autores.length > 2 ? 's' : ''} RPDA-01-A1` : ''}${hojasA2 ? ` + ${hojasA2} hoja${hojasA2 > 1 ? 's' : ''} RPDA-01-A2` : ''}.</b> Revísalo, imprímelo en tamaño carta y fírmalo a mano en la página 4.</p>
      ${extra.map(x => `<p class="small"><span class="tag">${x.c}</span> ${esc(x.nota)} Descárgala en indautor.gob.mx; los datos están en la hoja de apoyo.</p>`).join('')}
      <p class="small mute">${F1.reciente ? `Usé el formato oficial vigente${F1.info?.cambio ? ' (versión del ' + esc(F1.info.cambio) + ')' : ''}.` : 'Usé la copia de respaldo del formato; si INDAUTOR publicó uno nuevo, Antena Studio lo está revisando.'}</p>
      ${guardados ? `<p class="small mute">Guardé ${guardados === 1 ? 'al autor' : 'a los ' + guardados + ' autores'} para tus próximas canciones.</p>` : ''}
      <div class="row"><a class="btn sm pri" href="${url}" target="_blank" rel="noopener">Abrir PDF</a><button class="btn sm" data-act="imprimirRegistro">Hoja de apoyo y splits</button></div></div>`;
    descargar(blob, nombre);
  } catch (e) { console.error(e); caja.innerHTML = '<p class="small" style="color:var(--red)">No pude llenar el formato. Revisa tu conexión la primera vez que lo uses e inténtalo de nuevo.</p>'; }
}
function hojaRegistro(p) {
  const r = regDe(p); const fila = (k, v) => `<tr><td class="k">${esc(k)}</td><td>${esc(v || '')}</td></tr>`;
  const hoyTxt = `${fechaLarga(hoy0())} de ${hoy0().getFullYear()}`;
  const dom = a => [a.calle, a.numExt && 'No. ' + a.numExt, a.numInt && 'Int. ' + a.numInt, a.colonia, a.cp && 'C.P. ' + a.cp, a.municipio, a.estado, a.pais].filter(Boolean).join(', ');
  return `<h1>Hoja de apoyo · Registro de obra</h1><p>“${esc(r.titulo)}” · ${esc(r.tipo)} · ${esc(r.estado)}${r.origen === 'Derivada' ? ' · Derivada (' + esc(r.tipoDerivada) + ') de “' + esc(r.primTitulo) + '”' : ' · Primigenia'}<br>Preparada con Primer Play el ${esc(hoyTxt)}. Formatos de tu caso: ${formatosDelCaso(r).map(x => x.c).join(', ')}.</p>
  ${r.autores.length > 1 ? `<h2>Coautores (ya van en las hojas RPDA-01-A1 del PDF)</h2>${r.autores.slice(1).map((a, i) => `<p><b>Autor ${i + 2}</b></p><table>${fila('Nombre(s)', a.nombre)}${fila('Primer apellido', a.ap1)}${fila('Segundo apellido', a.ap2)}${fila('CURP', a.curp)}${fila('RFC', a.rfc)}${fila('Sexo', a.sexo)}${fila('Fecha de nacimiento', a.nacimiento)}${fila('Lugar de nacimiento', a.lugarNac)}${fila('Nacionalidad', a.nacionalidad)}${fila('Domicilio', dom(a))}${fila('Teléfono / móvil', [a.tel, a.movil].filter(Boolean).join(' / '))}${fila('Correo', a.correo)}${fila('Porcentaje y tipo de participación', `${a.pct}% · ${a.part}`)}</table>`).join('')}` : ''}
  <h2>Lista de entrega</h2><table>${['Formato RPDA-01 llenado por la app, impreso y firmado a mano', ...(r.autores.length > 1 ? [`${r.autores.length - 1} hoja(s) RPDA-01-A1 (vienen en el mismo PDF)`] : []), ...(r.origen === 'Derivada' && r.primExtra.length ? ['Hoja(s) RPDA-01-A2 con las obras originales adicionales (vienen en el mismo PDF)'] : []), 'Comprobante de pago de derechos (hoja de ayuda e5cinco)', 'Dos ejemplares idénticos de la obra: ' + r.soporte, 'Copia de identificación oficial', r.titular !== 'autores' ? 'Documento original que acredita la titularidad (contrato de cesión o edición)' : '', r.rep.activo ? 'Documento que acredita la personalidad del representante legal' : '', r.origen === 'Derivada' ? 'Autorización por escrito del autor de la obra original (si no es de dominio público)' : '', r.autores.some(a => a.seudonimo) ? 'Sobre cerrado con los datos de identificación del autor (obra con seudónimo)' : ''].filter(Boolean).map(x => `<tr><td style="width:28px">☐</td><td>${esc(x)}</td></tr>`).join('')}</table>
  <div class="pb"></div><h1>Acuerdo de porcentajes (splits)</h1>
  <p>Los abajo firmantes reconocemos ser autores de la obra <b>“${esc(r.titulo)}”</b> y acordamos la siguiente distribución de derechos, que se usará en registros, sociedades de gestión y distribuidoras:</p>
  <table>${r.autores.map(a => `<tr><td class="k">${esc(nombreCompleto(a))}${a.seudonimo ? ' (' + esc(a.seudonimo) + ')' : ''}</td><td>${esc(a.part)} · <b>${esc(a.pct)}%</b></td></tr>`).join('')}</table>
  <p>Lugar y fecha: ______________________________, ${esc(hoyTxt)}</p>
  <div class="firma">${r.autores.map(a => `<div>${esc(nombreCompleto(a))}</div>`).join('')}</div>
  <p style="margin-top:30pt;font-size:9pt;color:#555">Documento de apoyo generado por Primer Play. No sustituye asesoría legal.</p>`;
}

function usarGuia(opcion) {
  const p = P(), r = regDe(p), c = UI.campo; if (!c) return;
  const o = c.tipo === 'r' ? r : objReg(r, c.ruta); if (!o) return;
  if (opcion === null) {
    const G = guiaCampo(p, c.tipo, c.ruta, c.k); const a = G.auto; if (!a) return;
    if (a.curpTodo) { const d = leerCurp(o.curp); if (d) { o.nacimiento = d.nacimiento; o.sexo = d.sexo; if (d.lugarNac) o.lugarNac = d.lugarNac; if (!o.nacionalidad && d.nacionalidad) o.nacionalidad = d.nacionalidad; if (!o.rfc) o.rfc = d.rfc10; toast('Listo: nacimiento, sexo, lugar y RFC (agrega tu homoclave)'); } }
    else if (a.copiaDom) { const A0 = r.autores[0]; ['calle', 'numExt', 'numInt', 'colonia', 'cp', 'municipio', 'estado', 'pais'].forEach(k => o[k] = A0[k]); toast('Domicilio copiado'); }
    else if (a.guardados) { const sel = c.ruta.startsWith('autores') ? $('#cargar_' + c.ruta.split('.')[1]) : null; if (sel) { sel.focus(); sel.scrollIntoView({ block: 'center' }); } return; }
    else o[c.k] = a.valor;
  } else if (opcion === '__iguales') { const n = r.autores.length; const base = Math.floor(10000 / n) / 100; r.autores.forEach((x, i) => x.pct = i === n - 1 ? +(100 - base * (n - 1)).toFixed(2) : base); }
  else o[c.k] = c.k === 'pct' ? num(opcion) : opcion;
  guardar(); refrescarConFoco(c.id);
}

/* ---------- Eventos ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b) return;
  const d = b.dataset; const p = P();
  if (d.tab) { UI.vista = d.tab; if (d.tab === 'mas') UI.sub = 'menu'; if (d.tab === 'contratos') { UC.vista = 'catalogo'; UC.editando = null; } render(); scrollTo(0, 0); return; }
  if (d.co) { accionContrato(d, p); return; }
  if (d.ce) { accionClausula(d); return; }
  if (d.sub) { if (d.irlanz) UI.vista = 'mas'; UI.sub = d.sub; render(); scrollTo(0, 0); return; }
  if (d.crear) { if (CLIP.reproduciendo) CLIP.stop(); UI.crear = d.crear; ED.sel = null; ED.hist = []; ED.fut = []; render(); return; }
  if (d.ircrear) {
    UI.vista = 'crear'; UI.crear = d.ircrear; const et = d.dia !== undefined ? etiquetaDia(p, +d.dia) : null;
    const doc = docDe(p, d.ircrear === 'clip' ? 'clip' : 'portada'); ED.sel = null; ED.hist = []; ED.fut = [];
    if (d.fmt && (d.ircrear === 'clip' ? FORM_CLIP : FORMATOS)[d.fmt]) doc.fmt = d.fmt;
    if (et) { p.disVars = p.disVars || {}; p.disVars.extra = et; }
    guardar(); if (CLIP.reproduciendo) CLIP.stop(); render(); scrollTo(0, 0); toast(d.ircrear === 'clip' ? `Video ${FORM_CLIP[doc.fmt][2]}` : `Imagen ${FORMATOS[doc.fmt][2]}`); return;
  }
  if (d.otraidea) { const t = planBase(p).flatMap(x => x.tareas).find(x => x.id === d.otraidea); const n = variantes(t).length; p.var = p.var || {}; p.var[t.id] = ((p.var[t.id] ?? semilla(p, t.id)) % n + 1) % n; if (p.cv) delete p.cv[t.id]; guardar(); refrescarTarea(t.id); return; }
  if (d.otrotexto) { const t = resolverTarea(p, planBase(p).flatMap(x => x.tareas).find(x => x.id === d.otrotexto)); p.cv = p.cv || {}; p.cv[t.id] = (t.ci + 1) % t.nCopy; guardar(); refrescarTarea(t.id); return; }
  if (d.editatarea) { UI.editTarea = d.editatarea; refrescarTarea(d.editatarea); setTimeout(() => $('#et_titulo')?.focus(), 30); return; }
  if (d.guardatarea) {
    const id = d.guardatarea, ed = { titulo: $('#et_titulo').value.trim(), detalle: $('#et_detalle').value.trim() }; if ($('#et_tipo')) ed.tipo = $('#et_tipo').value; if ($('#et_copy')) ed.copy = $('#et_copy').value;
    const propia = Object.values(p.propias || {}).flat().find(x => x.id === id);
    if (propia) Object.assign(propia, ed); else { p.edTarea = p.edTarea || {}; p.edTarea[id] = ed; }
    UI.editTarea = null; guardar(); refrescarTarea(id); return;
  }
  if (d.restauratarea) { delete p.edTarea[d.restauratarea]; UI.editTarea = null; guardar(); refrescarTarea(d.restauratarea); return; }
  if (d.quitatarea) {
    const id = d.quitatarea; const dias = p.propias || {};
    for (const k in dias) { const i = dias[k].findIndex(x => x.id === id); if (i >= 0) { dias[k].splice(i, 1); guardar(); render(); return; } }
    p.ocultas = p.ocultas || {}; p.ocultas[id] = true; guardar(); const y = scrollY; render(); scrollTo(0, y); toast('Tarea quitada'); return;
  }
  if (d.agregatarea !== undefined) { p.propias = p.propias || {}; const k = d.agregatarea; const nt = { id: 'u' + uid(), tipo: 'post', titulo: 'Nueva tarea', detalle: '', copy: '' }; (p.propias[k] = p.propias[k] || []).push(nt); UI.editTarea = nt.id; guardar(); refrescarTarea(nt.id); setTimeout(() => { const el = $('#et_titulo'); el?.focus(); el?.select(); }, 30); return; }
  if (d.irpitch) { UI.vista = 'mas'; UI.sub = 'pitch'; render(); scrollTo(0, 0); return; }
  if (d.pidioma) { pitchDe(p).idioma = d.pidioma; pitchDe(p).edit = {}; guardar(); render(); return; }
  if (d.pmood) { const pi = pitchDe(p); const i = pi.moods.indexOf(d.pmood); if (i >= 0) pi.moods.splice(i, 1); else { pi.moods.push(d.pmood); if (pi.moods.length > 2) pi.moods.shift(); } guardar(); render(); return; }
  if (d.pobj) { const pi = pitchDe(p); const i = pi.objetivos.indexOf(d.pobj); if (i >= 0) pi.objetivos.splice(i, 1); else pi.objetivos.push(d.pobj); guardar(); render(); return; }
  if (d.copyfrom) { const ta = $(`[data-pitchedit="${d.copyfrom}"]`); if (ta) copiar(ta.value); return; }
  if (d.adotra) { p.adsVar = p.adsVar || {}; const a = anunciosDe(p).find(x => x.id === d.adotra); p.adsVar[a.id] = a.vi + 1; if (p.adsEdit) delete p.adsEdit[a.id]; guardar(); const y = scrollY; render(); scrollTo(0, y); return; }
  if (d.adreset) { delete p.adsEdit[d.adreset]; guardar(); const y = scrollY; render(); scrollTo(0, y); return; }
  if (d.pitchotra) { const pi = pitchDe(p); const k = d.pitchotra; ['', 'h', 's', 'p', 'c'].forEach(sfx => { pi.var[k + sfx] = (pi.var[k + sfx] || 0) + 1 + (sfx ? fnv(k + sfx + (pi.var[k] || 0)) % 2 : 0); }); delete pi.edit[k]; guardar(); const y = scrollY; render(); scrollTo(0, y); return; }
  if (d.pitchreset) { delete pitchDe(p).edit[d.pitchreset]; guardar(); render(); return; }
  if (d.irsmart) { UI.vista = 'mas'; UI.sub = 'smart'; render(); scrollTo(0, 0); return; }
  if (d.irmsg) { UI.vista = 'msg'; render(); setTimeout(() => $('#msg-' + d.irmsg)?.scrollIntoView({ behavior: 'smooth' }), 50); return; }
  if (d.copy !== undefined) { copiar(d.copy); return; }
  if (d.share !== undefined) { try { await navigator.share({ text: d.share }); } catch {} return; }
  if (d.tono) { UI.tono = d.tono; render(); return; }
  if (d.delmet) { p.metricas = p.metricas.filter(m => m.id !== d.delmet); guardar(); render(); return; }
  if (d.quitaautor !== undefined) { regDe(p).autores.splice(+d.quitaautor, 1); guardar(); render(); return; }
  if (d.diag) { const r = regDe(p); r.diag.resp[d.diag] = d.v; if (d.diag === 'origen' && d.v === 'prim') delete r.diag.resp.nPrim; r.diag.paso++; guardar(); render(); scrollTo(0, 0); return; }
  if (d.gauto || d.gopt !== undefined) { usarGuia(d.gauto ? null : d.gopt); return; }
  if (d.guardaper) { const o = objReg(regDe(p), d.guardaper); toast(guardarPersona(o) ? 'Guardado para tus próximas canciones' : 'Falta al menos nombre y primer apellido'); render(); return; }
  if (d.quitaprim !== undefined) { regDe(p).primExtra.splice(+d.quitaprim, 1); guardar(); render(); return; }
  if (d.abrir) { S.actual = d.abrir; guardar(); ED.sel = null; ED.hist = []; ED.fut = []; UI.vista = 'plan'; render(); scrollTo(0, 0); return; }
  if (d.duplicar) { modal(formProyecto(null, { base: d.duplicar, tipo: S.proyectos.find(x => x.id === d.duplicar)?.tipo })); return; }
  if (d.impulsar) { modal(formProyecto(null, { tipo: 'catalogo', desde: d.impulsar, estilo: 'parecida' })); return; }
  if (d.borralanz) { const x = S.proyectos.find(y => y.id === d.borralanz); confirmar(`¿Borrar “${x.titulo}” de este dispositivo? Se pierde su plan, textos y registro.`, 'Borrar', () => { S.proyectos = S.proyectos.filter(y => y.id !== x.id); if (S.actual === x.id) S.actual = S.proyectos[0]?.id || null; guardar(); if (!S.proyectos.length) UI.vista = 'plan'; render(); }); return; }
  if (d.borraper) { S.personas = (S.personas || []).filter(x => x.id !== d.borraper); guardar(); render(); return; }
  switch (d.act) {
    case 'diagAtras': { const r = regDe(p); r.diag.paso = Math.max(0, r.diag.paso - 1); guardar(); render(); break; }
    case 'diagReset': { const r = regDe(p); r.diag = { paso: 0, resp: r.diag.resp || {}, listo: false }; guardar(); render(); scrollTo(0, 0); break; }
    case 'diagFin': aplicarDiag(p); guardar(); render(); scrollTo(0, 0); setTimeout(() => $('#r_titulo')?.focus(), 80); break;
    case 'guiaOff': UI.guia = false; $('#guia')?.remove(); { const t = $('#guiaToggle'); if (t) t.checked = false; } break;
    case 'guiaSig': { const els = $$('[data-r],[data-per]').filter(e => e.type !== 'checkbox' && e.offsetParent); const i = els.findIndex(e => e.id === UI.campo?.id); const n = els[i + 1]; if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'center', behavior: 'smooth' }); } break; }
    case 'nuevo': modal(formProyecto()); break;
    case 'nuevoCat': modal(formProyecto(null, { tipo: 'catalogo' })); break;
    case 'editar': modal(formProyecto(p)); break;
    case 'cerrarModal': cerrarModal(); break;
    case 'ics': exportarICS(p); break;
    case 'irHoy': { const el = $('.day.today') || $('#dia0') || $('#dia1'); el?.scrollIntoView({ behavior: 'smooth' }); break; }
    case 'porExport': exportPortada(p); break;
    case 'clipPrev': prevClipAudio(); break;
    case 'clipExport': exportClip(p); break;
    case 'clipBajar': if (CLIP.resultado) descargar(CLIP.resultado.blob, CLIP.resultado.nombre); break;
    case 'clipShare': try { await navigator.share({ files: [new File([CLIP.resultado.blob], CLIP.resultado.nombre, { type: CLIP.resultado.blob.type })] }); } catch { toast('No se pudo compartir el archivo'); } break;
    case 'cancelaTarea': { const id = UI.editTarea; UI.editTarea = null; const pr = Object.values(p.propias || {}).flat().find(x => x.id === id); if (pr && pr.titulo === 'Nueva tarea' && !pr.detalle) { for (const k in p.propias) p.propias[k] = p.propias[k].filter(x => x.id !== id); guardar(); } refrescarTarea(id); break; }
    case 'restauraOcultas': p.ocultas = {}; guardar(); render(); break;
    case 'revolverPlan': confirmar('¿Revolver todo el plan? Cambia ideas y textos que no hayas editado ni completado.', 'Revolver', () => { p.var = {}; p.cv = {}; const sal = uid(); planBase(p).forEach(dd => dd.tareas.forEach(t => { if (p.hecho[t.id] || p.edTarea?.[t.id]) return; const n = variantes(t).length; p.var[t.id] = mezcla(sal + t.id) % n; p.cv[t.id] = mezcla(sal + t.id + 'c'); })); guardar(); render(); toast('Plan revuelto'); }); break;
    case 'pitchTodo': { const pi = pitchDe(p); const tocadas = Object.keys(pi.edit).length; const hacer = () => { ['spotify', 'dsp', 'shAsunto', 'submithub', 'groover', 'grooverPers'].forEach(k => ['', 'h', 's', 'p', 'c'].forEach(sfx => { pi.var[k + sfx] = (pi.var[k + sfx] || 0) + 1 + fnv(k + sfx + Date.now()) % 3; })); pi.edit = {}; guardar(); const y = scrollY; render(); scrollTo(0, y); }; tocadas ? confirmar(`Tienes ${tocadas} texto(s) editado(s) a mano. ¿Reemplazarlos con versiones nuevas?`, 'Cambiar todos', hacer) : hacer(); break; }
    case 'smGen': generarSmart(p); break;
    case 'smUsar': p.link = smartDe(p).url; guardar(); toast('Listo: tus textos y mensajes ya usan tu smart link'); render(); break;
    case 'agregaPrim': { const r = regDe(p); r.primExtra.push({ titulo: '', autor: '' }); guardar(); refrescarConFoco(`primExtra_${r.primExtra.length - 1}_titulo`); break; }
    case 'agregaAutor': { const r = regDe(p); r.autores.push(autorVacio()); guardar(); render(); break; }
    case 'pdfRegistro': pdfRegistro(p); break;
    case 'imprimirRegistro': {
      const r = regDe(p); const suma = r.autores.reduce((a, x) => a + (num(x.pct) || 0), 0);
      if (Math.abs(suma - 100) > 0.01) { toast(`Los porcentajes suman ${suma}%; deben sumar 100%`); break; }
      $('#print').innerHTML = hojaRegistro(p);
      try { window.print(); } catch { toast('Tu navegador no permite imprimir desde aquí'); }
      break;
    }
    case 'borrar': confirmar(`¿Borrar el lanzamiento “${p.titulo}” de este dispositivo?`, 'Borrar', () => { S.proyectos = S.proyectos.filter(x => x.id !== p.id); S.actual = S.proyectos[0]?.id || null; guardar(); UI.vista = 'plan'; render(); }); break;
    case 'verificarLic': { const e2 = $('#actErr'); if (e2) e2.textContent = 'Verificando…'; await LIC.revisar(true); if (S.activado && LIC.vencida() && e2) e2.textContent = LIC.MOTIVOS.red; break; }
    case 'pegarCodigo': { try { const c = codigoEnTexto(await navigator.clipboard.readText()); if (c) { $('#codigo').value = c; $('#actErr').textContent = ''; const d = $('#licDatos'); if (d) d.hidden = c.startsWith('AL'); } else $('#actErr').textContent = 'No encontré un código en lo que copiaste.'; } catch { $('#actErr').textContent = 'Tu navegador no dejó pegar. Escríbelo a mano.'; } break; }
    case 'actualizar': {
      toast('Buscando…'); { const v = await versionServidor(); if (v && v !== APP_VERSION) { forzarActualizacion(); break; } } const r = await cargarContenido(true);
      const man = await manifiestoFormatos();
      if (man) { const pend = Object.values(man.formatos).filter(x => x.archivo && !x.revisar); await Promise.all(pend.map(x => fetch(x.archivo, { cache: 'reload' }).catch(() => {}))); }
      if (r.error) toast('Sin conexión. Inténtalo más tarde.'); else { C = r.c; toast((r.nuevo ? 'Contenido actualizado a la versión ' + C.version : 'Contenido al día') + (man ? ' · formatos INDAUTOR revisados el ' + man.actualizado : '')); render(); }
      break;
    }
    case 'exportar': descargar(new Blob([JSON.stringify({ app: 'antena-lanzamiento', fecha: new Date().toISOString(), proyectos: S.proyectos, personas: S.personas || [], contratos: S.contratos || [], partes: S.partes || [] }, null, 1)], { type: 'application/json' }), `Respaldo Primer Play ${isoLocal(hoy0())}.json`); break;
    case 'importar': {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
      inp.onchange = async () => { try { const j = JSON.parse(await inp.files[0].text()); if (!Array.isArray(j.proyectos)) throw 0; const ids = new Set(S.proyectos.map(x => x.id)); j.proyectos.forEach(x => { if (!ids.has(x.id)) S.proyectos.push(x); }); (j.personas || []).forEach(x => guardarPersona(x)); { const ic = new Set((S.contratos || []).map(x => x.id)); S.contratos = (S.contratos || []).concat((j.contratos || []).filter(x => !ic.has(x.id))); const np = new Set((S.partes || []).map(x => (x.nombre || '').toLowerCase())); S.partes = (S.partes || []).concat((j.partes || []).filter(x => !np.has((x.nombre || '').toLowerCase()))); } S.actual = S.actual || S.proyectos[0]?.id; guardar(); toast('Respaldo restaurado'); render(); } catch { toast('Ese archivo no es un respaldo válido'); } };
      inp.click(); break;
    }
  }
});
document.addEventListener('change', e => {
  const t = e.target; const p = P();
  if (t.id === 'q_base') { $('#modal > div').innerHTML = formProyecto(null, { base: t.value, tipo: $('input[name=q_tipo]:checked')?.value }); return; }
  if (t.name === 'q_tipo') { const c = t.value === 'catalogo'; $('#catBox').hidden = !c; $('#lblFecha').textContent = c ? 'Fecha en que se publicó' : 'Fecha de estreno'; $$('input[name=q_tipo]').forEach(r => r.closest('label').classList.toggle('on', r.checked)); $('#fProy button.pri').textContent = c ? 'Crear mi campaña de impulso' : 'Crear mi plan'; return; }
  if (t.id === 'q_motivo') { const m = (C.motivos || []).find(x => x.id === t.value); $('#motivoDesc').textContent = m?.d || ''; return; }
  if (t.name === 'q_estilo') { $$('input[name=q_estilo]').forEach(r => r.closest('label').style.borderColor = r.checked ? 'var(--red)' : 'var(--line)'); return; }
  if (t.id === 'selProy') { S.actual = t.value; guardar(); ED.sel = null; ED.hist = []; ED.fut = []; render(); return; }
  if (!p) return;
  if (t.dataset.hecho) { p.hecho[t.dataset.hecho] = t.checked; guardar(); render(); return; }
  if (t.dataset.pre) { p.pre[t.dataset.pre] = t.checked; guardar(); render(); return; }
  if (t.dataset.adsok) { p.adsOk[t.dataset.adsok] = t.checked; guardar(); render(); return; }
  if (t.dataset.r) {
    const r = regDe(p); let v = t.value;
    if (t.dataset.r === 'titular') v = v.startsWith('Sí') ? 'autores' : 'otro';
    r[t.dataset.r] = v; guardar(); if (['estado', 'origen', 'titular', 'tipo'].includes(t.dataset.r)) { refrescarConFoco(t.id); return; } setTimeout(() => { if (document.activeElement === t) mostrarGuia(t); }, 0); return;
  }
  if (t.dataset.adedit) { const a = anunciosDe(p).find(x => x.id === t.dataset.adedit); p.adsEdit = p.adsEdit || {}; p.adsEdit[a.id] = { texto: a.texto, titulo: a.titulo, ...(p.adsEdit[a.id] || {}), [t.dataset.campo]: t.value }; guardar(); const y = scrollY; render(); scrollTo(0, y); return; }
  if (t.dataset.pien) { pitchDe(p).en[t.dataset.pien] = t.value; guardar(); const y = scrollY; render(); scrollTo(0, y); return; }
  if (t.dataset.pi) { pitchDe(p)[t.dataset.pi] = t.value; guardar(); const y = scrollY; render(); scrollTo(0, y); return; }
  if (t.dataset.smart) { smartDe(p).links[t.dataset.smart] = t.value.trim(); guardar(); return; }
  if (t.id === 'smColor') { smartDe(p).color = t.value; guardar(); return; }
  if (t.id === 'smMsg') { smartDe(p).msg = t.value; guardar(); return; }
  if (t.id === 'smCred') { smartDe(p).credito = t.checked; guardar(); return; }
  if (t.id === 'smPega') { const u = t.value.trim(); const k = detectarPlataforma(u); if (!k) { toast('No reconocí la plataforma; pégalo en su casilla'); return; } smartDe(p).links[k] = u; guardar(); toast('Agregado en ' + PLATAFORMAS.find(x => x[0] === k)[1]); refrescarConFoco('sm_' + k); return; }
  if (t.id === 'guiaToggle') { UI.guia = t.checked; if (!t.checked) $('#guia')?.remove(); return; }
  if (t.dataset.cargar !== undefined) { const g = (S.personas || []).find(x => x.id === t.value); if (g) { const a = regDe(p).autores[+t.dataset.cargar]; Object.assign(a, copiaPersona(g)); g.usado = Date.now(); guardar(); toast('Datos cargados: revísalos'); refrescarConFoco('autores_' + t.dataset.cargar + '_nombre'); } return; }
  if (t.dataset.per !== undefined) {
    const o = objReg(regDe(p), t.dataset.per); const k = t.dataset.k; if (!o) return;
    o[k] = t.type === 'checkbox' ? t.checked : k === 'pct' ? (num(t.value) ?? 0) : (['curp', 'rfc'].includes(k) ? t.value.toUpperCase() : t.value);
    guardar();
    if (k === 'activo') { refrescarConFoco(t.id); return; }
    if (k === 'pct') { const st = $('#sumaTag'), su = regDe(p).autores.reduce((a, x) => a + (num(x.pct) || 0), 0); if (st) { st.textContent = `Suma ${su}%`; st.className = 'tag ' + (Math.abs(su - 100) < 0.01 ? '' : 'red'); } }
    setTimeout(() => { if (document.activeElement === t) mostrarGuia(t); }, 0); return;
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'codigo') { const d = $('#licDatos'); if (d) d.hidden = /^\s*AL/i.test(e.target.value); }
  const ta = e.target; if (ta.dataset?.pitchedit) { const p = P(); pitchDe(p).edit[ta.dataset.pitchedit] = ta.value; guardar();
    const n = ta.dataset.unidad === 'pal' ? ta.value.trim().split(/\s+/).filter(Boolean).length : ta.value.length, mx = +ta.dataset.max; const c = $('#cnt_' + ta.dataset.pitchedit);
    if (c) { c.textContent = `${n}${mx ? ' / ' + mx : ''} ${ta.dataset.unidad === 'pal' ? 'palabras' : 'caracteres'}`; c.className = 'tag ' + (mx && n > mx ? 'red' : 'line'); } return; } if (e.target.id === 'msgNombre') { UI.nombreMsg = e.target.value; clearTimeout(UI.tm); UI.tm = setTimeout(() => { const pos = e.target.selectionStart; render(); const el = $('#msgNombre'); el.focus(); el.setSelectionRange(pos, pos); }, 400); } });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'fAct') {
    const c = normalizarCodigo($('#codigo').value);
    if (codigoValido(c)) { S.activado = c; S.lic = null; S.avisoLic = ''; S.licAnterior = null; guardar(); render(); return; }
    const cl = LIC.formato(c), err = $('#actErr');
    if (!cl) { err.textContent = 'Ese código no es válido. Revísalo o pídelo a tu estudio.'; return; }
    const titular = $('#licNombre').value.trim(), correo = $('#licCorreo').value.trim();
    if (!titular) { err.textContent = 'Escribe tu nombre.'; $('#licNombre').focus(); return; }
    const btn = f.querySelector('button.pri'); btn.disabled = true; btn.textContent = 'Activando…'; err.textContent = '';
    let r; try { r = await LIC.rpc('canjear_codigo', { p_codigo: cl, p_titular: titular, p_correo: correo, p_dispositivo: LIC.dispositivo() }); }
    catch (x) { r = { ok: false, motivo: x.message === 'sin_config' ? 'sin_config' : 'red' }; }
    btn.disabled = false; btn.textContent = 'Activar';
    if (!r.ok) { err.textContent = LIC.MOTIVOS[r.motivo] || LIC.MOTIVOS.no_existe; return; }
    S.activado = cl; S.lic = { sesion: r.sesion, ok: Date.now(), tipo: r.tipo, grupo: r.grupo, vence: r.vence, correo: correo.toLowerCase(), titular };
    S.avisoLic = ''; S.licAnterior = null; guardar(); render(); toast('Licencia activada'); return;
  }
  if (f.id === 'fProy') {
    const existente = P() && $('#fProy h2').textContent.startsWith('Datos') ? P() : null;
    const p = leerFormProyecto(existente);
    if (!p.artista || !p.titulo || !p.fecha) return toast('Falta artista, título o fecha');
    if (esCat(p) && parseDia(p.fecha) > hoy0()) return toast('Esa canción todavía no sale: para eso elige “Estreno de canción nueva”');
    if (!existente) {
      const base = S.proyectos.find(x => x.id === ($('#q_base')?.value || ''));
      const estilo = $('input[name=q_estilo]:checked')?.value || 'cero';
      if (base && estilo !== 'cero') heredarCampana(p, base, estilo);
      S.proyectos.push(p); S.actual = p.id; UI.vista = 'plan'; ED.sel = null; ED.hist = []; ED.fut = [];
      toast(base && estilo === 'parecida' ? `Campaña parecida a “${base.titulo}”` : base && estilo === 'distinta' ? 'Campaña con ideas distintas' : 'Plan nuevo listo');
    }
    guardar(); cerrarModal(); render(); scrollTo(0, 0); return;
  }
  if (f.id === 'fMet') {
    const p = P(); const m = { id: uid(), fecha: $('#m_fecha').value || isoLocal(hoy0()) };
    CAMPOS_M.forEach(([k]) => { const el = $('#m_' + k); if (el && el.value !== '') m[k] = num(el.value); });
    if (Object.keys(m).length <= 2) return toast('Captura al menos un dato');
    p.metricas.push(m); guardar(); render(); setTimeout(() => $('.sug')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  }
});
document.addEventListener('focusin', e => { const t = e.target; if (UI.vista === 'mas' && UI.sub === 'registro' && (t.dataset?.r !== undefined || t.dataset?.per !== undefined) && t.type !== 'checkbox') mostrarGuia(t); });
addEventListener('resize', () => { if (UI.vista === 'crear' && UI.crear === 'clip') dibujarOnda(); });

/* ---------- Versión nueva de la app ---------- */
async function versionServidor() { try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) return (await r.json()).app; } catch {} return null; }
async function forzarActualizacion() {
  toast('Actualizando…');
  try { const regs = await navigator.serviceWorker?.getRegistrations?.() || []; await Promise.all(regs.map(r => r.unregister())); } catch {}
  try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch {}
  location.replace(location.pathname.replace(/[^/]*$/, '') + 'index.html?v=' + Date.now());
}
async function revisarVersion() {
  const v = await versionServidor(); if (!v || v === APP_VERSION) return;
  const b = document.createElement('div'); b.className = 'toast on'; b.style.pointerEvents = 'auto'; b.style.bottom = '88px';
  b.innerHTML = `Hay una versión nueva (${esc(v)}). <button class="btn sm pri" style="margin-left:8px" id="btnAct">Actualizar ahora</button>`;
  document.body.appendChild(b); $('#btnAct').onclick = forzarActualizacion;
}

/* Acceso de diagnóstico (solo lectura para pruebas) */
window.__antena = { CLIP, POR, ED, PL, frameDoc, dibujarDoc, docDe, version: () => APP_VERSION };

/* ---------- Arranque ---------- */
(async () => {
  render();
  const r = await cargarContenido(false);
  C = r.c;
  if (!C) { $('#app').innerHTML = '<div class="gate"><h1>Sin conexión</h1><p>La primera vez necesitas internet para descargar el contenido. Conéctate y vuelve a abrir la app.</p></div>'; return; }
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') { try { await navigator.serviceWorker.register('sw.js'); } catch {} }
  revisarVersion();
  LIC.revisar(true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') LIC.revisar(false); });
  addEventListener('online', () => LIC.revisar(LIC.vencida()));
})();
}
