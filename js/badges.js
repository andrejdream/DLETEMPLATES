(function(){
	/* Статус наличия: подбирает цвет по тексту поля availability и блокирует кнопку, если товара нет */
	function kind(t){t=(t||'').toLowerCase();
		if(t.indexOf('нет')>-1)return 'out';
		if(t.indexOf('мало')>-1||t.indexOf('осталось')>-1)return 'low';
		if(t.indexOf('заказ')>-1)return 'order';
		return 'ok'}
	function apply(root){
		[].forEach.call((root||document).querySelectorAll('.stock[data-stock]'),function(el){
			var k=kind(el.getAttribute('data-stock'));el.className='stock stock--'+k;
			var box=el.closest('.card,.product__info'),b=box&&box.querySelector('.add-to-cart');
			if(!b)return;
			if(!b.dataset.label)b.dataset.label=b.textContent;
			if(k==='out'){b.disabled=true;b.textContent='Временно недоступен'}
			else{b.disabled=false;b.textContent=(k==='order')?'Заказать':b.dataset.label}
		});
	}
	window.uniproStock=apply;apply();
})();
