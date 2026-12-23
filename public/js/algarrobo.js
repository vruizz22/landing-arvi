/* ARVI Algarrobo: camino de 1,5 km que avanza con el scroll, Tagadá 3D y pista de autitos chocadores jugable. Sin librerías. */
(function () {
  var A = '/algarrobo-assets/', TAU = Math.PI * 2
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
  var $ = function (s) { return document.querySelector(s) }
  var cl = function (v, a, b) { return Math.max(a, Math.min(b, v)) }
  var img = function (n) { var i = new Image(); i.src = n.indexOf('/') === 0 ? n : A + n + '.webp'; return i }
  var ok = function (i) { return i && i.complete && i.naturalWidth }
  function lienzo(c) { var d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) } var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, w: w, h: h } }
  function cerca(el, fn, m) { if (!('IntersectionObserver' in window)) return fn(true); new IntersectionObserver(function (e) { fn(e[0].isIntersecting) }, { rootMargin: m || '0px' }).observe(el) }
  function mezcla(a, b, t) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t) }).join(',') + ')' }
  function etapa(p, L) { p = cl(p, 0, 1) * (L.length - 1); var i = Math.min(L.length - 2, Math.floor(p)); return mezcla(L[i], L[i + 1], p - i) }

  /* ---------- cabecera, barra y portada ---------- */
  var top = $('#avTop'), barra = $('.av-barra'), isla = $('#avIsla'), hero = $('#avHero')
  function alto() { top.classList.toggle('fija', scrollY > 60); barra.classList.toggle('ver', scrollY > innerHeight * 0.7) }
  alto(); addEventListener('scroll', alto, { passive: true })
  if (!quieto && matchMedia('(hover:hover)').matches) hero.addEventListener('pointermove', function (e) { var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; isla.style.transform = 'translate(' + (-x * 26) + 'px,' + (-y * 16) + 'px)' })

  /* ---------- camino ---------- */
  var ruta = $('.av-ruta'), rc = $('#avRuta'), km = $('#avKm b'), lleg = $('#avLlegada'), rtxt = $('.av-ruta-txt')
  var S = {}; ['s-palm', 's-umb', 's-ball', 's-tent', 's-arch', 's-rear0', 's-rear1', 's-rear2', 's-cloud'].forEach(function (n) { S[n] = img(n); S[n].onload = pide }); S.antes = img('/img/alg-antes.webp'); S.antes.onload = pide
  var FIN = 46, prog = quieto ? 1 : 0, suave = prog, vel = 0, pend = false, visR = false
  function pide() { if (!pend) { pend = true; requestAnimationFrame(cuadro) } }
  function mide() { var r = ruta.getBoundingClientRect(), t = r.height - innerHeight; prog = quieto ? 1 : cl(-r.top / Math.max(1, t) / 0.9, 0, 1); if (visR) pide() }
  addEventListener('scroll', mide, { passive: true }); addEventListener('resize', function () { mide(); pide() })
  cerca(ruta, function (v) { visR = v; if (v) { mide(); pide() } }, '200px')
  function cuadro(ts) {
    pend = false; var dif = prog - suave; vel = dif; suave += quieto ? dif : dif * 0.14; if (Math.abs(dif) < 0.0004) suave = prog
    camino(suave, ts || 0)
    km.textContent = (1.5 * cl(suave / 0.94, 0, 1)).toFixed(1).replace('.', ','); lleg.classList.toggle('llego', suave > 0.93); rtxt.classList.toggle('sale', suave > 0.9)
    if (suave !== prog && visR) pide()
  }
  function camino(p, ts) {
    var L = lienzo(rc), g = L.g, w = L.w, h = L.h, movil = w < 700, yh = h * (movil ? 0.5 : 0.47), F = Math.min(h * 0.62, movil ? w * 1.05 : w * 0.6), D = p * FIN, t = ts / 1000
    var CUR = function (z) { return Math.sin(D * 0.09) * z * z * F * 0.0011 * (1 - cl((p - 0.8) / 0.15, 0, 1)) }
    var X = function (x, z) { return w / 2 + x * F / z + CUR(z) }, Y = function (z) { return yh + 1.35 * F / z }
    var s = g.createLinearGradient(0, 0, 0, yh); s.addColorStop(0, etapa(p, [[25, 184, 255], [58, 150, 240], [70, 62, 160], [23, 30, 92]])); s.addColorStop(1, etapa(p, [[205, 243, 255], [255, 226, 160], [255, 150, 110], [214, 96, 140]])); g.fillStyle = s; g.fillRect(0, 0, w, yh + 2)
    // sol que baja
    var sx = w * (movil ? 0.78 : 0.74), sy = yh * (0.42 + p * 0.62), sr = Math.min(w, h) * 0.075; var gl = g.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 4.5); gl.addColorStop(0, 'rgba(255,236,150,.65)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, yh); g.save(); g.beginPath(); g.rect(0, 0, w, yh - h * 0.045); g.clip(); g.fillStyle = etapa(p, [[255, 214, 60], [255, 190, 50], [255, 120, 70], [255, 100, 90]]); g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill(); g.restore()
    if (ok(S['s-cloud'])) [[0.06, 0.34, 0.16], [0.4, 0.62, 0.11], [0.82, 0.24, 0.15]].forEach(function (c, i) { var cw = Math.max(110, w * c[2]); g.globalAlpha = 1 - p * 0.45; g.drawImage(S['s-cloud'], ((c[0] * w - p * w * (0.12 + i * 0.05) + w * 1.3) % (w * 1.3)) - cw * 0.4, yh * c[1], cw, cw * 0.44); g.globalAlpha = 1 })
    g.fillStyle = etapa(p, [[31, 159, 214], [40, 140, 200], [120, 90, 160], [50, 50, 130]]); g.fillRect(0, yh - h * 0.045, w, h * 0.06)
    g.fillStyle = etapa(p, [[46, 196, 106], [70, 170, 90], [50, 110, 90], [22, 60, 66]]); g.beginPath(); g.moveTo(w * 0.46, yh + 4); g.quadraticCurveTo(w * 0.66, yh - h * 0.1, w * 0.84, yh - h * 0.035); g.quadraticCurveTo(w * 0.93, yh - h * 0.075, w + 4, yh - h * 0.05); g.lineTo(w + 4, yh + 6); g.fill()
    var ar1 = etapa(p, [[247, 207, 122], [246, 190, 110], [222, 140, 110], [96, 74, 122]]), ar2 = etapa(p, [[243, 197, 102], [240, 178, 98], [212, 128, 104], [88, 67, 114]]), ma1 = etapa(p, [[36, 192, 224], [50, 170, 214], [130, 110, 180], [50, 58, 140]]), ma2 = etapa(p, [[31, 179, 214], [44, 160, 204], [122, 102, 172], [45, 52, 130]]), as1 = etapa(p, [[91, 96, 118], [86, 90, 114], [70, 70, 104], [44, 48, 88]]), as2 = etapa(p, [[85, 90, 112], [80, 84, 108], [65, 65, 98], [40, 44, 82]])
    g.fillStyle = ar1; g.fillRect(0, yh, w, h - yh)
    var zn = 1.35 * F / (h - yh) * 0.92, k, a, z1, n
    var Q = function (x0, x1, c) { g.fillStyle = c; g.beginPath(); g.moveTo(X(x0, a), Y(a) + 1); g.lineTo(X(x1, a), Y(a) + 1); g.lineTo(X(x1, z1), Y(z1)); g.lineTo(X(x0, z1), Y(z1)); g.fill() }
    for (k = 46; k >= 0; k--) { a = k + 1 - (D % 1); z1 = a + 1; if (z1 < zn) continue; a = Math.max(zn, a); n = Math.floor((k + Math.floor(D)) / 2) % 2; if (n) Q(-60, 60, ar2); Q(-60, -3.2, n ? ma1 : ma2); Q(-3.45, -2.95, '#fff'); Q(-1.72, 1.72, n ? '#FF2F4D' : '#fff'); Q(-1.48, 1.48, n ? as1 : as2); if ((k + Math.floor(D)) % 4 < 2) Q(-0.055, 0.055, '#fff') }
    var O = [], P = function (nom, x, z, alto_) { if (z > zn * 0.86 && z < 50) O.push([z, function () { var i = S[nom]; if (!ok(i)) return; var hh = alto_ * F / z, ww = hh * i.naturalWidth / i.naturalHeight; g.globalAlpha = cl((50 - z) / 6, 0, 1); g.drawImage(i, X(x, z) - ww / 2, Y(z) - hh, ww, hh); g.globalAlpha = 1 }]) }
    var zs = [7.5, 21, 34]; for (k = 0; k < 15; k++) { var zz = ((k * 3.4 - D) % 51 + 51) % 51 + 0.6, izq = k % 2 === 0, zm = zz + D, tapa = zs.some(function (q, qi) { return (izq ? qi !== 1 : qi === 1) && zm > q - 5.4 && zm < q + 1.2 }); if (!tapa) P('s-palm', k % 2 ? 2.55 : -2.6, zz, 3); if (k % 3 === 0) P(['s-umb', 's-ball', 's-tent'][(k / 3) % 3 | 0], 4, zz + 1.2, [1.7, 0.8, 2.6][(k / 3) % 3 | 0]) }
    P('s-arch', 0, FIN + 5.2 - D, 3.5)
    letrero(O, movil ? -1.15 : -2.7, 7.5 - D, 'Aquí estuvimos 14 años', '#fff', '#0C1030', S.antes); letrero(O, movil ? 1.5 : 2.6, 21 - D, 'Hacia Mirasol', '#0F7A3A', '#fff'); letrero(O, movil ? -1.5 : -2.7, 34 - D, 'Ya casi', '#FFC107', '#0C1030')
    function letrero(O, x, z, txt, c, ink, foto) { if (z < zn * 0.86 || z > 48) return; O.push([z, function () { var u = F / z, W = (foto ? 2.5 : 2.3) * u, H = (foto ? 2.05 : 0.78) * u, px = X(x, z), by = Y(z), y0 = by - H - 0.62 * u; g.globalAlpha = cl((48 - z) / 6, 0, 1); g.fillStyle = '#B9C1D2'; g.fillRect(px - W * 0.32, y0 + H * 0.5, 0.07 * u, by - y0 - H * 0.5); g.fillRect(px + W * 0.32 - 0.07 * u, y0 + H * 0.5, 0.07 * u, by - y0 - H * 0.5); var R = 0.12 * u; g.fillStyle = c; caja(g, px - W / 2, y0, W, H, R); g.fill(); g.lineWidth = Math.max(1.5, 0.035 * u); g.strokeStyle = ink; caja(g, px - W / 2 + 0.06 * u, y0 + 0.06 * u, W - 0.12 * u, H - 0.12 * u, R * 0.7); g.stroke(); if (foto && ok(foto)) { g.save(); caja(g, px - W / 2 + 0.13 * u, y0 + 0.13 * u, W - 0.26 * u, H - 0.62 * u, R * 0.5); g.clip(); var iw = W - 0.26 * u, ih = iw * foto.naturalHeight / foto.naturalWidth; g.drawImage(foto, px - iw / 2, y0 + 0.13 * u - (ih - (H - 0.62 * u)) * 0.6, iw, ih); g.restore() } g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; var fs = (foto ? 0.27 : 0.36) * u; g.font = '400 ' + fs + 'px "Lilita One",sans-serif'; var tw = g.measureText(txt).width; if (tw > W * 0.86) { fs *= W * 0.86 / tw; g.font = '400 ' + fs + 'px "Lilita One",sans-serif' } g.fillText(txt, px, foto ? y0 + H - 0.29 * u : y0 + H / 2 + fs * 0.04); g.globalAlpha = 1 }]) }
    O.sort(function (a, b) { return b[0] - a[0] }).forEach(function (o) { o[1]() })
    // autito
    var ch = Math.min(h * 0.34, movil ? w * 0.52 : 330), cx = w / 2 + Math.sin(D * 0.35) * w * 0.02, cy = h * (movil ? 0.86 : 0.93) - (p > 0.93 ? cl((p - 0.93) / 0.07, 0, 1) * h * (movil ? 0.16 : 0.2) : 0), giro = Math.sin(D * 0.35 + 0.9), s0 = S[Math.abs(giro) < 0.45 || p > 0.95 ? 's-rear0' : giro > 0 ? 's-rear1' : 's-rear2'], esc = p > 0.93 ? 1 - cl((p - 0.93) / 0.07, 0, 1) * 0.3 : 1; ch *= esc
    if (ok(s0)) { g.fillStyle = 'rgba(10,14,40,.32)'; g.beginPath(); g.ellipse(cx, cy - ch * 0.17, ch * 0.4, ch * 0.07, 0, 0, TAU); g.fill(); var sal = Math.abs(vel) > 0.0008 ? Math.abs(Math.sin(t * 20)) * 4 : 0; g.drawImage(s0, cx - ch * 0.441, cy - ch - sal, ch * 0.882, ch) }
  }
  function caja(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
  if (document.fonts && document.fonts.load) document.fonts.load('400 20px "Lilita One"').then(pide)

  var cop = $('#avCopiar')
  cop.addEventListener('click', function () { var listo = function () { cop.textContent = 'Dirección copiada'; setTimeout(function () { cop.textContent = 'Copiar dirección' }, 2400) }; if (navigator.clipboard) navigator.clipboard.writeText(cop.dataset.dir).then(listo, function () { cop.textContent = 'No se pudo copiar. Mantén apretada la dirección.' }); else cop.textContent = 'Mantén apretada la dirección para copiarla' })

  /* ---------- Tagadá 3D ---------- */
  var tg = $('#avTagada'), tv = false, tf = 0, tl = 0
  function pon(i) { tg.style.backgroundPosition = (i % 6) * 20 + '% ' + Math.floor(i / 6) * 25 + '%' }
  function gira(ts) { if (!tv) return; if (ts - tl > 42) { tl = ts; tf = (tf + 1) % 30; pon(tf); var b = Math.abs(Math.sin(ts / 283)); tg.style.transform = 'translateY(' + (-b * 16) + 'px) rotate(' + Math.sin(ts / 566) * 2.5 + 'deg)' } requestAnimationFrame(gira) }
  pon(0); cerca(tg, function (v) { if (v) tg.classList.add('lista') }, '900px'); if (!quieto) cerca(tg, function (v) { if (v && !tv) { tv = true; requestAnimationFrame(gira) } else tv = v })

  /* ---------- pista de autitos ---------- */
  var pc = $('#avJuego'), marc = $('#avChoques'), Au = null, visP = false, corre = false, N = 0, pum = [], chis = [], meta = null, tecl = {}, ult = 0, M = { w: 14, h: 8 }, U = 60, R0 = 1.12
  var autos = [['y', -3, 0.4, 0.2], ['r', 3, 0.8, 0.7], ['b', -1, 2, 0.4], ['g', 1.6, -1.8, 0.1]].map(function (a) { return { v: a[0], x: a[1], y: a[2], a: a[3], vx: 0, vy: 0, g: 0, t: Math.random() * 9 } })
  cerca(pc, function (v) { if (v && !Au) { Au = { y: img('auto-y'), r: img('auto-r'), b: img('auto-b'), g: img('auto-g') } } visP = v; if (v && !corre) { corre = true; ult = performance.now(); requestAnimationFrame(juego) } }, '300px')
  function mundo(w, h) { U = w < 700 ? w / 7.4 : w / 14; M.w = w / U; M.h = h / (U * 0.5) }
  function pos(e) { var r = pc.getBoundingClientRect(); meta = { x: (e.clientX - r.left) / U - M.w / 2, y: (r.height / 2 - (e.clientY - r.top)) / (U * 0.5) - 1.2, t: performance.now() } }
  pc.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) pos(e) }); pc.addEventListener('pointerdown', pos); pc.addEventListener('pointerleave', function () { meta = null })
  pc.addEventListener('touchmove', function (e) { if (e.touches[0] && e.cancelable) { var t = e.touches[0]; if (toq) { var dx = Math.abs(t.clientX - toq.x), dy = Math.abs(t.clientY - toq.y); if (toq.j || dx > dy) { toq.j = true; e.preventDefault(); pos(t) } } } }, { passive: false }); var toq = null
  pc.addEventListener('touchstart', function (e) { var t = e.touches[0]; toq = { x: t.clientX, y: t.clientY, j: false }; pos(t) }, { passive: true }); pc.addEventListener('touchend', function () { toq = null; meta = null })
  var FL = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 }; pc.addEventListener('keydown', function (e) { if (FL[e.key]) { tecl[e.key] = 1; e.preventDefault() } }); pc.addEventListener('keyup', function (e) { delete tecl[e.key] }); pc.addEventListener('blur', function () { tecl = {} })
  function choque(x, y, f, mio) { if (!pum.length || pum[pum.length - 1].t > 0.3) pum.push({ x: x, y: y, t: 0, s: cl(f / 7, 0.6, 1.25) }); if (pum.length > 2) pum.shift(); for (var i = 0; i < 9; i++) chis.push({ x: x, y: y, z: 0.6, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.5) * 9, vz: 2 + Math.random() * 5, t: 0, c: ['#FFE27A', '#fff', '#FF2F4D'][i % 3] }); if (mio) { marc.textContent = ++N; marc.nextSibling.textContent = N === 1 ? ' choque' : ' choques' } }
  function paso(dt) {
    var LX = M.w / 2 - R0 - 0.5, LY = M.h / 2 - 3.1, LB = M.h / 2 - 2.1, i, j, a, b
    autos.forEach(function (c, i) {
      var ax = 0, ay = 0, man = false; c.t += dt
      if (i === 0) { var kx = (tecl.ArrowRight ? 1 : 0) - (tecl.ArrowLeft ? 1 : 0), ky = (tecl.ArrowUp ? 1 : 0) - (tecl.ArrowDown ? 1 : 0); if (kx || ky) { ax = kx; ay = ky; man = true } else if (meta) { var dx = meta.x - c.x, dy = meta.y - c.y, d = Math.hypot(dx, dy); if (d > 0.35) { ax = dx / d; ay = dy / d } man = true } }
      if (!man) { var o = autos[(i + 1 + Math.floor(c.t / 3.4)) % 4]; if (o === c) o = autos[(i + 1) % 4]; var ex = o.x - c.x, ey = o.y - c.y, e = Math.hypot(ex, ey) || 1; ax = ex / e + Math.sin(c.t * 0.9 + i) * 0.9; ay = ey / e + Math.cos(c.t * 1.1 + i * 2) * 0.9; var m = Math.hypot(ax, ay) || 1; ax = ax / m * 0.55; ay = ay / m * 0.55 }
      var K = i === 0 && man ? 15 : 9; c.vx += ax * K * dt; c.vy += ay * K * dt; var fr = Math.exp(-dt * 1.5); c.vx *= fr; c.vy *= fr; c.x += c.vx * dt; c.y += c.vy * dt
      var sp = Math.hypot(c.vx, c.vy); if (sp > 0.5 && c.g < 0.2) { var ob = Math.atan2(c.vx, -c.vy) / TAU, df = ((ob - c.a + 1.5) % 1 + 1) % 1 - 0.5; c.a += df * Math.min(1, dt * 6) } c.a += c.g * dt; c.g *= Math.exp(-dt * 3.2)
      if (c.x > LX) { if (c.vx > 3) c.g += 0.5; c.x = LX; c.vx = -Math.abs(c.vx) * 0.8 } if (c.x < -LX) { if (c.vx < -3) c.g -= 0.5; c.x = -LX; c.vx = Math.abs(c.vx) * 0.8 } if (c.y > LY) { c.y = LY; c.vy = -Math.abs(c.vy) * 0.8 } if (c.y < -LB) { c.y = -LB; c.vy = Math.abs(c.vy) * 0.8 }
    })
    for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) { a = autos[i]; b = autos[j]; var x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y); if (d < R0 * 2 && d > 0.001) { var nx = x / d, ny = y / d, ov = (R0 * 2 - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; var rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv > 0) { var im = rv * 1.08; a.vx -= im * nx; a.vy -= im * ny; b.vx += im * nx; b.vy += im * ny; if (rv > 2.6) { a.g += (Math.random() - 0.5) * 2.2; b.g += (Math.random() < 0.5 ? -1 : 1) * cl(rv * 0.22, 0.6, 2); choque((a.x + b.x) / 2, (a.y + b.y) / 2, rv, i === 0) } } } }
    pum = pum.filter(function (p) { p.t += dt; return p.t < 0.62 }); chis = chis.filter(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= 16 * dt; p.z += p.vz * dt; return p.t < 0.7 && p.z > -0.1 })
  }
  function juego(ts) {
    if (!visP) { corre = false; return } var dt = Math.min(0.033, (ts - ult) / 1000); ult = ts; var L = lienzo(pc), g = L.g, w = L.w, h = L.h; mundo(w, h); if (!quieto || meta || Object.keys(tecl).length) paso(dt)
    var PX = function (x) { return w / 2 + x * U }, PY = function (y) { return h / 2 - y * U * 0.5 }
    g.fillStyle = '#3A4590'; g.fillRect(0, 0, w, h); g.fillStyle = '#4654A8'; var tl_ = U * 1.75, th = tl_ * 0.5, i, j; for (j = 0; j * th < h; j++) for (i = -1; i * tl_ < w + tl_; i++) if ((i + j) % 2 === 0) g.fillRect(i * tl_ + (w / 2) % tl_ - tl_ / 2, j * th, tl_, th)
    ;[[0.25, 0.35, '255,226,122'], [0.76, 0.3, '124,216,255'], [0.5, 0.82, '255,122,140']].forEach(function (f, q) { var r = Math.max(w, h) * 0.34, fx = f[0] * w + Math.sin(ts / 1800 + q * 2) * w * 0.05, fy = f[1] * h; var gr = g.createRadialGradient(fx, fy, 0, fx, fy, r); gr.addColorStop(0, 'rgba(' + f[2] + ',.26)'); gr.addColorStop(1, 'rgba(' + f[2] + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) })
    // borde de goma
    var bt = U * 0.36; var franja = function (x, y, ww, hh, vert) { g.save(); g.beginPath(); g.rect(x, y, ww, hh); g.clip(); g.fillStyle = '#FFC107'; g.fillRect(x, y, ww, hh); g.fillStyle = '#0C1030'; var pas = U * 0.8, n = (vert ? hh : ww) / pas + 3; for (var i = -2; i < n; i++) { g.beginPath(); if (vert) { g.moveTo(x, y + i * pas); g.lineTo(x, y + i * pas + pas / 2); g.lineTo(x + ww, y + i * pas + pas / 2 + ww); g.lineTo(x + ww, y + i * pas + ww) } else { g.moveTo(x + i * pas, y + hh); g.lineTo(x + i * pas + pas / 2, y + hh); g.lineTo(x + i * pas + pas / 2 + hh, y); g.lineTo(x + i * pas + hh, y) } g.fill() } g.fillStyle = 'rgba(255,255,255,.22)'; if (vert) g.fillRect(x, y, ww * 0.3, hh); else g.fillRect(x, y, ww, hh * 0.3); g.restore() }
    g.fillStyle = 'rgba(8,10,40,.35)'; g.fillRect(0, bt, w, U * 0.3); franja(0, 0, w, bt); 
    autos.slice().sort(function (a, b) { return b.y - a.y }).forEach(function (c) { var x = PX(c.x), y = PY(c.y), H = 3.605 * U, im = Au && Au[c.v]; g.fillStyle = 'rgba(8,10,40,.42)'; g.beginPath(); g.ellipse(x, y + U * 0.1, U * 1.28, U * 0.62, 0, 0, TAU); g.fill(); if (ok(im)) { var f = ((Math.round(c.a * 24) % 24) + 24) % 24; g.drawImage(im, (f % 6) * 380, Math.floor(f / 6) * 380, 380, 380, x - H / 2, y - H * 0.671, H, H) } if (c === autos[0]) { g.save(); g.translate(x, y - H * 0.70 + Math.sin(ts / 220) * 4); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-13, -14); g.lineTo(13, -14); g.lineTo(0, 6); g.fill(); g.restore() } })
    chis.forEach(function (p) { g.globalAlpha = 1 - p.t / 0.7; g.fillStyle = p.c; g.beginPath(); g.arc(PX(p.x), PY(p.y) - p.z * U * 0.87, U * 0.07, 0, TAU); g.fill(); g.globalAlpha = 1 })
    pum.forEach(function (p) { var k = p.t < 0.16 ? p.t / 0.16 * 1.18 : p.t > 0.5 ? (0.62 - p.t) / 0.12 : 1.18 - 0.18 * cl((p.t - 0.16) / 0.1, 0, 1); if (k <= 0) return; g.save(); g.translate(PX(p.x), PY(p.y) - U * 0.9); g.scale(k * p.s, k * p.s); g.rotate(-0.08); [[1.5, '#0C1030'], [1.38, '#FF2F4D'], [1.12, '#FFC107'], [0.84, '#fff']].forEach(function (c, q) { g.beginPath(); for (var i = 0; i < 24; i++) { var a = i * TAU / 24, r = c[0] * U * (i % 2 ? 0.72 : 0.9 + 0.22 * ((i * 7 + q * 3) % 5) / 5); g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r * 0.84) } g.closePath(); g.fillStyle = c[1]; g.fill() }); g.font = '400 ' + U * 0.62 + 'px "Lilita One",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = U * 0.16; g.strokeStyle = '#0B3A20'; g.strokeText('¡PUM!', 0, 0); g.fillStyle = '#FF2F4D'; g.fillText('¡PUM!', 0, 0); g.restore() })
    franja(0, 0, bt, h, true); franja(w - bt, 0, bt, h, true); franja(0, h - bt, w, bt)
    requestAnimationFrame(juego)
  }

  /* ---------- videos y cierre ---------- */
  document.querySelectorAll('.av-play').forEach(function (b) { var v = document.getElementById(b.dataset.video); b.addEventListener('click', function () { document.querySelectorAll('.av-marco video').forEach(function (o) { if (o !== v) o.pause() }); v.controls = true; v.play() }); v.addEventListener('play', function () { b.hidden = true }); v.addEventListener('ended', function () { v.controls = false; v.load(); b.hidden = false }) })
  document.querySelectorAll('video[data-auto]').forEach(function (v) { if (quieto) { v.controls = true; return } cerca(v, function (s) { if (s) { var p = v.play(); if (p && p.catch) p.catch(function () {}) } else v.pause() }) })
  var fa = $('.av-fin-autos'); cerca(fa, function (v) { fa.classList.toggle('choca', v) }, '0px 0px -12% 0px')
})()
