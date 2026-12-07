/*!
 * FAQ → WhatsApp widget (business-core-ai, v1)
 * Predesigned questions and answers with a booking CTA first and WhatsApp second.
 * Not AI: no network requests, no cookies, no storage, no text input, no personal data.
 * Usage: FaqBot(config) — see README.md and sites/*.json. Built per site by build.mjs.
 */
function FaqBot(C) {
  'use strict';
  if (!C || window.__faqbot) return;
  window.__faqbot = 1;
  var d = document;
  function pickLang() {
    var path = location.pathname, m = C.langPaths || {};
    for (var pre in m) if (path === pre || path.indexOf(pre + '/') === 0) return m[pre];
    return (d.documentElement.lang || '').slice(0, 2).toLowerCase();
  }
  function langPack(l) { return C.langs[l] || C.langs[C.defaultLang || 'en']; }
  var L = langPack(pickLang());
  if (!L || !L.items || !L.items.length) return;
  var P = C.prefix || 'fqb';
  var color = C.color || '#0b2a4a', colorText = C.colorText || '#fff';
  var accent = C.accent || color, accentText = C.accentText || colorText;
  var wa = 'https://wa.me/' + String(C.whatsapp).replace(/\D/g, '');
  var side = C.position === 'left' ? 'left' : 'right';

  var css = '' +
    '.P-btn{position:fixed;' + side + ':16px;bottom:calc(16px + var(--P-lift,0px));z-index:' + (C.zIndex || 70) + ';display:flex;align-items:center;gap:8px;' +
    'border:0;border-radius:999px;padding:12px 16px;min-height:48px;background:' + color + ';color:' + colorText + ';' +
    'font:600 15px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.22);cursor:pointer}' +
    '.P-btn svg{width:20px;height:20px;fill:currentColor;flex:none}' +
    '.P-btn:focus-visible,.P-panel button:focus-visible,.P-panel a:focus-visible{outline:3px solid #ffbf47;outline-offset:2px}' +
    '.P-panel{position:fixed;' + side + ':16px;bottom:calc(76px + var(--P-lift,0px));z-index:' + ((C.zIndex || 70) + 1) + ';width:min(380px,calc(100vw - 32px));' +
    'max-height:min(560px,calc(100vh - 110px - var(--P-lift,0px)));display:flex;flex-direction:column;background:#fff;color:#1c2a39;' +
    'border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);overflow:hidden;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '.P-panel[hidden],.P-btn[hidden]{display:none}' +
    '.P-head{display:flex;align-items:flex-start;gap:8px;padding:14px 14px 12px 16px;background:' + color + ';color:' + colorText + '}' +
    '.P-head h2{margin:0;font-size:16px;line-height:1.3;color:inherit;font-weight:700}' +
    '.P-head p{margin:2px 0 0;font-size:13px;opacity:.9}' +
    '.P-x{margin-left:auto;background:transparent;border:0;color:inherit;width:36px;height:36px;border-radius:8px;font-size:22px;line-height:1;cursor:pointer;flex:none}' +
    '.P-body{overflow-y:auto;padding:12px 14px;overscroll-behavior:contain}' +
    '.P-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}' +
    '.P-q{width:100%;text-align:left;background:#f4f6f8;border:1px solid #dde3ea;color:#1c2a39;border-radius:12px;padding:11px 12px;min-height:44px;font:inherit;cursor:pointer}' +
    '.P-q:hover{background:#eaeef2}' +
    '.P-ask{margin:0 0 8px;font-weight:700}' +
    '.P-a{margin:0 0 12px;white-space:pre-line}' +
    '.P-cta{display:grid;gap:8px;margin-bottom:10px}' +
    '.P-cta a{display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;text-decoration:none;border-radius:12px;padding:12px;min-height:44px;font-weight:700}' +
    '.P-main{background:' + accent + ';color:' + accentText + '}' +
    '.P-wa{background:#fff;color:#0b6b33;border:2px solid #1fa855}' +
    '.P-wa svg{width:18px;height:18px;fill:currentColor}' +
    '.P-back{background:none;border:0;color:' + color + ';font:inherit;font-weight:600;padding:8px 0;cursor:pointer;text-decoration:underline}' +
    '.P-foot{padding:10px 14px;border-top:1px solid #e6e9ee;font-size:12.5px;color:#5a6b7d}' +
    '.P-foot a{color:#0b6b33;font-weight:700}' +
    '@media (prefers-reduced-motion:no-preference){.P-panel{animation:P-in .16s ease-out}@keyframes P-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}' +
    '@media print{.P-btn,.P-panel{display:none!important}}' +
    /* host themes often style every button/link (hover colours, uppercase, shadows): pin ours */
    '.P-btn,.P-btn:hover,.P-btn:focus{background:' + color + '!important;color:' + colorText + '!important;text-transform:none!important;letter-spacing:normal!important;border:0!important;margin:0!important;width:auto!important;line-height:1.2!important}' +
    '.P-q,.P-q:hover,.P-q:focus,.P-q:active{color:#1c2a39!important;border:1px solid #dde3ea!important;text-transform:none!important;letter-spacing:normal!important;box-shadow:none!important;margin:0!important;font-weight:400!important;line-height:1.35!important}' +
    '.P-q,.P-q:focus,.P-q:active{background:#f4f6f8!important}.P-q:hover{background:#eaeef2!important}' +
    '.P-x,.P-x:hover,.P-x:focus{background:transparent!important;color:' + colorText + '!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0 0 0 auto!important}' +
    '.P-back,.P-back:hover,.P-back:focus{background:none!important;color:' + color + '!important;border:0!important;box-shadow:none!important;text-transform:none!important;margin:0!important}' +
    '.P-main,.P-main:hover,.P-main:focus,.P-main:visited{background:' + accent + '!important;color:' + accentText + '!important;text-decoration:none!important}' +
    '.P-wa,.P-wa:hover,.P-wa:focus,.P-wa:visited{background:#fff!important;color:#0b6b33!important;text-decoration:none!important}' +
    '.P-panel h2,.P-panel p{text-transform:none!important;letter-spacing:normal!important}' +
    '.P-head h2{color:' + colorText + '!important;font-size:16px!important;margin:0!important}';
  var st = d.createElement('style');
  st.textContent = css.replace(/\.P-|--P-|P-in/g, function (m) { return m.replace('P', P); });
  d.head.appendChild(st);

  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.05 0A11.9 11.9 0 001.74 17.84L.06 24l6.3-1.65A11.9 11.9 0 1012.05 0zm0 21.8a9.9 9.9 0 01-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.9 9.9 0 1118.27-5.27 9.9 9.9 0 01-9.89 9.9z"/></svg>';
  var Q_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.5 2 2 5.9 2 10.7c0 2.6 1.3 4.9 3.4 6.5L4.5 22l4.6-2.6c.9.2 1.9.3 2.9.3 5.5 0 10-3.9 10-8.7S17.5 2 12 2zm1 13h-2v-2h2v2zm1.6-5.3l-.7.7c-.6.6-.9 1-.9 2.1h-2v-.5c0-.9.3-1.6.9-2.2l1.1-1.1c.3-.3.5-.7.5-1.1 0-.8-.7-1.5-1.5-1.5s-1.5.7-1.5 1.5H8.5a3.5 3.5 0 017 0c0 .8-.3 1.5-.9 2.1z"/></svg>';

  function el(tag, cls, text) {
    var e = d.createElement(tag);
    if (cls) e.className = P + '-' + cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function waLink(label) {
    var a = el('a', 'wa');
    a.href = wa + '?text=' + encodeURIComponent(L.waText);
    a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = WA_ICON;
    a.appendChild(d.createTextNode(label || L.waLabel));
    return a;
  }

  var btn = el('button', 'btn');
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', P + '-panel');
  btn.innerHTML = Q_ICON;
  var btnText = d.createTextNode(L.launcher);
  btn.appendChild(btnText);

  var panel = el('div', 'panel');
  panel.id = P + '-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', P + '-title');
  var head = el('div', 'head');
  var ht = el('div');
  var h2 = el('h2'); h2.id = P + '-title';
  var sub = el('p');
  ht.appendChild(h2); ht.appendChild(sub);
  var x = el('button', 'x', '×'); x.type = 'button';
  head.appendChild(ht); head.appendChild(x);
  var body = el('div', 'body');
  body.setAttribute('aria-live', 'polite');
  var foot = el('div', 'foot');
  function texts() {
    btnText.nodeValue = L.launcher;
    h2.textContent = L.title;
    sub.textContent = L.subtitle || ''; sub.hidden = !L.subtitle;
    x.setAttribute('aria-label', L.close);
    foot.textContent = L.note || '';
  }
  texts();
  panel.appendChild(head); panel.appendChild(body); panel.appendChild(foot);

  function showList(focusId) {
    body.textContent = '';
    if (L.intro) body.appendChild(el('p', 'a', L.intro));
    var ul = el('ul', 'list');
    L.items.forEach(function (it, i) {
      var li = d.createElement('li');
      var b = el('button', 'q', it.q); b.type = 'button';
      b.setAttribute('data-i', i);
      b.addEventListener('click', function () { showAnswer(i); });
      li.appendChild(b); ul.appendChild(li);
    });
    body.appendChild(ul);
    var c = el('div', 'cta'); c.style.marginTop = '12px';
    c.appendChild(waLink(L.waOther || L.waLabel));
    body.appendChild(c);
    body.scrollTop = 0;
    var f = focusId != null ? body.querySelector('[data-i="' + focusId + '"]') : body.querySelector('button');
    if (f) f.focus();
  }
  function showAnswer(i) {
    var it = L.items[i];
    body.textContent = '';
    var q = el('p', 'ask', it.q); q.tabIndex = -1;
    body.appendChild(q);
    body.appendChild(el('p', 'a', it.a));
    var c = el('div', 'cta');
    if (it.cta && it.cta.href) {
      var m = el('a', 'main', it.cta.label);
      m.href = it.cta.href;
      if (/^https?:/.test(it.cta.href) && it.cta.href.indexOf(location.host) < 0) { m.target = '_blank'; m.rel = 'noopener'; }
      if (it.cta.book != null) m.setAttribute('data-book', it.cta.book);
      m.addEventListener('click', function () { setTimeout(close, 0); });
      c.appendChild(m);
    }
    if (it.wa !== false) c.appendChild(waLink());
    body.appendChild(c);
    var back = el('button', 'back', L.back); back.type = 'button';
    back.addEventListener('click', function () { showList(i); });
    body.appendChild(back);
    body.scrollTop = 0;
    q.focus();
  }

  function lift() {
    var px = 0;
    (C.avoid || []).forEach(function (s) {
      var e = d.querySelector(s);
      if (e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).position === 'fixed') { var r = e.getBoundingClientRect(); if (r.height) px = Math.max(px, Math.round(window.innerHeight - r.top)); }
    });
    d.documentElement.style.setProperty('--' + P + '-lift', px + 'px');
  }
  function hiddenHere() {
    return (C.hideOn || []).some(function (r) { return new RegExp(r).test(location.pathname); });
  }
  // Call after client-side navigation (SPA) so language and visibility follow the new path.
  function refresh() {
    var next = langPack(pickLang());
    if (next && next.items && next.items.length && next !== L) { L = next; texts(); if (!panel.hidden) showList(); }
    var hide = hiddenHere();
    if (hide) close();
    btn.hidden = hide;
    lift();
  }
  function open() { panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); showList(); }
  function close() { if (panel.hidden) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }

  btn.addEventListener('click', function () { panel.hidden ? open() : close(); });
  x.addEventListener('click', close);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });

  function mount() {
    d.body.appendChild(panel); d.body.appendChild(btn);
    refresh();
    window.addEventListener('resize', lift);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', mount); else mount();
  window.FaqBotApi = { refresh: refresh, open: open, close: close };
  return window.FaqBotApi;
}

FaqBot({"prefix":"cmcfaq","whatsapp":"5216242261023","color":"#123e55","colorText":"#ffffff","accent":"#087f83","accentText":"#ffffff","position":"left","avoid":["nav.fixed.bottom-0"],"langPaths":{"/es":"es"},"hideOn":["^/iv-therapy/success","^/request"],"defaultLang":"en","langs":{"en":{"launcher":"Questions?","title":"Quick answers","subtitle":"CMC Pharmacy Cabo · English & Spanish","intro":"Pick a question. For anything else, a person answers on WhatsApp.","close":"Close","back":"← All questions","waLabel":"Ask on WhatsApp","waOther":"My question is not here: WhatsApp","waText":"Hi! I need help from CMC Pharmacy Cabo.","note":"Emergency? Call 911. Please don't send medical documents, insurance policies or card numbers by WhatsApp. This list does not collect any data.","items":[{"q":"What are your delivery hours?","a":"We deliver every day from 8:00 am to 11:30 pm to hotels, resorts, villas and homes in Cabo San Lucas, San José del Cabo and the Tourist Corridor.","cta":{"label":"Order medicine","href":"/shop"}},{"q":"How much is delivery?","a":"Delivery is free on orders of $99 or more. For smaller orders we confirm the delivery fee with your total before we go.","cta":{"label":"Order medicine","href":"/shop"}},{"q":"How do I order and pay?","a":"Add products to your request in the shop, or send us a list or a photo of the box. A pharmacist confirms availability, prescription requirements, the total and the delivery time before anything is charged.","cta":{"label":"Start my request","href":"/shop"}},{"q":"Can you deliver to my hotel room?","a":"We deliver to hotels, resorts, villas and vacation rentals in Cabo San Lucas, San José del Cabo and the Tourist Corridor. Some hotels only allow delivery to the front desk or concierge; we coordinate it with you. We are an independent service, not affiliated with any hotel.","cta":{"label":"See delivery areas","href":"/delivery-areas"}},{"q":"Do I need a prescription in Mexico?","a":"Antibiotics and other prescription-only medicines require a valid prescription. Controlled medicines require an original special prescription from a Mexican-licensed doctor. If you don't have one, you can see one of our English-speaking doctors: video $59, clinic visit $99 or at your hotel or villa $189 (USD, taxes included).","cta":{"label":"Book a doctor","href":"/doctor-consultation"}},{"q":"How much is a doctor visit?","a":"Video consultation $59, clinic visit $99 and a doctor at your hotel or villa $189. Prices are in US dollars and include taxes. This is not an emergency service.","cta":{"label":"Book a doctor","href":"/doctor-consultation"}},{"q":"How much is IV therapy?","a":"At your hotel or villa: IV therapy $159, Multivitamin $189 and NAD+ $279. In clinic: IV therapy $129, Multivitamin $154 and NAD+ $279. Groups of 3 or more: ask us for a group quote. USD, taxes included, after a medical assessment.\nWhen you book online you pay the full price by card, plus an optional tip; if we cannot attend you, we refund 100%.","cta":{"label":"Book IV therapy","href":"/iv-therapy"}},{"q":"Do you do lab tests or X-rays?","a":"Yes. Our medical team coordinates blood work, urine and stool tests, X-rays and ultrasound. Ask us for a quote.","cta":{"label":"Lab tests & imaging","href":"/lab-tests-imaging"}},{"q":"Do you accept insurance?","a":"We accept international health and travel insurance from the United States and Canada, subject to policy verification and coverage confirmation. Contact our team to verify your eligibility and payment arrangements before receiving medical services. Mexican insurance is not accepted.","cta":{"label":"Insurance details","href":"/international-insurance"}},{"q":"Is this an emergency service?","a":"No. In an emergency, call 911 or go to the nearest hospital.","cta":{"label":"Call 911","href":"tel:911"},"wa":false}]},"es":{"launcher":"¿Preguntas?","title":"Respuestas rápidas","subtitle":"CMC Pharmacy Cabo · español e inglés","intro":"Elige una pregunta. Para cualquier otra cosa, una persona te responde por WhatsApp.","close":"Cerrar","back":"← Todas las preguntas","waLabel":"Preguntar por WhatsApp","waOther":"Mi pregunta no está aquí: WhatsApp","waText":"¡Hola! Necesito ayuda de CMC Pharmacy Cabo.","note":"¿Emergencia? Llama al 911. No envíes documentos médicos, pólizas ni números de tarjeta por WhatsApp. Esta lista no guarda ningún dato.","items":[{"q":"¿En qué horario entregan?","a":"Entregamos en tu hotel, villa o casa todos los días de 8 am a 11:30 pm, en Cabo San Lucas, San José del Cabo y el Corredor Turístico. Algunos hoteles solo reciben en recepción: coordinamos la entrega contigo.","cta":{"label":"Pedir medicamentos","href":"/shop"}},{"q":"¿Cuánto cuesta el envío?","a":"Envío gratis desde $99 USD. En pedidos menores te confirmamos el costo de envío junto con el total antes de salir.","cta":{"label":"Pedir medicamentos","href":"/shop"}},{"q":"¿Cómo pido y cómo pago?","a":"Agrega productos a tu solicitud o envíanos una lista o foto de la caja. Un farmacéutico confirma disponibilidad, requisitos de receta, precio total y hora de entrega antes de cobrar. En pedidos de farmacia pagas por el medio que acordemos.","cta":{"label":"Armar mi solicitud","href":"/shop"}},{"q":"¿Necesito receta?","a":"Los medicamentos que la requieren se venden solo con receta médica válida, como exige la ley mexicana. Si no tienes una, nuestros médicos te atienden por video ($59), en la clínica ($99) o en tu hotel ($189), en USD con impuestos incluidos.","cta":{"label":"Reservar médico","href":"/doctor-consultation"}},{"q":"¿Cuánto cuestan los sueros IV?","a":"En tu hotel o villa: sueroterapia $159, Multivitamínico $189 y NAD+ $279. En clínica: $129, $154 y $279. Grupos de 3 o más: pide una cotización. USD con impuestos incluidos, después de una valoración médica.\nAl reservar en línea pagas el precio completo con tarjeta, más una propina opcional; si no podemos atenderte, te reembolsamos el 100%.","cta":{"label":"Reservar sueroterapia","href":"/iv-therapy"}},{"q":"¿Hacen laboratorio o rayos X?","a":"Sí. Laboratorio, rayos X y ultrasonido, coordinados por nuestros médicos. Pide una cotización.","cta":{"label":"Laboratorio e imagen","href":"/lab-tests-imaging"}},{"q":"¿Aceptan seguros?","a":"Aceptamos seguros internacionales de gastos médicos y de viaje de Estados Unidos y Canadá, sujetos a verificación de la póliza y confirmación de cobertura, antes de recibir servicios médicos. No aceptamos seguros mexicanos.","cta":{"label":"Ver detalles de seguros","href":"/international-insurance"}},{"q":"¿Atienden emergencias?","a":"No. En una emergencia llama al 911 o acude al hospital más cercano.","cta":{"label":"Llamar al 911","href":"tel:911"},"wa":false}]}}});
