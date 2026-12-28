// Собирает сайт в папку dist: сжимает HTML, CSS и JS и складывает их в один файл, чтобы страница открывалась с одного запроса.
// GitHub запускает это сам после каждой отправки (.github/workflows/site.yml). Посмотреть готовую версию у себя: node build.mjs
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';

rmSync('dist', { recursive: true, force: true });
for (const item of ['img', 'fonts', 'favicon.ico', 'robots.txt', 'llms.txt', 'google7949f13539737c35.html', '27ef405f96c17f7174ecd344bc84aa1c.txt']) cpSync(item, 'dist/' + item, { recursive: true });

// Карта сайта для поисковиков: ставим сегодняшнюю дату
writeFileSync('dist/sitemap.xml', readFileSync('sitemap.xml', 'utf8').replace(/\d{4}-\d\d-\d\d/, new Date().toISOString().slice(0, 10)));

// JS и CSS сжимает esbuild
const minify = (file) => execSync(`npx --yes esbuild@0.28.2 ${file} --minify --charset=utf8 --target=es2020`, { encoding: 'utf8' }).trim();
const [css, js] = ['style.css', 'app.js'].map(minify);

// HTML: убираем комментарии, переносы и отступы. Пробелы между словами остаются
let html = readFileSync('index.html', 'utf8').replace(/<!--[^]*?-->/g, '').replace(/[ \t\r\n]+/g, ' ');

// Вставляем стили и код прямо в страницу. Если нужной строки в index.html нет, сборка остановится, и на сайте останется прежняя версия
const put = (from, to) => {
  if (!html.includes(from)) throw new Error('Не нашлось в index.html: ' + from);
  html = html.replace(from, () => to);
};
put('<link rel="stylesheet" href="style.css">', `<style>${css}</style>`);
put('<script src="app.js"></script>', `<script>${js}</script>`);
// Отпечаток sha256 значит: запускать только этот код и никакой другой. 'unsafe-inline' рядом с ним читают лишь очень старые браузеры
put("script-src 'self'", `script-src 'sha256-${createHash('sha256').update(js).digest('base64')}' 'unsafe-inline'`);
writeFileSync('dist/index.html', html);
