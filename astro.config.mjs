import { defineConfig } from 'astro/config';
import { readdirSync, writeFileSync } from 'node:fs';
const site='https://genkiuemura.github.io';
// 検索サイトに渡すページの一覧（sitemap.xml）と、その場所を知らせる robots.txt を、できたページから作る。
const sitemap={name:'sitemap',hooks:{'astro:build:done':({dir})=>{
  const urls=readdirSync(dir).filter(f=>f.endsWith('.html')&&!/^google[0-9a-f]+\.html$/.test(f)).sort().map(f=>`<url><loc>${site}/${f==='index.html'?'':f}</loc></url>`);
  writeFileSync(new URL('sitemap.xml',dir),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  writeFileSync(new URL('robots.txt',dir),`User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
}}};
export default defineConfig({site,integrations:[sitemap],build:{format:'file'},trailingSlash:'never'});
