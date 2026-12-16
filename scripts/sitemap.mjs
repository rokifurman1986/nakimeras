// Ustvari public/sitemap.xml ob vsakem buildu (izdelki iz Supabase).
import { writeFileSync } from 'node:fs';
const BASE = 'https://nakimeras.com';
const URL = 'https://souwryoqplminhjtayas.supabase.co/rest/v1/products?select=id&order=id';
const KEY = 'sb_publishable_f2uh60vYR5y5UdjrLLI1cw_jt9VeYBX';
const today = new Date().toISOString().slice(0, 10);
const stat = ['/', '/katalog', '/katalog/psi', '/katalog/macke', '/katalog/male_zivali', '/katalog/ptice', '/katalog/teraristika', '/katalog/akvaristika', '/pogoji', '/zasebnost', '/piskotki'];
let ids = [];
try {
  for (let from = 0; ; from += 1000) {
    const r = await fetch(URL, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, Range: `${from}-${from + 999}` } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(); ids.push(...j.map(x => x.id));
    if (j.length < 1000) break;
  }
} catch (e) { console.warn('sitemap: izdelkov ni bilo mogoče naložiti:', e.message); }
const urls = [...stat.map(p => BASE + p), ...ids.map(id => `${BASE}/izdelek/${id}`)];
writeFileSync('public/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>\n');
console.log(`sitemap: ${urls.length} URL-jev`);
