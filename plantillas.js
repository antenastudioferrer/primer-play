/* Primer Play — plantillas editables de imágenes y videos.
   Coordenadas: x, y, w, h en fracción del lienzo (0 a 1). Tamaño de letra (tam) en unidades u = 1% del lado corto.
   Colores: A acento, F fondo, T texto, S secundario, C texto sobre acento, o un color #hex.
   Variables de texto: {titulo} {artista} {extra} {frase} {fecha} {fechaLarga} {dias} {diasTxt} {faltan} {genero} */
(() => {
  const T = (txt, x, y, w, h, o = {}) => ({ tipo: 'texto', txt, x, y, w, h, ...o });
  const R = (x, y, w, h, o = {}) => ({ tipo: 'forma', f: 'rect', x, y, w, h, ...o });
  const O = (x, y, w, h, o = {}) => ({ tipo: 'forma', f: 'circulo', x, y, w, h, ...o });
  const G = (x, y, w, h, dir, color, op, o = {}) => ({ tipo: 'forma', f: 'grad', dir, color, op, x, y, w, h, fijo: true, ...o });
  const F = (x, y, w, h, o = {}) => ({ tipo: 'foto', f: 'rect', x, y, w, h, ...o });
  const AU = (estilo, x, y, w, h, o = {}) => ({ tipo: 'audio', estilo, x, y, w, h, color: 'A', ...o });
  const PB = (x, y, w, h, o = {}) => ({ tipo: 'progreso', x, y, w, h, color: 'T', ...o });
  const an = (e, t0 = 0.3, d) => ({ anim: { e, t0, ...(d ? { d } : {}) } });

  const PALETAS = [
    { n: 'Antena', A: '#e4002b', F: '#0c1220', T: '#ffffff', S: '#f5b700', C: '#ffffff' },
    { n: 'Noche', A: '#7c4dff', F: '#0d0b1e', T: '#ffffff', S: '#22d3ee', C: '#ffffff' },
    { n: 'Arena', A: '#c2410c', F: '#f4ede1', T: '#1c1917', S: '#a16207', C: '#ffffff' },
    { n: 'Menta', A: '#1fb5ad', F: '#0f172a', T: '#f8fafc', S: '#f5b700', C: '#0f172a' },
    { n: 'Rosa', A: '#ff3d7f', F: '#1a0b14', T: '#ffffff', S: '#ffd166', C: '#ffffff' },
    { n: 'Oro', A: '#c9a227', F: '#111111', T: '#f5f0e1', S: '#8c6d1f', C: '#111111' },
    { n: 'Hielo', A: '#2e86de', F: '#eef2f7', T: '#0f172a', S: '#e4002b', C: '#ffffff' },
    { n: 'Neón', A: '#39ff14', F: '#050505', T: '#ffffff', S: '#ff00e6', C: '#000000' },
    { n: 'Terracota', A: '#e07a5f', F: '#3d405b', T: '#f4f1de', S: '#81b29a', C: '#ffffff' },
    { n: 'Mono', A: '#ffffff', F: '#000000', T: '#ffffff', S: '#9a9a9a', C: '#000000' },
    { n: 'Papel', A: '#e4002b', F: '#efe9dd', T: '#111111', S: '#111111', C: '#ffffff' },
    { n: 'Atardecer', A: '#ff6b35', F: '#2b0f3a', T: '#fff3e0', S: '#f7c548', C: '#ffffff' }
  ];

  const CATS = [['todas', 'Todas'], ['portada', 'Portada (distribuidora)'], ['estreno', 'Estreno'], ['cuenta', 'Cuenta regresiva'], ['ya', 'Ya disponible'], ['frase', 'Frase de la canción'], ['minimal', 'Minimal'], ['tipo', 'Tipográficas'], ['elegante', 'Elegantes'], ['urbano', 'Urbanas'], ['retro', 'Retro'], ['mias', 'Mis diseños']];

  const por = [
    { id: 'clasica', n: 'Clásica', cat: ['portada'], pal: 0, fondo: 'foto', vineta: true, capas: [
      G(0, 0.38, 1, 0.62, 'abajo', '#000000', 0.85),
      T('{artista}', 0.07, 0.62, 0.86, 0.06, { fuente: 'Archivo', peso: 600, tam: 4.6, va: 'abajo', op: 0.92 }),
      T('{titulo}', 0.07, 0.69, 0.86, 0.24, { fuente: 'Archivo Black', tam: 13, mayus: true, max: 2, sombra: true, lh: 0.98 })] },
    { id: 'estreno', n: 'Estreno', cat: ['estreno'], pal: 0, fondo: 'foto', capas: [
      G(0, 0, 1, 0.4, 'arriba', '#000000', 0.7), G(0, 0.5, 1, 0.5, 'abajo', '#000000', 0.82),
      T('ESTRENO', 0.07, 0.06, 0.86, 0.14, { fuente: 'Archivo Black', tam: 13, color: 'A' }),
      T('{fechaLarga}', 0.07, 0.2, 0.86, 0.07, { fuente: 'Archivo', peso: 800, tam: 5.5 }),
      T('{artista}', 0.07, 0.66, 0.86, 0.06, { fuente: 'Archivo', peso: 600, tam: 4.4, va: 'abajo' }),
      T('{titulo}', 0.07, 0.73, 0.86, 0.2, { fuente: 'Archivo Black', tam: 11, mayus: true, max: 2, sombra: true })] },
    { id: 'marco', n: 'Marco centrado', cat: ['portada', 'elegante'], pal: 9, fondo: 'foto', capas: [
      R(0, 0, 1, 1, { color: '#000000', op: 0.4, fijo: true }),
      R(0.05, 0.05, 0.9, 0.9, { color: 'T', trazo: 0.5 }),
      T('{titulo}', 0.12, 0.3, 0.76, 0.32, { fuente: 'Playfair Display', tam: 15, alin: 'centro', va: 'centro', max: 3, sombra: true }),
      T('{artista}', 0.12, 0.64, 0.76, 0.06, { fuente: 'Archivo', peso: 600, tam: 4.2, alin: 'centro', mayus: true, esp: 1.5 })] },
    { id: 'banda', n: 'Banda de color', cat: ['portada'], pal: 0, fondo: 'foto', capas: [
      R(0, 0.74, 1, 0.26, { color: 'A' }),
      T('{titulo}', 0.07, 0.765, 0.86, 0.13, { fuente: 'Archivo Black', tam: 11, mayus: true, max: 2, color: 'C' }),
      T('{artista}', 0.07, 0.905, 0.86, 0.06, { fuente: 'Archivo', peso: 600, tam: 4, color: 'C' })] },
    { id: 'revista', n: 'Revista', cat: ['portada', 'elegante'], pal: 0, fondo: 'foto', capas: [
      G(0, 0, 1, 0.4, 'arriba', '#000000', 0.6), G(0, 0.6, 1, 0.4, 'abajo', '#000000', 0.65),
      T('{artista}', 0.04, 0.035, 0.92, 0.2, { fuente: 'Bebas Neue', tam: 24, alin: 'centro', mayus: true, max: 1, sombra: true }),
      R(0.06, 0.235, 0.88, 0.004, { color: 'T' }),
      T('NUEVO SENCILLO', 0.06, 0.73, 0.6, 0.04, { fuente: 'Archivo', peso: 800, tam: 2.8, color: 'A', esp: 2 }),
      T('{titulo}', 0.06, 0.775, 0.62, 0.17, { fuente: 'Playfair Display', tam: 8, max: 2, va: 'abajo', sombra: true })] },
    { id: 'split', n: 'Foto y bloque', cat: ['portada', 'minimal'], pal: 0, fondo: 'color', capas: [
      F(0, 0, 1, 0.64),
      R(0, 0.64, 1, 0.012, { color: 'A' }),
      T('{titulo}', 0.07, 0.69, 0.86, 0.17, { fuente: 'Archivo Black', tam: 10, mayus: true, max: 2 }),
      T('{artista}', 0.07, 0.88, 0.86, 0.06, { fuente: 'Archivo', peso: 600, tam: 4, op: 0.85 })] },
    { id: 'polaroid', n: 'Instantánea', cat: ['retro', 'estreno'], pal: 11, fondo: 'grad', capas: [
      F(0.17, 0.07, 0.66, 0, { ar: 1.18, marco: '#fbfaf6', mpad: 3, mpie: 13, rot: -2.5, sombra: true, pie: '{titulo}', pieFuente: 'Caveat', pieColor: '#1b1b1b' }),
      T('{artista}', 0.1, 0.9, 0.8, 0.05, { fuente: 'Archivo', peso: 700, tam: 4, alin: 'centro', mayus: true, esp: 1 })] },
    { id: 'circulo', n: 'Círculo tipográfico', cat: ['tipo'], pal: 0, fondo: 'color', capas: [
      O(0.285, 0.085, 0.43, 0, { ar: 1, color: 'A', trazo: 0.8 }),
      F(0.3, 0.1, 0.4, 0, { f: 'circulo', ar: 1 }),
      T('{titulo}', 0.06, 0.55, 0.88, 0.33, { fuente: 'Archivo Black', tam: 18, alin: 'centro', va: 'centro', mayus: true, max: 3, lh: 0.95 }),
      T('{artista}', 0.1, 0.9, 0.8, 0.05, { fuente: 'Archivo', peso: 600, tam: 3.6, alin: 'centro', mayus: true, esp: 1, color: 'A' })] },
    { id: 'cine', n: 'Cinematográfico', cat: ['portada', 'elegante'], pal: 9, fondo: 'foto', grano: true, capas: [
      R(0, 0, 1, 0.12, { color: '#000000' }), R(0, 0.88, 1, 0.12, { color: '#000000' }),
      T('{artista}', 0.1, 0.035, 0.8, 0.05, { fuente: 'Archivo', peso: 600, tam: 2.8, alin: 'centro', va: 'centro', mayus: true, esp: 3, color: '#ffffff' }),
      T('{titulo}', 0.06, 0.9, 0.88, 0.08, { fuente: 'Bebas Neue', tam: 7, alin: 'centro', va: 'centro', mayus: true, esp: 1.5, max: 1, color: '#ffffff' })] },
    { id: 'minimal', n: 'Minimal', cat: ['minimal', 'portada'], pal: 9, fondo: 'foto', capas: [
      T('{artista}', 0.06, 0.06, 0.6, 0.05, { fuente: 'Archivo', peso: 700, tam: 3.6, mayus: true, esp: 1, sombra: true }),
      T('{titulo}', 0.36, 0.76, 0.58, 0.18, { fuente: 'Space Grotesk', tam: 7, alin: 'der', va: 'abajo', max: 2, sombra: true })] },
    { id: 'cuenta', n: 'Cuenta regresiva', cat: ['cuenta'], pal: 0, fondo: 'foto', osc: 0.45, capas: [
      T('{faltan}', 0.1, 0.1, 0.8, 0.07, { fuente: 'Archivo', peso: 800, tam: 4.6, alin: 'centro', va: 'abajo', esp: 2 }),
      T('{dias}', 0.1, 0.18, 0.8, 0.36, { fuente: 'Anton', tam: 40, alin: 'centro', va: 'centro', color: 'A', max: 1 }),
      T('{diasTxt}', 0.1, 0.55, 0.8, 0.07, { fuente: 'Archivo', peso: 800, tam: 4.6, alin: 'centro', esp: 2 }),
      R(0.4, 0.655, 0.2, 0.004, { color: 'T' }),
      T('{titulo}', 0.08, 0.69, 0.84, 0.13, { fuente: 'Archivo Black', tam: 8, alin: 'centro', mayus: true, max: 2 }),
      T('{artista} · {fecha}', 0.1, 0.85, 0.8, 0.05, { fuente: 'Archivo', peso: 600, tam: 3.6, alin: 'centro', op: 0.9 })] },
    { id: 'ya', n: 'Ya disponible', cat: ['ya'], pal: 0, fondo: 'foto', capas: [
      G(0, 0.3, 1, 0.7, 'abajo', '#000000', 0.85),
      T('YA DISPONIBLE', 0.07, 0.07, 0.86, 0.06, { fuente: 'Archivo', peso: 800, tam: 3.4, caja: 'A', color: 'C', esp: 1 }),
      T('{artista}', 0.07, 0.6, 0.86, 0.06, { fuente: 'Archivo', peso: 600, tam: 4.4, va: 'abajo' }),
      T('{titulo}', 0.07, 0.67, 0.86, 0.19, { fuente: 'Archivo Black', tam: 12, mayus: true, max: 2, sombra: true }),
      T('Escúchala en todas las plataformas', 0.07, 0.88, 0.86, 0.05, { fuente: 'Archivo', peso: 600, tam: 3.2, op: 0.85 })] },
    { id: 'frase', n: 'Frase de la canción', cat: ['frase'], pal: 0, fondo: 'foto', filtro: 'bn', osc: 0.55, capas: [
      T('“', 0.07, 0.06, 0.3, 0.2, { fuente: 'Playfair Display', tam: 30, color: 'A' }),
      T('{frase}', 0.1, 0.27, 0.8, 0.42, { fuente: 'Playfair Display', tam: 9, max: 6, va: 'centro', lh: 1.15 }),
      R(0.1, 0.735, 0.1, 0.006, { color: 'A' }),
      T('{artista} — {titulo}', 0.1, 0.77, 0.8, 0.06, { fuente: 'Archivo', peso: 600, tam: 3.6 })] },
    { id: 'neon', n: 'Neón', cat: ['urbano', 'retro'], pal: 7, fondo: 'foto', filtro: 'bn', osc: 0.5, capas: [
      T('{titulo}', 0.06, 0.34, 0.88, 0.3, { fuente: 'Monoton', tam: 12, alin: 'centro', va: 'centro', max: 2, mayus: true, color: 'A', brillo: true }),
      T('{artista}', 0.1, 0.68, 0.8, 0.06, { fuente: 'Archivo', peso: 700, tam: 4, alin: 'centro', mayus: true, esp: 3, color: 'S', brillo: true })] },
    { id: 'urbano', n: 'Urbano', cat: ['urbano'], pal: 0, fondo: 'foto', filtro: 'contraste', capas: [
      R(0.04, 0.615, 0.5, 0.075, { color: 'A', rot: -4, op: 0.95 }),
      T('{artista}', 0.06, 0.62, 0.46, 0.065, { fuente: 'Anton', tam: 5, mayus: true, va: 'centro', color: 'C', rot: -4 }),
      T('{titulo}', 0.05, 0.7, 0.9, 0.25, { fuente: 'Permanent Marker', tam: 13, max: 2, rot: -4, sombra: true }),
      T('{extra}', 0.5, 0.06, 0.44, 0.05, { fuente: 'Archivo', peso: 800, tam: 3, alin: 'der', caja: 'S', color: '#111111' })] },
    { id: 'suizo', n: 'Suizo', cat: ['tipo', 'minimal'], pal: 10, fondo: 'color', capas: [
      F(0.5, 0, 0.5, 1),
      T('{titulo}', 0.05, 0.06, 0.42, 0.6, { fuente: 'Archivo Black', tam: 11, max: 5, mayus: true, lh: 0.95 }),
      R(0.05, 0.72, 0.06, 0, { ar: 1, color: 'A' }),
      R(0.05, 0.8, 0.4, 0.003, { color: 'T' }),
      T('{artista}', 0.05, 0.82, 0.42, 0.05, { fuente: 'Archivo', peso: 700, tam: 3.4, mayus: true }),
      T('{genero} · {fecha}', 0.05, 0.88, 0.42, 0.04, { fuente: 'Archivo', peso: 500, tam: 2.6, op: 0.75 })] },
    { id: 'gigante', n: 'Título gigante', cat: ['tipo', 'urbano'], pal: 9, fondo: 'foto', osc: 0.2, capas: [
      T('{artista}', 0.05, 0.05, 0.6, 0.05, { fuente: 'Archivo', peso: 700, tam: 3.4, mayus: true, esp: 1.5, sombra: true }),
      T('{titulo}', 0.03, 0.14, 0.94, 0.83, { fuente: 'Anton', tam: 34, max: 4, mayus: true, va: 'abajo', lh: 0.88, sombra: true })] },
    { id: 'elegante', n: 'Elegante', cat: ['elegante', 'portada'], pal: 5, fondo: 'foto', filtro: 'cine', osc: 0.35, capas: [
      T('{artista}', 0.1, 0.38, 0.8, 0.05, { fuente: 'Archivo', peso: 500, tam: 3, alin: 'centro', mayus: true, esp: 4, va: 'abajo' }),
      R(0.42, 0.445, 0.16, 0.003, { color: 'A' }),
      T('{titulo}', 0.08, 0.47, 0.84, 0.2, { fuente: 'Cormorant Garamond', tam: 13, alin: 'centro', max: 2 })] },
    { id: 'duotono', n: 'Duotono', cat: ['portada', 'retro'], pal: 4, fondo: 'foto', filtro: 'duotono', capas: [
      T('{titulo}', 0.06, 0.06, 0.88, 0.3, { fuente: 'Syne', tam: 13, max: 2, mayus: true, lh: 0.95 }),
      T('{artista}', 0.06, 0.88, 0.88, 0.06, { fuente: 'Archivo', peso: 700, tam: 4, mayus: true, esp: 1, alin: 'der' })] },
    { id: 'retro70', n: 'Retro 70s', cat: ['retro'], pal: 11, fondo: 'color', capas: [
      O(0.12, 0.05, 0.76, 0, { ar: 1, color: 'A' }),
      R(0.12, 0.6, 0.76, 0.022, { color: 'F' }), R(0.12, 0.66, 0.76, 0.03, { color: 'F' }), R(0.12, 0.73, 0.76, 0.04, { color: 'F' }),
      F(0.3, 0.13, 0.4, 0, { f: 'arco', ar: 1.2 }),
      T('{titulo}', 0.06, 0.76, 0.88, 0.13, { fuente: 'Abril Fatface', tam: 10, alin: 'centro', va: 'centro', max: 2 }),
      T('{artista}', 0.1, 0.9, 0.8, 0.05, { fuente: 'Archivo', peso: 700, tam: 3.4, alin: 'centro', mayus: true, esp: 2, color: 'S' })] },
    { id: 'diagonal', n: 'Diagonal', cat: ['urbano', 'estreno'], pal: 0, fondo: 'foto', capas: [
      G(0, 0.55, 1, 0.45, 'abajo', '#000000', 0.8),
      R(-0.1, 0.41, 1.2, 0.13, { color: 'A', rot: -8 }),
      T('{extra}', -0.02, 0.425, 1.04, 0.1, { fuente: 'Anton', tam: 7, alin: 'centro', va: 'centro', mayus: true, rot: -8, color: 'C', max: 1 }),
      T('{titulo}', 0.06, 0.72, 0.88, 0.2, { fuente: 'Archivo Black', tam: 10, mayus: true, max: 2, sombra: true }),
      T('{artista}', 0.06, 0.06, 0.88, 0.05, { fuente: 'Archivo', peso: 700, tam: 3.6, mayus: true, esp: 1, sombra: true })] },
    { id: 'ondas', n: 'Ondas Antena', cat: ['minimal', 'portada'], pal: 0, fondo: 'ondas', capas: [
      T('{artista}', 0.07, 0.68, 0.86, 0.06, { fuente: 'Archivo', peso: 600, tam: 4.4, va: 'abajo' }),
      T('{titulo}', 0.07, 0.75, 0.86, 0.18, { fuente: 'Archivo Black', tam: 12, mayus: true, max: 2 })] },
    { id: 'tarjeta', n: 'Tarjeta', cat: ['estreno', 'minimal'], pal: 1, fondo: 'grad', capas: [
      R(0.1, 0.08, 0.8, 0.84, { color: '#ffffff', radio: 3, sombra: true }),
      F(0.14, 0.12, 0.72, 0, { ar: 0.78, radio: 2 }),
      T('{titulo}', 0.14, 0.7, 0.72, 0.11, { fuente: 'Archivo Black', tam: 6.5, mayus: true, max: 2, color: '#111111' }),
      T('{artista} · {extra}', 0.14, 0.83, 0.72, 0.05, { fuente: 'Archivo', peso: 600, tam: 3, color: '#555555' })] },
    { id: 'envivo', n: 'En vivo', cat: ['estreno'], pal: 4, fondo: 'foto', osc: 0.5, capas: [
      T('EN VIVO', 0.07, 0.07, 0.86, 0.13, { fuente: 'Anton', tam: 12, color: 'A', mayus: true }),
      T('{fechaLarga}', 0.07, 0.21, 0.86, 0.07, { fuente: 'Archivo', peso: 800, tam: 6 }),
      T('{extra}', 0.07, 0.29, 0.86, 0.05, { fuente: 'Archivo', peso: 600, tam: 3.8, op: 0.9 }),
      T('{artista}', 0.07, 0.76, 0.86, 0.17, { fuente: 'Archivo Black', tam: 10, mayus: true, max: 2, va: 'abajo' })] },
    { id: 'plataformas', n: 'En plataformas', cat: ['ya'], pal: 6, fondo: 'color', capas: [
      F(0.08, 0.08, 0.84, 0, { ar: 0.6, radio: 2 }),
      T('{titulo}', 0.08, 0.62, 0.84, 0.12, { fuente: 'Archivo Black', tam: 8.5, mayus: true, max: 2 }),
      T('{artista}', 0.08, 0.745, 0.84, 0.05, { fuente: 'Archivo', peso: 700, tam: 3.6, color: 'A' }),
      T('Spotify · Apple Music · YouTube Music · Deezer · Amazon Music', 0.08, 0.83, 0.84, 0.1, { fuente: 'Archivo', peso: 600, tam: 2.8, max: 2, op: 0.8 })] },
    { id: 'bloques', n: 'Bloques', cat: ['tipo', 'retro'], pal: 0, fondo: 'color', capas: [
      R(0, 0, 1, 0.34, { color: 'A' }),
      T('{artista}', 0.06, 0.05, 0.88, 0.24, { fuente: 'Anton', tam: 14, max: 1, va: 'centro', mayus: true, color: 'C' }),
      F(0, 0.34, 0.5, 0.66),
      R(0.5, 0.34, 0.5, 0.66, { color: 'S' }),
      T('{titulo}', 0.54, 0.4, 0.42, 0.52, { fuente: 'Archivo Black', tam: 9, max: 5, va: 'abajo', mayus: true, color: 'F' })] },
    { id: 'cartel', n: 'Cartel', cat: ['retro', 'estreno'], pal: 10, fondo: 'color', grano: true, capas: [
      T('{artista}', 0.06, 0.04, 0.88, 0.18, { fuente: 'Anton', tam: 17, alin: 'centro', va: 'centro', mayus: true, max: 1 }),
      F(0.1, 0.23, 0.8, 0, { ar: 0.62 }),
      T('{titulo}', 0.06, 0.75, 0.88, 0.1, { fuente: 'DM Serif Display', tam: 8, alin: 'centro', va: 'centro', max: 1, color: 'A' }),
      T('{fechaLarga} · {extra}', 0.06, 0.87, 0.88, 0.05, { fuente: 'Archivo', peso: 700, tam: 3, alin: 'centro', mayus: true, esp: 1 })] }
  ];

  const clip = [
    { id: 'v-ritmo', n: 'Estreno con ritmo', cat: ['estreno'], pal: 0, fondo: 'foto', vineta: true, clip: { mov: 'zoomIn', trans: 'fundido' }, capas: [
      G(0, 0.45, 1, 0.55, 'abajo', '#000000', 0.85),
      T('{extra}', 0.07, 0.06, 0.86, 0.045, { fuente: 'Archivo', peso: 800, tam: 4, caja: 'A', color: 'C', ...an('aparecer', 0.8) }),
      AU('barras', 0.07, 0.6, 0.86, 0.08),
      T('{artista}', 0.07, 0.695, 0.86, 0.045, { fuente: 'Archivo', peso: 600, tam: 4.6, ...an('subir', 0.3) }),
      T('{titulo}', 0.07, 0.745, 0.86, 0.14, { fuente: 'Archivo Black', tam: 12, mayus: true, max: 2, sombra: true, ...an('golpe', 0.5) }),
      PB(0.07, 0.93, 0.86, 0.006)] },
    { id: 'v-letra', n: 'Letra en pantalla', cat: ['frase'], pal: 0, fondo: 'foto', osc: 0.45, clip: { mov: 'mano', trans: 'fundido', filtro: 'bn' }, capas: [
      T('{frase}', 0.1, 0.28, 0.8, 0.38, { fuente: 'Playfair Display', tam: 9, alin: 'centro', va: 'centro', max: 6, lh: 1.15, ...an('escribir', 0.4, 2.5) }),
      T('{artista} — {titulo}', 0.1, 0.71, 0.8, 0.04, { fuente: 'Archivo', peso: 600, tam: 3.6, alin: 'centro', ...an('aparecer', 2.6) }),
      AU('onda', 0.1, 0.79, 0.8, 0.06, { color: 'T' })] },
    { id: 'v-cine', n: 'Cinematográfico', cat: ['elegante'], pal: 9, fondo: 'foto', grano: true, clip: { mov: 'panDer', trans: 'fundido', filtro: 'cine' }, capas: [
      R(0, 0, 1, 0.1, { color: '#000000' }), R(0, 0.9, 1, 0.1, { color: '#000000' }),
      T('{artista}', 0.1, 0.03, 0.8, 0.04, { fuente: 'Archivo', peso: 600, tam: 3, alin: 'centro', va: 'centro', mayus: true, esp: 3, color: '#ffffff', ...an('aparecer', 0.4, 1.2) }),
      T('{titulo}', 0.06, 0.915, 0.88, 0.05, { fuente: 'Bebas Neue', tam: 8, alin: 'centro', va: 'centro', mayus: true, esp: 1.5, max: 1, color: '#ffffff', ...an('aparecer', 1.4, 1.2) }),
      PB(0.2, 0.975, 0.6, 0.003, { color: '#ffffff' })] },
    { id: 'v-anillos', n: 'Anillos de antena', cat: ['minimal'], pal: 0, fondo: 'foto', osc: 0.35, clip: { mov: 'pulso', trans: 'zoom' }, capas: [
      AU('anillos', 0.2, 0.2, 0.6, 0, { ar: 1 }),
      T('{titulo}', 0.08, 0.6, 0.84, 0.12, { fuente: 'Archivo Black', tam: 11, alin: 'centro', mayus: true, max: 2, ...an('subir', 0.4) }),
      T('{artista}', 0.08, 0.73, 0.84, 0.04, { fuente: 'Archivo', peso: 600, tam: 4, alin: 'centro', ...an('aparecer', 0.8) }),
      T('{extra}', 0.2, 0.81, 0.6, 0.04, { fuente: 'Archivo', peso: 800, tam: 3.4, alin: 'centro', caja: 'A', color: 'C', ...an('zoom', 1.1) })] },
    { id: 'v-polaroid', n: 'Instantánea', cat: ['retro'], pal: 11, fondo: 'grad', clip: { mov: 'zoomIn', trans: 'deslizar' }, capas: [
      T('{extra}', 0.1, 0.06, 0.8, 0.05, { fuente: 'Archivo', peso: 800, tam: 4, alin: 'centro', mayus: true, esp: 1, ...an('aparecer', 1) }),
      F(0.13, 0.14, 0.74, 0, { ar: 1.18, marco: '#fbfaf6', mpad: 3, mpie: 14, rot: -2.5, sombra: true, pie: '{titulo}', pieFuente: 'Caveat', pieColor: '#1b1b1b', ...an('zoom', 0.1) }),
      T('{artista}', 0.1, 0.78, 0.8, 0.05, { fuente: 'Archivo', peso: 700, tam: 4.4, alin: 'centro', mayus: true, esp: 1, ...an('subir', 0.7) }),
      AU('barras', 0.25, 0.86, 0.5, 0.05, { color: 'T' })] },
    { id: 'v-neon', n: 'Neón', cat: ['urbano'], pal: 7, fondo: 'foto', osc: 0.5, clip: { mov: 'mano', trans: 'flash', filtro: 'bn' }, capas: [
      T('{titulo}', 0.06, 0.32, 0.88, 0.28, { fuente: 'Monoton', tam: 12, alin: 'centro', va: 'centro', max: 2, mayus: true, color: 'A', brillo: true, ...an('golpe', 0.3) }),
      T('{artista}', 0.1, 0.62, 0.8, 0.05, { fuente: 'Archivo', peso: 700, tam: 4, alin: 'centro', mayus: true, esp: 3, color: 'S', brillo: true, ...an('aparecer', 0.9) }),
      AU('espejo', 0.1, 0.74, 0.8, 0.08, { color: 'A' })] },
    { id: 'v-cuenta', n: 'Cuenta regresiva', cat: ['cuenta'], pal: 0, fondo: 'foto', osc: 0.45, clip: { mov: 'zoomOut', trans: 'fundido' }, capas: [
      T('{faltan}', 0.1, 0.16, 0.8, 0.05, { fuente: 'Archivo', peso: 800, tam: 4.6, alin: 'centro', va: 'abajo', esp: 2, ...an('aparecer', 0.2) }),
      T('{dias}', 0.1, 0.22, 0.8, 0.24, { fuente: 'Anton', tam: 40, alin: 'centro', va: 'centro', color: 'A', max: 1, ...an('zoom', 0.4) }),
      T('{diasTxt}', 0.1, 0.47, 0.8, 0.05, { fuente: 'Archivo', peso: 800, tam: 4.6, alin: 'centro', esp: 2, ...an('aparecer', 0.8) }),
      T('{titulo}', 0.08, 0.62, 0.84, 0.1, { fuente: 'Archivo Black', tam: 9, alin: 'centro', mayus: true, max: 2, ...an('subir', 1.1) }),
      T('{artista} · {fecha}', 0.1, 0.73, 0.8, 0.04, { fuente: 'Archivo', peso: 600, tam: 3.6, alin: 'centro', ...an('aparecer', 1.4) }),
      PB(0.1, 0.92, 0.8, 0.005)] },
    { id: 'v-ya', n: 'Ya disponible', cat: ['ya'], pal: 0, fondo: 'foto', clip: { mov: 'subir', trans: 'deslizar' }, capas: [
      G(0, 0.4, 1, 0.6, 'abajo', '#000000', 0.85),
      T('YA DISPONIBLE', 0.07, 0.07, 0.86, 0.045, { fuente: 'Archivo', peso: 800, tam: 4, caja: 'A', color: 'C', esp: 1, ...an('deslizar', 0.2) }),
      T('{artista}', 0.07, 0.66, 0.86, 0.045, { fuente: 'Archivo', peso: 600, tam: 4.6, ...an('subir', 0.5) }),
      T('{titulo}', 0.07, 0.71, 0.86, 0.13, { fuente: 'Archivo Black', tam: 12, mayus: true, max: 2, sombra: true, ...an('subir', 0.7) }),
      T('Escúchala en todas las plataformas', 0.07, 0.86, 0.86, 0.04, { fuente: 'Archivo', peso: 600, tam: 3.4, op: 0.85, ...an('aparecer', 1.2) }),
      PB(0.07, 0.93, 0.86, 0.006)] },
    { id: 'v-minimal', n: 'Minimal', cat: ['minimal'], pal: 9, fondo: 'foto', clip: { mov: 'zoomIn', trans: 'fundido', int: 'suave' }, capas: [
      T('{artista}', 0.06, 0.06, 0.6, 0.04, { fuente: 'Archivo', peso: 700, tam: 3.6, mayus: true, esp: 1, sombra: true, ...an('aparecer', 0.3, 1) }),
      T('{titulo}', 0.3, 0.72, 0.64, 0.14, { fuente: 'Space Grotesk', tam: 8, alin: 'der', va: 'abajo', max: 2, sombra: true, ...an('subir', 0.8) }),
      AU('onda', 0, 0.88, 1, 0.06, { color: 'T' })] },
    { id: 'v-eq', n: 'Ecualizador', cat: ['urbano'], pal: 4, fondo: 'foto', osc: 0.4, clip: { mov: 'pulso', trans: 'flash' }, capas: [
      T('{titulo}', 0.06, 0.1, 0.88, 0.16, { fuente: 'Archivo Black', tam: 12, alin: 'centro', va: 'centro', mayus: true, max: 2, ...an('golpe', 0.3) }),
      T('{artista}', 0.1, 0.27, 0.8, 0.04, { fuente: 'Archivo', peso: 700, tam: 4, alin: 'centro', mayus: true, esp: 2, color: 'A', ...an('aparecer', 0.7) }),
      AU('espejo', 0.05, 0.44, 0.9, 0.16),
      T('{extra}', 0.25, 0.82, 0.5, 0.04, { fuente: 'Archivo', peso: 800, tam: 3.6, alin: 'centro', caja: 'A', color: 'C', ...an('zoom', 1) })] },
    { id: 'v-urbano', n: 'Urbano', cat: ['urbano'], pal: 0, fondo: 'foto', clip: { mov: 'punch', trans: 'flash', filtro: 'contraste' }, capas: [
      R(0.04, 0.64, 0.5, 0.05, { color: 'A', rot: -4, op: 0.95, ...an('deslizar', 0.2) }),
      T('{artista}', 0.06, 0.643, 0.46, 0.045, { fuente: 'Anton', tam: 5, mayus: true, va: 'centro', color: 'C', rot: -4, ...an('deslizar', 0.3) }),
      T('{titulo}', 0.05, 0.7, 0.9, 0.18, { fuente: 'Permanent Marker', tam: 13, max: 2, rot: -4, sombra: true, ...an('golpe', 0.6) }),
      T('{extra}', 0.5, 0.06, 0.44, 0.04, { fuente: 'Archivo', peso: 800, tam: 3.4, alin: 'der', caja: 'S', color: '#111111', ...an('aparecer', 1) })] },
    { id: 'v-tarjeta', n: 'Tarjeta', cat: ['estreno'], pal: 1, fondo: 'grad', clip: { mov: 'zoomIn', trans: 'fundido' }, capas: [
      R(0.08, 0.12, 0.84, 0.7, { color: '#ffffff', radio: 3, sombra: true, ...an('subir', 0) }),
      F(0.12, 0.145, 0.76, 0, { ar: 1, radio: 2, ...an('subir', 0) }),
      T('{titulo}', 0.12, 0.6, 0.76, 0.08, { fuente: 'Archivo Black', tam: 7, mayus: true, max: 2, color: '#111111', ...an('aparecer', 0.6) }),
      T('{artista}', 0.12, 0.69, 0.76, 0.035, { fuente: 'Archivo', peso: 600, tam: 3.4, color: '#555555', ...an('aparecer', 0.9) }),
      AU('barras', 0.12, 0.74, 0.76, 0.05, { color: 'A' }),
      T('{extra}', 0.1, 0.86, 0.8, 0.05, { fuente: 'Archivo', peso: 800, tam: 4, alin: 'centro', mayus: true, esp: 1, color: '#ffffff', ...an('aparecer', 1.2) })] },
    { id: 'v-gigante', n: 'Título gigante', cat: ['tipo'], pal: 9, fondo: 'foto', osc: 0.25, clip: { mov: 'mano', trans: 'corte' }, capas: [
      T('{artista}', 0.05, 0.05, 0.6, 0.04, { fuente: 'Archivo', peso: 700, tam: 3.4, mayus: true, esp: 1.5, sombra: true, ...an('aparecer', 0.2) }),
      T('{titulo}', 0.03, 0.3, 0.94, 0.62, { fuente: 'Anton', tam: 34, max: 4, mayus: true, va: 'abajo', lh: 0.88, sombra: true, ...an('zoom', 0.4, 0.9) }),
      PB(0.05, 0.95, 0.9, 0.004)] },
    { id: 'v-disco', n: 'Disco girando', cat: ['retro', 'minimal'], pal: 3, fondo: 'color', clip: { mov: 'fijo', trans: 'fundido' }, capas: [
      AU('circulo', 0.1, 0.16, 0.8, 0, { ar: 1, foto: true }),
      T('{titulo}', 0.08, 0.66, 0.84, 0.1, { fuente: 'Archivo Black', tam: 9, alin: 'centro', mayus: true, max: 2, ...an('subir', 0.4) }),
      T('{artista}', 0.08, 0.77, 0.84, 0.04, { fuente: 'Archivo', peso: 600, tam: 4, alin: 'centro', color: 'A', ...an('aparecer', 0.8) }),
      T('{extra}', 0.2, 0.84, 0.6, 0.04, { fuente: 'Archivo', peso: 800, tam: 3.4, alin: 'centro', caja: 'A', color: 'C', ...an('aparecer', 1.2) }),
      PB(0.15, 0.93, 0.7, 0.005)] }
  ];

  window.PLANTILLAS = { por, clip, PALETAS, CATS };
})();
