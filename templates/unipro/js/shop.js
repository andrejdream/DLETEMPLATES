(function(){
	var KEY='unipro_cart', cart=load();
	function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}}
	function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
	function num(v){return parseFloat(String(v).replace(/\s/g,'').replace(',','.'))||0}
	function fmt(n){return n.toLocaleString('ru-RU')}
	function $(id){return document.getElementById(id)}
	function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}

	function render(){
		var box=$('cartItems'),total=0,count=0,html='';
		cart.forEach(function(i,idx){
			total+=i.price*i.qty;count+=i.qty;
			html+='<div class="ci"><img src="'+(i.img||'')+'" alt="">'+
				'<div><a class="ci__t" href="'+i.url+'">'+esc(i.title)+'</a>'+
				'<div class="ci__q"><button data-a="minus" data-i="'+idx+'" aria-label="Меньше">▼</button><span>'+i.qty+'</span><button data-a="plus" data-i="'+idx+'" aria-label="Больше">▲</button></div></div>'+
				'<div><b>'+fmt(i.price*i.qty)+' ₽</b><br><button class="ci__x" data-a="del" data-i="'+idx+'">✕</button></div></div>';
		});
		box.innerHTML=html||'<p class="cart__empty">Корзина пуста</p>';
		$('cartTotal').textContent=fmt(total);
		$('cartCount').textContent=count;
	}
	function toggle(on){
		$('cart').classList.toggle('on',on);$('overlay').classList.toggle('on',on);
		$('cart').setAttribute('aria-hidden',!on);
	}

	document.addEventListener('click',function(e){
		var b=e.target.closest('.add-to-cart');
		if(b){
			var id=b.dataset.id,item=cart.find(function(i){return i.id===id});
			if(item){item.qty++}else{cart.push({id:id,title:b.dataset.title,price:num(b.dataset.price),img:b.dataset.img,url:b.dataset.url,qty:1})}
			save();render();
			var t=b.textContent;b.textContent='Добавлено ✓';b.classList.add('added');
			setTimeout(function(){b.textContent=t;b.classList.remove('added')},1200);
			return;
		}
		var a=e.target.dataset&&e.target.dataset.a;
		if(a){
			var i=+e.target.dataset.i;
			if(a==='plus')cart[i].qty++;
			if(a==='minus'&&--cart[i].qty<1)cart.splice(i,1);
			if(a==='del')cart.splice(i,1);
			save();render();
		}
	});
	$('cartOpen').onclick=function(){toggle(true)};
	$('cartClose').onclick=$('overlay').onclick=function(){toggle(false)};
	$('cartClear').onclick=function(){cart=[];save();render()};
	render();
})();

/* Оформление заказа: отправка на сервер (order.php), адрес задаётся в main.tpl: window.UNIPRO_ORDER_URL */
(function(){
	var KEY='unipro_cart',URL=window.UNIPRO_ORDER_URL||'',
		btn=document.getElementById('cartOrder'),form=document.getElementById('orderForm'),ok=document.getElementById('orderOk');
	function cart(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
	function msg(t,good){ok.hidden=false;ok.className='order__ok'+(good?'':' order__ok--err');ok.textContent=t}
	btn.onclick=function(e){
		e.preventDefault();
		if(!cart().length){msg('Корзина пуста',false);return}
		ok.hidden=true;form.hidden=false;form.elements['name'].focus();
	};
	form.onsubmit=function(e){
		e.preventDefault();
		if(!URL){msg('Приём заказов не настроен',false);return}
		var c=cart();if(!c.length){msg('Корзина пуста',false);return}
		var f=form.elements,sb=form.querySelector('[type=submit]'),old=sb.textContent;
		var payload={name:f['name'].value,phone:f['phone'].value,comment:f['comment']?f['comment'].value:'',
			website:f['website']?f['website'].value:'',
			items:c.map(function(i){return{id:i.id,title:i.title,price:i.price,qty:i.qty}})};
		sb.disabled=true;sb.textContent='Отправляем…';
		fetch(URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
			.then(function(r){return r.json().catch(function(){return{ok:false}})})
			.then(function(d){
				if(d&&d.ok){
					document.getElementById('cartClear').click();form.reset();form.hidden=true;
					msg('Спасибо! Заказ №'+d.id+' принят, мы свяжемся с вами по телефону.',true);
				}else{msg((d&&d.error)||'Не удалось отправить заказ. Позвоните нам.',false)}
			})
			.catch(function(){msg('Нет связи с сервером. Попробуйте ещё раз или позвоните нам.',false)})
			.then(function(){sb.disabled=false;sb.textContent=old});
	};
	document.addEventListener('click',function(e){if(e.target.closest('.add-to-cart')){ok.hidden=true;form.hidden=true}});
})();
