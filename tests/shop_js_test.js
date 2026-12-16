// Запуск: node tests/shop_js_test.js http://127.0.0.1:8080   (нужен jsdom: npm i jsdom)
const { JSDOM } = require('jsdom'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8080';
const tpl = fs.readFileSync(path.join(__dirname, '../templates/unipro/main.tpl'), 'utf8');
const aside = tpl.match(/<aside class="cart"[\s\S]*?<\/aside>/)[0];
const html = `<body><button id="cartOpen"><span id="cartCount">0</span></button><div id="overlay"></div>${aside}
 <article class="card"><div class="stock" data-stock="В наличии"></div>
 <button class="add-to-cart" data-id="5" data-url="/blouse-5.html">В корзину</button>
 <button class="add-to-cart" data-id="2" data-url="/x.html">Нет</button></article></body>`;
let fails = 0; const ck = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : '  -> ' + x)); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let cookie = '';
  const dom = new JSDOM(html, { url: BASE + '/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.fetch = async (u, o) => { const r = await fetch(new URL(u, BASE), { ...o, headers: { ...o.headers, Cookie: cookie } });
    (r.headers.getSetCookie() || []).forEach(c => cookie = c.split(';')[0]); return r; };
  w.localStorage.setItem('unipro_cart', JSON.stringify([{ id: '1', qty: 2, url: '/dress-1.html', title: 'старое', price: 1 }]));
  w.UNIPRO_CART_URL = '/unipro-cart.php';
  const errs = []; w.addEventListener('error', e => errs.push(e.message));
  w.eval(fs.readFileSync(path.join(__dirname, '../templates/unipro/js/shop.js'), 'utf8'));
  const $ = id => w.document.getElementById(id), q = s => w.document.querySelector(s);
  await sleep(1500);
  ck('старая корзина из localStorage перенесена на сервер', $('cartCount').textContent === '2' && !w.localStorage.getItem('unipro_cart'), $('cartCount').textContent);
  ck('в панели строка товара с ценой из БД', /Платье "Лето"/.test($('cartItems').textContent) && /9\s?980/.test($('cartTotal').textContent), $('cartItems').textContent + '|' + $('cartTotal').textContent);

  const add = w.document.querySelectorAll('.add-to-cart')[0]; add.click(); await sleep(600);
  ck('кнопка «В корзину»: +1 позиция, сумма 11 480,5', $('cartCount').textContent === '3' && /11\s?480,5/.test($('cartTotal').textContent), $('cartCount').textContent + '|' + $('cartTotal').textContent);
  ck('кнопка показала «Добавлено ✓»', add.textContent === 'Добавлено ✓', add.textContent);

  w.document.querySelectorAll('[data-a=plus]')[1].click(); w.document.querySelectorAll('[data-a=plus]')[1].click(); await sleep(800);
  ck('два быстрых «+» подряд не теряются (очередь)', $('cartCount').textContent === '5', $('cartCount').textContent);
  w.document.querySelectorAll('[data-a=minus]')[1].click(); await sleep(500);
  ck('«−»', $('cartCount').textContent === '4', $('cartCount').textContent);
  w.document.querySelectorAll('[data-a=del]')[1].click(); await sleep(500);
  ck('удаление строки', $('cartCount').textContent === '2' && w.document.querySelectorAll('.ci').length === 1, $('cartCount').textContent);

  w.document.querySelectorAll('.add-to-cart')[1].click(); await sleep(600);
  ck('недоступный товар: сообщение об ошибке и панель открыта', /нельзя добавить/.test($('orderOk').textContent) && $('cart').classList.contains('on'), $('orderOk').textContent);

  $('cartOrder').click(); const f = $('orderForm').elements;
  ck('форма заказа открылась, поле адреса есть', !$('orderForm').hidden && !!f['address']);
  f['name'].value = 'Пётр'; f['phone'].value = '+7 911 000-11-22'; f['address'].value = 'Казань, ул. Баумана 5'; f['comment'].value = 'после 18:00';
  $('orderForm').dispatchEvent(new w.Event('submit', { cancelable: true })); await sleep(900);
  ck('заказ оформлен: номер в сообщении, корзина пуста', /Заказ №\d+ принят/.test($('orderOk').textContent) && $('cartCount').textContent === '0' && /пуста/.test($('cartItems').textContent), $('orderOk').textContent);
  ck('нет ошибок JS', errs.length === 0, errs);
  console.log('\nИТОГ:', fails ? 'провалено ' + fails : 'все проверки пройдены'); process.exit(fails ? 1 : 0);
})();
