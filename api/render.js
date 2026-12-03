const fs = require('fs');
const path = require('path');

const TEMPLATE = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
const LATIN = {
  bouquet: 'Paeonia · Lilium · Chrysanthemum · Tulipa',
  peony: 'Paeonia lactiflora',
  lily: 'Lilium orientalis',
  anastasia: "Chrysanthemum 'Anastasia'",
  tulip: 'Tulipa gesneriana',
  rose: "Rosa 'Osiria'",
};

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = (req, res) => {
  const url = new URL(req.url, `https://${req.headers.host || 'flowers-herbarium.vercel.app'}`);
  const seg = url.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const flower = (url.searchParams.get('flower') || seg || 'bouquet').toLowerCase();
  const note = (url.searchParams.get('note') || '').trim().slice(0, 140);
  const from = (url.searchParams.get('from') || '').trim().slice(0, 40);

  const desc = note
    ? `“${note}”${from ? ` — ${from}` : ''}`
    : (LATIN[flower] || LATIN.bouquet);

  const safeDesc = esc(desc);
  const html = TEMPLATE
    .replace(/(<meta\s+(?:property="og:description"|name="twitter:description"|name="description")\s+content=")[^"]*(")/g, `$1${safeDesc}$2`);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.status(200).send(html);
};
