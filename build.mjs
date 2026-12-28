// Сжимает сайт в папку dist. GitHub запускает это сам после каждой отправки (.github/workflows/site.yml).
// Посмотреть сжатую версию у себя: node build.mjs
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

rmSync('dist', { recursive: true, force: true });
for (const item of ['img', 'fonts', 'favicon.ico', 'robots.txt', 'google7949f13539737c35.html', '27ef405f96c17f7174ecd344bc84aa1c.txt']) cpSync(item, 'dist/' + item, { recursive: true });

// Карта сайта для поисковиков: ставим сегодняшнюю дату
writeFileSync('dist/sitemap.xml', readFileSync('sitemap.xml', 'utf8').replace(/\d{4}-\d\d-\d\d/, new Date().toISOString().slice(0, 10)));

// HTML: убираем комментарии, переносы и отступы. Пробелы между словами остаются
const html = readFileSync('index.html', 'utf8');
writeFileSync('dist/index.html', html.replace(/<!--[^]*?-->/g, '').replace(/[ \t\r\n]+/g, ' '));

// JS и CSS сжимает esbuild
execSync('npx --yes esbuild@0.28.2 app.js style.css --minify --charset=utf8 --target=es2020 --outdir=dist', { stdio: 'inherit' });
