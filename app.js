// ---------- Партии и тексты, которые удобно менять ----------
// id совпадает с эмблемой p-… в index.html, first — своя первая фраза, пока «считаем» голос (необязательно)
const PARTIES = [
  { id: 'kpss', name: '«Серп и Патрон»',       says: 'Расстреляют всех поровну и бесплатно, как при Союзе', first: '«Серп и Патрон»? Ну, зажимайте нос…' },
  { id: 'ldpr', name: '«ЛДПли!»',               says: 'Негодяи! Всех к стенке! Однозначно!' },
  { id: 'yabl', name: '«В Яблочко»',            says: 'Тридцать лет против расстрела. Кому надо, те в курсе', first: 'Секунду, согласуем ваш выбор где надо…' },
  { id: 'new',  name: '«Новые пули»',           says: 'Тот же расстрел, только через приложение и с кешбэком' },
  { id: 'sr',   name: '«Справедливый расстрел»', says: 'Начнут с богатых, но дойдут до всех' },
  { id: 'svet', name: '«Светлое Милосердие»',   says: 'Скажите спасибо, что раньше не расстреляли', first: 'Спасибо, что вообще разрешили выбирать…' },
];
const steps = (party) => [
  party.first || 'Выбор хороший, но они же не пройдут…',
  party.id === 'kpss' ? 'Голос принят, товарищ…' : 'Отдадим ваш голос «Серпу и Патрону», у них шансов больше…',
  '«Серп и Патрон» немного поспорил и согласился с «Единой Стенкой»…',
];
// Путь голоса: эмблема и подпись
const trace = (party) => [
  [`p-${party.id}`, `Ваш голос за ${party.name}`],
  ...(party.id === 'kpss' ? [] : [['p-kpss', 'Мы отдали голос «Серпу и Патрону»']]),
  ['p-er', 'Они отдали его «Единой Стенке»'],
  ['logo', 'Вас ведут на расстрел'],
];
const SITE = 'https://umniyrasstrel.github.io/'; // адрес для карточки и репостов
let shareText = 'Я против расстрела, поэтому иду на расстрел. А вас кто поведёт?';

// ---------- Мелкие помощники ----------
const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const format = (n) => n.toLocaleString('ru-RU'); // 7459 → 7 459, пробел неразрывный
const store = {
  get: (key) => { try { return localStorage.getItem(key); } catch { return null; } },
  set: (key, value) => { try { localStorage.setItem(key, value); } catch {} },
};
const plural = (n, one, few, many) => `${format(n)} ${{ one, few }[new Intl.PluralRules('ru').select(n)] || many}`; // 1 голос, 2 голоса, 5 голосов
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
// Вставляет HTML. Браузер разрешает это только здесь (trusted-types в index.html), поэтому чужой код в страницу не вставится.
// Давать сюда только свои тексты, а то, что написал посетитель, показывать через textContent
const trusted = window.trustedTypes?.createPolicy('site', { createHTML: (html) => html });
const setHTML = (el, html) => { el.innerHTML = trusted ? trusted.createHTML(html) : html; };

// Мягко меняет надпись: новое чуть опускается сверху и проявляется, старое уходит вниз и тает (стили .soft).
// Поменялось только число — двигаются лишь те цифры, что стали другими. Началась другая фраза — она меняется целиком
function setText(el, text) {
  const old = el.textContent;
  if (text === old) return;
  const soft = (part, was, kind = '') => `<span class="soft${kind}" data-old="${was}"><span>${part}</span></span>`;
  const firstWord = (str) => str.match(/^[^\d\s]*/)[0]; // если надпись начинается с числа, будет пусто
  const whole = firstWord(old) !== firstWord(text);
  const [was, now] = [old, text].map((str) => str.replace(/\D/g, ''));
  let i = was.length - now.length; // сверяем с конца: единицы с единицами, десятки с десятками
  const html = text.replace(/\d[\d:\u00a0]*/g, (number) => `<span class="number">${number.replace(/\d/g, (digit) => {
    const prev = was[i++] ?? '';
    return whole || prev === digit ? `<i>${digit}</i>` : soft(digit, prev);
  })}</span>`);
  setHTML(el, whole ? soft(html, old, ' all') : html);
}

let toastTimer;
function toast(text) {
  const box = $('toast');
  box.textContent = text;
  if (box.showPopover) { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } // поверх открытых окон
  box.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('on'), 5000);
}
document.querySelectorAll('[data-toast]').forEach((el) => { el.onclick = () => toast(el.dataset.toast); });

const isLive = location.href.startsWith(SITE); // настоящий сайт, а не копия на своём компьютере или по чужому адресу

// Заходы считает GoatCounter, их видит только автор. Роботы и копии сайта не считаются
if (isLive && !navigator.webdriver) addEventListener('load', () => navigator.sendBeacon('https://humanizematvey.goatcounter.com/count?'
  + new URLSearchParams({ p: '/', t: document.title, r: document.referrer, s: screen.width, q: location.search })));

// ---------- День расстрела ----------
// До этого дня идёт обратный отсчёт, после него сайт сам включает режим «вы опоздали» и считает, на сколько.
// Посмотреть заранее на своём компьютере: http://localhost:8127/?date=2027-03-15, а сам конец отсчёта: ?date=2026-12-31T23:59:50
const DAY = new Date(2027, 0, 1); // месяцы считаются с нуля: 0 — январь
const testDate = !isLive && new URLSearchParams(location.search).get('date');
const shift = testDate ? new Date(testDate.includes('T') ? testDate : testDate + 'T12:00') - Date.now() : 0;
const now = () => new Date(Date.now() + shift);
const dateText = (d) => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '').replace(' ', ' ');
const timeText = (sec) => { // 281565 → 3 дня 06:12:45
  const days = Math.floor(sec / 86400);
  const time = new Date(sec % 86400 * 1000).toISOString().slice(11, 19);
  return days ? `${plural(days, 'день', 'дня', 'дней')} ${time}` : time;
};

let late = false;
function tick() {
  const left = Math.ceil((DAY - now()) / 1000); // секунд до расстрела, потом число меньше нуля
  late = left <= -86400; // весь день расстрела ещё не опоздание
  setText($('when'), late ? `Вы опоздали на ${timeText(-left)}` : `${dateText(DAY)} — единый день расстрела`);
  setText($('when-note'), late ? `Общий расстрел был ${dateText(DAY)}. Но вы не переживайте, опоздавших тоже расстреливают, в любой день.`
    : left > 0 ? `До расстрела ${timeText(left)}, постарайтесь не опаздывать.` : 'Это уже сегодня. Берите паспорт и подходите.');
  if (late) {
    $('hurry').textContent = 'место у стенки найдётся';
    $('when-smart').textContent = 'Когда удобно';
  }
  setTimeout(tick, 1000 - now() % 1000); // ровно к началу следующей секунды
}
tick();

// ---------- Раздел «Партий много, а стенка одна» ----------
setHTML($('flow-list'), PARTIES.map((p) => `<li>${icon('p-' + p.id)}<span><b>${p.name}</b><span id="n-${p.id}">голоса</span></span></li>`).join(''));
const flowHeight = PARTIES.length * 68; // 68 — высота строки списка в style.css
setHTML($('flow-lines'), `<svg viewBox="0 0 100 ${flowHeight}" height="${flowHeight}" preserveAspectRatio="none">${
  PARTIES.map((p, i) => `<path d="M0 ${34 + i * 68}C55 ${34 + i * 68} 45 ${flowHeight / 2} 100 ${flowHeight / 2}"/>`).join('')}</svg>`);

// Кто-то проголосовал: «+1» летит по линии от партии к «Единой Стенке». Если раздела не видно, ждёт, пока до него долистают
const waiting = new Map(); // партия → сколько её голосов ещё не улетело
let flowSeen = false;
async function fly() {
  for (const [id, plus] of waiting) {
    if (!flowSeen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    waiting.delete(id);
    const mark = document.createElement('b');
    mark.textContent = '+' + plus;
    $('flow-lines').append(mark);
    const from = 34 + PARTIES.findIndex((p) => p.id === id) * 68;
    mark.animate({ left: ['0%', '100%'] }, 1400);
    mark.animate({ top: [from + 'px', flowHeight / 2 + 'px'] }, { duration: 1400, easing: 'cubic-bezier(.55, 0, .45, 1)' }).onfinish = () => { // числа те же, что у кривой линий
      mark.remove();
      document.querySelector('.one-wall svg').animate({ transform: ['none', 'scale(1.1)', 'none'] }, 400);
    };
    await wait(250); // голоса за разные партии летят друг за другом, а не кучей
  }
}
// Линии бегут, только пока их видно, иначе зря греют телефон
new IntersectionObserver((entries) => {
  const { isIntersecting, intersectionRatio } = entries.pop();
  $('flow-lines').classList.toggle('on', isIntersecting);
  flowSeen = intersectionRatio >= .6;
  fly();
}, { threshold: [0, .6] }).observe($('flow-lines'));

// ---------- Счётчик голосов (бесплатный сервис Abacus, видят все) ----------
// У каждой партии своя цифра, а общая — их сумма, поэтому они всегда сходятся.
// Копии сайта считают отдельно, чтобы не портить настоящие цифры.
// Добавили партию — сразу проголосуйте за неё: пока голосов нет, её счётчик может занять посторонний.
const KEY = '/umr-2027-k4x/' + (isLive ? 'live' : 'demo');

async function counter(action, id, tries = 1) { // 'get' — узнать, 'hit' — прибавить 1
  const res = await fetch(`https://abacus.jasoncameron.dev/${action}${KEY}-${id}`, {
    cache: 'no-store',
    priority: action === 'get' ? 'low' : 'auto', // цифры подождут, сначала картинки и шрифт
    signal: AbortSignal.timeout?.(action === 'hit' ? 30000 : 6000),
  });
  if (res.status === 404) return 0; // за эту партию ещё никто не голосовал
  if (res.status === 429 && tries > 1) { // запас запросов с этого адреса кончился, вернётся через 10 секунд
    await wait(10000);
    return counter(action, id, tries - 1);
  }
  if (!res.ok) throw new Error('Счётчик: ' + res.status);
  return Number((await res.json()).value) || 0;
}

const votes = {}; // партия → сколько у неё голосов
let total = null; // станет числом, когда ответят все партии
let totalReady;
const totalKnown = new Promise((done) => { totalReady = done; });
const votesText = (n) => plural(n, 'голос', 'голоса', 'голосов');

function showVotes(fresh) { // fresh — что ответил счётчик: партия → голоса
  for (const id in fresh) {
    if (fresh[id] > votes[id]) waiting.set(id, (waiting.get(id) || 0) + fresh[id] - votes[id]);
    votes[id] = Math.max(fresh[id], votes[id] || 0); // запоздавший ответ не должен убавить цифру
    setText($('n-' + id), votesText(votes[id]));
  }
  fly();
  if (PARTIES.some((p) => !(p.id in votes))) return;
  total = PARTIES.reduce((sum, p) => sum + votes[p.id], 0);
  totalReady();
  setText($('count'), votesText(total));
  if (total) setText($('sum'), `${votesText(total)} = ${plural(total, 'расстрел', 'расстрела', 'расстрелов')}`);
}

// Голосовать можно сколько угодно раз, каждый голос прибавляет партии единицу.
// Пока счётчик не ответил, голос лежит в памяти браузера, сайт досылает его сам, хоть при следующем заходе.
const unsent = (store.get('unsent' + KEY) || '').split(' ').filter((id) => PARTIES.some((p) => p.id === id));
let sending = Promise.resolve();
async function sendVotes() { // по одному, чтобы голос не ушёл дважды
  while (unsent.length) {
    const n = await counter('hit', unsent[0], 3).catch(() => 0);
    if (!n) return;
    showVotes({ [unsent.shift()]: n });
    store.set('unsent' + KEY, unsent.join(' '));
  }
}
function vote(id) {
  if (id) unsent.push(id);
  store.set('unsent' + KEY, unsent.join(' '));
  return (sending = sending.then(sendVotes));
}

// Живой счётчик: раз в 15 секунд спрашиваем сразу все партии, и цифры на сайте меняются разом.
// Сервис даёт одному адресу 30 запросов, а новые 30 только после 10 секунд тишины. Поэтому все открытые страницы спрашивают
// в одно время, в :00, :15, :30 и :45 секунд. Потом телефон, компьютер и соседи по VPN вместе молчат, и запас возвращается
let timer;
async function refresh() {
  if (!document.hidden) { // вкладка спрятана — не спрашиваем
    if (unsent.length) await vote(); // сначала голоса, которые ещё не ушли
    const fresh = {};
    await Promise.allSettled(PARTIES.map(async ({ id }) => { fresh[id] = await counter('get', id); }));
    showVotes(fresh);
    if (total === null) $('count').textContent = 'столько голосов, что не сосчитать'; // счётчик не ответил
  }
  clearTimeout(timer);
  timer = setTimeout(refresh, 15000 - Date.now() % 15000);
}
refresh();
document.addEventListener('visibilitychange', refresh); // вернулись на вкладку — сразу свежие цифры

// ---------- Анкета по шагам ----------
let photo = null;
let person = {};
let card = null; // готовая картинка (Blob)

function step(id) {
  for (const s of ['form', 'ballot', 'thinking', 'done']) $(s).hidden = s !== id;
  $('reg').scrollIntoView();
  $(id).querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
}
// Рисует карточку и показывает её. Если счётчик ещё молчит, номер появится, как только он ответит
async function showCard(party) {
  const noNumber = total === null;
  const mine = card = await makeCard(party);
  if ($('result').src) URL.revokeObjectURL($('result').src);
  $('result').src = URL.createObjectURL(card);
  if (noNumber) totalKnown.then(() => { if (card === mine) showCard(party); });
}
const loadImage = (src) => new Promise((ok, fail) => {
  const img = new Image();
  img.onload = () => (img.naturalWidth ? ok(img) : fail());
  img.onerror = fail;
  img.src = src;
});
$('photo').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (photo) URL.revokeObjectURL(photo.src);
    photo = img;
    $('photo-box').style.backgroundImage = `url(${url})`;
    $('photo-box').classList.add('filled');
  } catch {
    URL.revokeObjectURL(url);
    toast('Не получилось открыть фото. Попробуйте JPG или PNG.');
  }
  e.target.value = ''; // чтобы можно было выбрать тот же файл ещё раз
};

// У одного города всегда один и тот же округ (всего их 225, как в Госдуме)
const districtOf = (city) => [...city.toLowerCase()].reduce((h, ch) => (h * 31 + ch.codePointAt(0)) >>> 0, 7) % 225 + 1;

setHTML($('rows'), `
  <div class="row out">${icon('p-er')}<span><b>«Единая Стенка»</b>Расстреливают нас уже больше двадцати лет</span></div>
  ${PARTIES.map((p) => `<label class="row">${icon('p-' + p.id)}<span><b>${p.name}</b> ${p.says}</span><input type="radio" name="party" value="${p.id}" required></label>`).join('')}`);
document.querySelector('.row.out').onclick = () => toast('За этих нельзя, мы же против!');

// Форму заполнил ИИ-помощник, а кнопку нажал человек: рассказываем помощнику, чем кончилось (WebMCP, подробнее в конце файла)
const reply = (e, text) => { if (e.agentInvoked) e.respondWith(Promise.resolve(text)); };

$('form').onsubmit = (e) => {
  e.preventDefault();
  const name = $('name').value.trim().replace(/\s+/g, ' ');
  const city = $('city').value.trim();
  if (!name || !city) return toast('Напишите имя и город, а то расстрел получится неумный.');
  person = { name, city, district: districtOf(city) };
  $('district').textContent = person.district;
  step('ballot');
  reply(e, 'Анкета заполнена, открылся выбор партии. Дальше инструмент vote.');
};

$('ballot').onsubmit = async (e) => {
  e.preventDefault();
  const party = PARTIES.find((p) => p.id === e.target.party.value);
  const [title, bar] = [$('thinking').querySelector('h2'), $('thinking').querySelector('i')];
  title.textContent = '';
  bar.style.width = 0;
  step('thinking');

  // Сначала счётчик (ждём не дольше 4 секунд), чтобы на картинке была свежая цифра
  const ready = Promise.race([Promise.all([vote(party.id), totalKnown]), wait(4000)]).then(() => showCard(party));
  reply(e, ready.then(() => `Голос за ${party.name} принят и ушёл «Единой Стенке», как и все остальные. На странице готова карточка.`));
  const texts = steps(party);
  for (const [i, text] of texts.entries()) {
    title.textContent = text;
    await wait(50);
    bar.style.width = ((i + 1) / texts.length) * 100 + '%';
    await wait(1600);
  }
  await ready;
  $('choice').textContent = party.name;
  shareText = `Я за ${party.name}${late ? '. Расстрел вроде уже прошёл, а меня всё равно ведут' : ', но на расстрел всё равно ведут'}. А вас кто поведёт?`;
  setHTML($('trace'), trace(party).map(([pic, text], i) => `<li style="animation-delay:${i * 0.7}s">${icon(pic)}<span>${text}</span></li>`).join(''));
  step('done');
};
$('again').onclick = () => step('form');

// ---------- Скачать и поделиться ----------
const isTouch = matchMedia('(pointer: coarse)').matches;

// Вписывает в ссылки соцсетей адрес сайта и текст. Сразу, чтобы ссылки видели поисковики, и заново, когда человек выбрал партию
function fillShareLinks() {
  document.querySelectorAll('[data-share]').forEach((a) => {
    a.href = a.dataset.share.replace('{url}', encodeURIComponent(SITE)).replace('{text}', encodeURIComponent(shareText));
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
}
fillShareLinks();

// Наше окно со списком соцсетей. Если карточка уже есть, предлагаем и картинку
function openShare() {
  fillShareLinks();
  $('share-app').hidden = !isTouch || !navigator.share; // «Другие приложения» есть только на телефоне
  $('copy-image').hidden = !card;
  $('share-box').querySelector('.hint').hidden = !card;
  $('share-box').showModal();
}
$('send').onclick = openShare;
$('share-site').onclick = openShare;

// Окно самого телефона со всеми приложениями. Вернёт false, если телефон так не умеет
async function phoneShare(data) {
  if (!isTouch || !navigator.share || (data.files && !navigator.canShare?.(data))) return false;
  try { await navigator.share(data); } catch (e) { return e.name === 'AbortError'; } // человек передумал, это не ошибка
  return true;
}
const cardFile = () => new File([card], 'umny-rasstrel.png', { type: 'image/png' });
$('share-app').onclick = async () => {
  if (card && await phoneShare({ files: [cardFile()], text: shareText + ' ' + SITE })) return;
  phoneShare({ title: 'Умный расстрел', text: shareText, url: SITE });
};

// Тикток и Инстаграм берут только картинку. На телефоне их выбирают в окне телефона, на компьютере картинка скачивается
document.querySelectorAll('[data-picture]').forEach((el) => {
  el.onclick = async () => {
    if (!card) {
      $('share-box').close();
      $('reg').scrollIntoView();
      return toast('Туда нужна картинка. Сначала сделайте свою карточку.');
    }
    if (await phoneShare({ files: [cardFile()] })) return;
    download();
    toast(el.dataset.picture);
  };
});

function download() {
  const a = document.createElement('a');
  a.href = $('result').src;
  a.download = 'umny-rasstrel.png';
  a.click();
}
$('save').onclick = download;
$('copy-image').onclick = async () => {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': card })]);
    toast('Картинка скопирована. Вставьте её в пост или чат.');
  } catch { download(); toast('Скопировать не вышло, поэтому картинка скачана.'); }
};
$('copy-link').onclick = async () => {
  try { await navigator.clipboard.writeText(SITE); toast('Ссылка скопирована.'); } catch { toast(SITE); }
};

// ---------- Окна ----------
document.querySelectorAll('[data-open]').forEach((el) => { el.onclick = () => $(el.dataset.open).showModal(); });
document.querySelectorAll('dialog').forEach((box) => {
  box.onclick = (e) => { if (e.target === box || e.target.closest('.close')) box.close(); };
});

// ---------- Онлайн-расстрел ----------
$('online').onclick = async () => {
  $('online').disabled = true;
  $('results-text').textContent = 'Онлайн-голоса немного задерживаются, подождите…';
  await wait(2000);
  const [no, yes] = document.querySelectorAll('.vote');
  for (const [row, value] of [[no, '0%'], [yes, '100%']]) {
    row.querySelector('b').textContent = value;
    row.querySelector('i').style.width = value;
  }
  $('results-text').textContent = 'Онлайн-голоса досчитали. Мы всё равно молодцы, в следующий раз точно получится.';
  $('stamp').hidden = false;
  $('online').hidden = true;
};

// ---------- Картинка 1080×1350 ----------
// Превращает эмблему из index.html в картинку для canvas
const emblem = (id) => {
  const symbol = $(id);
  const [, , w, h] = symbol.getAttribute('viewBox').split(' ');
  return loadImage('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${symbol.getAttribute('viewBox')}" width="${w * 4}" height="${h * 4}">${symbol.innerHTML}</svg>`));
};

async function makeCard(party) {
  // Ждём шрифты для всех букв карточки, но не дольше 4 секунд
  const fonts = [900, 700, 400].map((w) => `${w} 60px "Golos Text"`).map((f) => document.fonts.load(f, 'Абв abc 123 №«' + person.name + person.city));
  await Promise.race([Promise.allSettled(fonts), wait(4000)]);
  const pictures = await Promise.all([emblem('logo'), emblem('qr'), emblem('p-' + party.id)]);
  try { return await drawCard(party, pictures, photo); } catch { return drawCard(party, pictures, null); } // странное фото не должно всё сломать
}

function drawCard(party, [logo, qr, badge], face) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const c = canvas.getContext('2d');
  const rect = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  // Пишет строку и уменьшает шрифт, если она не влезает в max
  const text = (str, x, y, size, color, { weight = 700, max = 415, align = 'left' } = {}) => {
    const setSize = (s) => { c.font = `${weight} ${s}px "Golos Text", Arial, sans-serif`; };
    setSize(size);
    const width = c.measureText(str).width;
    if (width > max) setSize(size * max / width);
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(str, x, y);
  };
  const [dark, grey, red] = ['#12384a', '#5b6b73', '#d4401c'];

  // Верх: логотип и дата
  rect('#88d0e7', 0, 0, 1080, 1350);
  c.drawImage(logo, 56, 46, 122, 132);
  c.save();
  c.transform(1, 0, -0.16, 1, 0, 0);
  text('Умный', 218, 108, 58, '#0080a8', { weight: 900 });
  text('расстрел', 218, 155, 58, '#0080a8', { weight: 900 });
  c.restore();
  const notes = [late && 'расстрел для опоздавших', total && `уже ${votesText(total)} против`].filter(Boolean);
  const top = notes.length > 1 ? 84 : 105; // три строки начинаем повыше
  text(dateText(late ? now() : DAY), 1020, top, 34, dark, { align: 'right' });
  notes.forEach((note, i) => text(note, 1020, top + 45 * (i + 1), 30, dark, { weight: 400, align: 'right' }));

  rect('#fff', 60, 215, 960, 945);

  // Фото чёрно-белое с лёгкой синевой. Сделать синее или бледнее: поменять .2 (от 0 до 1)
  const [x, y, w, h] = [110, 265, 400, 500];
  rect('#4a88a8', x, y, w, h);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  if (face) {
    const k = Math.max(w / face.naturalWidth, h / face.naturalHeight);
    const [fw, fh] = [face.naturalWidth * k, face.naturalHeight * k];
    c.drawImage(face, x + (w - fw) / 2, y + (h - fh) * 0.3, fw, fh); // чуть выше центра: там обычно лицо
    for (const [mode, color, power] of [['saturation', '#808080', 1], ['color', '#3b94bd', .2], ['multiply', '#d6edf6', 1]]) {
      c.globalCompositeOperation = mode;
      c.globalAlpha = power;
      rect(color, x, y, w, h);
    }
  } else {
    c.fillStyle = '#b5e0ef';
    c.beginPath();
    c.ellipse(x + w / 2, y + 200, 88, 110, 0, 0, 7);
    c.ellipse(x + w / 2, y + h + 25, 170, 165, 0, 0, 7);
    c.fill();
  }
  c.restore();

  // Справа от фото: кто, за кого и чем кончилось
  const twoLines = (str) => { const [first, ...rest] = str.split(' '); return [first, rest.join(' ')]; };
  const [first, last] = twoLines(person.name);
  text(first, 555, 306, 50, '#000');
  text(last, 555, 362, 50, '#000');
  const under = last ? 412 : 356; // город поднимается, если фамилии нет
  text(person.city, 555, under, 30, grey, { weight: 400 });
  text(`Округ № ${person.district}`, 555, under + 38, 30, grey, { weight: 400 });

  rect('#dfe8ec', 555, 478, 415, 2);
  c.drawImage(badge, 555, 508, 92, 92);
  text('Мой выбор', 670, 538, 28, grey, { weight: 400, max: 300 });
  const [line1, line2] = party.name.length > 16 ? twoLines(party.name) : [party.name, '']; // длинное название в две строки
  text(line1, 670, 580, 36, '#000', { max: 300 });
  text(line2, 670, 620, 36, '#000', { max: 300 });
  c.drawImage(logo, 555, 662, 92, 100);
  text('Итог', 670, 699, 28, grey, { weight: 400, max: 300 });
  text('Расстрел', 670, 745, 44, red, { max: 300 });

  text('Я против расстрела,', 110, 892, 100, '#000', { max: 860 });
  text('поэтому иду', 110, 1002, 86, red, { max: 860 });
  text('на расстрел', 110, 1100, 86, red, { max: 860 });

  // Низ: куда идти за своей карточкой
  rect('#006a8c', 0, 1195, 1080, 155);
  text('А вас кто поведёт на расстрел?', 60, 1254, 30, '#dff1f8', { weight: 400, max: 960 });
  text(SITE.replace(/^https:\/\/|\/$/g, ''), 60, 1312, 52, '#fff', { max: 780 });

  // QR-код сайта на белой плашке: 29 клеток по 4 точки. Меняете размер — берите кратный 29, иначе края размажутся
  rect('#fff', 888, 1206, 132, 132);
  c.drawImage(qr, 896, 1214, 116, 116);
  c.drawImage(logo, 943, 1260, 22, 24);

  return new Promise((ok, fail) => canvas.toBlob((blob) => (blob ? ok(blob) : fail()), 'image/png'));
}

// ---------- Для ИИ-помощников в браузере (WebMCP) ----------
// Помощник может открыть посетителю любой раздел и прочитать его. Анкету и выбор партии он видит по подписям tool… в index.html,
// заполнить их может, а кнопки нажимает только человек. Если браузер так не умеет, здесь ничего не происходит.
// Новый раздел на сайте: добавить сюда его название и id
const SECTIONS = {
  'Регистрация': 'reg',
  'Партии и голоса': 'parties',
  'Чем умный расстрел отличается от обычного': 'diff',
  'Чего мы добились': 'results',
  'Вопросы и ответы': 'faq',
  'Позвать друзей': 'share-box',
  'Поддержать автора': 'support-box',
};
if (document.modelContext) {
  document.modelContext.registerTool({
    name: 'open_section',
    description: 'Открывает посетителю раздел сатирического сайта «Умный расстрел» и возвращает текст этого раздела. Сколько голосов у каждой партии, видно в разделе «Партии и голоса».',
    inputSchema: {
      type: 'object',
      properties: { section: { type: 'string', enum: Object.keys(SECTIONS), description: 'Название раздела' } },
      required: ['section'],
    },
    async execute({ section }) {
      const el = $(SECTIONS[section]);
      if (!el) return 'Такого раздела нет. Есть: ' + Object.keys(SECTIONS).join(', ');
      await Promise.race([totalKnown, wait(4000)]); // чтобы в тексте были свежие цифры
      document.querySelectorAll('dialog[open]').forEach((box) => box.close());
      if (el.id === 'share-box') openShare();
      else if (el.matches('dialog')) el.showModal();
      else el.scrollIntoView();
      el.querySelectorAll('details').forEach((answer) => { answer.open = true; }); // посетитель видит то же, что читает помощник
      return el.innerText;
    },
  });
  // Позвали голосовать раньше анкеты: отменяем, выбор партии ещё спрятан
  document.modelContext.addEventListener('toolactivated', ({ toolName }) => {
    if (toolName === 'vote' && $('ballot').hidden) $('ballot').reset();
  });
}
