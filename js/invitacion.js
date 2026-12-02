// La invitación a un grupo (clarasapp.com/?c=CODIGO). En Android abre la app (y
// si no está, ofrece Play y la web). En iPhone el enlace abre la app si ya está
// instalada (el archivo de Apple en .well-known), así que la página la ve quien
// no la tiene: ofrece el App Store, la web y copiar el código. En el computador
// entra a la versión web con el código puesto y deja copiarlo. En el celular, la
// web va justo después de la tienda y con su mismo botón: entrar sin instalar es
// lo que menos pide al invitado (decisión del 2 de diciembre de 2026, hasta la
// revisión del 12 de enero de 2027; para volver atrás basta revertir este cambio).
import { URL_WEB, codigoDeInvitacion, tipoDispositivo, urlAppStore, urlPlay } from './dispositivo.js';

export function montarInvitacion(doc, location, nav) {
  const raiz = doc.querySelector('[data-invitacion]');
  if (!raiz) return;
  const codigo = codigoDeInvitacion(location.search);
  if (!codigo) { raiz.hidden = true; return; }

  const $ = (s) => raiz.querySelector(s);
  const abrir = $('[data-abrir]');
  const tienda = $('[data-tienda]');
  const enlaceWeb = $('[data-web]');
  const copiar = $('[data-copiar]');
  const pista = $('[data-pista-invitacion]');
  const tipo = tipoDispositivo(nav.userAgent, nav.platform, nav.maxTouchPoints);
  const web = `${URL_WEB}?c=${encodeURIComponent(codigo)}`;
  const deepLink = `claras://join/${encodeURIComponent(codigo)}`;

  $('[data-codigo]').textContent = codigo;
  raiz.hidden = false;
  doc.documentElement.classList.add('con-invitacion');

  if (tipo === 'android') {
    // La app abre claras://join/CODIGO; si no está instalada, quedan la tienda y la web.
    abrir.textContent = 'Abrir en Claras';
    abrir.setAttribute('href', deepLink);
    abrir.addEventListener('click', (ev) => { ev.preventDefault(); location.href = deepLink; });
    tienda.setAttribute('href', urlPlay('invitacion'));
    tienda.hidden = false;
    enlaceWeb.setAttribute('href', web);
    enlaceWeb.hidden = false;
    pista.textContent = '¿No se abrió? Instala Claras y vuelve a tocar el enlace. Tu código quedará listo.';
    // Intento automático: si la app está instalada, Android cambia a Claras.
    setTimeout(() => { location.href = deepLink; }, 600);
  } else if (tipo === 'ios') {
    // No se intenta claras://: Safari da error si la app no está, y si está,
    // el enlace de la invitación ya la habría abierto. La tienda es el botón principal.
    abrir.hidden = true;
    tienda.textContent = 'Descargar en el App Store';
    tienda.setAttribute('href', urlAppStore('invitacion'));
    tienda.classList.replace('boton-papel', 'boton-acento');
    tienda.hidden = false;
    copiar.hidden = false;
    enlaceWeb.setAttribute('href', web);
    enlaceWeb.className = tienda.className;
    enlaceWeb.hidden = false;
    pista.textContent = 'Instala Claras y vuelve a tocar el enlace. Tu código quedará listo.';
  } else {
    // Computador: no hay app que abrir.
    abrir.textContent = 'Abrir Claras';
    abrir.setAttribute('href', web);
    copiar.hidden = false;
    pista.textContent = 'Claras funciona en el navegador. En el celular también puedes instalar la app.';
  }

  copiar.addEventListener('click', () => {
    const copiado = () => { copiar.textContent = 'Código copiado'; };
    const seleccionar = () => {
      const r = doc.createRange();
      r.selectNodeContents($('[data-codigo]'));
      const s = doc.getSelection();
      s.removeAllRanges();
      s.addRange(r);
    };
    if (nav.clipboard?.writeText) nav.clipboard.writeText(codigo).then(copiado, seleccionar);
    else seleccionar();
  });
}
