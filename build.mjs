// Сжимает сайт в папку dist. GitHub запускает это сам после каждой отправки (.github/workflows/site.yml).
// Посмотреть сжатую версию у себя: node build.mjs
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

rmSync('dist', { recursive: true, force: true });
for (const item of ['img', 'fonts', 'favicon.ico', 'google7949f13539737c35.html']) cpSync(item, 'dist/' + item, { recursive: true });

// HTML: убираем комментарии, переносы и отступы. Пробелы между словами остаются
const html = readFileSync('index.html', 'utf8');
writeFileSync('dist/index.html', html.replace(/<!--[^]*?-->/g, '').replace(/[ \t\r\n]+/g, ' '));

// JS и CSS сжимает esbuild
execSync('npx --yes esbuild@0.28.2 app.js style.css --minify --charset=utf8 --target=es2020 --outdir=dist', { stdio: 'inherit' });
