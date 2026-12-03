// Generates the Shopify theme files for the Tela Viva landing from the Vite build (dist/).
// Usage: npm run build && node scripts/build-shopify.mjs
// Output: shopify/{layout,sections,assets}. Static media is served from MEDIA_BASE (GitHub Pages) until moved to Shopify Files.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';

const MEDIA_BASE = 'https://ericolimaeducador-ux.github.io/telaviva';
const SITE = 'https://telaviva.art.br';
const dist = new URL('../dist/', import.meta.url);
const out = new URL('../shopify/', import.meta.url);
for (const d of ['layout', 'sections', 'assets']) mkdirSync(new URL(d + '/', out), { recursive: true });

const html = readFileSync(new URL('index.html', dist), 'utf8');
let body = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));
body = body.replace(/<script[\s\S]*?<\/script>/g, '');
body = body.replaceAll('"/telaviva/', `"${MEDIA_BASE}/`).replaceAll(', /telaviva/', `, ${MEDIA_BASE}/`);
body = body.replace(/srcset="([^"]*)"/g, (m) => m.replaceAll('/telaviva/', MEDIA_BASE + '/'));
body = body.replace('href="politica-de-privacidade.html"', 'href="/policies/privacy-policy"');

// Shopify store keeps the Loggen / UroShop Saúde company data (decision from Erico).
body = body.replace(/<p>Tela Viva é marca operada por[^<]*<\/p>/,
  '<p>Tela Viva é marca operada por UroShop Saúde, uma empresa do grupo Loggen · LOGGEN PRODUTOS PARA SAUDE LTDA · CNPJ 24.980.102/0001-89 · Avenida da Saudade, 626 – Vila Nossa Senhora das Vitórias, Mauá/SP – 09360-000.</p>');
body = body.replace(/<p class="footer-copy">[\s\S]*?<\/p>/,
  '<p class="footer-copy">© <span id="year">2026</span> UroShop Saúde, uma empresa do grupo Loggen · Todos os direitos reservados.</p>');
// Store version: replace the "price pending" block with the live Shopify buy block.
// Buy link is the cart permalink (/cart/VARIANT:QTY), which adds the Kit and goes straight to checkout.
const BUY_LIQUID = `{% endraw %}{%- assign kit = all_products['kit-pos-tatuagem'] -%}
{%- if kit.available -%}
    <div class="kit-buy" data-component="PriceBlock" data-state="live">
      <p class="kit-price">{{ kit.price | money }}</p>
      <a class="btn btn-primary btn-lg" href="/cart/{{ kit.selected_or_first_available_variant.id }}:1" data-track="kit_buy">Comprar o Kit</a>
      <p class="kit-note">Frete e formas de pagamento no checkout.</p>
    </div>
{%- else -%}
    <div class="kit-buy" data-component="PriceBlock" data-state="soldout">
      <p class="kit-price kit-price--off">Kit esgotado no momento.</p>
      <a class="btn btn-primary btn-lg" href="#contato" data-track="kit_cta">Quero ser avisado</a>
    </div>
{%- endif -%}{% raw %}`;
const buyRe = /<div class="kit-buy"[\s\S]*?<\/div>/;
if (!buyRe.test(body)) throw new Error('kit-buy block not found');
if (/JSETTE7|54\.765/.test(body)) throw new Error('JSETTE7 data left in the section body');
if (/\{\{|\{%/.test(body)) throw new Error('Liquid-like tokens found in body');

body = body.replace(buyRe, () => BUY_LIQUID);

// Media already uploaded to Shopify Files (same file names): images and hero video/poster come from file_url.
// Fonts (referenced from the CSS) still use MEDIA_BASE: Shopify Files does not take font uploads by URL.
const FILE_RE = new RegExp(`${MEDIA_BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/(?:img/flyer|video)/([^"\\s,)]+)`, 'g');
body = body.replace(FILE_RE, (_m, f) => `{% endraw %}{{ '${f}' | file_url }}{% raw %}`);
if (new RegExp(`${MEDIA_BASE}/(img|video)/`).test(body)) throw new Error('media still pointing to MEDIA_BASE');

writeFileSync(new URL('sections/telaviva-landing.liquid', out),
`{% comment %} GERADO por scripts/build-shopify.mjs a partir de index.html (flyer Pele Rara). Não edite aqui. {% endcomment %}
{% raw %}${body.trim()}{% endraw %}

{% schema %}
{
  "name": "Tela Viva — Landing",
  "settings": [],
  "presets": [{ "name": "Tela Viva — Landing" }]
}
{% endschema %}
`);

const cssName = readdirSync(new URL('assets/', dist)).find((f) => /^main-.*\.css$/.test(f));
const jsName = readdirSync(new URL('assets/', dist)).find((f) => /^main-.*\.js$/.test(f));
let css = readFileSync(new URL('assets/' + cssName, dist), 'utf8').replaceAll('url(/telaviva/assets/', `url(${MEDIA_BASE}/assets/`);
writeFileSync(new URL('assets/telaviva.css', out), css);
writeFileSync(new URL('assets/telaviva.js', out), readFileSync(new URL('assets/' + jsName, dist), 'utf8'));

writeFileSync(new URL('layout/telaviva.liquid', out),
`<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

  {%- if template.suffix == 'telaviva-privacidade' -%}
    {%- assign tv_title = 'Política de Privacidade — Tela Viva' -%}
    {%- assign tv_desc = 'Como a Tela Viva trata os dados enviados pelo site.' -%}
  {%- else -%}
    {%- assign tv_title = 'Tela Viva — Cuidados para Pele Tatuada' -%}
    {%- assign tv_desc = 'Antes, durante e depois da tatuagem: preparo, ruptura, resposta da pele e regeneração. Kit Tattoo com produtos Pele Rara®, tecnologia BIOCIC® e BIOBLOC®.' -%}
  {%- endif -%}

  {%- assign tv_og_image = 'og-image.png' | file_url -%}
  {%- unless tv_og_image contains 'http' -%}{%- assign tv_og_image = tv_og_image | prepend: 'https:' -%}{%- endunless -%}
  {%- assign tv_logo = 'tv-telaviva-icone.svg' | asset_url -%}
  {%- unless tv_logo contains 'http' -%}{%- assign tv_logo = tv_logo | prepend: 'https:' -%}{%- endunless -%}

  <title>{{ tv_title }}</title>
  <meta name="description" content="{{ tv_desc | escape }}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#FFFFFF">
  <link rel="canonical" href="${SITE}{{ request.path }}">
  <link rel="icon" href="{{ 'tv-favicon.svg' | asset_url }}" type="image/svg+xml">
  <link rel="icon" href="{{ 'tv-favicon-32.png' | asset_url }}" sizes="32x32" type="image/png">

  <meta property="og:site_name" content="Tela Viva">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE}{{ request.path }}">
  <meta property="og:title" content="{{ tv_title | escape }}">
  <meta property="og:description" content="{{ tv_desc | escape }}">
  <meta property="og:image" content="{{ tv_og_image }}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{{ tv_title | escape }}">
  <meta name="twitter:description" content="{{ tv_desc | escape }}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:image" content="{{ tv_og_image }}">

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Tela Viva",
    "legalName": "UroShop Saúde",
    "areaServed": "BR",
    "url": "${SITE}",
    "logo": {{ tv_logo | json }},
    "description": "Cuidados para pele tatuada: produtos Pele Rara® para antes, durante e depois da tatuagem.",
    "telephone": "+55-11-91497-7007",
    "email": "settedistribuidora0777@gmail.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Avenida da Saudade, 626, Térreo",
      "addressLocality": "Mauá",
      "addressRegion": "SP",
      "postalCode": "09360-000",
      "addressCountry": "BR"
    }
  }
  </script>

  <link rel="stylesheet" href="{{ 'telaviva.css' | asset_url }}">
  <script type="module" src="{{ 'telaviva.js' | asset_url }}"></script>
  {{ content_for_header }}
</head>
<body>
  {{ content_for_layout }}
</body>
</html>
`);
console.log('ok', { cssName, jsName });
