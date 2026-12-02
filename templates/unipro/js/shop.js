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

/* Оформление заказа. ORDER_EMAIL: куда придёт заказ (открывается почтовая программа покупателя). */
(function(){
	var KEY='unipro_cart',ORDER_EMAIL='info@example.com',
		btn=document.getElementById('cartOrder'),form=document.getElementById('orderForm'),ok=document.getElementById('orderOk');
	function cart(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
	btn.onclick=function(e){
		e.preventDefault();
		if(!cart().length){ok.hidden=false;ok.textContent='Корзина пуста';return}
		ok.hidden=true;form.hidden=false;form.elements['name'].focus();
	};
	form.onsubmit=function(e){
		e.preventDefault();
		var c=cart(),sum=0,n=form.elements['name'].value,p=form.elements['phone'].value;
		var lines=c.map(function(i){sum+=i.price*i.qty;return i.title+' x'+i.qty+' = '+(i.price*i.qty)+' руб.'}).join('\n');
		var text='Имя: '+n+'\nТелефон: '+p+'\n\nЗаказ:\n'+lines+'\nИтого: '+sum+' руб.';
		document.getElementById('cartClear').click();form.reset();form.hidden=true;
		ok.hidden=false;ok.textContent='Спасибо, '+n+'! Заказ оформлен, мы перезвоним по номеру '+p+'.';
		location.href='mailto:'+ORDER_EMAIL+'?subject='+encodeURIComponent('Заказ с сайта')+'&body='+encodeURIComponent(text);
	};
	document.addEventListener('click',function(e){if(e.target.closest('.add-to-cart')){ok.hidden=true;form.hidden=true}});
})();
