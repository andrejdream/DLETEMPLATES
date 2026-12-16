/*
 * Корзина и заказ: серверная корзина модуля UNIPRO-Cart (unipro-cart.php в корне сайта).
 * Браузер присылает только id товара и количество: цену, название, артикул и фото сервер берёт из каталога.
 * Адрес API задаётся в main.tpl: window.UNIPRO_CART_URL.
 */
(function(){
	var URL=window.UNIPRO_CART_URL||'/unipro-cart.php',OLD_KEY='unipro_cart';
	var state={items:[],count:0,total:0},queue=Promise.resolve();
	var ok=document.getElementById('orderOk'),form=document.getElementById('orderForm');

	function $(id){return document.getElementById(id)}
	function fmt(n){return Number(n||0).toLocaleString('ru-RU')}
	function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
	function msg(t,good){ok.hidden=false;ok.className='order__ok'+(good?'':' order__ok--err');ok.textContent=t}

	/* Запросы идут по очереди: быстрые нажатия «+» не обгоняют друг друга. Promise всегда выполняется (без reject). */
	function api(action,data){
		var body=JSON.stringify(Object.assign({action:action},data||{}));
		var p=queue.then(function(){
			return fetch(URL,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-UNIPRO-Cart':'1'},body:body})
				.then(function(r){return r.json().catch(function(){return{ok:false,error:'Сервер вернул не JSON: проверьте, что unipro-cart.php лежит в корне сайта.'}})})
				.catch(function(){return{ok:false,error:'Нет связи с сервером. Попробуйте ещё раз или позвоните нам.'}});
		});
		queue=p;return p;
	}
	function apply(d){if(d&&d.ok&&d.items){state=d;render()}return d}
	function refresh(){return api('cart').then(apply)}

	function qbtn(label,act,id,aria){
		var b=el('button',null,label);b.type='button';b.dataset.a=act;b.dataset.i=id;b.setAttribute('aria-label',aria);return b;
	}
	function render(){
		var box=$('cartItems');box.textContent='';
		if(!state.items.length)box.appendChild(el('p','cart__empty','Корзина пуста'));
		state.items.forEach(function(i){
			var row=el('div','ci'+(i.available?'':' ci--off')),img=el('img');
			img.alt='';if(i.img)img.src=i.img;row.appendChild(img);
			var mid=el('div'),t=i.url?el('a','ci__t',i.title):el('span','ci__t',i.title);
			if(i.url)t.href=i.url;mid.appendChild(t);
			if(!i.available)mid.appendChild(el('div','ci__note',i.reason||'Недоступен'));
			var q=el('div','ci__q');
			q.appendChild(qbtn('▼','minus',i.id,'Меньше'));q.appendChild(el('span',null,String(i.qty)));q.appendChild(qbtn('▲','plus',i.id,'Больше'));
			mid.appendChild(q);row.appendChild(mid);
			var side=el('div');side.appendChild(el('b',null,i.available?fmt(i.sum)+' ₽':'—'));side.appendChild(document.createElement('br'));
			var x=el('button','ci__x','✕');x.type='button';x.dataset.a='del';x.dataset.i=i.id;x.setAttribute('aria-label','Удалить');
			side.appendChild(x);row.appendChild(side);box.appendChild(row);
		});
		$('cartTotal').textContent=fmt(state.total);
		$('cartCount').textContent=state.count;
	}
	function toggle(on){
		$('cart').classList.toggle('on',on);$('overlay').classList.toggle('on',on);
		$('cart').setAttribute('aria-hidden',!on);
		if(on)refresh();
	}

	document.addEventListener('click',function(e){
		var b=e.target.closest('.add-to-cart');
		if(b){
			if(b.disabled||b.dataset.busy)return;
			b.dataset.busy='1';
			var t=b.textContent;
			api('add',{news_id:+b.dataset.id,qty:1,url:b.dataset.url||''}).then(function(d){
				delete b.dataset.busy;
				if(d&&d.ok){
					apply(d);ok.hidden=true;form.hidden=true;
					b.textContent='Добавлено ✓';b.classList.add('added');
				}else{
					msg((d&&d.error)||'Не удалось добавить товар',false);toggle(true);
					b.textContent='Не удалось';
				}
				setTimeout(function(){b.textContent=t;b.classList.remove('added')},1200);
			});
			return;
		}
		var a=e.target.dataset&&e.target.dataset.a;
		if(!a||!e.target.closest('#cartItems'))return;
		var id=+e.target.dataset.i;
		var req=a==='plus'?api('qty',{id:id,delta:1}):a==='minus'?api('qty',{id:id,delta:-1}):api('remove',{id:id});
		req.then(function(d){if(d&&d.ok)apply(d);else msg((d&&d.error)||'Не удалось изменить корзину',false)});
	});
	$('cartOpen').onclick=function(){toggle(true)};
	$('cartClose').onclick=$('overlay').onclick=function(){toggle(false)};
	$('cartClear').onclick=function(){api('clear').then(apply)};

	/* Оформление заказа */
	$('cartOrder').onclick=function(e){
		e.preventDefault();
		if(!state.items.length){msg('Корзина пуста',false);return}
		ok.hidden=true;form.hidden=false;form.elements['name'].focus();
	};
	form.onsubmit=function(e){
		e.preventDefault();
		var f=form.elements,sb=form.querySelector('[type=submit]'),old=sb.textContent;
		sb.disabled=true;sb.textContent='Отправляем…';
		api('order',{name:f['name'].value,phone:f['phone'].value,address:f['address'].value,
			comment:f['comment']?f['comment'].value:'',website:f['website']?f['website'].value:''})
		.then(function(d){
			if(d&&d.ok){
				apply(d);form.reset();form.hidden=true;
				msg(d.id?'Спасибо! Заказ №'+d.id+' принят, мы свяжемся с вами по телефону.':'Спасибо! Заказ принят.',true);
			}else{msg((d&&d.error)||'Не удалось отправить заказ. Позвоните нам.',false);refresh()}
			sb.disabled=false;sb.textContent=old;
		});
	};

	/* Переезд со старой корзины в localStorage (версии до 1.1.0): один раз переносим на сервер */
	function migrate(){
		var old=null;
		try{old=JSON.parse(localStorage.getItem(OLD_KEY));localStorage.removeItem(OLD_KEY)}catch(e){}
		if(!Array.isArray(old)||!old.length)return;
		old.slice(0,50).forEach(function(i){
			api('add',{news_id:+i.id,qty:Math.max(1,+i.qty||1),url:typeof i.url==='string'?i.url:''}).then(apply);
		});
	}

	window.addEventListener('pageshow',function(e){if(e.persisted)refresh()});
	render();
	refresh().then(migrate);
})();
