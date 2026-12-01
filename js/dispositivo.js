// A dónde lleva cada botón: a la tienda del aparato. En iPhone (y en el iPad que
// se presenta como Mac), al App Store; en Android y en el computador, a Play, que
// desde un computador deja instalarla en el celular. La versión web se ofrece
// solo en iPhone, como un enlace discreto, y en el computador un enlace discreto
// lleva al App Store a quien tiene iPhone. Sirve también dentro de los navegadores
// de Instagram, TikTok y Facebook.

const PLAY = 'https://play.google.com/store/apps/details?id=com.jcandrade.cuentas_claras';
export const URL_APP_STORE = 'https://apps.apple.com/app/id6835220277';
// Enlace de campaña de Apple, el equivalente del referrer de Play: App Analytics
// cuenta las instalaciones por campaña (ct) con el código de proveedor de la
// cuenta (pt), solo de quienes comparten datos con los desarrolladores.
export const urlAppStore = (campana) =>
  `https://apps.apple.com/app/apple-store/id6835220277?pt=129808517&ct=${campana}&mt=8`;

export const urlPlay = (campana) =>
  `${PLAY}&referrer=utm_source%3Dclarasapp%26utm_medium%3Dweb%26utm_campaign%3D${campana}`;
export const URL_PLAY = urlPlay('landing');
export const URL_WEB = 'https://app.clarasapp.com/';

export const tiendaDe = (tipo, campana = 'landing') => (tipo === 'ios' ? urlAppStore(campana) : urlPlay(campana));

// iPadOS se presenta como Mac; se distingue porque tiene pantalla táctil.
export function tipoDispositivo(ua = '', plataforma = '', puntosTactiles = 0) {
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua) || (plataforma === 'MacIntel' && puntosTactiles > 1)) return 'ios';
  return 'otro';
}

// Solo un código de verdad (6 u 8 letras y números; margen de 4 a 12): sin
// esto la página mostraría y copiaría cualquier texto puesto en el enlace.
export function codigoDeInvitacion(search) {
  const params = new URLSearchParams(search);
  const codigo = (params.get('c') || params.get('code') || '').trim().toUpperCase();
  return /^[A-Z0-9]{4,12}$/.test(codigo) ? codigo : '';
}

const TEXTOS = { corto: 'Descargar', largo: 'Descargar en Google Play' };
const TEXTOS_IPHONE = { corto: 'Descargar', largo: 'Descargar en el App Store' };

// Cada [data-accion] lleva a la tienda del aparato (la app es lo que se
// promociona). La versión web solo se ofrece, discreta, en iPhone (los
// [data-solo-iphone]), y el App Store, discreto, en el computador (los
// [data-solo-computador]), para quien tiene iPhone.
export function aplicarDestinos(doc, tipo) {
  const textos = tipo === 'ios' ? TEXTOS_IPHONE : TEXTOS;
  for (const a of doc.querySelectorAll('[data-accion]')) {
    a.setAttribute('href', tiendaDe(tipo));
    if (textos[a.dataset.accion]) a.textContent = textos[a.dataset.accion];
  }
  for (const a of doc.querySelectorAll('[data-solo-iphone]')) a.hidden = tipo !== 'ios';
  for (const a of doc.querySelectorAll('[data-solo-computador]')) {
    a.setAttribute('href', urlAppStore('landing'));
    a.hidden = tipo !== 'otro';
  }
}
