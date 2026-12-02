// Las preguntas como fichas de archivador: una abierta a la vez, y sin
// JavaScript cada una se sigue abriendo.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { servir } from './servidor.mjs';
import { abrir } from './navegador.mjs';

let sitio;
before(async () => { sitio = await servir(fileURLToPath(new URL('..', import.meta.url))); });
after(async () => { await sitio.cerrar(); });

const PREGUNTAS = [
  '¿Necesito crear una cuenta?',
  '¿Todos tienen que tener la app?',
  '¿Claras mueve plata?',
  '¿Claras calcula el IVA o el impoconsumo?',
  '¿Funciona en iPhone?',
  '¿Qué pasa con mis datos?',
  '¿Cuánto cuesta?',
];
const abiertas = (page) => page.$$eval('[data-pregunta]', (ps) => ps.map((p) => p.open));

const solo = (i) => PREGUNTAS.map((_, n) => n === i);

test('siete preguntas en orden, la primera abierta', async () => {
  const { browser, page } = await abrir({ ancho: 1440, alto: 900 });
  try {
    await page.goto(`${sitio.url}/`);
    const textos = await page.$$eval('[data-pregunta] summary .pregunta-texto', (s) => s.map((x) => x.textContent.trim()));
    assert.deepEqual(textos, PREGUNTAS);
    assert.deepEqual(await abiertas(page), solo(0));
  } finally { await browser.close(); }
});

test('las pestañas van una a la derecha de la otra, sin salirse del archivador', async () => {
  for (const [ancho, alto] of [[1440, 900], [390, 844]]) {
    const { browser, page } = await abrir({ ancho, alto });
    try {
      await page.goto(`${sitio.url}/`);
      const { caja, temas } = await page.evaluate(() => ({
        caja: document.querySelector('.archivador').getBoundingClientRect().right,
        temas: [...document.querySelectorAll('.pregunta')].map((p) => {
          const r = p.querySelector('.pregunta-tema').getBoundingClientRect();
          return { izquierda: r.left, derecha: r.right };
        }),
      }));
      for (let i = 1; i < temas.length; i++) assert.ok(temas[i].izquierda > temas[i - 1].izquierda, `${ancho}px: ${PREGUNTAS[i]}`);
      assert.ok(temas.at(-1).derecha <= caja, `${ancho}px: la última pestaña llega a ${Math.round(temas.at(-1).derecha)} de ${Math.round(caja)}`);
    } finally { await browser.close(); }
  }
});

test('abrir una cierra la que estaba abierta', async () => {
  const { browser, page } = await abrir({ ancho: 390, alto: 844, tactil: true });
  try {
    await page.goto(`${sitio.url}/`);
    await page.locator('[data-pregunta]').nth(2).locator('summary').tap();
    assert.deepEqual(await abiertas(page), solo(2));
  } finally { await browser.close(); }
});

test('sin JavaScript cada pregunta se abre', async () => {
  const { browser, page } = await abrir({ ancho: 390, alto: 844, sinJs: true });
  try {
    await page.goto(`${sitio.url}/`);
    for (let i = 1; i < PREGUNTAS.length; i++) {
      await page.locator('[data-pregunta]').nth(i).locator('summary').click();
      assert.ok((await abiertas(page))[i], PREGUNTAS[i]);
    }
  } finally { await browser.close(); }
});

test('las respuestas dicen lo que la app hace, sin prometer de más', async () => {
  const { browser, page } = await abrir({ ancho: 1440, alto: 900 });
  try {
    await page.goto(`${sitio.url}/`);
    const respuesta = (i) => page.locator('[data-pregunta]').nth(i).locator('.respuesta').textContent();
    const de = (pregunta) => respuesta(PREGUNTAS.indexOf(pregunta));
    assert.match(await de('¿Claras mueve plata?'), /No\. .*Claras nunca pide claves/s);
    // La app lee los impuestos impresos en el recibo; nunca los calcula (ocr_recibo.dart, cuadrarRecibo).
    const impuestos = await de('¿Claras calcula el IVA o el impoconsumo?');
    assert.match(impuestos, /^No los calcula\./);
    assert.match(impuestos, /Claras Pro/);
    assert.match(impuestos, /impresos/);
    const iphone = await de('¿Funciona en iPhone?');
    assert.match(iphone, /App Store/);
    assert.match(iphone, /desde el navegador/);
    assert.doesNotMatch(iphone, /mientras llega/);
    assert.match(await de('¿Qué pasa con mis datos?'), /no vendemos tus datos/);
  } finally { await browser.close(); }
});
