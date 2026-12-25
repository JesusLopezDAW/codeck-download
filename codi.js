// Codi, la mascota de Codeck, para la página. Es el mismo dibujo que hace el programa en src/mascota.rs, con las mismas
// medidas (partes del ancho, con el centro del cuerpo en 0,0) y los mismos colores. Solo está su forma de siempre, Misterio.
// Si cambia allí, se cambia aquí.
'use strict';
const Codi = (() => {
  const { sin, cos, PI, min, max, abs, floor } = Math, TAU = PI * 2;
  const FONDO = '#123a47', TEXTO = '#ffffff', VERDE = '#3fae4c', AMBAR = '#ebc24e', NARANJA = '#ff9a78', AZUL = '#6aabf1', LILA = '#ae9be3';
  const ORO = '#f9be48', ROSA = '#ff8ca8', PORTATIL = '#39415c', BORDE = '#8e9ac4', TECLA = '#707ba3', GOTA = '#6fbbff', GOTA_BORDE = '#2f7fcb';

  // La llama en la punta y en la base, su borde, la luz de dentro y las manos.
  const SKINS = {
    clasica: ['Clásica', '#d8fff8', '#62cbde', '#3aa3bd', '#f4fffd', '#9deee2'],
    fuego: ['Fuego', '#ff7350', '#ffc552', '#db5433', '#fff7da', '#ffb74f'],
    chicle: ['Chicle', '#ffdceb', '#ff93c0', '#d95b93', '#fff6fa', '#ffb8d6'],
    galaxia: ['Galaxia', '#7fa0ff', '#3a3594', '#7d86ee', '#e6e4ff', '#7b7fe6'],
    bosque: ['Bosque', '#e6ffcc', '#7dce8a', '#4fa667', '#fbfff0', '#b5eba0'],
    nieve: ['Nieve', '#ffffff', '#bad6f7', '#87a8da', '#ffffff', '#e3efff'],
    noche: ['Noche', '#777e9c', '#34384f', '#8f96bc', '#d5d9ee', '#6f7593'],
    corona: ['Corona', '#f3deff', '#ab80f0', '#8459ce', '#fcf7ff', '#d0adfa'],
  };

  // Ojo izquierdo y derecho (abierto, curva y pico), tamaño, boca (ancho, sonrisa y abierta), giro, manos, luz, cuánto se
  // agita, color que pierde, cuánto se aplasta, cuánto se vuelve y salto.
  const postura = (izq, der, tam, boca, giro, manos, luz, agita = 0, gris = 0, plana = 0, vuelta = 0) =>
    [...izq, ...der, tam, ...boca, giro, ...manos, luz, agita, gris, plana, vuelta, 0];
  const TAM = 6, ANCHO = 7, GIRO = 10, MX = 11, MY = 12, NX = 13, NY = 14, LUZ = 15, AGITA = 16, GRIS = 17, PLANA = 18, VUELTA = 19, SALTO = 20;
  const ABIERTO = [1, 0, 0], RISA = [0, 1, 0];
  const ANIMOS = {
    atenta: postura(ABIERTO, ABIERTO, 1.18, [.04, .6, 0], .11, [-.4, .2, .45, -.03], .35),
    trabaja: postura([.85, 0, 0], [.85, 0, 0], 1, [.036, .5, 0], .05, [.12, .31, .32, .25], .1, 1, 0, 0, 1),
    piensa: postura([.62, 0, 0], ABIERTO, 1.06, [.03, -.5, 0], -.07, [-.4, .2, .1, .31], .1, .6),
    avisa: postura(ABIERTO, ABIERTO, 1.32, [.036, 1, .9], -.05, [-.4, .2, .5, -.32], 1),
    contenta: postura(RISA, RISA, 1.15, [.075, 1, 1], 0, [-.45, -.3, .45, -.3], .7),
    mal: postura([0, 0, 1], [0, 0, -1], 1.15, [.055, -1.3, 0], -.08, [-.27, -.13, .27, -.13], -1, 0, 1),
    dormida: postura([0, -.8, 0], [0, -.8, 0], 1.1, [.03, .8, 0], .2, [.06, .32, .22, .29], -.75, 0, 0, .1),
  };
  // Cuánto dura cada gesto hasta que vuelve a empezar.
  const DURA = { contenta: 4.6, avisa: 4, mal: 5, atenta: 6, piensa: 5.6, trabaja: 5, dormida: 12 };

  const curvas = (a, v) => v.flatMap(t => {
    const [bx, by, cx, cy, dx, dy] = t, [ax, ay] = a;
    a = [dx, dy];
    return Array.from({ length: 16 }, (_, i) => {
      const k = i / 16, u = 1 - k, f = (p, q, r, s) => p * u * u * u + q * 3 * u * u * k + r * 3 * u * k * k + s * k * k * k;
      return [(f(ax, bx, cx, dx) - 150) / 200, (f(ay, by, cy, dy) - 170) / 200];
    });
  });
  const CONTORNO = curvas([158, 34], [
    [166, 74, 214, 92, 226, 144], [232, 118, 228, 106, 222, 94], [250, 120, 250, 160, 238, 192], [224, 232, 188, 252, 150, 252],
    [108, 252, 70, 226, 62, 184], [56, 150, 72, 124, 88, 108], [86, 122, 90, 134, 98, 140], [100, 98, 142, 84, 158, 34]]);
  const CARA = curvas([150, 122], [
    [162, 146, 206, 156, 206, 198], [206, 228, 178, 243, 150, 243], [122, 243, 94, 228, 94, 198], [94, 164, 140, 154, 150, 122]]);

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mezcla = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const entre = (v, a, b) => min(b, max(a, v));
  // De 0 a 1 y otra vez a 0.
  const onda = k => sin(entre(k, 0, 1) * PI);
  const resto = (a, b) => ((a % b) + b) % b;

  function mueve(p, animo, t, va) {
    const m = { mira: [0, 0], aplasta: 0, brasas: 0, voltereta: 0, duda: 0, oye: 0 };
    if (animo === 'trabaja') {
      const intro = max(0, va - 4.25) / .75;
      for (const i of [0, 1]) {
        const pulsa = max(0, sin(t * 13 + i * PI)) * (1 - intro), v = .03 * sin(t * (2.3 + i) + i);
        p[MX + i * 2] += v;
        p[MY + i * 2] += .4 * v - .055 * pulsa;
      }
      if (intro > 0) {
        p[NY] -= intro < .6 ? .26 * sin(intro / .6 * PI / 2) : .26 * max(0, 1 - (intro - .6) / .12);
        p[SALTO] += .05 * onda((intro - .7) / .3);
        m.aplasta = .05 * onda(intro / .6);
      }
      m.mira = [.035 + .012 * sin(t * 3), .02 + .025 * onda((resto(t * .21, 1) - .8) / .2)];
      p[SALTO] += .008 * sin(t * 13) * (1 - intro);
      m.brasas = 1;
    } else if (animo === 'piensa') {
      const d = m.duda = entre((va - 3.4) * 4, 0, 1) * entre((5.4 - va) * 4, 0, 1), lado = sin(t * .9);
      m.mira = [.045 * Math.sign(lado) * Math.sqrt(abs(lado)) * (1 - d) - .04 * d, -.045];
      p[GIRO] += .07 * sin(t * 1.5) * (1 - d) + .16 * d;
      p[SALTO] += .012 * sin(t * 3);
      p[NX] += d * (.24 + .03 * sin(t * 18));
      p[NY] -= d * .5;
      p[LUZ] += .35 * d;
      m.brasas = 1;
    } else if (animo === 'avisa' && va < 2) {
      const ve = min(1, va * 5) * min(1, (2 - va) * 3), s = abs(sin(va * 7));
      p[NX] += .11 * sin(va * 14) * ve;
      p[NY] -= .04 * s * ve;
      p[MY] -= .16 * s * ve;
      p[SALTO] += .11 * s * ve;
      p[GIRO] += .07 * sin(va * 7) * ve;
      m.aplasta = .06 * max(0, 1 - s * 2) * ve;
      p[AGITA] += .8 * ve;
      m.brasas = ve;
    } else if (animo === 'contenta' && va < 3.2) {
      p[SALTO] += va < .7 ? .42 * onda(va / .7) : .16 * onda((va - .7) / .45);
      const v = entre((va / .7 - .1) / .8, 0, 1), baila = entre((va - 1.1) * 4, 0, 1) * min(1, (3.2 - va) * 3);
      m.voltereta = TAU * v * v * (3 - 2 * v);
      m.aplasta = va < .7 ? 0 : .15 * max(0, 1 - (va - .7) / .16);
      p[GIRO] += .14 * sin(va * 8) * baila;
      p[SALTO] += .05 * abs(cos(va * 8)) * baila;
      for (const i of [0, 1]) p[MY + i * 2] -= .1 * sin(va * 8 + i * PI) * baila;
      m.brasas = min(1, (3.2 - va) * 2);
      p[AGITA] += .8 * m.brasas;
    } else if (animo === 'mal' && va < 2.4) {
      const ve = onda(va / 2.4);
      p[GIRO] += .11 * sin(va * 6) * ve;
      for (const i of [0, 1]) p[MY + i * 2] -= .05 * sin(va * 12 + i * PI) * ve;
      m.aplasta = .09 * ve;
      p[AGITA] += .7 * ve;
    } else if (animo === 'atenta') {
      const oye = m.oye = min(1, va * 4) * entre((5.2 - va) * 2, 0, 1), asiente = onda((va - 2) / 1.2), baja = max(0, sin(va * 10.5)) * asiente;
      p[GIRO] += (.09 * sin(t * 2.2) + .05) * oye * (1 - asiente);
      p[SALTO] += (.02 * abs(sin(t * 4.4)) - .055 * baja) * oye;
      m.aplasta = .05 * baja * oye;
      p[NX] += .035 * sin(t * 5) * oye;
      p[NY] -= (.05 + .025 * cos(t * 5)) * oye;
      p[MY] -= .04 * abs(sin(t * 4.4)) * oye;
      p[AGITA] += .6 * oye;
      m.brasas = oye;
      m.mira = [-.02 + .05 * oye * sin(t * 1.1), .04];
    } else if (animo === 'dormida') {
      m.aplasta = .06 * sin(t * 1.8);
      p[LUZ] -= .2 * sin(t * 1.8);
      p[GIRO] += .03 * sin(t * .9);
      p[AGITA] += .4;
    }
    if (animo !== 'contenta' && animo !== 'mal' && animo !== 'dormida') {
      const cierra = 1 - .9 * onda(resto(t, 3.1) / .16);
      p[0] *= cierra;
      p[3] *= cierra;
    }
    m.aplasta += p[PLANA];
    return m;
  }

  function dibuja(c, lado, ox, oy, animo, skin, p, t, va, k, cola, quieto) {
    p = p.slice();
    const m = mueve(p, animo, t, va);
    const gris = .42 * entre(p[GRIS], 0, 1), vuelta = p[VUELTA], luz = p[LUZ];
    const [punta, base, filo, dentro] = SKINS[skin].slice(1).map(q => mezcla(q, '#808080', gris));
    const piel = mezcla(mezcla(SKINS[skin][5], '#808080', gris), '#ffffff', .45 * entre(p[GRIS], 0, 1));
    const cara = mezcla(filo, '#0c2230', .7), tinta = mezcla(dentro, '#ffffff', .5), fino = .018;

    const alfa = (a, f) => { const antes = c.globalAlpha; c.globalAlpha = antes * entre(a, 0, 1); f(); c.globalAlpha = antes; };
    const linea = (v, gordo, color, cierra) => {
      c.beginPath();
      v.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
      if (cierra) c.closePath();
      c.lineWidth = gordo; c.strokeStyle = color; c.stroke();
    };
    const forma = (v, color, borde, gordo = fino) => {
      c.beginPath();
      v.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
      c.closePath();
      if (color) { c.fillStyle = color; c.fill(); }
      if (borde) { c.lineWidth = gordo; c.strokeStyle = borde; c.stroke(); }
    };
    const mancha = (x, y, rx, ry, giro, color, borde, gordo = fino) => {
      c.beginPath(); c.ellipse(x, y, max(rx, 0), max(ry, 0), giro, 0, TAU);
      if (color) { c.fillStyle = color; c.fill(); }
      if (borde) { c.lineWidth = gordo; c.strokeStyle = borde; c.stroke(); }
    };
    const texto = (s, x, y, cuerpo, color) => { c.font = `600 ${cuerpo}px Geist, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); };
    const degradado = (y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

    c.save();
    c.translate(ox - .1 * vuelta * lado, oy);
    c.scale(lado, lado);
    c.lineCap = c.lineJoin = 'round';
    // La sombra encoge al saltar.
    const s = entre(1 - p[SALTO] * 1.6, .3, 1);
    alfa(.3 * s, () => mancha(0, .45, .38 * s, .04 * s, 0, '#000000'));

    // Lo que va con el cuerpo. Lo demás se queda en el suelo.
    const cuerpo = f => {
      c.save();
      c.translate(0, -p[SALTO]);
      c.rotate(p[GIRO] + m.voltereta);
      c.translate(0, .4 * m.aplasta);
      c.scale(1 + m.aplasta, 1 - m.aplasta);
      f();
      c.restore();
    };
    const viva = ([x, y]) => {
      const h = entre((-y - .02) / .66, 0, 1), alto = 1 + h * (luz > 0 ? .13 : .3) * luz;
      return [x + (.05 * p[AGITA] * sin(t * 7 + y * 7 + x * 3) + entre(cola[0], -.16, .16) * h) * h, y * alto + entre(cola[1], -.1, .1) * h];
    };

    cuerpo(() => {
      for (const [g, a] of [[.62, .05], [.52, .06], [.43, .07]]) alfa(a * (1 + .6 * luz) * 1.6, () => mancha(0, -.06, g, g, 0, base));
      if (m.brasas > 0) for (let i = 0; i < 4; i++) {
        const v = t * .7 + i / 4, f = resto(v, 1), n = (floor(v) + i * 1.7) * 2.4, q = viva([.04, -.55]);
        alfa(m.brasas * sin(f * PI), () => mancha(q[0] + .13 * sin(n) + .05 * sin(f * 6 + n), q[1] + .08 - .36 * f, .024 * (1 - .6 * f), .024 * (1 - .6 * f), 0, base));
      }
      const v = CONTORNO.map(viva);
      forma(v, degradado(min(...v.map(q => q[1])), .41, punta, base), filo);
      forma(CARA.map(viva).map(([x, y]) => [x + .055 * vuelta, y]), cara, mezcla(cara, filo, .55), .02);
      alfa(.5, () => mancha(-.33, 0, .028, .065, .35, '#ffffff'));
      adorno(skin, { viva, mancha, linea, forma, filo, degradado, c });

      // La cara mira hacia donde mira Codi.
      const cx = m.mira[0] + .085 * vuelta, cy = m.mira[1] - .02;
      for (const [l, i] of [[-1, 0], [1, 3]]) {
        const abre = min(p[i], 1.1), x = l * .115 * (1 - .14 * vuelta) + cx, y = .08 + cy, w = (l > 0 ? 1 - .24 * vuelta : 1) * p[TAM];
        if (abre > .22) {
          alfa(.28, () => mancha(x, y, .07 * w, .092 * abre * p[TAM], 0, piel));
          mancha(x, y, .037 * w, .063 * abre * p[TAM], 0, tinta);
        } else {
          const pico = min(1, abs(p[i + 2]));
          linea(Array.from({ length: 13 }, (_, j) => {
            const u = j / 6 - 1, a = [.063 * u, .052 * p[i + 1] * (u * u - .5)], b = [.043 * Math.sign(p[i + 2]) * (1 - 2 * abs(u)), .053 * u];
            return [x + (a[0] * (1 - pico) + b[0] * pico) * .86, y + (a[1] * (1 - pico) + b[1] * pico) * .86];
          }), .035, tinta);
        }
      }
      // Solo tiene boca al avisar, al celebrar y cuando algo va mal.
      const abre = entre(p[ANCHO + 2], 0, 1), ancho = p[ANCHO], x = cx * .9, y = .165 + cy * .9;
      if (['avisa', 'contenta'].includes(animo) && abre > .08) {
        forma(Array.from({ length: 17 }, (_, i) => [x + cos(i * PI / 16) * ancho * .95, y - .015 + sin(i * PI / 16) * .1 * abre]), tinta, tinta, .02);
        mancha(x, y + .062 * abre, ancho * .55, .03 * abre, 0, ROSA);
      } else if (animo === 'mal') {
        linea(Array.from({ length: 9 }, (_, i) => i / 4 - 1).map(u => [x + ancho * .85 * u, y + .035 * p[ANCHO + 1] * .65 * (.5 - u * u)]), .026, tinta);
      }
      if (animo === 'atenta') {
        for (let i = 0; i < 3; i++) {
          const f = resto(t * .9 + i / 3, 1), r = ((.1 + .075 * i) * (1 - m.oye) + (.36 - .28 * f) * m.oye) * k;
          alfa((i < 2 ? 1 - m.oye : 0) + m.oye * sin(f * PI), () => linea(Array.from({ length: 9 }, (_, j) => (j / 8 - .5) * 1.5 - .2).map(a => [.5 + cos(a) * r, -.06 + sin(a) * r]), .028, piel));
        }
      }
      if (animo === 'mal') {
        const f = va < 2.4 ? resto(va / .8, 1) : 0, y = -.3 + .32 * f * f, g = k * min(1, f * 6 + (va < .8 || va >= 2.4 ? 1 : 0));
        alfa(1 - f ** 4, () => forma(Array.from({ length: 24 }, (_, i) => i * TAU / 24 - PI / 2).map(a => [.5 + cos(a) * .066 * Math.sqrt(.5 + .5 * sin(a)) * g, y + sin(a) * (sin(a) < 0 ? .12 : .066) * g]), GOTA, GOTA_BORDE));
      }
      if (animo === 'dormida') {
        const r = (.045 + .035 * sin(t * 1.8)) * k, x = .13 + r * .7, y = .19 + r * .3;
        alfa(.35, () => mancha(x, y, r, r, 0, GOTA));
        mancha(x, y, r, r, 0, null, GOTA, .016);
      }
      if (animo === 'trabaja') alfa(.3 + .08 * sin(t * 5) * sin(t * 3.1), () => { const g = c.createRadialGradient(.13, .12, 0, .13, .12, .24); g.addColorStop(0, piel); g.addColorStop(1, piel + '00'); mancha(.13, .12, .24, .24, 0, g); });
    });

    const alto = -p[SALTO];
    if (animo === 'piensa') {
      const nube = (x, y) => [.56 + x * k, alto - .5 + .02 * sin(t * 2 + x * 4) + y * k], fondo = '#2b5361', orilla = '#7fa3ad';
      for (const [x, y, r] of [[-.2, .25, .028], [-.12, .17, .045]]) mancha(...nube(x, y), r * k, r * k, 0, fondo, orilla, .02);
      for (const [mas, color] of [[.02, orilla], [0, fondo]])
        for (const [x, y, r] of [[-.13, .01, .085], [-.045, -.055, .1], [.07, -.04, .095], [.14, .02, .08], [0, .035, .09]]) mancha(...nube(x, y), r * k + mas, r * k + mas, 0, color);
      alfa(m.duda, () => texto('?', ...nube(0, 0), .2 * k * (.6 + .4 * m.duda), NARANJA));
      for (let i = 0; i < 3; i++) {
        const s = .5 + .5 * sin(t * 4 - i * .9);
        alfa((.4 + .6 * s) * (1 - m.duda), () => mancha(...nube(.085 * (i - 1), -.01 - .03 * s), .027 * k, .027 * k, 0, TEXTO));
      }
    }
    if (animo === 'atenta' && m.oye > 0) for (let i = 0; i < 3; i++) {
      const v = t * .6 + i / 3, f = resto(v, 1), lejos = 1 - f * f;
      alfa(m.oye * sin(f * PI), () => texto('aco¿de?i'[(floor(v) * 3 + i) % 8], .52 + .38 * lejos, alto - .06 + (-.34 + .24 * i) * lejos + .03 * sin(f * 9), .09 + .07 * lejos, TEXTO));
    }
    if (animo === 'dormida') for (let i = 0; i < 2; i++) {
      const f = resto(t * .35 + i * .5, 1);
      alfa(Math.sqrt(sin(f * PI)), () => texto('z', .36 + .3 * f + .03 * sin(f * 9), -.28 - .42 * f, .13 + .14 * f, '#9cc3cd'));
    }
    if (animo === 'avisa') {
      const late = va < 2 ? .14 * abs(sin(va * 7)) : 0, x = -.47, y = -.47 - .35 * late, r = k * (1 + late), f = va / .9;
      if (f < 1) alfa(.7 * (1 - f), () => mancha(x, y, (.15 + .16 * f) * k, (.15 + .16 * f) * k, 0, null, AMBAR, .03));
      mancha(x, y, .15 * r, .15 * r, 0, AMBAR);
      linea([[x, y - .075 * r], [x, y + .01 * r]], .05 * r, FONDO);
      mancha(x, y + .08 * r, .028 * r, .028 * r, 0, FONDO);
    }
    if (animo === 'contenta') {
      for (const sale of [.1, 1.25]) if (va > sale && va < sale + 1.1) {
        const q = (va - sale) / 1.1;
        for (let i = 0; i < 14; i++) {
          const s = sin(i * 12.9898) * 43758.547, azar = s - floor(s), a = -PI * (.1 + .8 * i / 13), l = (1 - (1 - q) ** 3) * (.65 + .4 * azar), g = q * 7 + azar * TAU;
          const x = cos(a) * l, y = sin(a) * l + .5 * q * q - .3, dx = cos(g) * .045, dy = sin(g) * .045;
          alfa(2 * (1 - q), () => linea([[x - dx, y - dy], [x + dx, y + dy]], .04, [NARANJA, VERDE, AMBAR, AZUL, LILA][i % 5]));
        }
      }
      mancha(.5, alto - .56, .14 * k, .14 * k, 0, VERDE);
      linea([[-.06, .005], [-.018, .048], [.06, -.042]].map(([x, y]) => [.5 + x * k, alto - .56 + y * k]), .042 * k, FONDO);
    }

    // El portátil, en diagonal y abierto hacia Codi: el teclado le queda delante y se ve la tapa por fuera.
    const tecla = (a, b) => [-.03 + .2 * a + .34 * b, .28 + .13 * a - .09 * b];
    const tapa = (a, b) => { const [x, y] = tecla(1, a), j = 1 - entre(k, 0, 1); return [x + (-.2 * j + .07 * k) * b, y + (-.13 * j - .25 * k) * b]; };
    if (animo === 'trabaja') {
      alfa(.2, () => mancha(.27, .42, .32, .04, 0, '#000000'));
      const [a, b, d, e] = [tecla(0, 0), tecla(0, 1), tecla(1, 1), tecla(1, 0)], baja = ([x, y]) => [x, y + .028];
      forma([a, b, d, baja(d), baja(e), baja(a)], BORDE);
      forma([a, b, d, e], PORTATIL, BORDE, .02);
      const pulsada = floor(t * 13 / PI);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) {
        const u = .3 + .22 * i, w = .08 + .165 * j;
        linea([tecla(u, w), tecla(u, w + .09)], .022, (pulsada * 7) % 15 === i * 5 + j ? '#ffffff' : TECLA);
      }
      for (let i = 0; i < 3; i++) {
        const v = t * .45 + i / 3, f = resto(v, 1), [x, y] = tapa(.45 + .22 * i, 1), q = x + .1 * f + .04 * sin(f * 5 + i);
        alfa(sin(f * PI), () => linea([[q - .035, y - .36 * f], [q + .035, y - .36 * f]], .03, [NARANJA, VERDE, AZUL, AMBAR, LILA][(floor(v) * 3 + i) % 5]));
      }
    }
    const mano = (i, r) => mancha(p[MX + i * 2], p[MY + i * 2], .085 * 1.05 * r, .075 * 1.05 * r, 0, piel, filo);
    if (animo === 'trabaja') {
      mano(0, .85); mano(1, .85);
      alfa(.3 + .08 * sin(t * 5), () => linea([tapa(.03, 1.02), tapa(.97, 1.02)], .06, piel));
      forma([tapa(0, 0), tapa(0, 1), tapa(1, 1), tapa(1, 0)], PORTATIL, BORDE, .02);
      // Su marca es Codi.
      forma(CONTORNO.map(([x, y]) => tapa(.5 + .36 * x, .47 - .5 * (y + .08))), piel);
    } else cuerpo(() => { mano(0, 1); mano(1, 1); });
    c.restore();
  }

  function adorno(skin, { viva, mancha, linea, forma, filo, degradado }) {
    const g = .0153, estrella = (x, y, r) => {
      const [a, b] = viva([x, y]);
      forma(Array.from({ length: 60 }, (_, i) => i * TAU / 60).map(u => { const q = r * (.8 + .2 * cos(5 * u)); return [a + cos(u - PI / 2 + .2) * q, b + sin(u - PI / 2 + .2) * q]; }), '#fff0b3');
    };
    if (skin === 'fuego') for (const [x, y, r] of [[-.3, -.42, .028], [.25, -.52, .034], [.42, -.3, .022], [-.44, -.2, .02]]) mancha(...viva([x, y]), r * .8, r * 1.25, 0, '#ffc552', '#db5433', g);
    if (skin === 'chicle') {
      const [x, y] = viva([.16, -.25]);
      for (const l of [-1, 1]) mancha(x + l * .088, y - l * .02, .088, .066, -.25 + l * .35, '#ff5f9e', '#c23a78', g);
      mancha(x, y, .04, .042, 0, '#ffa6cb', '#c23a78', g);
    }
    if (skin === 'galaxia') for (const e of [[.01, -.3, .05], [-.17, -.12, .03], [.21, -.1, .036], [.36, .04, .026], [.1, -.42, .022]]) estrella(...e);
    if (skin === 'bosque') {
      const [x, y] = viva([0, -.2]);
      for (const l of [-1, 1]) mancha(x + l * .085, y - .035, .095, .05, l * -.45, '#5dbb6e', '#37814b', g);
      mancha(x, y, .042, .042, 0, '#ff7d8e', '#c94a62', g);
    }
    if (skin === 'nieve') {
      const [x, y] = viva([0, -.22]);
      for (let i = 0; i < 6; i++) {
        const a = (i + .5) * TAU / 6, q = [x + cos(a) * .065, y + sin(a) * .065];
        linea([[x, y], [x + cos(a) * .115, y + sin(a) * .115]], .024, '#5c93dc');
        for (const s of [.8, -.8]) linea([q, [q[0] + cos(a + s) * .04, q[1] + sin(a + s) * .04]], .018, '#5c93dc');
      }
      for (const [a, b, r] of [[-.25, -.1, .02], [.05, -.42, .022], [.27, -.1, .022]]) mancha(...viva([a, b]), r, r, 0, '#ffffff', filo, .009);
    }
    if (skin === 'noche') {
      const alto = -viva([0, -.3])[1], cinta = Array.from({ length: 21 }, (_, i) => PI + i * PI / 20).map(a => [cos(a) * .445, sin(a) * alto]);
      linea(cinta, .065, '#b84a78');
      linea(cinta, .04, '#f27fa8');
      for (const l of [-1, 1]) {
        mancha(l * .44, .03, .072, .105, 0, '#f27fa8', '#b84a78', g);
        mancha(l * .455, .03, .034, .064, 0, '#ffc2d8');
      }
    }
    if (skin === 'corona') {
      const [x, y] = viva([0, -.2]);
      forma([[-.17, .05], [-.2, -.11], [-.095, -.035], [0, -.155], [.095, -.035], [.2, -.11], [.17, .05]].map(([a, b]) => [x + a, y + b]), degradado(y - .155, y + .05, '#ffe999', ORO), '#c98420', g);
      for (const [a, b, r, tono] of [[-.2, -.12, .024, '#ffe999'], [0, -.165, .028, ROSA], [.2, -.12, .024, '#ffe999']]) mancha(x + a, y + b, r, r, 0, tono, '#c98420', g);
      mancha(x, y, .03, .026, 0, ROSA);
    }
  }

  // Pone a Codi en un lienzo. Solo se mueve mientras se ve, y nada si quien mira ha pedido menos movimiento.
  function pon(lienzo, animo = 'trabaja', skin = 'clasica') {
    const c = lienzo.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
    let p = ANIMOS[animo].slice(), v = p.map(() => 0), cola = [0, 0], desde = 0, antes = 0, visto = false, pedido = 0;
    const pinta = ahora => {
      pedido = 0;
      const t = ahora / 1000, dt = min(.05, t - antes);
      antes = t;
      const meta = ANIMOS[animo];
      if (quieto.matches) p = meta.slice();
      // Un muelle lleva de una postura a otra, y la punta de la llama va un poco por detrás.
      else for (let paso = 0; paso < 4; paso++) p.forEach((_, i) => { v[i] += ((meta[i] - p[i]) * 260 - v[i] * 22) * dt / 4; p[i] += v[i] * dt / 4; });
      const va = quieto.matches ? 3.3 : resto(t - desde, DURA[animo]), q = p.slice();
      mueve(q, animo, t, va);
      cola = cola.map((a, i) => a + ([q[GIRO], q[SALTO]][i] - a) * min(1, dt * 9));
      const ancho = lienzo.clientWidth, alto = lienzo.clientHeight, d = min(2, devicePixelRatio || 1);
      if (lienzo.width !== Math.round(ancho * d) || lienzo.height !== Math.round(alto * d)) { lienzo.width = Math.round(ancho * d); lienzo.height = Math.round(alto * d); }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, ancho, alto);
      const sale = min(1, (t - desde) / .3) - 1, k = quieto.matches ? 1 : max(.01, 1 + 2.7 * sale ** 3 + 1.7 * sale ** 2);
      dibuja(c, min(ancho / 1.75, alto / 1.75), ancho / 2, alto * .62, animo, skin, p, quieto.matches ? 1.9 : t, va, k, quieto.matches ? [0, 0] : [(cola[0] - q[GIRO]) * .9, (q[SALTO] - cola[1]) * .5]);
      if (visto && !quieto.matches) pide();
    };
    const pide = () => { pedido ||= requestAnimationFrame(pinta); };
    new IntersectionObserver(e => { visto = e.at(-1).isIntersecting; if (visto) pide(); }).observe(lienzo);
    new ResizeObserver(pide).observe(lienzo);
    return {
      animo(a) { if (a !== animo) { animo = a; } desde = performance.now() / 1000; pide(); },
      skin(s) { skin = s; pide(); },
    };
  }
  return { pon, SKINS };
})();
