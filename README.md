<div align="center">

<a href="https://umniyrasstrel.github.io/"><img src="img/readme/banner.png" alt="Умный расстрел"></a>

### Я против расстрела, поэтому иду на расстрел

Пародия на «Умное голосование». Расстреливает у нас в стране одна партия, «Единая Стенка», и всем это надоело. Поэтому я сделал сайт, где можно объединиться и дружно пойти на расстрел к какой-нибудь другой.

<a href="https://umniyrasstrel.github.io/"><img src="img/readme/button.png" height="56" alt="Выбрать партию"></a>

</div>

## Как это работает

<img src="img/readme/card.png" align="right" width="33%" alt="Пример карточки: Вася Пупкин из Урюпинска выбрал «В Яблочко», итог расстрел">

1. **Заполняете анкету**<br>Имя, город и фото. Можно и без фото.

2. **Выбираете партию**<br>Любую, кроме «Единой Стенки», мы же против.

3. **Получаете карточку**<br>И скидываете её друзьям, вместе не так обидно.

Фото и имя остаются у вас в браузере, я их не вижу.

Единый день расстрела 1 января 2027 года. Кто опоздает, тоже не пропадёт, сайт продолжит работать.

<br clear="right">

## Партий много, а стенка одна

<img src="img/logos/kpss.svg" width="54" align="left" alt=""> **«Серп и Патрон»**<br>Расстреляют всех поровну и бесплатно, как при Союзе

<img src="img/logos/ldpr.svg" width="54" align="left" alt=""> **«ЛДПли!»**<br>Негодяи! Всех к стенке! Однозначно!

<img src="img/logos/yabl.svg" width="54" align="left" alt=""> **«В Яблочко»**<br>Тридцать лет против расстрела. Кому надо, те в курсе

<img src="img/logos/new.svg" width="54" align="left" alt=""> **«Новые пули»**<br>Тот же расстрел, только через приложение и с кешбэком

<img src="img/logos/sr.svg" width="54" align="left" alt=""> **«Справедливый расстрел»**<br>Начнут с богатых, но дойдут до всех

<img src="img/logos/svet.svg" width="54" align="left" alt=""> **«Светлое Милосердие»**<br>Скажите спасибо, что раньше не расстреляли

<img src="img/logos/er.svg" width="54" align="left" alt=""> **«Единая Стенка»**<br>За неё нельзя, но голос всё равно уйдёт ей

## Кто это сделал

Я, humanizematvey. Если зашло, подпишитесь, мне будет приятно.

<a href="https://x.com/humanizematvey"><img src="img/readme/x.png" height="60" alt="Твиттер (X): @humanizematvey"></a> <a href="https://www.tiktok.com/@humanizematvey"><img src="img/readme/tiktok.png" height="60" alt="Тикток: @humanizematvey"></a>

## Хотите помочь деньгами?

Мне не надо, лучше помогите Украине. Вы гуманист?

> [!CAUTION]
> **Если вы в России или собираетесь туда, не переводите.**<br>За это судят за госизмену (статья 275 УК), 12 лет давали даже за 50 долларов.

<img src="img/readme/ua-heart.svg" width="54" align="left" alt=""> **[Да, гуманист](https://u24.gov.ua/donate/humanitarian)**<br>На медицину, через United24

<img src="img/readme/ua-shield.svg" width="54" align="left" alt=""> **[Да, но военизированный](https://bank.gov.ua/ua/about/support-the-armed-forces)**<br>На ВСУ, это и есть реальная оппозиция

## Если хочется покопаться

<details>
<summary>Как запустить у себя и что где менять</summary>

<br>

Тут обычные HTML, CSS и JS, собирать и устанавливать ничего не надо. Скачайте папку и запустите в ней:

```
python -m http.server 8127
```

Сайт откроется на http://localhost:8127

| Что поменять | Где лежит |
|:--|:--|
| Партии и шутки про них | начало `app.js` |
| Остальные тексты и плакаты | `index.html` |
| Цвета | начало `style.css` |
| Логотипы и картинки | папка `img` |

После каждой отправки на GitHub сайт сам сжимается (`build.mjs`) и выкладывается. Готовая сжатая версия лежит в [релизах](https://github.com/umniyrasstrel/umniyrasstrel.github.io/releases).

Голоса считает [Abacus](https://abacus.jasoncameron.dev): у каждой партии свой счётчик, а общая цифра складывается из них. Голосовать можно сколько угодно раз, цифры на сайте обновляются сами. Видят их все, а кто за кого голосовал, не вижу даже я. Заходы на сайт считает [GoatCounter](https://www.goatcounter.com), их вижу только я.

</details>

<br>

<sub>Это сатира. С партиями и «Умным голосованием» сайт не связан.</sub>
