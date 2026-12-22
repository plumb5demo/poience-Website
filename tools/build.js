#!/usr/bin/env node
/* POIENCE static page generator. No dependencies.  Usage:  node tools/build.js
   - Rebuilds every inner page from tools/content.js
   - Patches the shared navigation and footer links into index.html and privacy.html
   - Regenerates sitemap.xml and robots.txt
   The homepage (index.html) stays hand-designed; only its nav, footer links and SEO tags are patched. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const C = require('./config.js');
const IMG = JSON.parse(read('tools/image-manifest.json'));
const ver = f => require('crypto').createHash('md5').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8);
const V = { css: ver('assets/css/style.css'), main: ver('assets/js/main.js'), enq: ver('assets/js/enquiry.js') };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- images ---------- */
function picture(key, alt, o) {
  o = o || {};
  const m = IMG[key]; if (!m) throw new Error('Unknown image: ' + key);
  const base = 'assets/img/' + key;
  const a = o.alt !== undefined ? o.alt : alt;
  const srcset = m.v.map(w => `${base}-${w}.webp ${w}w`).concat([`${base}.webp ${m.w}w`]).join(', ');
  const sizes = o.sizes || '(max-width: 700px) 100vw, 50vw';
  const attrs = o.eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  return `<img src="${base}.webp" srcset="${srcset}" sizes="${sizes}" alt="${esc(a)}" width="${m.w}" height="${m.h}" ${attrs}${o.cls ? ` class="${o.cls}"` : ''}>`;
}

/* ---------- shared header ---------- */
const SERVICES = [
  ['Rental Management', 'rental-management.html'], ['Property Management', 'property-management.html'],
  ['Property Assessment', 'property-assessment.html'], ['Earn While You Exit', 'earn-while-you-exit.html'],
  ['Exit Valuation', 'exit-valuation.html'], ['Property Maintenance', 'property-maintenance.html']
];
function nav(current) {
  const cur = f => (current === f ? ' aria-current="page"' : '');
  const inSvc = SERVICES.some(s => s[1] === current) || current === 'services.html';
  const home = current === 'index.html';
  return `<nav class="nav" id="site-nav" aria-label="Main">
<a href="index.html"${cur('index.html')}>Home</a>
<a href="for-owners.html"${cur('for-owners.html')}>For Owners</a>
<a href="for-tenants.html"${cur('for-tenants.html')}>For Tenants</a>
<div class="nav__dd"><a class="nav__dd-link" href="services.html"${inSvc ? ' aria-current="page"' : ''}>Services</a><button class="nav__dd-btn" type="button" aria-expanded="false" aria-label="Show services menu"><span aria-hidden="true"></span></button>
<div class="nav__sub">${SERVICES.map(s => `<a href="${s[1]}"${cur(s[1])}>${s[0]}</a>`).join('')}</div></div>
<a href="products.html"${cur('products.html')}>Products</a>
<a href="${home ? '#testimonials' : 'index.html#testimonials'}">Testimonials</a>
<a class="btn btn--copper" href="contact.html"${cur('contact.html')}>Contact POIENCE</a>
</nav>`;
}
function header(current, overlay) {
  return `<header class="site-header${overlay ? ' site-header--overlay' : ''}">
<div class="container site-header__inner">
<a class="brand" href="index.html" aria-label="POIENCE home"><img src="assets/img/brand/poience-logo.webp" alt="POIENCE" width="440" height="232"></a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span></span></button>
${nav(current)}
</div>
</header>`;
}

/* ---------- shared footer pieces (taken from the hand-designed homepage) ---------- */
function footerLinks() {
  const l = [['Home', 'index.html'], ['For Owners', 'for-owners.html'], ['For Tenants', 'for-tenants.html'], ['Services', 'services.html'],
    ['Products', 'products.html'], ['Testimonials', 'index.html#testimonials'], ['About Us', 'about.html'], ['Contact & Support', 'contact.html'], ['Privacy Policy', 'privacy.html']];
  return `<nav class="ft__col" aria-label="Footer"><h2>Explore</h2><ul class="ft__pages">${l.map(x => `<li><a href="${x[1]}">${x[0]}</a></li>`).join('')}</ul></nav>`;
}
const ftText = s => s.replace('An owner-centric PropTech company focused on rental property and asset management in Chennai.', 'A technology-driven property management company simplifying how properties are rented, managed and maintained.').replace('Owner first. Property always.', 'Your Property. Every Need. One Place.');
const RE_FT_NAV =/<nav class="ft__col" aria-label="Footer">[\s\S]*?<\/nav>/;
const RE_NAV = /<nav class="nav" id="site-nav"[\s\S]*?<\/nav>/;
const RE_FT_MAIL = /<li><a class="ft__row" href="mailto:[^"]*">[\s\S]*?<\/li>\n?/;
const RE_FOOTER = /<footer>[\s\S]*?<\/footer>/;
const RE_FABS = /<a class="wa-fab"[\s\S]*?(?=<\/body>)/;
let _tpl;
function tpl() {
  if (_tpl) return _tpl;
  const idx = read('index.html');
  const foot = idx.match(RE_FOOTER)[0];
  const band = foot.match(/<section class="cta-band[\s\S]*?<\/section>/)[0];
  const art = band.match(/<svg class="cta-band__art"[\s\S]*?<\/svg>/)[0];
  const grid = '<div class="cta-band__grid" aria-hidden="true"></div>';
  const site = foot.match(/<div class="site-footer site-footer--pro"[^>]*>[\s\S]*<\/footer>/)[0].replace(/<\/footer>$/, '');
  const fabs = idx.match(RE_FABS)[0];
  _tpl = { art, grid, site, fabs };
  return _tpl;
}
function ctaBand(c) {
  const t = tpl();
  const btns = c.buttons.map((b, i) => `<a class="btn ${i ? 'btn--ghost' : 'btn--copper'}" href="${b[1]}">${b[0]}${i ? '' : ' <span class="arrow" aria-hidden="true">→</span>'}</a>`).join('');
  return `<section class="cta-band dark" data-reveal aria-labelledby="cta-title">
${t.grid}${t.art}
<div class="container">
<h2 class="h2" id="cta-title">${c.title}</h2>
<div class="btn-row">${btns}</div>
</div>
</section>`;
}

/* ---------- head / SEO ---------- */
function jsonld(objs) { return objs.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n'); }
const ORG = () => ({
  '@context': 'https://schema.org', '@type': 'Organization', name: 'POIENCE Private Limited', alternateName: 'POIENCE', url: C.SITE_URL + '/',
  logo: C.SITE_URL + '/assets/img/brand/poience-logo.webp', telephone: C.PHONE_E164, areaServed: { '@type': 'City', name: 'Chennai' },
  address: { '@type': 'PostalAddress', streetAddress: '151, Kambar St, Annai Indra Nagar Extn', addressLocality: 'Velachery, Chennai', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
  slogan: 'Your Property. Every Need. One Place.', sameAs: [C.INSTAGRAM]
});
function head(p) {
  const url = C.SITE_URL + '/' + (p.file === 'index.html' ? '' : p.file);
  const img = C.SITE_URL + '/' + (p.og || 'assets/img/og-image.jpg');
  const robots = p.noindex ? '<meta name="robots" content="noindex, follow">\n' : '';
  const ld = [];
  if (p.file === 'index.html') {
    ld.push(ORG(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'POIENCE', url: C.SITE_URL + '/' });
  } else if (!p.noindex) {
    ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: C.SITE_URL + '/' },
      { '@type': 'ListItem', position: 2, name: p.crumb || p.h1text, item: url }] });
    if (p.service) ld.push({ '@context': 'https://schema.org', '@type': 'Service', name: p.service, serviceType: p.service, description: p.desc,
      provider: { '@type': 'Organization', name: 'POIENCE Private Limited', url: C.SITE_URL + '/' }, areaServed: { '@type': 'City', name: 'Chennai' }, url });
    if (p.file === 'about.html' || p.file === 'contact.html') ld.push(ORG());
  }
  return `<!doctype html>
<html lang="en-IN" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
${robots}<meta name="theme-color" content="#1A2842">
<meta property="og:type" content="website">
<meta property="og:site_name" content="POIENCE">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/libre-caslon-text-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/libre-caslon-text-latin-400-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css?v=${V.css}">
<script src="assets/js/config.js" defer></script>
<script src="assets/js/main.js?v=${V.main}" defer></script>
<script src="assets/js/analytics.js" defer></script>${p.scripts ? '\n' + p.scripts.map(s => `<script src="${s}?v=${V.enq}" defer></script>`).join('\n') : ''}
${jsonld(ld)}
</head>`;
}

/* ---------- content building blocks ---------- */
const arrow = ' <span class="arrow" aria-hidden="true">→</span>';
const btn = (label, href, kind, track) => `<a class="btn btn--${kind || 'copper'}" href="${href}"${track ? ` data-track="${track}"` : ''}>${label}${kind === 'ghost' ? '' : arrow}</a>`;
const enq = (type, extra) => `contact.html?type=${type}${extra || ''}#enquiry-form`;

const ICON = {
  phone: '<path d="M7 4h3l1.5 4-2 1.3a10 10 0 0 0 5.2 5.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 5 6a2 2 0 0 1 2-2Z"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
  key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M15 12v2"/>',
  home: '<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  wa: '<path fill="currentColor" stroke="none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
  ig: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/>',
  pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7V20h3.3l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.4-.4-.4-2.4z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const svg = (n, cls) => `<svg${cls ? ' class="' + cls + '"' : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

const TRUST = ['No account needed', 'The POIENCE team contacts you', 'Serving Chennai'];
function crumb(label) { return `<nav class="ph__crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><span aria-current="page">${label}</span></nav>`; }
const QTYPES = [['owner-registration', 'Rent my property'], ['property-assessment', 'Assess my property'], ['property-management', 'Manage my property'], ['tenant-home', 'Find a rental home'], ['notice-period', 'Register my notice period'], ['exit-valuation', 'Book an exit valuation'], ['property-maintenance', 'Get maintenance done'], ['product-enquiry', 'Ask about a product'], ['general-enquiry', 'Something else']];
function qbar(sel) {
  return `<div class="container qbar-wrap"><form class="qbar" action="contact.html" method="get">
<div class="qbar__lead"><b>Not sure where to start?</b><span>Tell us what you need. It takes a minute.</span></div>
<label class="qbar__f"><span>I need to</span><select name="type" aria-label="What do you need?">${QTYPES.map(q => `<option value="${q[0]}"${q[0] === sel ? ' selected' : ''}>${q[1]}</option>`).join('')}</select></label>
<button class="btn btn--copper" type="submit" data-track="quickbar">Get Started${arrow}</button></form></div>`;
}
function strip(items) {
  return `<section class="fstrip"><div class="container"><ul class="fstrip__list reveal">${items.map(x => `<li><span class="fstrip__ic">${svg(x[0])}</span><b>${x[1]}</b><span>${x[2]}</span></li>`).join('')}</ul></div></section>`;
}
function hero(o) {
  const trust = (o.trust || TRUST).map(t => `<li>${t}</li>`).join('');
  return `<section class="ph2">
<picture class="ph2__pic">${picture(o.img, o.alt, { eager: true, sizes: '100vw', cls: 'ph2__img' })}</picture>
<div class="container ph2__in">
<div class="ph2__text">

<h1 class="display">${o.h1}</h1>
<p class="lead">${o.lead}</p>
<div class="btn-row">${o.buttons.map((b, i) => btn(b[0], b[1], i ? 'ghost' : 'copper', b[2])).join('')}</div>
</div>
</div>
</section>
`;
}
function plainHero(o) {
  return `<section class="ph ph--plain">
<div class="container">

<h1 class="display">${o.h1}</h1>
<p class="lead">${o.lead}</p>
${o.buttons ? `<div class="btn-row">${o.buttons.map((b, i) => btn(b[0], b[1], i ? 'navy' : 'copper', b[2])).join('')}</div>` : ''}
</div>
</section>`;
}
const section = (inner, cls, id) => `<section class="section${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}><div class="container">${inner}</div></section>`;
const head2 = (eyebrow, h2, lead, center) => `<div class="reveal${center ? ' head-c' : ''}" style="max-width:760px;margin-bottom:clamp(36px,5vw,56px)">${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ''}<h2 class="h2">${h2}</h2>${lead ? `<p class="lead" style="margin-top:20px">${lead}</p>` : ''}</div>`;
const roman = ['i.', 'ii.', 'iii.', 'iv.', 'v.', 'vi.', 'vii.'];
function pillars(items) {
  return `<div class="cgrid reveal">${items.map((x, i) => `<div class="cg"><span class="cg__n" aria-hidden="true">${i + 1}</span><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>`;
}
const STEP_ICONS = ['phone', 'doc', 'search', 'mail', 'check', 'key', 'home'];
function steps(items, h2, eyebrow) {
  const li = items.map((x, i) => `<li class="how2__step how2__step--${i % 2 ? 'r' : 'l'}"><span class="how2__node" aria-hidden="true">${svg(STEP_ICONS[i % STEP_ICONS.length])}</span><div class="how2__card"><span class="how2__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${x[0]}</h3>${x[1] ? `<p>${x[1]}</p>` : ''}</div></li>`).join('');
  return `<section class="section how2"><div class="container">
<div class="head-row reveal"><div><span class="eyebrow">${eyebrow || 'How it works'}</span><h2 class="h2">${h2}</h2></div></div>
<div class="how2__wrap"><div class="how2__line" aria-hidden="true"><span class="how2__fill"></span></div><ol class="how2__list">${li}</ol>
<div class="how2__end" aria-hidden="true"><img src="assets/img/brand/poience-mark.webp" alt="" width="240" height="712" loading="lazy"></div></div>
</div></section>`;
}
function panels(left, right) {
  return `<div class="panels"><div class="panel panel--sand reveal" data-anim="left">${left}</div><div class="panel panel--navy reveal" data-anim="right">${right}</div></div>`;
}
function callout(title, text) { return `<div class="callout reveal" data-anim="up"><span class="callout__ic">${svg('doc')}</span><div><h3>${title}</h3><p>${text}</p></div></div>`; }
function ctiles(items) {
  return `<div class="ctiles reveal">${items.map(x => `<${x.href ? 'a href="' + x.href + '"' + (x.ext ? ' target="_blank" rel="noopener"' : '') + (x.track ? ' data-track="' + x.track + '"' : '') : 'div'} class="ctile"><span class="ctile__ic">${svg(x.icon)}</span><span class="ctile__t"><b>${x.label}</b><span>${x.value}</span></span></${x.href ? 'a' : 'div'}>`).join('')}</div>`;
}
function checklist(items) { return `<ul class="tick-list">${items.map(i => `<li>${i}</li>`).join('')}</ul>`; }
function feature(o) {
  return `<section class="section${o.cls ? ' ' + o.cls : ''}"${o.id ? ` id="${o.id}"` : ''}><div class="container feature${o.flip ? ' feature--flip' : ''}">
<figure class="frame frame--reveal ratio-54"><picture>${picture(o.img, o.alt)}</picture></figure>
<div class="reveal">${o.eyebrow ? `<span class="eyebrow">${o.eyebrow}</span>` : ''}<h2 class="h2">${o.h2}</h2>${o.body}</div>
</div></section>`;
}
function deflist(items) {
  return `<div class="cgrid reveal">${items.map((i, k) => `<div class="cg"><span class="cg__n" aria-hidden="true">${k + 1}</span><h3>${i[0]}</h3><p>${i[1]}</p></div>`).join('')}</div>`;
}
function faq(items, id) {
  return `<section class="section sand-2" id="faqs"><div class="container faq-layout">
<aside class="reveal" data-anim="left"><h2 class="h2">Common questions</h2><p class="muted" style="margin-top:22px">Can't find your answer? Message us on WhatsApp.</p><a class="faq-wa" href="https://wa.me/${C.PHONE_E164.replace('+','')}?text=Hi%20POIENCE%2C%20I%20have%20a%20question." data-track="whatsapp" target="_blank" rel="noopener">${svg('wa')}<span>WhatsApp us<br><strong>${C.PHONE_DISPLAY}</strong></span></a></aside>
<div class="faq reveal" data-anim="right">${items.map((x, i) => `<div class="faq__item"><button class="faq__q" type="button" aria-expanded="${i === 0}" aria-controls="${id}-${i}"><span class="numeral">${String(i + 1).padStart(2, '0')}</span><span class="q">${x[0]}</span><span class="plus" aria-hidden="true">+</span></button><div class="faq__a" id="${id}-${i}"><div><p>${x[1]}</p></div></div></div>`).join('')}</div>
</div></section>`;
}
function cards(items) {
  return `<div class="cards reveal">${items.map(x => `<a class="card-dark dark" href="${x.href}"${x.track ? ` data-track="${x.track}"` : ''}>${x.eyebrow ? `<span class="eyebrow" style="color:var(--copper);margin:0">${x.eyebrow}</span>` : ''}<span class="card-title" style="display:block">${x.title}</span><span class="muted" style="display:block;margin-bottom:18px">${x.text}</span><span class="go">${x.cta} <span aria-hidden="true">→</span></span></a>`).join('')}</div>`;
}
function note(t) { return `<p class="softnote">${t}</p>`; }

/* ---------- assemble ---------- */
/* pages where the quick-enquiry button is not shown (the form page itself and the thank-you page) */
const QUICK_SKIP = ['contact.html', 'thank-you.html'];
const RE_QUICK = /\s*<button class="quick-fab"[\s\S]*?<\/aside>/;
function fabsFor(file) { const f = tpl().fabs.trim(); return QUICK_SKIP.indexOf(file) > -1 ? f.replace(RE_QUICK, '') : f; }
/* FAQPage structured data, built from the visible FAQ items on a page (so the schema always matches what visitors can read) */
function faqLd(html) {
  const txt = t => t.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&rsquo;|&#8217;/g, '’').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  const out = [];
  const re = /<span class="q">([\s\S]*?)<\/span>[\s\S]*?<div class="faq__a"[^>]*>\s*<div>\s*<p>([\s\S]*?)<\/p>/g;
  let m;
  while ((m = re.exec(html))) out.push({ '@type': 'Question', name: txt(m[1]), acceptedAnswer: { '@type': 'Answer', text: txt(m[2]) } });
  return out.length ? jsonld([{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: out }]) + '\n' : '';
}
function page(p) {
  const html = `${head(p)}
<body>
<a class="skip-link" href="#main">Skip to content</a>
${header(p.file, p.body.trimStart().startsWith('<section class="ph2"'))}
<main id="main">
${p.body.replace(/(<figure class="frame[^"]*ratio-54[^"]*">[\s\S]*?<\/figure>)/g, '<div class="imgbg">$1</div>')}
</main>
<footer>
${p.cta ? ctaBand(p.cta) : ''}
${footerSite()}
</footer>
${fabsFor(p.file)}
</body>
</html>
`;
  write(p.file, html.replace('</head>', faqLd(html) + '</head>'));
}
function footerSite() {
  let s = ftText(tpl().site.replace(RE_FT_NAV, footerLinks()));
  if (!C.EMAIL) s = s.replace(RE_FT_MAIL, '');
  return s + '</footer>'.slice(0, 0);
}
function redirect(r) {
  const url = C.SITE_URL + '/' + r.to;
  write(r.file, `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(r.title)}</title>
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${url}">
${r.keepQuery ? "" : `<meta http-equiv="refresh" content="0; url=${r.to}">`}
<script>location.replace(${JSON.stringify(r.to)}${r.keepQuery ? " + location.search + '#enquiry-form'" : ""});</script>
</head>
<body><p>This page has moved. <a href="${r.to}">Continue to ${esc(r.label)}</a>.</p></body>
</html>
`);
}
/* patch hand-built pages (index, privacy) so nav / footer links stay in sync */
function patch(file, current) {
  let s = read(file);
  s = s.replace(RE_NAV, nav(current));
  s = ftText(s.replace(RE_FT_NAV, footerLinks()));
  if (!C.EMAIL) s = s.replace(RE_FT_MAIL, '');
  s = s.replace(/href="assets\/css\/style\.css(\?v=\w+)?"/, `href="assets/css/style.css?v=${V.css}"`).replace(/src="assets\/js\/main\.js(\?v=\w+)?"/, `src="assets/js/main.js?v=${V.main}"`);
  if (file === 'index.html') {
    const title = 'Property Management in Chennai | POIENCE';
    const desc = 'POIENCE is a technology-driven property management company in Chennai. Rental management, property assessment, exit valuation and maintenance for owners and tenants.';
    s = s.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
      .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
      .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
      .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
      .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '')
      .replace(/<script src="assets\/js\/(config|analytics)\.js" defer><\/script>\n?/g, '')
      .replace(/<script src="assets\/js\/main\.js" defer><\/script>\n/, '<script src="assets/js/config.js" defer></script>\n<script src="assets/js/main.js" defer></script>\n<script src="assets/js/analytics.js" defer></script>\n')
      .replace('</head>', jsonld([ORG(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'POIENCE', url: C.SITE_URL + '/' }]) + '\n' + faqLd(s) + '</head>');
  }
  write(file, s);
}

module.exports = { picture, hero, strip, qbar, plainHero, section, head2, pillars, steps, panels, callout, ctiles, svg, checklist, feature, deflist, faq, cards, note, btn, enq, arrow, esc, C, SERVICES };

if (require.main === module) {
  const P = require('./content.js');
  const pages = P.pages();
  pages.forEach(page);
  P.redirects.forEach(redirect);
  patch('index.html', 'index.html');
  const urls = pages.filter(p => !p.noindex).map(p => p.file);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${C.SITE_URL}/</loc></url>\n${urls.map(u => `  <url><loc>${C.SITE_URL}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /thank-you.html\nSitemap: ${C.SITE_URL}/sitemap.xml\n`);
  console.log('Built', pages.length, 'pages +', P.redirects.length, 'redirect stubs');
}
