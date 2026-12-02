<article class="card">
	<a class="card__img" href="{link}">
		[xfgiven_image]<img src="{xfvalue_image}" alt="{title}" loading="lazy">[/xfgiven_image]
		[xfnotgiven_image]<img src="{THEME}/images/noimage.svg" alt="{title}" loading="lazy">[/xfnotgiven_image]
		<span class="badges">
			[xfgiven_old_price]<span class="badge">Акция</span>[/xfgiven_old_price]
			[xfgiven_new]<span class="badge badge--new">Новинка</span>[/xfgiven_new]
			[xfgiven_hit]<span class="badge badge--hit">Хит</span>[/xfgiven_hit]
			[xfgiven_credit]<span class="badge badge--credit">Рассрочка 0%</span>[/xfgiven_credit]
		</span>
		[xfgiven_freeship]<span class="ship">🚚 Бесплатная доставка</span>[/xfgiven_freeship]
	</a>
	<div class="card__body">
		<h3 class="card__title"><a href="{link}">{title}</a></h3>
		<div class="card__price">[xfgiven_price]<b>{xfvalue_price} ₽</b>[xfgiven_old_price]<s>{xfvalue_old_price} ₽</s>[/xfgiven_old_price][/xfgiven_price]</div>
		[xfgiven_availability]<div class="stock" data-stock="{xfvalue_availability}">{xfvalue_availability}</div>[/xfgiven_availability]
		[xfnotgiven_availability]<div class="stock stock--none">&nbsp;</div>[/xfnotgiven_availability]
		<a class="btn btn--small btn--ghost" href="{link}">Подробнее</a>
	</div>
</article>
