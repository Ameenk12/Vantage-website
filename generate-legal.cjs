/**
 * Keeps the public legal pages identical to the binding documents in the app.
 * Run from the repository root with: node website/generate-legal.cjs
 */
const fs = require('fs');
const path = require('path');
const ts = require('../app/node_modules/typescript');

const websiteRoot = __dirname;
const legalSourcePath = path.join(__dirname, '../app/src/lib/legalDocuments.ts');
const source = fs.readFileSync(legalSourcePath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const moduleShim = { exports: {} };
new Function('exports', 'module', compiled)(moduleShim.exports, moduleShim);

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const header = `  <a class="skip-link" href="#main-content">Skip to content</a>
  <header class="site-header">
    <div class="container nav-container">
      <a href="index.html" class="logo" aria-label="Vantage home"><img src="assets/beta-vantage-full-logo-dark.png?v=20261224" width="166" height="40" alt="Vantage"></a>
      <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-navigation"><svg class="menu-open-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="menu-close-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <nav class="nav-links" id="site-navigation" aria-label="Primary navigation"><a href="features.html">Features</a><a href="about.html">Principles</a><a href="contact.html">Support</a><a href="mailto:support@vantage.support?subject=Vantage%20private%20beta" class="btn btn-primary">Request beta access</a></nav>
    </div>
  </header>`;

const footer = `  <footer>
    <div class="container footer-grid"><div class="footer-brand"><a href="index.html" class="logo"><img src="assets/beta-vantage-full-logo-dark.png?v=20261224" width="166" height="40" alt="Vantage"></a><p>A local-first training and nutrition record.</p></div><div class="footer-links"><h2>Product</h2><ul><li><a href="features.html">Features</a></li><li><a href="about.html">Principles</a></li><li><a href="mailto:support@vantage.support?subject=Vantage%20private%20beta">Private beta</a></li></ul></div><div class="footer-links"><h2>Support &amp; legal</h2><ul><li><a href="contact.html">Support</a></li><li><a href="privacy.html">Privacy Policy</a></li><li><a href="consumer-health-data.html">Consumer Health Data Notice</a></li><li><a href="terms.html">Terms of Service</a></li></ul></div></div>
    <div class="container footer-bottom"><p>&copy; 2026 Vantage. All rights reserved.</p><p>Built for iPhone, iPad, and Apple Watch.</p></div>
  </footer>`;

function renderSection(section) {
  const paragraphs = (section.paragraphs || [])
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('\n');
  const bullets = section.bullets?.length
    ? `<ul>${section.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('')}</ul>`
    : '';
  return `<section><h2>${escapeHtml(section.heading)}</h2>${paragraphs}${bullets}</section>`;
}

function renderDocument(document, description, file) {
  const current = (page) => page === file ? ' aria-current="page"' : '';
  const intro = document.introduction.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('\n');
  const sections = document.sections.map(renderSection).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#052228">
  <title>${escapeHtml(document.shortTitle)} — Vantage</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="https://vantage.support/${file}">
  <link rel="apple-touch-icon" href="assets/apple-touch-icon.png?v=20261224">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Vantage">
  <meta property="og:title" content="${escapeHtml(document.shortTitle)} — Vantage">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="https://vantage.support/${file}">
  <meta property="og:image" content="https://vantage.support/assets/vantage-share.jpg?v=20261224">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Vantage. Know your next peak.">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="assets/beta-favicon.png?v=20261224">
  <link rel="stylesheet" href="beta-marketing.css?v=20261224-3">
  <noscript><style>@media (max-width: 760px){.site-header{position:static}.menu-toggle{display:none}.nav-container{display:block;padding-block:1rem}.nav-links{display:grid;position:static;padding:0}.marketing-page .hero,.marketing-page .page-hero{padding-top:3rem}}</style></noscript>
</head>
<body class="marketing-page legal-page">
${header}
  <main id="main-content" tabindex="-1">
    <section class="page-hero legal-hero container">
      <p class="eyebrow">Legal</p>
      <h1>${escapeHtml(document.title)}</h1>
      <p>Effective ${escapeHtml(document.effectiveDate)} · Version ${escapeHtml(document.version)}</p>
    </section>
    <nav class="legal-nav container" aria-label="Legal documents">
      <a href="terms.html"${current('terms.html')}>Terms of Service</a>
      <a href="privacy.html"${current('privacy.html')}>Privacy Policy</a>
      <a href="consumer-health-data.html"${current('consumer-health-data.html')}>Consumer Health Data Notice</a>
    </nav>
    <section class="section container legal-section">
      <article class="document-content">
        <div class="legal-introduction">${intro}</div>
        ${sections}
      </article>
    </section>
  </main>
${footer}
  <script src="beta-marketing.js?v=20261224-3"></script>
</body>
</html>
`;
}

const documents = [
  ['terms.html', moduleShim.exports.TERMS_OF_SERVICE, 'The current Vantage Terms of Service.'],
  ['privacy.html', moduleShim.exports.PRIVACY_POLICY, 'The current Vantage Privacy Policy.'],
  ['consumer-health-data.html', moduleShim.exports.CONSUMER_HEALTH_DATA_NOTICE, 'The current Vantage Consumer Health Data Privacy Notice.'],
];

for (const [file, document, description] of documents) {
  const target = path.join(websiteRoot, file);
  const generated = renderDocument(document, description, file);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== generated) {
      process.stderr.write(`Stale legal page: ${file}. Run node website/generate-legal.cjs\n`);
      process.exitCode = 1;
    } else process.stdout.write(`Verified ${file} matches app legal version ${document.version}\n`);
  } else {
    fs.writeFileSync(target, generated);
    process.stdout.write(`Generated ${file} from app legal version ${document.version}\n`);
  }
}
