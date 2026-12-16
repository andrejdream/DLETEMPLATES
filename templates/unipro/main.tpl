<!DOCTYPE html>
<html lang="ru">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	{headers}
	<link rel="stylesheet" href="{THEME}/css/style.css">
</head>
<body>
{AJAX}
<div class="topbar">
	<div class="wrap">
		<span>Доставка по всей России · Гарантия на инструмент</span>
		<span><a href="tel:+78000000000">8 800 000-00-00</a> · пн–пт 9:00–18:00</span>
	</div>
</div>

<header class="header">
	<div class="wrap header__row">
		<a class="logo" href="/"><span class="logo__img" role="img" aria-label="UNIPRO"></span><small>интернет-магазин инструмента</small></a>
		<form class="search" method="post" action="">
			<input type="hidden" name="do" value="search">
			<input type="hidden" name="subaction" value="search">
			<input type="search" name="story" placeholder="Поиск: шуруповёрт, болгарка, набор бит…">
			<button type="submit">Найти</button>
		</form>
		<div class="header__links">
			[not-group=5]<a href="/index.php?do=cabinet">Личный кабинет</a>[/not-group]
			[group=5]<details class="login-pop"><summary>Войти</summary>
				<form class="login-pop__form" method="post" action="/">
					<input name="login_name" placeholder="Логин" autocomplete="username" required>
					<input name="login_password" type="password" placeholder="Пароль" autocomplete="current-password" required>
					<input type="hidden" name="login" value="submit">
					<button class="btn btn--small" type="submit">Войти</button>
					<span class="login-pop__links"><a href="/index.php?do=register">Регистрация</a><a href="/index.php?do=lostpassword">Забыли пароль?</a></span>
				</form>
			</details>[/group]
			<button class="cart-btn" id="cartOpen" type="button">Корзина <span id="cartCount">0</span></button>
		</div>
	</div>
	<nav class="nav">
		<div class="wrap">
			{catmenu}
		</div>
	</nav>
</header>

<main class="wrap main">
	[aviable=main]
	<section class="hero">
		<div>
			<h1>Профессиональный инструмент UNIPRO</h1>
			<p>Электро- и ручной инструмент, оснастка и расходники. В наличии на складе, отправка в день заказа.</p>
			<a class="btn" href="#sale">Смотреть каталог</a>
		</div>
		<ul class="hero__perks">
			<li>Гарантия 2 года</li>
			<li>Возможна покупка с НДС</li>
			<li>Возврат 14 дней</li>
		</ul>
	</section>
	<section class="block" id="sale"><div class="block__head"><h2 class="section-title">Акции</h2><a class="block__all" href="/akcii/">Смотреть все</a><div class="arrows"><button type="button" class="arrow" data-dir="-1" aria-label="Назад">‹</button><button type="button" class="arrow" data-dir="1" aria-label="Вперёд">›</button></div></div><div class="carousel"><div class="track">{custom category="6" template="carousel" from="0" limit="12" order="date" sort="desc" cache="no"}</div></div></section>
	<section class="block"><div class="block__head"><h2 class="section-title">Новинки</h2><a class="block__all" href="/novinki/">Смотреть все</a><div class="arrows"><button type="button" class="arrow" data-dir="-1" aria-label="Назад">‹</button><button type="button" class="arrow" data-dir="1" aria-label="Вперёд">›</button></div></div><div class="carousel"><div class="track">{custom template="carousel" from="0" limit="12" order="date" sort="desc" cache="no"}</div></div></section>
	<section class="block"><div class="block__head"><h2 class="section-title">Популярные товары</h2><a class="block__all" href="/popular/">Смотреть все</a><div class="arrows"><button type="button" class="arrow" data-dir="-1" aria-label="Назад">‹</button><button type="button" class="arrow" data-dir="1" aria-label="Вперёд">›</button></div></div><div class="carousel"><div class="track">{custom template="carousel" from="0" limit="12" order="news_read" sort="desc" cache="no"}</div></div></section>
	<section class="care"><div class="care__text"><h2 class="section-title">Бережная доставка</h2><p>Инструмент приезжает в целости: перед отправкой проверяем комплектность, надёжно упаковываем и страхуем груз.</p></div><ul class="care__list"><li data-i="📦"><b>Усиленная упаковка</b><span>Плотный картон и защитные прокладки внутри коробки</span></li><li data-i="🛡"><b>Страховка груза</b><span>Каждая посылка застрахована на полную стоимость</span></li><li data-i="✅"><b>Проверка перед отправкой</b><span>Комплектность и состояние проверяем на складе</span></li><li data-i="📍"><b>Отслеживание заказа</b><span>Номер отправления и статусы доставки по SMS</span></li></ul></section>
	[/aviable]
	[not-aviable=main]{speedbar}[/not-aviable]

	{info}
	[not-aviable=main]{content}[/not-aviable]
</main>

<footer class="footer">
	<div class="wrap footer__row">
		<div><span class="logo-plate"><span class="logo__img" role="img" aria-label="UNIPRO"></span></span><br>Инструмент для дома и профессионалов.</div>
		<div>
			<a href="/index.php?do=static&page=delivery">Доставка и оплата</a><br>
			<a href="/index.php?do=static&page=warranty">Гарантия</a><br>
			<a href="/index.php?do=feedback">Контакты</a>
		</div>
		<div>8 800 000-00-00<br>info@example.com</div>
	</div>
	<div class="wrap copy">© UNIPRO, все права защищены</div>
</footer>

<!-- Корзина -->
<aside class="cart" id="cart" aria-hidden="true">
	<div class="cart__head"><b>Корзина</b><button type="button" id="cartClose">✕</button></div>
	<div class="cart__items" id="cartItems"></div>
	<div class="cart__foot">
		<div class="cart__total">Итого: <b id="cartTotal">0</b> ₽</div>
		<button type="button" class="btn" id="cartOrder">Оформить заказ</button>
		<form class="order" id="orderForm" hidden>
			<input name="name" placeholder="Ваше имя" autocomplete="name" required>
			<input name="phone" type="tel" placeholder="Телефон" autocomplete="tel" required>
			<input name="address" placeholder="Адрес доставки" autocomplete="street-address" minlength="5" required>
			<input name="comment" placeholder="Комментарий к заказу (необязательно)">
			<input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
			<button class="btn" type="submit">Отправить заказ</button>
		</form>
		<div class="order__ok" id="orderOk" hidden></div>
		<button type="button" class="link" id="cartClear">Очистить</button>
	</div>
</aside>
<div class="overlay" id="overlay"></div>

<script>window.UNIPRO_CART_URL='/unipro-cart.php';</script>
<script src="{THEME}/js/shop.js"></script>
<script src="{THEME}/js/carousel.js"></script>
<script src="{THEME}/js/badges.js"></script>
<script src="{THEME}/js/menu.js"></script>
</body>
</html>
