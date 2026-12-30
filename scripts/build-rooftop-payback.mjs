#!/usr/bin/env node
// Builds /en/rooftop-payback/ and /he/rooftop-payback/ from rooftop-payback.js, with the default
// example already calculated so the page reads without JavaScript and for search engines.
// Run after editing data/rooftop-tariffs.json or rooftop-payback*.js.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {DEFAULTS, calculate} from '../rooftop-payback-model.js';
import {TEXT, renderForm, renderResults, renderAssumptions, fmtDate} from '../rooftop-payback.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const tariffs = JSON.parse(readFileSync(join(root, 'data/rooftop-tariffs.json'), 'utf8'));
const articles = JSON.parse(readFileSync(join(root, 'articles.json'), 'utf8'));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const RELATED = ['rooftop-solar-31-december-request-2026-rate', 'rooftop-tariff-decision-2027', 'government-solar-calculator-guide', 'israel-rooftop-solar-government-help'];

const META = {
 en: {
  title: 'Home rooftop solar payback calculator for Israel — SPFI',
  desc: 'Estimate the payback of a home rooftop solar system in Israel under the 48, 46.02 and 44.04 agorot tariffs for requests filed in 2026 and in each half of 2027.',
  eyebrow: 'SPFI TOOLS · ISRAEL', skip: 'Skip to content', nav: 'Navigation',
  links: [['/en/', 'Home'], ['/en/solar-tracker/', 'Solar tracker'], ['/en/tenders-deadlines/', 'Tenders &amp; deadlines'], ['/en/search/', 'Search']],
  other: ['/he/rooftop-payback/', 'he', 'HE', 'עברית'],
  meta: d => `Rates checked: <time datetime="${d}">${fmtDate(d, 'en')}</time>`, data: 'Tariff data (JSON)', private: 'Calculated in your browser. Nothing you enter is sent or stored.',
  related: 'Related reading', footer: 'Independent, source-based reporting. Each official source is the authority for its own figures.', about: ['/en/about/', 'About SPFI'], methods: ['/en/methods/', 'Data and methods'], corrections: ['/en/corrections/', 'Corrections'], locale: 'en_US', alt: 'he_IL'
 },
 he: {
  title: 'מחשבון החזר השקעה למערכת סולארית ביתית — SPFI',
  desc: 'הערכת זמן ההחזר של מערכת סולארית ביתית על הגג בישראל לפי התעריפים 48, 46.02 ו־44.04 אגורות לבקשות שהוגשו ב־2026 ובכל אחת ממחציות 2027.',
  eyebrow: 'SPFI · כלים · ישראל', skip: 'דילוג לתוכן', nav: 'ניווט',
  links: [['/he/', 'דף הבית'], ['/he/solar-tracker/', 'מעקב סולארי'], ['/he/tenders-deadlines/', 'מכרזים ומועדים'], ['/he/search/', 'חיפוש']],
  other: ['/en/rooftop-payback/', 'en', 'EN', 'English'],
  meta: d => `התעריפים נבדקו: <time datetime="${d}">${fmtDate(d, 'he')}</time>`, data: 'נתוני התעריפים (JSON)', private: 'החישוב נעשה בדפדפן שלכם. דבר ממה שתזינו אינו נשלח או נשמר.',
  related: 'קריאה נוספת', footer: 'דיווח עצמאי ומבוסס מקורות. כל מקור רשמי הוא הסמכות לנתונים שלו.', about: ['/he/about/', 'אודות SPFI'], methods: ['/he/methods/', 'נתונים ושיטות'], corrections: ['/he/corrections/', 'תיקונים'], locale: 'he_IL', alt: 'en_US'
 }
};

const calc = calculate(DEFAULTS, tariffs);
if (calc.errors.length || calc.blocked || calc.results.length !== 3) throw Error('Default example does not calculate');

for (const lang of ['en', 'he']) {
 const m = META[lang], t = TEXT[lang], url = `https://spfi.co.il/${lang}/rooftop-payback/`;
 const ld = {'@context': 'https://schema.org', '@type': 'WebApplication', name: t.title, url, inLanguage: lang, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: {'@type': 'Offer', price: '0', priceCurrency: 'ILS'}, dateModified: tariffs.checkedAt, publisher: {'@type': 'Organization', name: 'SPFI', url: 'https://spfi.co.il/'}};
 const related = RELATED.map(id => articles.find(a => a.id === id)).filter(Boolean).map(a => `<li><a href="/${lang}/article-${a.id}/">${esc(a.title[lang])}</a></li>`).join('');
 const hubLink = `<li><a href="/${lang}/rooftop-solar/">${lang === 'he' ? 'כל המדריכים: מערכת סולארית על הגג בישראל' : 'All guides: rooftop solar in Israel'}</a></li>`;
 const html = `<!doctype html>
<html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#075940">
<title>${esc(m.title)}</title><meta name="description" content="${esc(m.desc)}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="https://spfi.co.il/en/rooftop-payback/"><link rel="alternate" hreflang="he" href="https://spfi.co.il/he/rooftop-payback/">
<meta property="og:site_name" content="SPFI"><meta property="og:type" content="website"><meta property="og:title" content="${esc(m.title)}"><meta property="og:description" content="${esc(m.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://spfi.co.il/assets/photos/pexels-kelly-11815854.jpg"><meta property="og:image:alt" content="${lang === 'he' ? 'שורות מקבילות של פאנלים סולאריים במבט מלמעלה' : 'Parallel rows of solar panels viewed from above'}"><meta property="og:locale" content="${m.locale}"><meta property="og:locale:alternate" content="${m.alt}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/tender-calendar.css"><link rel="stylesheet" href="/article-reader.css"><link rel="stylesheet" href="/rooftop-payback.css?v=3">
<script type="module">import {boot} from '/rooftop-payback.js?v=2';boot('${lang}');</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head><body class="tender-page tracker-page rp-page">
<a class="skip" href="#main">${m.skip}</a>
<header><div class="wrap header-row"><a class="brand" href="/${lang}/" aria-label="SPFI"><img class="brand-logo" src="/assets/brand/spfi-logo.svg" alt="SPFI" width="128" height="36"><small>SOLAR PLATFORM<br>FOR ISRAEL</small></a><nav class="hub-nav" aria-label="${m.nav}">${m.links.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}<a href="${m.other[0]}" hreflang="${m.other[1]}" lang="${m.other[1]}" aria-label="${m.other[3]}">${m.other[2]}</a></nav></div></header>
<main id="main" class="wrap tender-main rp-main" tabindex="-1">
<section class="calendar-hero tracker-hero"><span class="eyebrow">${m.eyebrow}</span><h1>${esc(t.title)}</h1><p>${esc(t.lead)}</p>
<ul class="tracker-meta"><li>${m.meta(tariffs.checkedAt)}</li><li><a href="/data/rooftop-tariffs.json">${m.data}</a></li><li>${m.private}</li></ul></section>
<p class="calendar-disclaimer">${esc(t.disclaimer1)}</p>
<div id="rooftop-payback" class="rp-layout">
${renderForm(lang, DEFAULTS)}
<section class="rp-results" aria-labelledby="rp-results-title"><h2 id="rp-results-title" class="rp-results-title">${esc(t.results)}</h2><noscript><p class="rp-note">${esc(t.noscript)}</p></noscript><div id="rp-results" tabindex="-1" aria-live="polite">${renderResults(calc, lang)}</div><button type="button" class="btn light rp-csv" id="rp-csv" hidden>${esc(t.csv)}</button>
${renderAssumptions(lang, tariffs)}</section>
</div>
<section class="tracker-section" aria-labelledby="rp-rel"><div class="tracker-section-head"><h2 id="rp-rel">${m.related}</h2></div><ul class="tracker-related">${hubLink}${related}</ul></section>
</main><footer class="wrap"><div class="footer-row"><a class="brand" href="/${lang}/">SPFI</a><p>${m.footer}<br><a href="${m.about[0]}">${m.about[1]}</a> · <a href="${m.methods[0]}">${m.methods[1]}</a> · <a href="${m.corrections[0]}">${m.corrections[1]}</a></p></div></footer>
</body></html>
`;
 mkdirSync(join(root, lang, 'rooftop-payback'), {recursive: true});
 writeFileSync(join(root, lang, 'rooftop-payback', 'index.html'), html);
 console.log('Wrote', lang + '/rooftop-payback/index.html');
}
