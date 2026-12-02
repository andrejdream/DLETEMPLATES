<article class="product">
	<div class="product__gallery">
		[xfgiven_image]<img src="[xfvalue_image]" alt="{title}">[/xfgiven_image]
		[xfnotgiven_image]<img src="{THEME}/images/noimage.svg" alt="{title}">[/xfnotgiven_image]
		<span class="badges">
			[xfgiven_old_price]<span class="badge">Акция</span>[/xfgiven_old_price]
			[xfgiven_new]<span class="badge badge--new">Новинка</span>[/xfgiven_new]
			[xfgiven_hit]<span class="badge badge--hit">Хит</span>[/xfgiven_hit]
			[xfgiven_credit]<span class="badge badge--credit">Рассрочка 0%</span>[/xfgiven_credit]
		</span>
		[xfgiven_freeship]<span class="ship">🚚 Бесплатная доставка</span>[/xfgiven_freeship]
	</div>
	<div class="product__info">
		<h1>{title}</h1>
		<ul class="product__meta">
			[xfgiven_brand]<li>Бренд: <b>[xfvalue_brand]</b></li>[/xfgiven_brand]
			[xfgiven_sku]<li>Артикул: <b>[xfvalue_sku]</b></li>[/xfgiven_sku]
			<li>Категория: {link-category}</li>
			<li>Просмотров: {views}</li>
		</ul>
		[xfgiven_price]
		<div class="product__price">
			<b>[xfvalue_price] ₽</b>
			[xfgiven_old_price]<s>[xfvalue_old_price] ₽</s>[/xfgiven_old_price]
		</div>
		<button type="button" class="btn add-to-cart"
			data-id="{news-id}" data-title="{title}" data-price="[xfvalue_price]"
			data-img="[xfgiven_image][xfvalue_image][/xfgiven_image]" data-url="{full-link}">Добавить в корзину</button>
		[/xfgiven_price]
		[xfnotgiven_price]<a class="btn" href="/index.php?do=feedback">Узнать цену</a>[/xfnotgiven_price]
		[xfgiven_availability]<p class="product__stock">Наличие: <span class="stock" data-stock="[xfvalue_availability]">[xfvalue_availability]</span></p>[/xfgiven_availability]
		<div class="mp-list">
		[xfgiven_ozon]<a class="mp mp--ozon" href="[xfvalue_ozon]" target="_blank" rel="noopener nofollow"><img class="mp__ico" src="{THEME}/images/mp-ozon.svg" alt="" width="26" height="26">Ozon</a>[/xfgiven_ozon]
		[xfgiven_wb]<a class="mp mp--wb" href="[xfvalue_wb]" target="_blank" rel="noopener nofollow"><img class="mp__ico" src="{THEME}/images/mp-wb.svg" alt="" width="26" height="26">Wildberries</a>[/xfgiven_wb]
		[xfgiven_ym]<a class="mp mp--ym" href="[xfvalue_ym]" target="_blank" rel="noopener nofollow"><img class="mp__ico" src="{THEME}/images/mp-ym.svg" alt="" width="26" height="26">Яндекс Маркет</a>[/xfgiven_ym]
		</div>
	</div>
	<div class="product__desc">
		<h2>Описание</h2>
		{full-story}
		[xfgiven_specs]<h2>Характеристики</h2><div class="specs">[xfvalue_specs]</div>[/xfgiven_specs]
	</div>
</article>

[related-news]
<section class="block"><div class="block__head"><h2 class="section-title">Похожие товары</h2><div class="arrows"><button type="button" class="arrow" data-dir="-1" aria-label="Назад">‹</button><button type="button" class="arrow" data-dir="1" aria-label="Вперёд">›</button></div></div>
<div class="carousel"><div class="track">{related-news}</div></div></section>
[/related-news]

<section class="comments">{addcomments}{comments}</section>
